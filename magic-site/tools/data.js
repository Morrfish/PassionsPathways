/* Mr. Morris' Magic Site: Data tools */
(function () {
  'use strict';
  const h = MM.h, el = h.el;
  const round = (v, d = 4) => { if (!isFinite(v)) return v; const p = 10 ** d; return Math.round(v * p) / p; };
  const fmt = (v, d = 4) => (v == null || (typeof v === 'number' && !isFinite(v))) ? '-' : (typeof v === 'number' ? String(round(v, d)) : String(v));

  /* ============ styles ============ */
  const CSS = `
.dt-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}
.dt-wrap{overflow:auto;max-height:560px;border:2.5px solid var(--line);border-radius:11px;background:var(--field)}
.dt-table{border-collapse:separate;border-spacing:0;font-size:13.5px;min-width:100%}
.dt-table th,.dt-table td{border-right:1px solid color-mix(in srgb,var(--line) 18%,transparent);border-bottom:1px solid color-mix(in srgb,var(--line) 18%,transparent);padding:4px 8px;max-width:320px;white-space:pre-wrap;word-break:break-word;vertical-align:top;text-align:left}
.dt-table thead th{position:sticky;background:var(--gold);color:var(--plum);font-family:var(--display);font-weight:600;z-index:2}
.dt-table thead tr:first-child th{top:0}
.dt-table thead tr.dt-f th{top:33px;background:var(--soft);padding:3px 4px}
.dt-table thead tr.dt-f input{width:100%;min-width:70px;border:1.5px solid color-mix(in srgb,var(--line) 40%,transparent);border-radius:6px;padding:3px 6px;background:var(--field);color:var(--ink);font:12px var(--font)}
.dt-table td.dt-n,.dt-table th.dt-n{position:sticky;left:0;background:var(--soft);color:var(--muted);font-size:12px;text-align:right;z-index:1;white-space:nowrap}
.dt-table thead th.dt-n{z-index:3}
.dt-table td[contenteditable]:focus{outline:2px solid var(--purple-l);background:var(--panel)}
.dt-table td.dt-hit{background:color-mix(in srgb,var(--gold) 45%,transparent)}
.dt-table td.dt-num{text-align:right;font-variant-numeric:tabular-nums}
.dt-table.dt-v{table-layout:fixed}
.dt-table.dt-v tbody td{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:none;height:28px;line-height:20px;padding:4px 8px;box-sizing:border-box}
.dt-table.dt-v tbody td.dt-edit{white-space:pre-wrap;overflow:visible;text-overflow:clip;height:auto;word-break:break-word}
.dt-table.dt-v thead th{overflow:hidden}
.dt-table.dt-v .dt-h .dt-name{overflow:hidden;text-overflow:ellipsis}
.dt-h{display:flex;gap:4px;align-items:center;white-space:nowrap}
.dt-h button{all:unset;cursor:pointer;padding:0 3px;border-radius:4px;font-size:12px}
.dt-h button:hover{background:rgba(0,0,0,.12)}
.dt-h .dt-name{cursor:pointer;flex:1}
.dt-tabs{display:flex;gap:6px;flex-wrap:wrap}
.dt-tree{font:13.5px/1.55 var(--mono);overflow:auto;max-height:620px;padding:10px;border:2.5px solid var(--line);border-radius:11px;background:var(--field)}
.dt-tree .k{color:var(--purple-l);cursor:pointer}[data-theme=dark] .dt-tree .k{color:#c9a7ff}
.dt-tree .s{color:#0b7a55}[data-theme=dark] .dt-tree .s{color:#6ee7b7}
.dt-tree .n{color:#b4540a}[data-theme=dark] .dt-tree .n{color:#fdba74}
.dt-tree .b{color:#c0266d}[data-theme=dark] .dt-tree .b{color:#f9a8d4}
.dt-tree .z{color:var(--muted)}
.dt-tree .t{cursor:pointer;display:inline-block;width:16px;color:var(--muted);user-select:none}
.dt-tree .row{white-space:nowrap;height:21px;line-height:21px}
.dt-tree .row:hover{background:var(--soft)}
.dt-tree .hit{background:color-mix(in srgb,var(--gold) 55%,transparent);border-radius:3px}
.dt-chart{background:#fff;border:2.5px solid var(--line);border-radius:12px;padding:6px;overflow:auto}
.dt-chart svg{display:block;max-width:100%;height:auto;margin:auto}
.dt-mini{display:flex;align-items:center;gap:8px;font-size:13px}
.dt-mini .bar{height:12px;background:var(--purple-l);border-radius:3px}
.dt-diff div{font:13.5px/1.5 var(--mono);padding:3px 8px;border-radius:6px;margin:2px 0;white-space:pre-wrap;word-break:break-word}
.dt-add{background:#c9f7ef;color:#063b37}.dt-del{background:#ffd6d2;color:#5c0f0a}.dt-chg{background:#fff1b8;color:#4a3600}
`;
  const styled = root => root.append(el('style', null, CSS));

  /* ============ table IO ============ */
  const SAMPLE_CSV = `name,grade,subject,score,hours_studied,date,passed
Ava,9,Math,88,5.5,2026-09-14,yes
Ben,10,Science,72,3,2026-09-14,yes
Chloe,9,Math,95,7,2026-09-15,yes
Diego,11,History,64,2,2026-09-15,no
Emma,10,Math,,4,2026-09-16,yes
Farid,12,Science,81,4.5,2026-09-16,yes
Grace,11,History,77,3.5,2026-09-17,yes
Hiro,9,Science,58,1,2026-09-17,no
Ava,9,Math,88,5.5,2026-09-14,yes
Isla,12,Math,99,8,2026-09-18,yes
Jamal,10,History,70,,2026-09-18,yes
Kira,11,Science,85,6,2026-09-19,yes
Leo,12,Math,45,1.5,2026-09-19,no
Maya,9,History,91,6.5,2026-09-20,yes`;
  const clone = T => ({ cols: T.cols.slice(), rows: T.rows.map(r => r.slice()), name: T.name });
  const normalize = (cols, rows) => {
    let w = cols.length; for (const r of rows) if (r.length > w) w = r.length;
    const seen = {};
    const c = Array.from({ length: w }, (_, i) => { let n = (cols[i] ?? '').toString().trim() || `column_${i + 1}`; if (seen[n]) n = n + '_' + (++seen[n]); else seen[n] = 1; return n; });
    return { cols: c, rows: rows.map(r => Array.from({ length: w }, (_, i) => r[i] == null ? '' : String(r[i]))) };
  };
  async function parseCSV(text, o = {}) {
    const Papa = await h.vendor('papaparse');
    text = text.replace(/^﻿/, '');
    const r = Papa.parse(text, { delimiter: o.delimiter || '', skipEmptyLines: o.keepEmpty ? false : 'greedy' });
    let rows = r.data;
    if (!rows.length) return { cols: [], rows: [], errors: r.errors, delimiter: r.meta.delimiter };
    const head = o.header === false ? rows[0].map((_, i) => `column_${i + 1}`) : rows.shift();
    const T = normalize(head, rows); T.errors = r.errors; T.delimiter = r.meta.delimiter; return T;
  }
  function flattenObj(o, prefix = '', out = {}, joinArrays = false) {
    if (o === null || typeof o !== 'object') { out[prefix || 'value'] = o; return out; }
    if (Array.isArray(o)) {
      if (joinArrays && o.every(v => v === null || typeof v !== 'object')) { out[prefix || 'value'] = o.join('; '); return out; }
      if (!o.length) { out[prefix || 'value'] = ''; return out; }
      o.forEach((v, i) => flattenObj(v, prefix ? `${prefix}.${i}` : String(i), out, joinArrays)); return out;
    }
    const ks = Object.keys(o); if (!ks.length && prefix) { out[prefix] = ''; return out; }
    ks.forEach(k => flattenObj(o[k], prefix ? `${prefix}.${k}` : k, out, joinArrays)); return out;
  }
  function findArray(v) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') { for (const k in v) if (Array.isArray(v[k]) && v[k].length && typeof v[k][0] === 'object') return v[k]; return [v]; }
    return [v];
  }
  function jsonToTable(v, joinArrays = true) {
    const arr = findArray(v);
    const flat = arr.map(x => flattenObj(x, '', {}, joinArrays));
    const cols = []; const set = new Set();
    flat.forEach(o => Object.keys(o).forEach(k => { if (!set.has(k)) { set.add(k); cols.push(k); } }));
    return { cols, rows: flat.map(o => cols.map(c => o[c] == null ? '' : typeof o[c] === 'object' ? JSON.stringify(o[c]) : String(o[c]))) };
  }
  async function readFileTable(file, sheetPick) {
    const ext = h.ext(file.name);
    if (['xlsx', 'xls', 'xlsm', 'ods', 'xlsb'].includes(ext)) {
      const XLSX = await h.vendor('xlsx');
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const name = sheetPick ? await sheetPick(wb.SheetNames) : wb.SheetNames[0];
      const aoa = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: '', blankrows: false });
      const head = aoa.shift() || [];
      const T = normalize(head, aoa); T.name = h.baseName(file.name); T.sheets = wb.SheetNames; T.sheet = name; return T;
    }
    const text = await file.text();
    if (ext === 'json' || (ext !== 'csv' && /^\s*[\[{]/.test(text))) {
      try { const T = jsonToTable(JSON.parse(text)); T.name = h.baseName(file.name); return T; } catch (e) { if (ext === 'json') throw new Error('That JSON could not be read: ' + e.message); }
    }
    const T = await parseCSV(text, { delimiter: ext === 'tsv' || ext === 'tab' ? '\t' : '' }); T.name = h.baseName(file.name); return T;
  }
  function csvCell(v, d, mode = 'minimal') {
    v = v == null ? '' : String(v);
    const need = v.includes(d) || /["\r\n]/.test(v) || /^\s|\s$/.test(v);
    const isNum = v !== '' && isFinite(+v);
    if (mode === 'all' || (mode === 'nonnumeric' && !isNum) || need) return '"' + v.replace(/"/g, '""') + '"';
    return v;
  }
  const toCSV = (T, d = ',', mode = 'minimal', eol = '\n') => [T.cols, ...T.rows].map(r => r.map(v => csvCell(v, d, mode)).join(d)).join(eol) + eol;
  const typed = v => { if (v === '') return null; const t = v.trim(); if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?$/.test(t)) return +t; if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true'; if (/^null$/i.test(t)) return null; return v; };
  const toObjects = (T, typing = true) => T.rows.map(r => Object.fromEntries(T.cols.map((c, i) => [c, typing ? typed(r[i]) : r[i]])));
  async function toXLSX(T) {
    const XLSX = await h.vendor('xlsx');
    const aoa = [T.cols, ...T.rows.map(r => r.map(v => { const t = typed(v); return typeof t === 'number' ? t : v; }))];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Data');
    return new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function exportBar(getT, base = () => 'data') {
    const go = async (kind) => {
      const T = getT(); if (!T || !T.cols.length) return h.toast('Nothing to export yet', 'err');
      const b = (typeof base === 'function' ? base() : base) || 'data';
      if (kind === 'csv') h.download(toCSV(T), b + '.csv', 'text/csv');
      if (kind === 'tsv') h.download(toCSV(T, '\t'), b + '.tsv', 'text/tab-separated-values');
      if (kind === 'json') h.download(JSON.stringify(toObjects(T), null, 2), b + '.json', 'application/json');
      if (kind === 'xlsx') h.download(await toXLSX(T), b + '.xlsx');
    };
    return el('div', { class: 'mm-row' }, el('b', { style: 'align-self:center' }, 'Download:'), h.btn('CSV', () => go('csv'), 'primary'), h.btn('TSV', () => go('tsv')), h.btn('JSON', () => go('json')), h.btn('Excel (XLSX)', e => h.busy(e.currentTarget, () => go('xlsx'))),
      h.btn('Copy CSV', () => { const T = getT(); if (T) h.copy(toCSV(T)); }));
  }
  /** data input: drop + paste + sample. onTable(T) */
  function dataInput(onTable, o = {}) {
    const ta = h.textarea({ rows: 5, placeholder: 'Or paste CSV / TSV / JSON here…' });
    const sheetSel = el('div');
    const pick = names => names.length < 2 ? names[0] : new Promise(res => {
      sheetSel.innerHTML = ''; const s = h.select(names, names[0]);
      sheetSel.append(el('div', { class: 'mm-row', style: 'align-items:end' }, h.field('This workbook has several sheets. Pick one:', s), h.btn('Open sheet', () => { sheetSel.innerHTML = ''; res(s.value); }, 'primary')));
    });
    const drop = h.drop({ accept: '.csv,.tsv,.txt,.tab,.json,.xlsx,.xls,.xlsm,.ods', label: o.label || 'Drop a CSV, TSV, Excel or JSON file', onFiles: async ([f]) => {
      try { const T = await readFileTable(f, pick); if (!T.cols.length) throw new Error('No rows found in that file'); onTable(T); h.toast(`Loaded ${T.rows.length} rows × ${T.cols.length} columns`); } catch (e) { h.toast(e.message, 'err'); }
    } });
    const fromText = async () => {
      const t = ta.value; if (!t.trim()) return;
      try {
        let T; if (/^\s*[\[{]/.test(t)) { try { T = jsonToTable(JSON.parse(t)); } catch { T = await parseCSV(t); } } else T = await parseCSV(t);
        T.name = 'pasted-data'; onTable(T);
      } catch (e) { h.toast(e.message, 'err'); }
    };
    ta.oninput = h.debounce(fromText, 400);
    const sample = h.btn('Load sample data', async () => { ta.value = o.sample || SAMPLE_CSV; await fromText(); const T = await parseCSV(o.sample || SAMPLE_CSV); T.name = 'sample-grades'; onTable(T); });
    return el('div', { class: 'mm-card', style: 'display:grid;gap:10px' }, drop, sheetSel, ta, el('div', { class: 'mm-row' }, sample, el('small', { class: 'mm-muted', style: 'align-self:center' }, 'Your data stays in this browser tab.')));
  }

  /* ============ value helpers & stats ============ */
  const MISSING = /^\s*(|na|n\/a|null|nan|none|-|—|\?)\s*$/i;
  const toNum = v => { if (v == null) return NaN; const s = String(v).trim().replace(/^[$€£¥₹]\s?/, '').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/%$/, ''); if (s === '' || !/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s)) return NaN; return +s; };
  const isDate = v => /\d{1,4}[-\/.]\d{1,2}[-\/.]\d{1,4}/.test(v) && !isNaN(Date.parse(v));
  function colType(vals) {
    const ne = vals.filter(v => !MISSING.test(v)); if (!ne.length) return 'empty';
    const nn = ne.filter(v => isFinite(toNum(v))).length;
    if (nn / ne.length >= 0.9) return ne.every(v => Number.isInteger(toNum(v))) ? 'integer' : 'number';
    if (ne.filter(v => /^(true|false|yes|no|y|n)$/i.test(v.trim())).length === ne.length) return 'boolean';
    if (ne.filter(isDate).length / ne.length >= 0.9) return 'date';
    return 'text';
  }
  const sortNum = a => a.slice().sort((x, y) => x - y);
  const PCT_METHODS = {
    linear: { name: 'Linear interpolation (inclusive, Excel PERCENTILE.INC, R type 7)', rank: (p, n) => (n - 1) * p },
    exclusive: { name: 'Exclusive (Excel PERCENTILE.EXC, R type 6)', rank: (p, n) => (n + 1) * p - 1 },
    nearest: { name: 'Nearest rank', rank: (p, n) => Math.max(0, Math.ceil(p * n) - 1), discrete: true },
    lower: { name: 'Lower value', rank: (p, n) => Math.floor((n - 1) * p), discrete: true },
    higher: { name: 'Higher value', rank: (p, n) => Math.ceil((n - 1) * p), discrete: true },
    midpoint: { name: 'Midpoint of the two neighbours', rank: (p, n) => (n - 1) * p, mid: true },
  };
  function percentile(sorted, p, method = 'linear') {
    const n = sorted.length; if (!n) return { v: NaN };
    const M = PCT_METHODS[method]; let r = M.rank(p, n);
    const clampR = x => Math.min(n - 1, Math.max(0, x));
    if (M.discrete) { r = clampR(r); return { v: sorted[r], r, lo: r, hi: r, f: 0 }; }
    const rr = clampR(r), lo = Math.floor(rr), hi = Math.ceil(rr), f = rr - lo;
    const v = M.mid ? (lo === hi ? sorted[lo] : (sorted[lo] + sorted[hi]) / 2) : sorted[lo] + (sorted[hi] - sorted[lo]) * f;
    return { v, r, rr, lo, hi, f };
  }
  function describe(nums, method = 'linear') {
    const n = nums.length; if (!n) return null;
    const s = sortNum(nums); const sum = nums.reduce((a, b) => a + b, 0), mean = sum / n;
    const ss = nums.reduce((a, b) => a + (b - mean) ** 2, 0);
    const freq = new Map(); nums.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
    let maxF = 0; for (const f of freq.values()) if (f > maxF) maxF = f; const modes = maxF > 1 ? [...freq].filter(([, f]) => f === maxF).map(([v]) => v).sort((a, b) => a - b) : [];
    const median = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const q1 = percentile(s, 0.25, method).v, q3 = percentile(s, 0.75, method).v, iqr = q3 - q1;
    const lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
    const sdP = Math.sqrt(ss / n), sdS = n > 1 ? Math.sqrt(ss / (n - 1)) : NaN;
    const skew = n > 2 && sdS ? (n / ((n - 1) * (n - 2))) * nums.reduce((a, b) => a + ((b - mean) / sdS) ** 3, 0) : NaN;
    return { n, sorted: s, sum, mean, median, modes, maxF, min: s[0], max: s[n - 1], range: s[n - 1] - s[0], ss, varP: ss / n, varS: n > 1 ? ss / (n - 1) : NaN, sdP, sdS, se: sdS / Math.sqrt(n), q1, q3, iqr, lf, uf, outliers: s.filter(v => v < lf || v > uf), skew,
      geo: s[0] > 0 ? Math.exp(nums.reduce((a, b) => a + Math.log(b), 0) / n) : NaN, harm: s[0] > 0 ? n / nums.reduce((a, b) => a + 1 / b, 0) : NaN };
  }
  const parseNumbers = text => (text.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number).filter(isFinite);
  function profile(T, ci) {
    const vals = T.rows.map(r => r[ci] ?? ''); const type = colType(vals);
    const missing = vals.filter(v => MISSING.test(v)).length; const ne = vals.filter(v => !MISSING.test(v));
    const freq = new Map(); ne.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
    const top = [...freq].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const out = { name: T.cols[ci], type, count: vals.length, missing, filled: ne.length, unique: freq.size, top };
    if (type === 'integer' || type === 'number') { out.stats = describe(ne.map(toNum).filter(isFinite)); }
    else { let mn = Infinity, mx = 0; for (const v of ne) { if (v.length < mn) mn = v.length; if (v.length > mx) mx = v.length; } out.minLen = ne.length ? mn : 0; out.maxLen = mx; }
    if (type === 'date') { const ds = ne.map(v => Date.parse(v)).filter(isFinite).sort((a, b) => a - b); out.first = new Date(ds[0]).toISOString().slice(0, 10); out.last = new Date(ds[ds.length - 1]).toISOString().slice(0, 10); }
    return out;
  }
  function profileCard(p, opts = {}) {
    const s = p.stats;
    const rows = [['Type', p.type], ['Filled', `${p.filled} of ${p.count}`], ['Missing', `${p.missing} (${p.count ? round(p.missing / p.count * 100, 1) : 0}%)`], ['Unique', p.unique]];
    if (s) rows.push(['Min', fmt(s.min)], ['Max', fmt(s.max)], ['Mean', fmt(s.mean)], ['Median', fmt(s.median)], ['Std dev (sample)', fmt(s.sdS)], ['Sum', fmt(s.sum)], ['Q1 / Q3', `${fmt(s.q1)} / ${fmt(s.q3)}`], ['Outliers (1.5×IQR)', s.outliers.length ? `${s.outliers.length}: ${s.outliers.slice(0, 6).map(v => fmt(v)).join(', ')}${s.outliers.length > 6 ? '…' : ''}` : 'none']);
    else if (p.type !== 'empty') rows.push(['Length', `${p.minLen} to ${p.maxLen} characters`]);
    if (p.first) rows.push(['Date range', `${p.first} to ${p.last}`]);
    const maxTop = p.top.length ? p.top[0][1] : 1;
    return el('div', { class: 'mm-card', style: 'box-shadow:var(--shadow-s);padding:12px' },
      el('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:baseline' }, el('h3', { class: 'mm-h3', style: 'margin:0;overflow-wrap:anywhere' }, p.name), el('span', { class: 'mm-count' }, p.type)),
      s && s.n > 1 ? el('div', { html: histSVG(s.sorted), style: 'margin:6px 0' }) : null,
      el('table', { class: 'mm-table', style: 'font-size:13px' }, el('tbody', null, rows.map(([k, v]) => el('tr', null, el('td', { class: 'mm-muted' }, k), el('td', null, String(v)))))),
      p.top.length ? el('div', { style: 'margin-top:8px' }, el('small', { class: 'mm-muted', style: 'font-weight:700' }, 'Most common'), p.top.map(([v, c]) => el('div', { class: 'dt-mini' }, el('span', { style: 'width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, v), el('div', { class: 'bar', style: `width:${c / maxTop * 40}%` }), el('small', null, c)))) : null);
  }
  function histSVG(sorted, bins = 16) {
    const mn = sorted[0], mx = sorted[sorted.length - 1]; const W = 260, H = 54; if (mn === mx) return '';
    const b = new Array(bins).fill(0); sorted.forEach(v => b[Math.min(bins - 1, Math.floor((v - mn) / (mx - mn) * bins))]++);
    const top = Math.max(...b), bw = W / bins;
    return `<svg viewBox="0 0 ${W} ${H + 12}" style="width:100%;height:auto"><g fill="#6a4ce2">${b.map((c, i) => `<rect x="${i * bw + 1}" y="${H - c / top * H}" width="${bw - 2}" height="${c / top * H}" rx="1.5"><title>${round(mn + i * (mx - mn) / bins, 3)} to ${round(mn + (i + 1) * (mx - mn) / bins, 3)}: ${c}</title></rect>`).join('')}</g><text x="0" y="${H + 11}" font-size="10" fill="currentColor">${round(mn, 2)}</text><text x="${W}" y="${H + 11}" font-size="10" text-anchor="end" fill="currentColor">${round(mx, 2)}</text></svg>`;
  }

  /* ============ spreadsheet grid ============ */
  function matchFilter(f, v) {
    f = f.trim(); if (!f) return true;
    const low = String(v).toLowerCase();
    let m;
    if (/^!?empty$/i.test(f)) return (f[0] === '!') !== MISSING.test(v);
    if ((m = f.match(/^\/(.+)\/([a-z]*)$/))) { try { return new RegExp(m[1], m[2]).test(v); } catch { return true; } }
    if ((m = f.match(/^(>=|<=|!=|>|<|=)\s*(.+)$/))) {
      const a = toNum(v), b = toNum(m[2]); const numeric = isFinite(b);
      const x = numeric ? a : low, y = numeric ? b : m[2].toLowerCase();
      if (numeric && !isFinite(a)) return m[1] === '!=';
      switch (m[1]) { case '>': return x > y; case '<': return x < y; case '>=': return x >= y; case '<=': return x <= y; case '=': return x === y; case '!=': return x !== y; }
    }
    if (f[0] === '!') return !low.includes(f.slice(1).toLowerCase());
    return low.includes(f.toLowerCase());
  }
  const arrMax = a => { let m = -Infinity; for (const x of a) if (x > m) m = x; return m; }, arrMin = a => { let m = Infinity; for (const x of a) if (x < m) m = x; return m; };
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  /* Virtual-scrolling data grid: only the rows in view (plus a buffer) are in the DOM, so 100,000+ rows scroll smoothly.
     Fixed row height, sticky header, fixed column widths measured from a sample of the data. */
  const GRID_ROW_H = 29, GRID_BUF = 15, GRID_MAX_H = 15e6; // keep the scroll height under browser limits (Firefox ~17.9M px)
  function makeGrid(o) {
    let T = o.table || { cols: [], rows: [] };
    let sorts = [], filters = {}, find = '', view = [], statCol = -1;
    let RH = GRID_ROW_H, headH = 66, widths = null, tbody = null, table = null, rendered = { start: -1, end: -1, n: -1 }, raf = 0;
    const editable = o.editable !== false;
    const changed = () => o.onChange && o.onChange(T);
    const findIn = h.input({ type: 'search', placeholder: '🔍 Find in all cells…', style: 'max-width:260px' });
    const info = el('span', { class: 'mm-muted', style: 'font-weight:600' });
    const wrap = el('div', { class: 'dt-wrap', style: 'overflow-anchor:none' });
    const more = el('div', { style: 'text-align:center;margin-top:6px' });
    const stats = el('div');
    const bar = el('div', { class: 'dt-bar' }, findIn, info);
    const toTop = () => { wrap.scrollTop = 0; };
    if (editable) bar.append(
      h.btn('＋ Row', () => { T.rows.push(T.cols.map(() => '')); filters = {}; render(true); changed(); wrap.scrollTop = wrap.scrollHeight; renderRows(true); }, 'small'),
      h.btn('＋ Column', () => { const n = prompt('Name for the new column:', 'new_column'); if (n == null) return; T.cols.push(uniqueName(T.cols, n.trim() || 'new_column')); T.rows.forEach(r => r.push('')); widths = null; render(true); changed(); }, 'small'),
      h.btn('🗑 Delete shown rows', () => { if (!view.length) return; if (view.length === T.rows.length && !confirm('This deletes every row. Continue?')) return; if (!confirm(`Delete the ${view.length} row(s) shown by the current filter/find?`)) return; const del = new Set(view); T.rows = T.rows.filter((_, i) => !del.has(i)); filters = {}; find = ''; findIn.value = ''; toTop(); render(true); changed(); }, 'small danger'));
    bar.append(h.btn('Clear filters & sort', () => { filters = {}; sorts = []; find = ''; findIn.value = ''; toTop(); render(true); }, 'small'));
    findIn.oninput = h.debounce(() => { find = findIn.value.trim().toLowerCase(); toTop(); render(false); }, 150);
    const compute = () => {
      const fk = Object.keys(filters).filter(k => filters[k]);
      const rows = T.rows; view = [];
      if (!fk.length && !find) { view = new Array(rows.length); for (let i = 0; i < rows.length; i++) view[i] = i; }
      else for (let i = 0; i < rows.length; i++) { const r = rows[i]; if (fk.every(k => matchFilter(filters[k], r[k] ?? '')) && (!find || r.some(v => String(v).toLowerCase().includes(find)))) view.push(i); }
      if (sorts.length) {
        // precompute sort keys once per row (much faster than parsing inside the comparator on big tables)
        const keys = sorts.map(s => { const miss = new Uint8Array(rows.length), nums = new Float64Array(rows.length), strs = new Array(rows.length); let allNum = true; for (const i of view) { const x = rows[i][s.col] ?? ''; strs[i] = x; if (MISSING.test(x)) miss[i] = 1; else { nums[i] = toNum(x); if (!Number.isFinite(nums[i])) allNum = false; } } return { miss, nums, strs, dir: s.dir, allNum }; });
        view.sort((a, b) => { for (const K of keys) { const mx = K.miss[a], my = K.miss[b]; let c; if (mx || my) c = mx === my ? 0 : (mx ? 1 : -1); else { const nx = K.nums[a], ny = K.nums[b]; c = (K.allNum || (Number.isFinite(nx) && Number.isFinite(ny)) ? nx - ny : (K.strs[a] === K.strs[b] ? 0 : collator.compare(K.strs[a], K.strs[b]))) * K.dir; } if (c) return c; } return a - b; });
      }
    };
    const header = () => {
      const tr = el('tr', null, el('th', { class: 'dt-n' }, '#'));
      T.cols.forEach((c, ci) => {
        const si = sorts.findIndex(s => s.col === ci); const arrow = si < 0 ? '⇅' : (sorts[si].dir === 1 ? '▲' : '▼') + (sorts.length > 1 ? si + 1 : '');
        const name = el('span', { class: 'dt-name', title: c + ': click to sort (Shift+click adds a second sort)' + (editable ? '. Double-click to rename.' : '') }, c);
        name.onclick = e => { const cur = sorts.find(s => s.col === ci); if (e.shiftKey) { if (cur) cur.dir === 1 ? (cur.dir = -1) : sorts.splice(sorts.indexOf(cur), 1); else sorts.push({ col: ci, dir: 1 }); } else sorts = cur && sorts.length === 1 ? (cur.dir === 1 ? [{ col: ci, dir: -1 }] : []) : [{ col: ci, dir: 1 }]; toTop(); render(false); };
        if (editable) name.ondblclick = () => { const n = prompt('Rename column:', c); if (n && n.trim() && n !== c) { T.cols[ci] = uniqueName(T.cols.filter((_, j) => j !== ci), n.trim()); render(false); changed(); } };
        tr.append(el('th', null, el('div', { class: 'dt-h' }, name, el('button', { title: 'Sort', onclick: () => name.onclick({}) }, arrow), el('button', { title: 'Column stats', onclick: () => { statCol = statCol === ci ? -1 : ci; drawStats(); } }, '📊'),
          editable ? el('button', { title: 'Delete column', onclick: () => { if (!confirm(`Delete column "${c}"?`)) return; T.cols.splice(ci, 1); T.rows.forEach(r => r.splice(ci, 1)); sorts = []; filters = {}; statCol = -1; widths = null; render(true); changed(); } }, '✕') : null)));
      });
      const fr = el('tr', { class: 'dt-f' }, el('th', { class: 'dt-n' }, '⏷'));
      T.cols.forEach((c, ci) => { const i = el('input', { value: filters[ci] || '', placeholder: 'filter', title: 'Type text to match, or use > < >= <= = != (e.g. >50), !text, empty, !empty, /regex/' }); i.oninput = h.debounce(() => { filters[ci] = i.value; toTop(); render(false, ci); }, 200); fr.append(el('th', null, i)); });
      return el('thead', null, tr, fr);
    };
    // column widths from the header and a sample of rows (fixed layout keeps columns steady while scrolling)
    const measureWidths = () => {
      const ctx = (measureWidths.c || (measureWidths.c = document.createElement('canvas').getContext('2d')));
      const cs = getComputedStyle(wrap); const ff = cs.fontFamily || 'sans-serif';
      const n = T.rows.length, step = Math.max(1, Math.floor(n / 300)), sample = [];
      for (let i = 0; i < Math.min(n, 200); i++) sample.push(T.rows[i]); for (let i = 200; i < n; i += step) sample.push(T.rows[i]);
      ctx.font = `600 14px ${getComputedStyle(document.body).getPropertyValue('--display') || ff}`;
      const hw = T.cols.map(c => ctx.measureText(c).width + (editable ? 72 : 52));
      ctx.font = `13.5px ${ff}`;
      const cw = T.cols.map((_, ci) => { let m = 0; for (const r of sample) { const v = r[ci]; if (v) { const s = String(v); const w = s.length > 60 ? 330 : ctx.measureText(s.split('\n')[0]).width; if (w > m) m = w; } } return m + 20; });
      ctx.font = `12px ${ff}`; const nw = ctx.measureText(String(n || 1)).width + 22;
      widths = [Math.max(36, Math.ceil(nw)), ...T.cols.map((_, ci) => Math.round(Math.min(340, Math.max(86, hw[ci], cw[ci]))))];
    };
    let numCols = [];
    const rowEl = ri => {
      const r = T.rows[ri]; const tr = document.createElement('tr');
      const n = document.createElement('td'); n.className = 'dt-n'; n.textContent = ri + 1; tr.append(n);
      for (let ci = 0; ci < T.cols.length; ci++) {
        const td = document.createElement('td'); const v = r[ci] ?? ''; td.textContent = v;
        if (numCols[ci]) td.className = 'dt-num';
        if (v.length > 40 || v.includes('\n')) td.title = v.length > 600 ? v.slice(0, 600) + '…' : v;
        if (find && String(v).toLowerCase().includes(find)) td.classList.add('dt-hit');
        if (editable) { td.contentEditable = 'plaintext-only'; if (td.contentEditable !== 'plaintext-only') td.contentEditable = 'true'; td.dataset.r = ri; td.dataset.c = ci; }
        tr.append(td);
      }
      return tr;
    };
    const spacer = hh => { const tr = document.createElement('tr'); tr.className = 'dt-sp'; const td = document.createElement('td'); td.colSpan = T.cols.length + 1; td.style.cssText = `height:${hh}px;padding:0;border:0`; tr.append(td); return tr; };
    const geometry = () => {
      const n = view.length, vpH = Math.max(RH, Math.max(wrap.clientHeight, parseFloat(getComputedStyle(wrap).maxHeight) || 560) - headH), realH = n * RH, bodyH = Math.min(realH, GRID_MAX_H);
      const k = realH > bodyH && bodyH > vpH ? (realH - vpH) / (bodyH - vpH) : 1;
      return { n, vpH, realH, bodyH, k };
    };
    const commit = td => { if (!td || !td.dataset || td.dataset.r == null) return; const r = +td.dataset.r, c = +td.dataset.c; const v = td.innerText.replace(/\n$/, ''); if (T.rows[r] && T.rows[r][c] !== v) { T.rows[r][c] = v; changed(); if (statCol === c) drawStats(); } };
    function renderRows(force) {
      if (!tbody) return;
      const G = geometry();
      const st = Math.max(0, Math.min(wrap.scrollTop, Math.max(0, G.bodyH - G.vpH)));
      const vTop = st * G.k, first = Math.floor(vTop / RH);
      const start = Math.max(0, first - GRID_BUF), end = Math.min(G.n, first + Math.ceil(G.vpH / RH) + 1 + GRID_BUF);
      const topPad = Math.max(0, Math.round(st - (vTop - start * RH))), botPad = Math.max(0, Math.round(G.bodyH - topPad - (end - start) * RH));
      if (!force && start === rendered.start && end === rendered.end && G.k === 1) return;
      // keep an edit in progress: save it, and put the caret back if its row is still drawn
      const act = document.activeElement; let refocus = null;
      if (act && tbody.contains(act) && act.dataset.r != null) { commit(act); refocus = [act.dataset.r, act.dataset.c]; }
      const frag = document.createDocumentFragment();
      if (topPad) frag.append(spacer(topPad));
      for (let p = start; p < end; p++) frag.append(rowEl(view[p]));
      if (botPad) frag.append(spacer(botPad));
      tbody.replaceChildren(frag);
      rendered = { start, end, n: G.n };
      if (refocus) { const td = tbody.querySelector(`td[data-r="${refocus[0]}"][data-c="${refocus[1]}"]`); if (td) { td.focus(); const s = getSelection(); s.selectAllChildren(td); s.collapseToEnd(); } }
    }
    const scrollToPos = p => { const G = geometry(); const top = p * RH, cur = wrap.scrollTop * G.k; let v = null; if (top < cur) v = top; else if (top + RH > cur + G.vpH) v = top + RH - G.vpH; if (v != null) { wrap.scrollTop = v / G.k; renderRows(true); } };
    wrap.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderRows(false); }); }, { passive: true });
    wrap.addEventListener('focusin', e => { const td = e.target; if (td.dataset && td.dataset.r != null) td.classList.add('dt-edit'); });
    wrap.addEventListener('focusout', e => { const td = e.target; if (td.dataset && td.dataset.r != null) { commit(td); td.classList.remove('dt-edit'); td.textContent = T.rows[+td.dataset.r]?.[+td.dataset.c] ?? ''; } });
    wrap.addEventListener('keydown', e => {
      const td = e.target; if (!(td.dataset && td.dataset.r != null)) return;
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); const c = td.dataset.c; const p = view.indexOf(+td.dataset.r); td.blur();
        if (p >= 0 && p + 1 < view.length) { scrollToPos(p + 1); const nx = tbody.querySelector(`td[data-r="${view[p + 1]}"][data-c="${c}"]`); if (nx) nx.focus(); }
      } else if (e.key === 'Escape') { td.textContent = T.rows[+td.dataset.r]?.[+td.dataset.c] ?? ''; td.blur(); }
    });
    const drawStats = () => { stats.innerHTML = ''; if (statCol >= 0 && statCol < T.cols.length) { const vt = { cols: T.cols, rows: view.map(i => T.rows[i]) }; stats.append(el('div', { style: 'margin-top:10px;max-width:420px' }, profileCard(profile(vt, statCol)), el('small', { class: 'mm-muted' }, 'Stats cover the rows currently shown.'))); } };
    function render(full, keepFocusCol) {
      compute();
      numCols = T.cols.map((_, ci) => { const t = colType(T.rows.slice(0, 200).map(r => r[ci] ?? '')); return t === 'integer' || t === 'number'; });
      if (full || !widths || widths.length !== T.cols.length + 1) measureWidths();
      const total = widths.reduce((a, b) => a + b, 0);
      tbody = el('tbody');
      table = el('table', { class: 'dt-table dt-v', style: `width:${total}px` }, el('colgroup', null, widths.map(w => el('col', { style: `width:${w}px` }))), header(), tbody);
      const keep = wrap.scrollTop;
      wrap.replaceChildren(table);
      const th = table.tHead; headH = th ? th.offsetHeight || headH : headH;
      wrap.scrollTop = keep;
      rendered = { start: -1, end: -1, n: -1 };
      renderRows(true);
      const first = tbody.querySelector('tr:not(.dt-sp)'); if (first) { const hh = first.getBoundingClientRect().height; if (hh > 4 && Math.abs(hh - RH) > 0.5) { RH = hh; renderRows(true); } }
      if (keepFocusCol != null) { const inp = table.querySelectorAll('.dt-f input')[keepFocusCol]; if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
      info.textContent = `${view.length.toLocaleString()} of ${T.rows.length.toLocaleString()} rows · ${T.cols.length} columns`;
      drawStats();
      o.onView && o.onView();
    }
    const box = el('div', null, bar, wrap, more, stats);
    box.setTable = t => { T = t; sorts = []; filters = {}; find = ''; findIn.value = ''; statCol = -1; widths = null; wrap.scrollTop = 0; render(true); };
    box.table = () => T;
    box.view = () => ({ cols: T.cols.slice(), rows: view.map(i => T.rows[i].slice()), name: T.name });
    box.render = () => render(false);
    // re-measure once the grid is attached and visible (widths and header height need layout)
    if (typeof ResizeObserver === 'function') { let lastW = 0; new ResizeObserver(() => { const w = wrap.clientWidth; if (w && !lastW && T.cols.length) { widths = null; render(false); } lastW = w; }).observe(wrap); }
    render(true);
    return box;
  }
  const uniqueName = (cols, n) => { let x = n, i = 2; while (cols.includes(x)) x = `${n}_${i++}`; return x; };

  /* ============ charts (SVG) ============ */
  const PAL = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  const INK = '#191919', INK2 = '#666666', GRIDC = '#e6e6e6';
  function niceTicks(min, max, count = 5) {
    if (min === max) { min -= 1; max += 1; }
    const span = max - min, step0 = span / count, mag = 10 ** Math.floor(Math.log10(step0)), norm = step0 / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step; const t = [];
    for (let v = lo; v <= hi + step / 2; v += step) t.push(round(v, 10));
    return t;
  }
  const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shortLab = (s, n = 16) => { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const fmtTick = v => Math.abs(v) >= 1e6 ? round(v / 1e6, 2) + 'M' : Math.abs(v) >= 1e4 ? round(v / 1e3, 1) + 'k' : String(round(v, 6));
  function chartSVG(o) {
    const W = o.width || 860, H = o.height || 480, type = o.type;
    const ff = 'font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"';
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${ff}>`;
    if (o.bg !== 'transparent') s += `<rect width="${W}" height="${H}" fill="${o.bg || '#ffffff'}"/>`;
    let top = 24;
    if (o.title) { s += `<text x="${W / 2}" y="30" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">${xe(o.title)}</text>`; top = 50; }
    const series = o.series || [];
    const showLegend = (type === 'pie' || type === 'donut') || series.length > 1;
    if (showLegend && type !== 'pie' && type !== 'donut') {
      let x = 70; const y = top + 4;
      series.forEach((se, i) => { const w = 26 + Math.min(se.name.length, 24) * 7.2; if (x + w > W - 20) return; s += `<rect x="${x}" y="${y - 9}" width="12" height="12" rx="3" fill="${PAL[i % 8]}"/><text x="${x + 17}" y="${y + 1.5}" font-size="13" fill="${INK}">${xe(shortLab(se.name, 24))}</text>`; x += w + 14; });
      top += 26;
    }
    if (type === 'pie' || type === 'donut') {
      let items = o.labels.map((l, i) => [String(l), Math.max(0, +series[0].values[i] || 0)]).filter(x => x[1] > 0);
      items.sort((a, b) => b[1] - a[1]);
      if (items.length > 8) { const rest = items.slice(7).reduce((a, b) => a + b[1], 0); items = items.slice(0, 7).concat([['Other', rest]]); }
      const tot = items.reduce((a, b) => a + b[1], 0) || 1;
      const R = Math.min(W * 0.55, H - top - 30) / 2, cx = 30 + R + 10, cy = top + (H - top) / 2 - 4, ir = type === 'donut' ? R * 0.58 : 0;
      let ang = -Math.PI / 2;
      items.forEach(([l, v], i) => {
        const a2 = ang + v / tot * Math.PI * 2, large = a2 - ang > Math.PI ? 1 : 0;
        const p = (r, a) => `${round(cx + r * Math.cos(a), 2)},${round(cy + r * Math.sin(a), 2)}`;
        const d = items.length === 1 ? (ir ? `M${cx - R},${cy}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0M${cx - ir},${cy}a${ir},${ir} 0 1,1 ${2 * ir},0a${ir},${ir} 0 1,1 ${-2 * ir},0` : `M${cx - R},${cy}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0`)
          : ir ? `M${p(R, ang)}A${R},${R} 0 ${large} 1 ${p(R, a2)}L${p(ir, a2)}A${ir},${ir} 0 ${large} 0 ${p(ir, ang)}Z` : `M${cx},${cy}L${p(R, ang)}A${R},${R} 0 ${large} 1 ${p(R, a2)}Z`;
        s += `<path d="${d}" fill="${PAL[i % 8]}" stroke="#fff" stroke-width="2" fill-rule="evenodd"><title>${xe(l)}: ${round(v, 4)} (${round(v / tot * 100, 1)}%)</title></path>`;
        const mid = (ang + a2) / 2, lr = ir ? (R + ir) / 2 : R * 0.66;
        if (v / tot > 0.045) s += `<text x="${round(cx + lr * Math.cos(mid), 1)}" y="${round(cy + lr * Math.sin(mid) + 4, 1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width="2.5" paint-order="stroke">${round(v / tot * 100, 1)}%</text>`;
        ang = a2;
      });
      if (ir) s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">${fmtTick(round(tot, 2))}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="${INK2}">total</text>`;
      const lx = cx + R + 40; let ly = Math.max(top + 10, cy - items.length * 13);
      items.forEach(([l, v], i) => { s += `<rect x="${lx}" y="${ly - 10}" width="13" height="13" rx="3" fill="${PAL[i % 8]}"/><text x="${lx + 20}" y="${ly + 1}" font-size="13.5" fill="${INK}">${xe(shortLab(l, 28))} <tspan fill="${INK2}">${round(v, 2)} · ${round(v / tot * 100, 1)}%</tspan></text>`; ly += 26; });
      return s + '</svg>';
    }
    const L = 74, Rm = 24, B = o.rotate === false ? 56 : 92, pw = W - L - Rm, ph = H - top - B;
    let xs, xTicks = null;
    let allY = [];
    if (type === 'scatter') series.forEach(se => se.pts.forEach(([, y]) => allY.push(y))); else series.forEach(se => se.values.forEach(v => isFinite(v) && allY.push(+v)));
    if (!allY.length) return s + `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="${INK2}" font-size="15">No numbers to plot</text></svg>`;
    let ymin = arrMin(allY), ymax = arrMax(allY);
    if (type !== 'scatter' && type !== 'line') { ymin = Math.min(0, ymin); ymax = Math.max(0, ymax); }
    const yt = niceTicks(ymin, ymax, 5); const y0 = yt[0], y1 = yt[yt.length - 1];
    const Y = v => top + ph - (v - y0) / (y1 - y0) * ph;
    yt.forEach(t => { s += `<line x1="${L}" x2="${L + pw}" y1="${round(Y(t), 2)}" y2="${round(Y(t), 2)}" stroke="${GRIDC}" stroke-width="1"/><text x="${L - 8}" y="${round(Y(t) + 4, 2)}" text-anchor="end" font-size="12" fill="${INK2}">${fmtTick(t)}</text>`; });
    if (type === 'scatter') {
      const ax = []; series.forEach(se => se.pts.forEach(([x]) => ax.push(x)));
      xTicks = niceTicks(arrMin(ax), arrMax(ax), 6); const x0 = xTicks[0], x1 = xTicks[xTicks.length - 1];
      xs = v => L + (v - x0) / (x1 - x0) * pw;
      xTicks.forEach(t => { s += `<line x1="${round(xs(t), 2)}" x2="${round(xs(t), 2)}" y1="${top}" y2="${top + ph}" stroke="${GRIDC}"/><text x="${round(xs(t), 2)}" y="${top + ph + 18}" text-anchor="middle" font-size="12" fill="${INK2}">${fmtTick(t)}</text>`; });
      series.forEach((se, si) => se.pts.forEach(([x, y, lab]) => { s += `<circle cx="${round(xs(x), 2)}" cy="${round(Y(y), 2)}" r="4.5" fill="${PAL[si % 8]}" fill-opacity=".8" stroke="#fff" stroke-width="1.5"><title>${lab ? xe(lab) + ': ' : ''}(${x}, ${y})</title></circle>`; }));
      if (o.trend && series[0] && series[0].pts.length > 1) {
        const P = series[0].pts, n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n;
        const sxy = P.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0), sxx = P.reduce((a, p) => a + (p[0] - mx) ** 2, 0), syy = P.reduce((a, p) => a + (p[1] - my) ** 2, 0);
        if (sxx) { const m = sxy / sxx, b = my - m * mx, r = sxy / Math.sqrt(sxx * syy); s += `<line x1="${xs(x0)}" y1="${Y(m * x0 + b)}" x2="${xs(x1)}" y2="${Y(m * x1 + b)}" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5" clip-path="url(#pc)"/><text x="${L + pw - 4}" y="${top + 16}" text-anchor="end" font-size="12.5" fill="${INK}">y = ${round(m, 4)}x ${b < 0 ? '−' : '+'} ${round(Math.abs(b), 4)} · r = ${round(r, 3)}</text>`; s = s.replace('<rect width', `<defs><clipPath id="pc"><rect x="${L}" y="${top}" width="${pw}" height="${ph}"/></clipPath></defs><rect width`); }
      }
    } else {
      const labels = o.labels; const n = labels.length;
      const band = pw / Math.max(1, n);
      const xc = i => type === 'bar' ? L + band * (i + 0.5) : L + (n > 1 ? i / (n - 1) * pw : pw / 2);
      const every = Math.max(1, Math.ceil(n / (o.rotate === false ? 12 : 40)));
      const rot = o.rotate !== false && (n > 10 || labels.some(l => String(l).length > 9));
      labels.forEach((l, i) => { if (i % every) return; const x = round(xc(i), 2), y = top + ph + 16; s += rot ? `<text transform="translate(${x},${y}) rotate(-38)" text-anchor="end" font-size="11.5" fill="${INK2}">${xe(shortLab(l, 14))}</text>` : `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="12" fill="${INK2}">${xe(shortLab(l, 14))}</text>`; });
      if (type === 'bar') {
        const k = series.length, gap = 2, inner = Math.max(1, band * 0.78), bw = Math.max(1, (inner - gap * (k - 1)) / k);
        series.forEach((se, si) => se.values.forEach((v, i) => {
          if (!isFinite(v)) return; v = +v; const x = L + band * i + (band - inner) / 2 + si * (bw + gap), ya = Y(Math.max(0, v)), yb = Y(Math.min(0, v)), hgt = Math.max(0.5, yb - ya), r = Math.min(4, bw / 2, hgt);
          const d = v >= 0 ? `M${round(x, 2)},${round(yb, 2)}V${round(ya + r, 2)}q0,${-r} ${r},${-r}h${round(bw - 2 * r, 2)}q${r},0 ${r},${r}V${round(yb, 2)}Z` : `M${round(x, 2)},${round(ya, 2)}V${round(yb - r, 2)}q0,${r} ${r},${r}h${round(bw - 2 * r, 2)}q${r},0 ${r},${-r}V${round(ya, 2)}Z`;
          s += `<path d="${d}" fill="${PAL[si % 8]}"><title>${xe(labels[i])}${k > 1 ? ' · ' + xe(se.name) : ''}: ${round(v, 4)}</title></path>`;
          if (o.values && n * k <= 24) s += `<text x="${round(x + bw / 2, 2)}" y="${round(v >= 0 ? ya - 5 : yb + 14, 2)}" text-anchor="middle" font-size="11" fill="${INK}">${fmtTick(round(v, 2))}</text>`;
        }));
      } else {
        series.forEach((se, si) => {
          const pts = se.values.map((v, i) => isFinite(v) && v !== '' && v != null ? [xc(i), Y(+v), v, i] : null);
          const segs = []; let cur = []; pts.forEach(p => { if (p) cur.push(p); else if (cur.length) { segs.push(cur); cur = []; } }); if (cur.length) segs.push(cur);
          segs.forEach(sg => {
            const d = sg.map((p, j) => (j ? 'L' : 'M') + round(p[0], 2) + ',' + round(p[1], 2)).join('');
            if (type === 'area') s += `<path d="${d}L${round(sg[sg.length - 1][0], 2)},${round(Y(Math.max(y0, 0)), 2)}L${round(sg[0][0], 2)},${round(Y(Math.max(y0, 0)), 2)}Z" fill="${PAL[si % 8]}" fill-opacity="${series.length > 1 ? 0.22 : 0.3}"/>`;
            s += `<path d="${d}" fill="none" stroke="${PAL[si % 8]}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`;
          });
          if (n <= 60) pts.forEach(p => { if (p) s += `<circle cx="${round(p[0], 2)}" cy="${round(p[1], 2)}" r="4" fill="${PAL[si % 8]}" stroke="#fff" stroke-width="1.5"><title>${xe(labels[p[3]])}${series.length > 1 ? ' · ' + xe(se.name) : ''}: ${round(+p[2], 4)}</title></circle>`; });
        });
      }
    }
    s += `<line x1="${L}" x2="${L + pw}" y1="${round(Y(Math.max(y0, Math.min(0, y1))), 2)}" y2="${round(Y(Math.max(y0, Math.min(0, y1))), 2)}" stroke="#9a9a9a" stroke-width="1.2"/>`;
    if (o.xLabel) s += `<text x="${L + pw / 2}" y="${H - 8}" text-anchor="middle" font-size="13.5" font-weight="600" fill="${INK}">${xe(o.xLabel)}</text>`;
    if (o.yLabel) s += `<text transform="translate(18,${top + ph / 2}) rotate(-90)" text-anchor="middle" font-size="13.5" font-weight="600" fill="${INK}">${xe(o.yLabel)}</text>`;
    return s + '</svg>';
  }
  function svgPNG(svg, W, H, scale = 2) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); const img = new Image();
      img.onload = () => { const { c, ctx } = h.canvas(W * scale, H * scale); ctx.drawImage(img, 0, 0, W * scale, H * scale); URL.revokeObjectURL(url); c.toBlob(res, 'image/png'); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not draw the chart')); }; img.src = url;
    });
  }
  function histogram(nums, bins) {
    const s = sortNum(nums); const mn = s[0], mx = s[s.length - 1]; bins = Math.max(1, bins || Math.ceil(Math.log2(s.length) + 1));
    const w = (mx - mn) / bins || 1; const c = new Array(bins).fill(0); s.forEach(v => c[Math.min(bins - 1, Math.floor((v - mn) / w))]++);
    return { labels: c.map((_, i) => `${round(mn + i * w, 2)}–${round(mn + (i + 1) * w, 2)}`), values: c };
  }

  /* ============ JSON parsing with exact positions ============ */
  function jsonError(text) {
    let i = 0; const n = text.length;
    const fail = (msg, at = i) => { const e = new Error(msg); e.pos = at; throw e; };
    const ws = () => { while (i < n && ' \t\n\r'.includes(text[i])) i++; if (text[i] === '/' && (text[i + 1] === '/' || text[i + 1] === '*')) fail('Comments are not allowed in JSON'); };
    const val = () => {
      ws(); const c = text[i];
      if (c === '{') { i++; ws(); if (text[i] === '}') { i++; return; } for (;;) { ws(); if (text[i] === '}') fail('Trailing comma before }'); if (text[i] === "'") fail('Keys must use double quotes, not single quotes'); if (text[i] !== '"') fail(text[i] === undefined ? 'Unexpected end: an object is not closed' : 'Keys must be in double quotes'); str(); ws(); if (text[i] !== ':') fail('Expected : after the key'); i++; val(); ws(); if (text[i] === ',') { i++; continue; } if (text[i] === '}') { i++; return; } fail(text[i] === undefined ? 'Unexpected end: missing }' : 'Expected , or } (missing comma?)'); } }
      if (c === '[') { i++; ws(); if (text[i] === ']') { i++; return; } for (;;) { ws(); if (text[i] === ']') fail('Trailing comma before ]'); val(); ws(); if (text[i] === ',') { i++; continue; } if (text[i] === ']') { i++; return; } fail(text[i] === undefined ? 'Unexpected end: missing ]' : 'Expected , or ] (missing comma?)'); } }
      if (c === '"') return str();
      if (c === "'") fail('Strings must use double quotes, not single quotes');
      if (c === '-' || (c >= '0' && c <= '9')) { const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?/.exec(text.slice(i, i + 400)); if (!m) fail('Invalid number'); i += m[0].length; if (/[\d.]/.test(text[i] || '')) fail('Invalid number (leading zeros are not allowed)'); return; }
      for (const w of ['true', 'false', 'null']) if (text.startsWith(w, i)) { i += w.length; return; }
      if (/^(True|False|None|NaN|Infinity|undefined)/.test(text.slice(i))) fail(`"${text.slice(i).match(/^\w+/)[0]}" is not valid JSON (use true, false or null)`);
      if (c === undefined) fail('Unexpected end of input');
      fail(`Unexpected character "${c}"`);
    };
    const str = () => { i++; while (i < n) { const c = text[i]; if (c === '"') { i++; return; } if (c === '\\') { const e = text[i + 1]; if (!'"\\/bfnrtu'.includes(e)) fail('Invalid escape \\' + e); if (e === 'u' && !/^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) fail('Invalid \\u escape'); i += e === 'u' ? 6 : 2; continue; } if (c === '\n' || c === '\r') fail('Strings cannot contain raw line breaks (use \\n)'); if (c < ' ') fail('Control character inside a string'); i++; } fail('A string is never closed (missing ")'); };
    try { val(); ws(); if (i < n) fail('Extra content after the JSON value'); return null; }
    catch (e) { if (e.pos == null) throw e; const before = text.slice(0, e.pos); const line = before.split('\n').length, col = e.pos - before.lastIndexOf('\n'); return { msg: e.message, pos: e.pos, line, col }; }
  }
  function parseJSON(text) {
    try { return { ok: true, value: JSON.parse(text) }; }
    catch (e) { const err = jsonError(text) || { msg: e.message, pos: 0, line: 1, col: 1 }; return { ok: false, err }; }
  }
  function errSnippet(text, err) {
    const lines = text.split('\n'); const L = err.line - 1; const out = [];
    for (let k = Math.max(0, L - 2); k <= Math.min(lines.length - 1, L + 1); k++) { out.push(String(k + 1).padStart(5) + ' | ' + lines[k]); if (k === L) out.push(' '.repeat(5) + ' | ' + ' '.repeat(Math.max(0, err.col - 1)) + '^ ' + err.msg); }
    return out.join('\n');
  }
  const pathKey = (base, k) => typeof k === 'number' ? `${base}[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `${base}.${k}` : `${base}[${JSON.stringify(k)}]`;
  /** collapsible JSON tree */
  function jsonTree(o = {}) {
    let data, open = new Set(['$']), hits = new Set(), q = '';
    const box = el('div', { class: 'dt-tree' });
    const crumb = el('code', { class: 'mm-muted', style: 'font-size:12px' }, 'Click a key to copy its path');
    const prim = v => v === null ? el('span', { class: 'z' }, 'null') : typeof v === 'string' ? el('span', { class: 's' }, JSON.stringify(v.length > 300 ? v.slice(0, 300) + '…' : v)) : typeof v === 'number' ? el('span', { class: 'n' }, String(v)) : el('span', { class: 'b' }, String(v));
    // Virtualized: open nodes are flattened into light row descriptors, and only the rows in view become DOM elements.
    const TREE_RH = 21; let flat = [], raf = 0;
    const visit = (k, v, path, depth) => {
      if (!(v && typeof v === 'object')) { flat.push({ t: 'p', k, v, path, depth }); return; }
      const arr = Array.isArray(v), keys = arr ? null : Object.keys(v), len = arr ? v.length : keys.length, isOpen = open.has(path);
      flat.push({ t: 'o', k, v, path, depth, arr, len, isOpen });
      if (isOpen) { for (let i = 0; i < len; i++) { const kk = arr ? i : keys[i]; visit(kk, v[kk], pathKey(path, kk), depth + 1); } flat.push({ t: 'c', depth, arr }); }
    };
    const rowOf = d => {
      const pad = 'padding-left:' + d.depth * 16 + 'px';
      if (d.t === 'c') return el('div', { class: 'row z', style: 'padding-left:' + (d.depth * 16 + 16) + 'px' }, d.arr ? ']' : '}');
      const k = d.k, path = d.path;
      const keyEl = k == null ? null : el('span', { class: 'k' + (q && hits.has(path) && String(k).toLowerCase().includes(q) ? ' hit' : ''), title: path, onclick: () => { h.copy(path); crumb.textContent = path; } }, typeof k === 'number' ? k : JSON.stringify(k));
      if (d.t === 'p') { const p = prim(d.v); if (q && hits.has(path) && String(d.v).toLowerCase().includes(q)) p.classList.add('hit'); return el('div', { class: 'row', style: pad }, el('span', { class: 't' }), keyEl, keyEl ? ': ' : '', p); }
      const tog = el('span', { class: 't', onclick: () => { d.isOpen ? open.delete(path) : open.add(path); draw(); } }, d.len ? (d.isOpen ? '▾' : '▸') : ' ');
      return el('div', { class: 'row', style: pad }, tog, keyEl, keyEl ? ': ' : '', el('span', { class: 'z' }, d.arr ? `[${d.isOpen ? '' : ` ${d.len} item${d.len === 1 ? '' : 's'} `}` : `{${d.isOpen ? '' : ` ${d.len} key${d.len === 1 ? '' : 's'} `}`), d.isOpen ? '' : el('span', { class: 'z' }, d.arr ? ']' : '}'));
    };
    const MAXH = 15e6;
    const paint = () => {
      const n = flat.length, vp = box.clientHeight || 600, realH = n * TREE_RH, bodyH = Math.min(realH, MAXH);
      const k = realH > bodyH && bodyH > vp ? (realH - vp) / (bodyH - vp) : 1;
      const st = Math.max(0, Math.min(box.scrollTop, Math.max(0, bodyH - vp))), vTop = st * k, first = Math.floor(vTop / TREE_RH);
      const start = Math.max(0, first - 20), end = Math.min(n, first + Math.ceil(vp / TREE_RH) + 21);
      const top = Math.max(0, Math.round(st - (vTop - start * TREE_RH))), bot = Math.max(0, Math.round(bodyH - top - (end - start) * TREE_RH));
      const frag = document.createDocumentFragment();
      if (top) frag.append(el('div', { style: `height:${top}px` }));
      for (let i = start; i < end; i++) frag.append(rowOf(flat[i]));
      if (bot) frag.append(el('div', { style: `height:${bot}px` }));
      box.replaceChildren(frag);
    };
    box.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); }, { passive: true });
    const draw = (scrollToFirstHit) => {
      if (data === undefined) { flat = []; box.replaceChildren(el('span', { class: 'z' }, 'Nothing to show yet.')); return; }
      flat = []; visit(null, data, '$', 0);
      if (scrollToFirstHit && hits.size) { const i = flat.findIndex(d => d.path && hits.has(d.path)); if (i >= 0) box.scrollTop = Math.max(0, (i - 3) * TREE_RH); }
      paint();
    };
    const walk = (v, path, fn) => { fn(v, path); if (v && typeof v === 'object') (Array.isArray(v) ? v.map((_, i) => i) : Object.keys(v)).forEach(k => walk(v[k], pathKey(path, k), fn)); };
    const search = el('input', { class: 'mm-input', type: 'search', placeholder: '🔍 Search keys and values…', style: 'max-width:280px' });
    const found = el('span', { class: 'mm-muted' });
    search.oninput = h.debounce(() => {
      q = search.value.trim().toLowerCase(); hits = new Set(); if (!q || data === undefined) { found.textContent = ''; draw(); return; }
      let count = 0; open = new Set(['$']);
      walk(data, '$', (v, p) => { const last = p.match(/(?:\.([A-Za-z_$][\w$]*)|\[("(?:[^"\\]|\\.)*")\])$/); const key = last ? (last[1] || JSON.parse(last[2])) : ''; if (String(key).toLowerCase().includes(q) || ((v === null || typeof v !== 'object') && String(v).toLowerCase().includes(q))) { count++; if (count <= 300) { hits.add(p); let a = p; while (a !== '$') { a = a.replace(/(\.[A-Za-z_$][\w$]*|\[[^\[\]]*\]|\["(?:[^"\\]|\\.)*"\])$/, ''); open.add(a); } } } });
      found.textContent = count ? `${count} match${count === 1 ? '' : 'es'}${count > 300 ? ' (first 300 shown)' : ''}` : 'No matches'; draw(true);
    }, 250);
    const expandAll = (max = 6) => { open = new Set(); let n = 0; walk(data, '$', (v, p) => { if (v && typeof v === 'object' && n++ < 20000 && (p.match(/[.\[]/g) || []).length < max) open.add(p); }); draw(); };
    const wrap = el('div', { style: 'display:grid;gap:8px' }, el('div', { class: 'mm-row', style: 'align-items:center' }, search, found, h.btn('Expand all', () => expandAll(), 'small'), h.btn('Collapse all', () => { open = new Set(['$']); draw(); }, 'small')), box, crumb);
    wrap.set = v => { data = v; open = new Set(['$']); if (v && typeof v === 'object') { const ks = Array.isArray(v) ? v.map((_, i) => i) : Object.keys(v); if (ks.length <= 50) ks.forEach(k => open.add(pathKey('$', k))); } hits = new Set(); q = ''; search.value = ''; found.textContent = ''; box.scrollTop = 0; draw(); };
    draw();
    return wrap;
  }
  function jsonStats(v) { let keys = 0, depth = 0, nodes = 0; const w = (x, d) => { nodes++; depth = Math.max(depth, d); if (x && typeof x === 'object') { if (!Array.isArray(x)) keys += Object.keys(x).length; Object.values(x).forEach(y => w(y, d + 1)); } }; w(v, 0); return { keys, depth, nodes }; }
  const sortKeys = v => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : v;

  /* ============ chart builder (shared by studio and csv-chart) ============ */
  function chartBuilder(getT) {
    const st = { type: 'bar', x: 0, ys: [], agg: 'sum', sort: 'none', top: 30, title: '', xLabel: '', yLabel: '', bins: 10, values: false, trend: true, w: 860, hgt: 480 };
    const out = el('div', { class: 'dt-chart' });
    const ctl = el('div', { style: 'display:grid;gap:10px' });
    const note = el('div');
    let svg = '';
    const build = () => {
      const T = getT(); ctl.innerHTML = ''; if (!T || !T.cols.length) { out.innerHTML = ''; return; }
      const types = T.cols.map((_, i) => colType(T.rows.map(r => r[i] ?? '')));
      const numIdx = types.map((t, i) => (t === 'integer' || t === 'number') ? i : -1).filter(i => i >= 0);
      if (st.x >= T.cols.length) st.x = 0;
      st.ys = st.ys.filter(i => i < T.cols.length);
      if (!st.ys.length && numIdx.length) st.ys = [numIdx.find(i => i !== st.x) ?? numIdx[0]];
      const colOpts = T.cols.map((c, i) => [i, c]);
      const sel = (key, label, opts) => { const s = h.select(opts, st[key]); s.onchange = () => { st[key] = isNaN(+s.value) ? s.value : +s.value; build(); }; return h.field(label, s); };
      const txt = (key, label) => { const i = h.input({ value: st[key] }); i.oninput = h.debounce(() => { st[key] = i.value; draw(); }, 200); return h.field(label, i); };
      const ys = el('div', { class: 'mm-row', style: 'gap:4px 12px' }, T.cols.map((c, i) => { const ck = h.check(c, st.ys.includes(i)); ck.input.onchange = () => { st.ys = ck.input.checked ? [...st.ys, i] : st.ys.filter(j => j !== i); draw(); }; return ck; }));
      const isHist = st.type === 'histogram', isPie = st.type === 'pie' || st.type === 'donut', isSc = st.type === 'scatter';
      ctl.append(el('div', { class: 'mm-row' }, sel('type', 'Chart type', [['bar', 'Bar'], ['line', 'Line'], ['area', 'Area'], ['pie', 'Pie'], ['donut', 'Donut'], ['scatter', 'Scatter'], ['histogram', 'Histogram']]),
        isHist ? null : sel('x', isSc ? 'X axis (numbers)' : 'Labels / categories (X)', colOpts),
        isHist ? sel('x', 'Column to bin', colOpts) : null,
        isHist ? (() => { const n = h.num({ value: st.bins, min: 1, max: 100 }); n.oninput = () => { st.bins = +n.value || 10; draw(); }; return h.field('Bins', n); })() : null,
        (isHist || isSc) ? null : sel('agg', 'Combine rows with the same label', [['sum', 'Sum'], ['avg', 'Average'], ['count', 'Count rows'], ['min', 'Minimum'], ['max', 'Maximum'], ['none', 'Don’t combine (one point per row)']])),
        isHist ? null : el('div', null, el('span', { class: 'mm-label' }, isPie ? 'Value column (first ticked is used)' : isSc ? 'Y columns (numbers)' : 'Value columns (Y)'), ys),
        el('div', { class: 'mm-row' }, (isHist || isSc) ? null : sel('sort', 'Order', [['none', 'As in data'], ['desc', 'Largest first'], ['asc', 'Smallest first'], ['label', 'By label A→Z']]), (isHist || isSc) ? null : (() => { const n = h.num({ value: st.top, min: 1 }); n.oninput = () => { st.top = +n.value || 30; draw(); }; return h.field('Max categories', n); })(),
          txt('title', 'Chart title'), isPie ? null : txt('xLabel', 'X axis label'), isPie ? null : txt('yLabel', 'Y axis label')),
        el('div', { class: 'mm-row' }, st.type === 'bar' ? (() => { const c = h.check('Show values on bars', st.values); c.input.onchange = () => { st.values = c.input.checked; draw(); }; return c; })() : null, isSc ? (() => { const c = h.check('Trend line (first series)', st.trend); c.input.onchange = () => { st.trend = c.input.checked; draw(); }; return c; })() : null,
          (() => { const s = h.select([['860x480', 'Wide 860×480'], ['640x480', 'Standard 640×480'], ['800x800', 'Square 800×800'], ['1200x630', 'Slide 1200×630']], `${st.w}x${st.hgt}`); s.onchange = () => { [st.w, st.hgt] = s.value.split('x').map(Number); draw(); }; return h.field('Size', s); })()));
      draw();
    };
    const draw = () => {
      const T = getT(); if (!T || !T.cols.length) return; note.innerHTML = '';
      let o = { type: st.type, title: st.title, xLabel: st.xLabel, yLabel: st.yLabel, values: st.values, trend: st.trend, width: st.w, height: st.hgt };
      if (st.type === 'histogram') {
        const nums = T.rows.map(r => toNum(r[st.x])).filter(isFinite); if (nums.length < 2) { out.innerHTML = ''; note.append(h.note('Pick a column with numbers to make a histogram.', 'warn')); return; }
        const hg = histogram(nums, st.bins); Object.assign(o, { type: 'bar', labels: hg.labels, series: [{ name: 'Count', values: hg.values }], yLabel: st.yLabel || 'Count', xLabel: st.xLabel || T.cols[st.x] });
      } else if (st.type === 'scatter') {
        const ys = st.ys.filter(i => i !== st.x);
        o.series = ys.map(yi => ({ name: T.cols[yi], pts: T.rows.map(r => [toNum(r[st.x]), toNum(r[yi])]).filter(p => isFinite(p[0]) && isFinite(p[1])) })).filter(s => s.pts.length);
        if (!o.series.length) { out.innerHTML = ''; note.append(h.note('Scatter needs number columns for both X and Y.', 'warn')); return; }
        o.xLabel = o.xLabel || T.cols[st.x]; if (o.series.length === 1) o.yLabel = o.yLabel || o.series[0].name;
        if (o.series.length > 3) note.append(h.note('Tip: scatter charts read best with three series or fewer.', 'warn'));
      } else {
        let ys = st.ys.slice(); if (!ys.length && st.agg !== 'count') { out.innerHTML = ''; note.append(h.note('Tick at least one value column.', 'warn')); return; }
        if (st.type === 'pie' || st.type === 'donut') ys = ys.slice(0, 1);
        let labels, series;
        if (st.agg === 'none') { labels = T.rows.map(r => r[st.x]); series = ys.map(yi => ({ name: T.cols[yi], values: T.rows.map(r => toNum(r[yi])) })); }
        else {
          const groups = new Map(); T.rows.forEach(r => { const k = r[st.x] === '' ? '(blank)' : r[st.x]; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
          labels = [...groups.keys()];
          const ag = (rows, yi) => { const v = rows.map(r => toNum(r[yi])).filter(isFinite); switch (st.agg) { case 'sum': return v.reduce((a, b) => a + b, 0); case 'avg': return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; case 'count': return rows.length; case 'min': return v.length ? arrMin(v) : NaN; case 'max': return v.length ? arrMax(v) : NaN; } };
          if (st.agg === 'count') ys = [ys[0] ?? 0];
          series = ys.map(yi => ({ name: st.agg === 'count' ? 'Rows' : `${T.cols[yi]} (${{ sum: 'sum', avg: 'average', min: 'min', max: 'max' }[st.agg]})`, values: labels.map(l => ag(groups.get(l), yi)) }));
        }
        let idx = labels.map((_, i) => i);
        if (st.sort === 'desc') idx.sort((a, b) => (series[0].values[b] || 0) - (series[0].values[a] || 0));
        if (st.sort === 'asc') idx.sort((a, b) => (series[0].values[a] || 0) - (series[0].values[b] || 0));
        if (st.sort === 'label') idx.sort((a, b) => collator.compare(String(labels[a]), String(labels[b])));
        if (idx.length > st.top) note.append(h.note(`Showing ${st.top} of ${idx.length} categories. Raise "Max categories" to see more.`, 'warn'));
        idx = idx.slice(0, st.top);
        o.labels = idx.map(i => labels[i]); o.series = series.map(s => ({ name: s.name, values: idx.map(i => s.values[i]) }));
        if (o.series.length > 8) { o.series = o.series.slice(0, 8); note.append(h.note('Only the first 8 value columns are drawn so colors stay distinct.', 'warn')); }
        if (st.type !== 'pie' && st.type !== 'donut') { o.xLabel = o.xLabel || T.cols[st.x]; if (o.series.length === 1) o.yLabel = o.yLabel || o.series[0].name; }
      }
      svg = chartSVG(o); out.innerHTML = svg;
    };
    const base = () => (getT()?.name || 'chart') + '-' + st.type;
    const box = el('div', { style: 'display:grid;gap:12px' }, h.card(ctl), note, out, el('div', { class: 'mm-row' }, h.btn('Download PNG', e => h.busy(e.currentTarget, async () => h.download(await svgPNG(svg, st.w, st.hgt), base() + '.png')), 'primary'), h.btn('Download SVG', () => h.download(svg, base() + '.svg', 'image/svg+xml')), h.btn('Copy SVG code', () => h.copy(svg))),
      el('small', { class: 'mm-muted' }, 'Hover a bar, slice or dot to see its exact value.'));
    box.refresh = build;
    return box;
  }

  /* ============ data operations (shared) ============ */
  const OPS = {
    trim: T => (T.cols = T.cols.map(c => c.trim()), T.rows = T.rows.map(r => r.map(v => v.trim())), T),
    collapse: T => (T.rows = T.rows.map(r => r.map(v => v.replace(/[ \t]{2,}/g, ' '))), T),
    emptyRows: T => (T.rows = T.rows.filter(r => r.some(v => v.trim() !== '')), T),
    emptyCols: T => { const keep = T.cols.map((_, i) => T.rows.some(r => (r[i] ?? '').trim() !== '')); T.cols = T.cols.filter((_, i) => keep[i]); T.rows = T.rows.map(r => r.filter((_, i) => keep[i])); return T; },
    dedupe: (T, keys, o = {}) => { const seen = new Set(); const k = r => (keys && keys.length ? keys : T.cols.map((_, i) => i)).map(i => { let v = r[i] ?? ''; if (o.trim) v = v.trim(); if (o.icase) v = v.toLowerCase(); return v; }).join('\u0001'); T.rows = T.rows.filter(r => { const x = k(r); if (seen.has(x)) return false; seen.add(x); return true; }); return T; },
  };
  const headerCase = (c, mode) => mode === 'snake' ? c.trim().replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'column' : mode === 'lower' ? c.toLowerCase() : mode === 'upper' ? c.toUpperCase() : mode === 'title' ? c.replace(/[_-]+/g, ' ').toLowerCase().replace(/\b\w/g, m => m.toUpperCase()) : mode === 'camel' ? c.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, ch) => ch.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '') : c;
  const textCase = (v, mode) => mode === 'upper' ? v.toUpperCase() : mode === 'lower' ? v.toLowerCase() : mode === 'title' ? v.toLowerCase().replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toUpperCase()) : mode === 'sentence' ? v.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, m => m.toUpperCase()) : v;
  function splitCol(T, ci, o) {
    const re = o.regex ? (() => { try { return new RegExp(o.delim, 'g'); } catch { return null; } })() : null;
    const parts = T.rows.map(r => { const v = r[ci] ?? ''; let p = re ? v.split(re) : v.split(o.delim === '\\t' ? '\t' : o.delim); if (o.max > 0 && p.length > o.max) p = [...p.slice(0, o.max - 1), p.slice(o.max - 1).join(re ? ' ' : o.delim)]; return o.trim ? p.map(x => x.trim()) : p; });
    const n = Math.max(1, ...parts.map(p => p.length));
    const names = Array.from({ length: n }, (_, i) => uniqueName(T.cols, (o.names && o.names[i]) || `${T.cols[ci]}_${i + 1}`));
    const cols = T.cols.slice(); const at = o.keep ? ci + 1 : ci;
    if (!o.keep) cols.splice(ci, 1);
    cols.splice(at, 0, ...names);
    const rows = T.rows.map((r, ri) => { const x = r.slice(); if (!o.keep) x.splice(ci, 1); x.splice(at, 0, ...Array.from({ length: n }, (_, i) => parts[ri][i] ?? '')); return x; });
    return { cols, rows, name: T.name, made: n };
  }
  function tableView(T, max = 100) { return h.table(T.cols, T.rows.slice(0, max)); }
  function previewBox() { const b = el('div', { style: 'display:grid;gap:8px' }); b.show = (T, msg) => { b.innerHTML = ''; if (msg) b.append(msg); b.append(tableView(T), T.rows.length > 100 ? el('small', { class: 'mm-muted' }, `Previewing 100 of ${T.rows.length} rows. Downloads include everything.`) : ''); }; return b; }

  /* ============ CSV Studio ============ */
  MM.tool('csv-studio', (root) => {
    styled(root);
    let T = null, original = null;
    const getT = () => T;
    const tabsBar = el('div', { class: 'dt-tabs' }); const panes = el('div');
    const grid = makeGrid({ table: { cols: [], rows: [] }, onChange: t => { T = t; } });
    const prof = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px' });
    const chart = chartBuilder(() => grid.view());
    // clean pane
    const cleanOut = el('div');
    const cleanBtn = (label, fn) => h.btn(label, () => { if (!T) return; const before = T.rows.length; fn(T); grid.setTable(T); cleanOut.innerHTML = ''; cleanOut.append(h.note(`${label}: ${before} → ${T.rows.length} rows.`, 'ok')); });
    const fr = { find: h.input({ placeholder: 'Find' }), rep: h.input({ placeholder: 'Replace with' }), col: el('div'), re: h.check('Regex', false), ic: h.check('Ignore case', true) };
    const groupBox = el('div'); const groupOut = el('div');
    const panesMap = {
      Grid: el('div', null, grid, el('small', { class: 'mm-muted' }, 'Click a cell to edit. Click a header to sort (Shift+click for a second sort), double-click to rename. Filters accept text, >10, <=5, !=x, !text, empty, /regex/.')),
      Profile: prof,
      Clean: el('div', { style: 'display:grid;gap:12px' }, h.card(el('div', { class: 'mm-row' },
        cleanBtn('Trim spaces', OPS.trim), cleanBtn('Collapse double spaces', OPS.collapse), cleanBtn('Remove empty rows', OPS.emptyRows), cleanBtn('Remove empty columns', OPS.emptyCols), cleanBtn('Remove duplicate rows', t => OPS.dedupe(t)),
        cleanBtn('snake_case headers', t => { t.cols = t.cols.map(c => headerCase(c, 'snake')); }), h.btn('↩ Undo all changes', () => { if (original) { T = clone(original); grid.setTable(T); cleanOut.innerHTML = ''; cleanOut.append(h.note('Back to the data as it was loaded.', 'ok')); } }, 'danger'))),
        h.section('Find & replace', el('div', { class: 'mm-row' }, h.field('Find', fr.find), h.field('Replace', fr.rep), fr.col, fr.re, fr.ic, h.btn('Replace all', () => {
          if (!T || !fr.find.value) return; let n = 0; const ci = +fr.col.querySelector('select').value; let re;
          try { re = fr.re.input.checked ? new RegExp(fr.find.value, 'g' + (fr.ic.input.checked ? 'i' : '')) : new RegExp(fr.find.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g' + (fr.ic.input.checked ? 'i' : '')); } catch (e) { return h.toast('Bad regex: ' + e.message, 'err'); }
          T.rows.forEach(r => r.forEach((v, i) => { if (ci >= 0 && i !== ci) return; const nv = v.replace(re, () => { n++; return fr.rep.value; }); r[i] = fr.re.input.checked ? v.replace(re, fr.rep.value) : nv; }));
          grid.setTable(T); h.toast(`${n} replacement${n === 1 ? '' : 's'} made`);
        }, 'primary'))), cleanOut),
      Chart: chart,
      Summarize: el('div', { style: 'display:grid;gap:12px' }, h.card(groupBox), groupOut),
      Export: h.card(exportBar(() => grid.view(), () => (T?.name || 'data') + '-edited'), el('p', { class: 'mm-muted' }, 'Downloads contain the rows currently shown in the Grid tab (after your filters and sorting).')),
    };
    let cur = 'Grid';
    const show = k => {
      cur = k; tabsBar.querySelectorAll('button').forEach(b => b.classList.toggle('primary', b.dataset.k === k)); panes.innerHTML = ''; panes.append(panesMap[k]);
      if (!T) return;
      if (k === 'Profile') { prof.innerHTML = ''; const V = grid.view(); V.cols.forEach((_, i) => prof.append(profileCard(profile(V, i)))); }
      if (k === 'Chart') chart.refresh();
      if (k === 'Clean') { fr.col.innerHTML = ''; fr.col.append(h.field('In column', h.select([[-1, 'All columns'], ...T.cols.map((c, i) => [i, c])], -1))); }
      if (k === 'Summarize') drawGroup();
    };
    const g = { by: 0, val: -1, fn: 'count' };
    const drawGroup = () => {
      groupBox.innerHTML = ''; const V = grid.view(); if (!V.cols.length) return;
      if (g.by >= V.cols.length) g.by = 0;
      const s1 = h.select(V.cols.map((c, i) => [i, c]), g.by), s2 = h.select([[-1, '(none)'], ...V.cols.map((c, i) => [i, c])], g.val), s3 = h.select([['count', 'Count'], ['sum', 'Sum'], ['avg', 'Average'], ['min', 'Min'], ['max', 'Max'], ['distinct', 'Distinct values']], g.fn);
      [s1, s2, s3].forEach(s => (s.onchange = () => { g.by = +s1.value; g.val = +s2.value; g.fn = s3.value; drawGroup(); }));
      groupBox.append(el('div', { class: 'mm-row' }, h.field('Group rows by', s1), h.field('Calculate', s3), h.field('Of column', s2)));
      const groups = new Map(); V.rows.forEach(r => { const k = r[g.by]; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
      const calc = rows => { if (g.fn === 'count') return rows.length; const vals = rows.map(r => r[g.val] ?? ''); if (g.fn === 'distinct') return new Set(vals).size; const n = vals.map(toNum).filter(isFinite); if (!n.length) return ''; return round(g.fn === 'sum' ? n.reduce((a, b) => a + b, 0) : g.fn === 'avg' ? n.reduce((a, b) => a + b, 0) / n.length : g.fn === 'min' ? arrMin(n) : arrMax(n), 4); };
      const res = { cols: [V.cols[g.by], g.fn === 'count' ? 'count' : `${g.fn}_${V.cols[g.val] ?? ''}`], rows: [...groups].map(([k, rows]) => [k, String(calc(rows))]).sort((a, b) => (+b[1] || 0) - (+a[1] || 0)), name: (T.name || 'data') + '-summary' };
      groupOut.innerHTML = ''; groupOut.append(tableView(res, 500), exportBar(() => res, () => res.name));
    };
    Object.keys(panesMap).forEach(k => { const b = h.btn(k, () => show(k)); b.dataset.k = k; tabsBar.append(b); });
    const work = el('div', { style: 'display:none;flex-direction:column;gap:12px' }, tabsBar, panes);
    root.append(dataInput(t => { T = t; original = clone(t); grid.setTable(T); work.style.display = 'flex'; show(cur); }), work);
  });

  /* ============ JSON Studio ============ */
  const SAMPLE_JSON = JSON.stringify({ school: 'Magic High', year: 2026, active: true, address: { street: '12 Wand Way', city: 'Springfield', zip: '01101' }, teachers: [{ name: 'Mr. Morris', subjects: ['Business', 'Tech'], room: 101 }, { name: 'Ms. Rivera', subjects: ['Math'], room: 204 }], clubs: null }, null, 2);
  MM.tool('json-studio', (root) => {
    styled(root);
    const ed = h.textarea({ rows: 22, value: SAMPLE_JSON, style: 'min-height:420px' });
    const status = el('div'); const tree = jsonTree(); const st = h.stats([]);
    let val;
    const check = () => {
      const t = ed.value; status.innerHTML = '';
      if (!t.trim()) { status.append(h.note('Paste or type some JSON.')); return null; }
      const r = parseJSON(t);
      if (r.ok) { val = r.value; const s = jsonStats(val); status.append(h.note('✅ Valid JSON', 'ok')); st.set([['Size', h.fmtBytes(new Blob([t]).size)], ['Keys', s.keys], ['Values', s.nodes], ['Depth', s.depth], ['Top level', Array.isArray(val) ? `array (${val.length})` : val === null ? 'null' : typeof val]]); tree.set(val); return r; }
      status.append(h.note(`❌ Line ${r.err.line}, column ${r.err.col}: ${r.err.msg}`, 'err'), h.out({ class: 'mm-out mm-mono', text: errSnippet(t, r.err) }), h.btn('Jump to error', () => { ed.focus(); ed.setSelectionRange(r.err.pos, r.err.pos + 1); const lh = parseFloat(getComputedStyle(ed).lineHeight) || 20; ed.scrollTop = (r.err.line - 3) * lh; }, 'small'));
      return null;
    };
    ed.oninput = h.debounce(check, 300);
    const indent = h.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs']], '2');
    const ind = () => indent.value === 'tab' ? '\t' : +indent.value;
    const act = fn => () => { const r = check(); if (!r) return h.toast('Fix the JSON error first', 'err'); ed.value = fn(r.value); check(); };
    const conv = el('div');
    const convert = async kind => {
      const r = check(); if (!r) return h.toast('Fix the JSON error first', 'err'); conv.innerHTML = '';
      let text, file;
      if (kind === 'csv') { const T = jsonToTable(r.value); text = toCSV(T); file = 'data.csv'; }
      if (kind === 'yaml') { const Y = await h.vendor('yaml'); text = Y.dump(r.value, { lineWidth: 120 }); file = 'data.yaml'; }
      if (kind === 'xml') { const x = (k, v, d) => { const tag = String(k).replace(/[^\w.-]/g, '_').replace(/^(\d)/, '_$1') || 'item'; const p = '  '.repeat(d); if (Array.isArray(v)) return v.map(i => x(tag, i, d)).join(''); if (v && typeof v === 'object') return `${p}<${tag}>\n${Object.entries(v).map(([a, b]) => x(a, b, d + 1)).join('')}${p}</${tag}>\n`; return `${p}<${tag}>${v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</${tag}>\n`; }; text = '<?xml version="1.0" encoding="UTF-8"?>\n' + x('root', Array.isArray(r.value) ? { item: r.value } : r.value, 0); file = 'data.xml'; }
      if (kind === 'ts') { const names = new Set(); const iface = (name, v) => { const out = []; const ty = (k, x) => x === null ? 'null' : Array.isArray(x) ? (x.length ? `${ty(k, x[0])}[]` : 'unknown[]') : typeof x === 'object' ? (out.push(iface(cap(k), x)), cap(k)) : typeof x; const cap = s => { let n = String(s).replace(/(^|[^a-zA-Z0-9])([a-zA-Z0-9])/g, (_, a, b) => b.toUpperCase()).replace(/^\d/, '_$&') || 'Item'; while (names.has(n)) n += '2'; return n; }; names.add(name); const body = Object.entries(v).map(([k, x]) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${ty(k, x)};`).join('\n'); return out.join('\n\n') + (out.length ? '\n\n' : '') + `interface ${name} {\n${body}\n}`; }; const v0 = Array.isArray(r.value) ? r.value[0] : r.value; text = v0 && typeof v0 === 'object' ? iface('Root', v0) : `type Root = ${typeof v0};`; file = 'types.ts'; }
      conv.append(el('div', { class: 'mm-card' }, el('div', { class: 'mm-row', style: 'margin-bottom:8px' }, el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Converted: ' + file), h.copyBtn(text), h.btn('Download', () => h.download(text, file), 'primary')), h.out({ class: 'mm-out mm-mono', text })));
    };
    root.append(
      h.card(el('div', { class: 'mm-row' }, h.field('Indent', indent), h.btn('✨ Format', act(v => JSON.stringify(v, null, ind())), 'primary'), h.btn('Minify', act(v => JSON.stringify(v))), h.btn('Sort keys', act(v => JSON.stringify(sortKeys(v), null, ind()))),
        h.btn('Copy', () => h.copy(ed.value)), h.btn('Download', () => h.download(ed.value, 'data.json', 'application/json')),
        (() => { const d = h.drop({ accept: '.json,application/json,.txt,.geojson', label: 'Open a .json file', onFiles: async ([f]) => { ed.value = await f.text(); check(); } }); d.style.padding = '8px 14px'; d.querySelector('.mm-drop-icon').remove(); return d; })())),
      h.grid(el('div', { style: 'display:grid;gap:8px;align-content:start' }, ed, status, st), h.section('Tree', tree)),
      h.section('Convert to', el('div', { class: 'mm-row' }, h.btn('CSV', () => convert('csv')), h.btn('YAML', () => convert('yaml')), h.btn('XML', () => convert('xml')), h.btn('TypeScript types', () => convert('ts')))), conv);
    check();
  });

  /* ============ CSV Analyzer ============ */
  MM.tool('csv-analyzer', (root) => {
    styled(root);
    const out = el('div', { style: 'display:grid;gap:14px' });
    let report = null;
    const run = T => {
      out.innerHTML = '';
      const P = T.cols.map((_, i) => profile(T, i)); report = P;
      const cells = T.rows.length * T.cols.length, miss = P.reduce((a, p) => a + p.missing, 0);
      const dupes = T.rows.length - new Set(T.rows.map(r => r.join('\u0001'))).size;
      out.append(h.stats([['Rows', T.rows.length], ['Columns', T.cols.length], ['Numeric columns', P.filter(p => p.stats).length], ['Missing cells', `${miss} (${cells ? round(miss / cells * 100, 1) : 0}%)`], ['Duplicate rows', dupes]]));
      out.append(h.section('Columns at a glance', h.table(['Column', 'Type', 'Filled', 'Missing', 'Unique', 'Min', 'Max', 'Mean', 'Median', 'Outliers'], P.map(p => [p.name, p.type, p.filled, p.missing, p.unique, p.stats ? fmt(p.stats.min) : '', p.stats ? fmt(p.stats.max) : '', p.stats ? fmt(p.stats.mean) : '', p.stats ? fmt(p.stats.median) : '', p.stats ? p.stats.outliers.length : '']))));
      out.append(el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px' }, P.map(p => profileCard(p))));
      const nums = P.map((p, i) => [p, i]).filter(([p]) => p.stats);
      if (nums.length >= 2) {
        const corr = (a, b) => { const pairs = T.rows.map(r => [toNum(r[a]), toNum(r[b])]).filter(([x, y]) => isFinite(x) && isFinite(y)); const n = pairs.length; if (n < 3) return NaN; const mx = pairs.reduce((s, p) => s + p[0], 0) / n, my = pairs.reduce((s, p) => s + p[1], 0) / n; let sxy = 0, sxx = 0, syy = 0; pairs.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); };
        const cell = r => { if (!isFinite(r)) return el('span', { class: 'mm-muted' }, '-'); const a = Math.abs(r); return el('span', { style: `display:inline-block;min-width:54px;text-align:center;border-radius:6px;padding:1px 4px;font-weight:700;background:${r > 0 ? `rgba(37,125,224,${a * 0.6})` : `rgba(236,70,71,${a * 0.6})`}` }, round(r, 2).toFixed(2)); };
        out.append(h.section('Correlation (Pearson r)', h.table(['', ...nums.map(([p]) => p.name)], nums.map(([p, i]) => [p.name, ...nums.map(([, j]) => cell(i === j ? 1 : corr(i, j)))])), el('small', { class: 'mm-muted' }, 'r near +1: both rise together. Near −1: one rises as the other falls. Near 0: no straight-line link.')));
      }
      out.append(el('div', { class: 'mm-row' }, h.btn('Copy report (JSON)', () => h.copy(JSON.stringify(report.map(p => ({ column: p.name, type: p.type, filled: p.filled, missing: p.missing, unique: p.unique, ...(p.stats ? { min: p.stats.min, max: p.stats.max, mean: round(p.stats.mean, 6), median: p.stats.median, sd_sample: round(p.stats.sdS, 6), q1: p.stats.q1, q3: p.stats.q3, outliers: p.stats.outliers.length } : {}), top_values: p.top })), null, 2)))));
    };
    root.append(dataInput(run), out);
  });

  /* ============ CSV Cleaner ============ */
  MM.tool('csv-cleaner', (root) => {
    styled(root);
    let src = null, result = null;
    const o = { trim: true, collapse: true, emptyRows: true, emptyCols: false, dedupe: false, header: 'keep', find: '', rep: '', regex: false, caseCol: -1, caseMode: 'title', fill: '', numCol: -1, del: [], renFrom: -1, renTo: '' };
    const opts = el('div', { style: 'display:grid;gap:10px' }); const prev = previewBox();
    const run = () => {
      if (!src) return; const T = clone(src); const log = [];
      const n0 = T.rows.length;
      if (o.trim) OPS.trim(T); if (o.collapse) OPS.collapse(T);
      if (o.find) { let re; try { re = o.regex ? new RegExp(o.find, 'g') : new RegExp(o.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'); } catch (e) { log.push('⚠️ Bad regex: ' + e.message); } if (re) { let c = 0; T.rows = T.rows.map(r => r.map(v => { c += (v.match(re) || []).length; return o.regex ? v.replace(re, o.rep) : v.replace(re, () => o.rep); })); log.push(`${c} replacement(s)`); } }
      if (o.caseCol >= 0 && o.caseCol < T.cols.length) T.rows.forEach(r => (r[o.caseCol] = textCase(r[o.caseCol], o.caseMode)));
      if (o.numCol >= 0 && o.numCol < T.cols.length) { let bad = 0; T.rows.forEach(r => { const n = toNum(r[o.numCol]); if (isFinite(n)) r[o.numCol] = String(n); else if (r[o.numCol] !== '') bad++; }); if (bad) log.push(`${bad} cell(s) in "${T.cols[o.numCol]}" were not numbers and were left as they were`); }
      if (o.fill !== '') { let c = 0; T.rows.forEach(r => r.forEach((v, i) => { if (v.trim() === '') { r[i] = o.fill; c++; } })); log.push(`${c} empty cell(s) filled`); }
      if (o.emptyRows) OPS.emptyRows(T);
      if (o.dedupe) { const b = T.rows.length; OPS.dedupe(T); log.push(`${b - T.rows.length} duplicate row(s) removed`); }
      if (o.renFrom >= 0 && o.renTo.trim() && o.renFrom < T.cols.length) T.cols[o.renFrom] = o.renTo.trim();
      if (o.del.length) { const keep = T.cols.map((_, i) => !o.del.includes(i)); T.cols = T.cols.filter((_, i) => keep[i]); T.rows = T.rows.map(r => r.filter((_, i) => keep[i])); }
      if (o.emptyCols) { const b = T.cols.length; OPS.emptyCols(T); if (b !== T.cols.length) log.push(`${b - T.cols.length} empty column(s) removed`); }
      if (o.header !== 'keep') { const seen = []; T.cols = T.cols.map(c => { const n = uniqueName(seen, headerCase(c, o.header)); seen.push(n); return n; }); }
      result = T;
      prev.show(T, h.note(`${n0} rows → ${T.rows.length} rows, ${src.cols.length} → ${T.cols.length} columns. ${log.join(' · ')}`, 'ok'));
    };
    const build = () => {
      opts.innerHTML = ''; if (!src) return;
      const B = (k, label) => { const c = h.check(label, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
      const S = (k, label, list) => { const s = h.select(list, o[k]); s.onchange = () => { o[k] = isNaN(+s.value) ? s.value : +s.value; run(); }; return h.field(label, s); };
      const I = (k, label, ph) => { const i = h.input({ value: o[k], placeholder: ph || '' }); i.oninput = h.debounce(() => { o[k] = i.value; run(); }, 250); return h.field(label, i); };
      const colList = [[-1, '(none)'], ...src.cols.map((c, i) => [i, c])];
      const delBox = el('div', { class: 'mm-row', style: 'gap:4px 14px' }, src.cols.map((c, i) => { const ck = h.check(c, o.del.includes(i)); ck.input.onchange = () => { o.del = ck.input.checked ? [...o.del, i] : o.del.filter(x => x !== i); run(); }; return ck; }));
      opts.append(
        h.section('Tidy up', el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px' }, B('trim', 'Trim spaces at cell edges'), B('collapse', 'Collapse double spaces'), B('emptyRows', 'Remove empty rows'), B('emptyCols', 'Remove empty columns'), B('dedupe', 'Remove duplicate rows')),
          el('div', { class: 'mm-row', style: 'margin-top:8px' }, S('header', 'Header names', [['keep', 'Keep as is'], ['snake', 'snake_case'], ['camel', 'camelCase'], ['lower', 'lowercase'], ['upper', 'UPPERCASE'], ['title', 'Title Case']]), I('fill', 'Fill empty cells with', 'e.g. N/A or 0'))),
        h.section('Find & replace (all cells)', el('div', { class: 'mm-row' }, I('find', 'Find'), I('rep', 'Replace with'), B('regex', 'Regular expression'))),
        h.section('Fix one column', el('div', { class: 'mm-row' }, S('caseCol', 'Change case of', colList), S('caseMode', 'To', [['title', 'Title Case'], ['upper', 'UPPERCASE'], ['lower', 'lowercase'], ['sentence', 'Sentence case']]), S('numCol', 'Make numeric (strip $ , %)', colList)),
          el('div', { class: 'mm-row' }, S('renFrom', 'Rename column', colList), I('renTo', 'New name'))),
        h.section('Delete columns', delBox));
      run();
    };
    root.append(dataInput(t => { src = t; o.del = []; o.caseCol = o.numCol = o.renFrom = -1; build(); }), opts, prev, exportBar(() => result, () => (src?.name || 'data') + '-clean'));
  });

  /* ============ CSV Charts ============ */
  MM.tool('csv-chart', (root) => {
    styled(root);
    let T = null; const cb = chartBuilder(() => T);
    root.append(dataInput(t => { T = t; cb.refresh(); }), cb);
  });

  /* ============ Duplicate rows ============ */
  MM.tool('csv-duplicates', (root) => {
    styled(root);
    let T = null; const keys = new Set(); const o = { trim: true, icase: false, keep: 'first' };
    const ctl = el('div'); const out = el('div', { style: 'display:grid;gap:12px' });
    const run = () => {
      out.innerHTML = ''; if (!T) return;
      const ks = keys.size ? [...keys] : T.cols.map((_, i) => i);
      const key = r => ks.map(i => { let v = r[i] ?? ''; if (o.trim) v = v.trim(); if (o.icase) v = v.toLowerCase(); return v; }).join('\u0001');
      const groups = new Map(); T.rows.forEach((r, i) => { const k = key(r); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); });
      const dup = [...groups.values()].filter(g => g.length > 1);
      const extra = dup.reduce((a, g) => a + g.length - 1, 0);
      const keepIdx = new Set([...groups.values()].map(g => o.keep === 'first' ? g[0] : g[g.length - 1]));
      const deduped = { cols: T.cols, rows: T.rows.filter((_, i) => keepIdx.has(i)) };
      const onlyDup = { cols: [...T.cols, 'times_seen'], rows: dup.flatMap(g => g.map(i => [...T.rows[i], String(g.length)])) };
      const counted = { cols: [...ks.map(i => T.cols[i]), 'count'], rows: dup.map(g => [...ks.map(i => T.rows[g[0]][i]), String(g.length)]).sort((a, b) => b[b.length - 1] - a[a.length - 1]) };
      out.append(h.stats([['Rows', T.rows.length], ['Unique rows', groups.size], ['Duplicate groups', dup.length], ['Extra copies', extra]]),
        dup.length ? h.section('Duplicates found (row numbers are 1-based, excluding the header)', h.table([...ks.map(i => T.cols[i]), 'Copies', 'Rows'], dup.slice(0, 200).map(g => [...ks.map(i => T.rows[g[0]][i]), g.length, g.map(i => i + 1).join(', ')]))) : h.note('🎉 No duplicates found with these settings.', 'ok'),
        h.section('Download without duplicates', exportBar(() => deduped, () => (T.name || 'data') + '-deduped')),
        dup.length ? h.section('Download only the duplicates', exportBar(() => onlyDup, () => (T.name || 'data') + '-duplicates')) : '',
        dup.length ? h.section('Download a count of each duplicate', exportBar(() => counted, () => (T.name || 'data') + '-duplicate-counts')) : '');
    };
    const build = () => {
      ctl.innerHTML = ''; keys.clear();
      const B = (k, label) => { const c = h.check(label, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
      const keep = h.select([['first', 'Keep the first copy'], ['last', 'Keep the last copy']], o.keep); keep.onchange = () => { o.keep = keep.value; run(); };
      ctl.append(h.section('Compare rows using these columns (none ticked = all columns)', el('div', { class: 'mm-row', style: 'gap:4px 14px' }, T.cols.map((c, i) => { const ck = h.check(c, false); ck.input.onchange = () => { ck.input.checked ? keys.add(i) : keys.delete(i); run(); }; return ck; })),
        el('div', { class: 'mm-row', style: 'margin-top:10px' }, B('trim', 'Ignore extra spaces'), B('icase', 'Ignore upper/lower case'), h.field('When removing', keep))));
      run();
    };
    root.append(dataInput(t => { T = t; build(); }), ctl, out);
  });

  /* ============ Missing values ============ */
  MM.tool('csv-missing', (root) => {
    styled(root);
    let T = null; const o = { na: true, act: 'none', col: -1, fill: '' };
    const out = el('div', { style: 'display:grid;gap:12px' });
    const isMiss = v => o.na ? MISSING.test(v ?? '') : (v ?? '').trim() === '';
    const run = () => {
      out.innerHTML = ''; if (!T) return;
      const per = T.cols.map((c, i) => T.rows.filter(r => isMiss(r[i])).length);
      const total = per.reduce((a, b) => a + b, 0), cells = T.rows.length * T.cols.length;
      const rowsWith = T.rows.filter(r => T.cols.some((_, i) => isMiss(r[i]))).length;
      const worst = T.rows.reduce((b, r, i) => { const m = T.cols.filter((_, j) => isMiss(r[j])).length; return m > b[1] ? [i, m] : b; }, [-1, 0]);
      const maxP = Math.max(1, ...per);
      // heatmap
      const showR = Math.min(T.rows.length, 400); const cw = Math.max(4, Math.min(28, Math.floor(820 / Math.max(1, T.cols.length)))), chh = showR > 150 ? 2 : 5;
      const { c, ctx } = h.canvas(cw * T.cols.length, chh * showR); ctx.fillStyle = '#c9f7ef'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#ec4647';
      for (let r = 0; r < showR; r++) for (let j = 0; j < T.cols.length; j++) if (isMiss(T.rows[r][j])) ctx.fillRect(j * cw, r * chh, cw - 1, chh);
      c.style.cssText = 'border:2px solid var(--line);border-radius:6px;max-width:100%;image-rendering:pixelated';
      out.append(h.stats([['Missing cells', total], ['Complete', `${cells ? round((1 - total / cells) * 100, 1) : 100}%`], ['Rows with gaps', `${rowsWith} of ${T.rows.length}`], ['Fully complete rows', T.rows.length - rowsWith], ['Worst row', worst[0] >= 0 ? `#${worst[0] + 1} (${worst[1]} empty)` : 'none']]),
        h.section('Missing by column', el('div', { style: 'display:grid;gap:6px' }, T.cols.map((col, i) => el('div', { class: 'dt-mini' }, el('span', { style: 'width:180px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600' }, col), el('div', { style: 'flex:1;background:var(--soft);border-radius:4px' }, el('div', { class: 'bar', style: `width:${per[i] / maxP * 100}%;background:${per[i] ? '#ec4647' : '#00b894'};min-width:3px` })), el('span', { style: 'width:120px;text-align:right' }, `${per[i]} · ${T.rows.length ? round(per[i] / T.rows.length * 100, 1) : 0}%`))))),
        h.section(`Map of gaps (red = missing${showR < T.rows.length ? `, first ${showR} rows` : ''}; columns left to right)`, c));
      // fix
      let fixed = clone(T); let msg = '';
      const colsTo = o.col >= 0 ? [o.col] : T.cols.map((_, i) => i);
      if (o.act === 'drop') { fixed.rows = fixed.rows.filter(r => !colsTo.some(i => isMiss(r[i]))); msg = `${T.rows.length - fixed.rows.length} row(s) dropped`; }
      else if (o.act !== 'none') {
        let n = 0;
        colsTo.forEach(i => {
          const nums = T.rows.map(r => toNum(r[i])).filter(isFinite); const d = describe(nums);
          const freq = new Map(); T.rows.forEach(r => { if (!isMiss(r[i])) freq.set(r[i], (freq.get(r[i]) || 0) + 1); });
          const mode = [...freq].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
          let prevV = '';
          fixed.rows.forEach(r => {
            if (!isMiss(r[i])) { prevV = r[i]; return; }
            let v = o.act === 'value' ? o.fill : o.act === 'mean' ? (d ? String(round(d.mean, 4)) : null) : o.act === 'median' ? (d ? String(d.median) : null) : o.act === 'mode' ? mode : o.act === 'ffill' ? prevV : null;
            if (v != null && v !== '') { r[i] = v; n++; }
          });
        });
        msg = `${n} cell(s) filled`;
      }
      const sel = (k, list) => { const s = h.select(list, o[k]); s.onchange = () => { o[k] = isNaN(+s.value) ? s.value : +s.value; run(); }; return s; };
      const fi = h.input({ value: o.fill, placeholder: 'value' }); fi.onchange = () => { o.fill = fi.value; run(); };
      const naC = h.check('Treat NA, N/A, null, NaN, -, ? as missing', o.na); naC.input.onchange = () => { o.na = naC.input.checked; run(); };
      out.append(h.section('Fix the gaps', el('div', { class: 'mm-row' }, h.field('Action', sel('act', [['none', 'Nothing yet'], ['drop', 'Drop rows with missing values'], ['value', 'Fill with a value'], ['mean', 'Fill with column mean'], ['median', 'Fill with column median'], ['mode', 'Fill with most common value'], ['ffill', 'Fill with the value above']])), h.field('In column', sel('col', [[-1, 'All columns'], ...T.cols.map((c, i) => [i, c])])), o.act === 'value' ? h.field('Fill value', fi) : null, naC),
        msg ? h.note(msg, 'ok') : null, o.act !== 'none' ? exportBar(() => fixed, () => (T.name || 'data') + '-filled') : null));
    };
    root.append(dataInput(t => { T = t; run(); }), out);
  });

  /* ============ Column splitter / merger ============ */
  MM.tool('csv-split-column', (root) => {
    styled(root);
    let T = null, res = null; const o = { col: 0, delim: ' ', custom: '', max: 0, keep: false, trim: true, names: '' };
    const ctl = el('div'); const prev = previewBox();
    const run = () => {
      if (!T) return; const d = o.delim === 'custom' ? o.custom : o.delim; if (!d) return;
      const isRe = o.delim === 'custom' && /^\/.+\/$/.test(o.custom);
      res = splitCol(T, o.col, { delim: isRe ? o.custom.slice(1, -1) : d, regex: isRe, max: o.max, keep: o.keep, trim: o.trim, names: o.names.split(',').map(s => s.trim()).filter(Boolean) });
      prev.show(res, h.note(`"${T.cols[o.col]}" split into ${res.made} column(s).`, 'ok'));
    };
    const build = () => {
      ctl.innerHTML = ''; const S = (k, label, l) => { const s = h.select(l, o[k]); s.onchange = () => { o[k] = isNaN(+s.value) || s.value === ' ' ? s.value : +s.value; build(); }; return h.field(label, s); };
      const I = (k, label, ph, num) => { const i = num ? h.num({ value: o[k], min: 0 }) : h.input({ value: o[k], placeholder: ph }); i.oninput = h.debounce(() => { o[k] = num ? (+i.value || 0) : i.value; run(); }, 250); return h.field(label, i); };
      const C = (k, label) => { const c = h.check(label, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
      ctl.append(h.card(el('div', { class: 'mm-row' }, S('col', 'Column to split', T.cols.map((c, i) => [i, c])), S('delim', 'Split at', [[' ', 'Space'], [',', 'Comma'], [';', 'Semicolon'], ['-', 'Dash'], ['/', 'Slash'], ['|', 'Pipe'], ['@', '@ (emails)'], ['\\t', 'Tab'], ['custom', 'Custom text or /regex/']]),
        o.delim === 'custom' ? I('custom', 'Custom separator', 'e.g. " - " or /\\s*,\\s*/') : null, I('max', 'Max parts (0 = no limit)', '', true)),
        el('div', { class: 'mm-row' }, I('names', 'New column names (comma separated, optional)', 'first_name, last_name'), C('keep', 'Keep original column'), C('trim', 'Trim parts')),
        el('div', { style: 'margin-top:8px' }, el('b', null, 'Sample values: '), el('span', { class: 'mm-muted' }, T.rows.slice(0, 3).map(r => JSON.stringify(r[o.col])).join(', ')))));
      run();
    };
    root.append(dataInput(t => { T = t; o.col = Math.max(0, t.cols.findIndex(c => /name|full|date|address|email/i.test(c))); build(); }, { sample: 'full_name,email,city_state\nAva Lopez,ava@school.org,"Austin, TX"\nBen Okafor,ben@school.org,"Columbus, OH"\nChloe Kim,chloe@school.org,"Seattle, WA"\nDiego Ruiz Santos,diego@school.org,"Miami, FL"' }), ctl, prev, exportBar(() => res, () => (T?.name || 'data') + '-split'));
  });

  MM.tool('csv-merge-columns', (root) => {
    styled(root);
    let T = null, res = null; let picked = []; const o = { sep: ' ', custom: '', name: 'merged', remove: false, skip: true, place: 'first' };
    const ctl = el('div'); const prev = previewBox();
    const run = () => {
      if (!T) return; if (picked.length < 2) { prev.innerHTML = ''; prev.append(h.note('Tick at least two columns, in the order you want them joined.', 'warn')); res = null; return; }
      const sep = o.sep === 'custom' ? o.custom : o.sep === '\\n' ? '\n' : o.sep;
      const vals = T.rows.map(r => picked.map(i => r[i] ?? '').filter(v => !o.skip || v.trim() !== '').join(sep));
      const name = uniqueName(o.remove ? T.cols.filter((_, i) => !picked.includes(i)) : T.cols, o.name.trim() || 'merged');
      let cols = T.cols.slice(), rows = T.rows.map(r => r.slice());
      const at = o.place === 'first' ? Math.min(...picked) : cols.length;
      cols.splice(at, 0, name); rows.forEach((r, ri) => r.splice(at, 0, vals[ri]));
      if (o.remove) { const rm = new Set(picked.map(i => i >= at ? i + 1 : i)); cols = cols.filter((_, i) => !rm.has(i)); rows = rows.map(r => r.filter((_, i) => !rm.has(i))); }
      res = { cols, rows }; prev.show(res, h.note(`Joined ${picked.map(i => `"${T.cols[i]}"`).join(' + ')} into "${name}".`, 'ok'));
    };
    const build = () => {
      ctl.innerHTML = '';
      const order = el('div', { class: 'mm-muted' });
      const paintOrder = () => (order.textContent = picked.length ? 'Join order: ' + picked.map(i => T.cols[i]).join(' → ') : 'Tick columns in the order to join them.');
      const boxes = el('div', { class: 'mm-row', style: 'gap:4px 14px' }, T.cols.map((c, i) => { const ck = h.check(c, picked.includes(i)); ck.input.onchange = () => { picked = ck.input.checked ? [...picked, i] : picked.filter(x => x !== i); paintOrder(); run(); }; return ck; }));
      const sel = h.select([[' ', 'Space'], [', ', 'Comma + space'], [',', 'Comma'], ['-', 'Dash'], [' - ', 'Spaced dash'], ['/', 'Slash'], ['_', 'Underscore'], ['', 'Nothing'], ['\\n', 'New line'], ['custom', 'Custom…']], o.sep);
      const cust = h.input({ value: o.custom, placeholder: 'separator' }); cust.style.display = o.sep === 'custom' ? '' : 'none';
      sel.onchange = () => { o.sep = sel.value; cust.style.display = o.sep === 'custom' ? '' : 'none'; run(); }; cust.oninput = () => { o.custom = cust.value; run(); };
      const nm = h.input({ value: o.name }); nm.oninput = h.debounce(() => { o.name = nm.value; run(); }, 200);
      const C = (k, l) => { const c = h.check(l, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
      const pl = h.select([['first', 'Where the first column was'], ['end', 'At the end']], o.place); pl.onchange = () => { o.place = pl.value; run(); };
      ctl.append(h.card(el('span', { class: 'mm-label' }, 'Columns to join'), boxes, order, el('div', { class: 'mm-row', style: 'margin-top:10px' }, h.field('Separator', sel), cust, h.field('New column name', nm), h.field('Put it', pl)), el('div', { class: 'mm-row' }, C('remove', 'Remove the original columns'), C('skip', 'Skip empty values'))));
      paintOrder(); run();
    };
    root.append(dataInput(t => { T = t; picked = []; const f = t.cols.findIndex(c => /first/i.test(c)), l = t.cols.findIndex(c => /last/i.test(c)); if (f >= 0 && l >= 0) { picked = [f, l]; o.name = 'full_name'; } build(); }, { sample: 'first_name,last_name,street,city,state\nAva,Lopez,12 Oak St,Austin,TX\nBen,Okafor,88 Elm Ave,Columbus,OH\nChloe,,5 Pine Rd,Seattle,WA' }), ctl, prev, exportBar(() => res, () => (T?.name || 'data') + '-merged'));
  });

  /* ============ Sort & Filter ============ */
  MM.tool('csv-sort-filter', (root) => {
    styled(root);
    let T = null; const grid = makeGrid({ table: { cols: [], rows: [] }, editable: false });
    const work = el('div', { style: 'display:none;flex-direction:column;gap:12px' }, h.note('Click a column name to sort; Shift+click to add a second sort. Type in the filter row: plain text, >50, <=10, !=x, !text, empty, !empty or /regex/. Filters on several columns all have to match.'), grid, exportBar(() => grid.view(), () => (T?.name || 'data') + '-filtered'));
    root.append(dataInput(t => { T = t; grid.setTable(t); work.style.display = 'flex'; }), work);
  });

  /* ============ CSV ⇄ JSON ============ */
  MM.tool('csv-to-json', (root) => {
    const o = { header: true, typing: true, shape: 'objects', indent: '2', skipEmpty: true, delim: '' };
    const ta = h.textarea({ rows: 10, value: SAMPLE_CSV.split('\n').slice(0, 6).join('\n') });
    const outB = el('div'); const info = el('div');
    let out = '';
    const run = async () => {
      if (!ta.value.trim()) { out = ''; outB.set(''); return; }
      const T = await parseCSV(ta.value, { header: o.header, delimiter: o.delim, keepEmpty: !o.skipEmpty });
      const conv = v => o.typing ? typed(v) : v;
      let data;
      if (o.shape === 'objects') data = toObjects(T, o.typing);
      else if (o.shape === 'arrays') data = o.header ? [T.cols, ...T.rows.map(r => r.map(conv))] : T.rows.map(r => r.map(conv));
      else if (o.shape === 'columns') data = Object.fromEntries(T.cols.map((c, i) => [c, T.rows.map(r => conv(r[i]))]));
      else data = Object.fromEntries(T.rows.map(r => [r[0], Object.fromEntries(T.cols.slice(1).map((c, i) => [c, conv(r[i + 1])]))]));
      out = JSON.stringify(data, null, o.indent === '0' ? 0 : o.indent === 'tab' ? '\t' : +o.indent);
      outB.set(out);
      info.innerHTML = ''; info.append(h.stats([['Rows', T.rows.length], ['Columns', T.cols.length], ['Delimiter', { ',': 'comma', '\t': 'tab', ';': 'semicolon', '|': 'pipe' }[T.delimiter] || JSON.stringify(T.delimiter)], ['JSON size', h.fmtBytes(new Blob([out]).size)]]), ...(T.errors || []).slice(0, 3).map(e => h.note(`Row ${(e.row ?? 0) + 1}: ${e.message}`, 'warn')));
    };
    outB.set = t => { outB.innerHTML = ''; outB.append(h.out({ class: 'mm-out mm-mono', text: t })); };
    const sel = (k, l, list) => { const s = h.select(list, o[k]); s.onchange = () => { o[k] = s.value; run(); }; return h.field(l, s); };
    const C = (k, l) => { const c = h.check(l, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
    ta.oninput = h.debounce(run, 250);
    root.append(h.card(h.drop({ accept: '.csv,.tsv,.txt', label: 'Drop a CSV file', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta)),
      h.card(el('div', { class: 'mm-row' }, sel('shape', 'Output shape', [['objects', 'Array of objects'], ['arrays', 'Array of arrays'], ['columns', 'Object of columns'], ['keyed', 'Keyed by first column']]), sel('indent', 'Indent', [['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tab'], ['0', 'Minified']]), sel('delim', 'Delimiter', [['', 'Auto-detect'], [',', 'Comma'], [';', 'Semicolon'], ['\t', 'Tab'], ['|', 'Pipe']])),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, C('header', 'First row is the header'), C('typing', 'Turn numbers & true/false into real types'), C('skipEmpty', 'Skip empty lines'))),
      info, outB, el('div', { class: 'mm-row' }, h.btn('Copy JSON', () => h.copy(out)), h.btn('Download JSON', () => h.download(out, 'data.json', 'application/json'), 'primary')));
    run();
  });

  MM.tool('json-to-csv', (root) => {
    styled(root);
    const o = { join: true, delim: ',' };
    const ta = h.textarea({ rows: 10, value: JSON.stringify([{ id: 1, name: 'Ava', contact: { email: 'ava@school.org', phone: '555-0101' }, tags: ['math', 'robotics'] }, { id: 2, name: 'Ben', contact: { email: 'ben@school.org' }, tags: ['art'] }, { id: 3, name: 'Chloe "CK" Kim', contact: { email: 'chloe@school.org', phone: '555-0103' }, tags: [] }], null, 2) });
    const status = el('div'); const prev = el('div'); let T = null;
    const run = () => {
      status.innerHTML = ''; prev.innerHTML = ''; T = null; if (!ta.value.trim()) return;
      const r = parseJSON(ta.value);
      if (!r.ok) { status.append(h.note(`Line ${r.err.line}, column ${r.err.col}: ${r.err.msg}`, 'err')); return; }
      T = jsonToTable(r.value, o.join); T.name = 'data';
      status.append(h.note(`✅ ${T.rows.length} rows × ${T.cols.length} columns. Nested keys are flattened with dots (contact.email).`, 'ok'));
      prev.append(tableView(T), el('div', { style: 'margin-top:8px' }, h.out({ class: 'mm-out mm-mono', style: 'max-height:240px', text: toCSV(T, o.delim === 'tab' ? '\t' : o.delim) })));
    };
    ta.oninput = h.debounce(run, 300);
    const j = h.check('Join simple lists into one cell (a; b) instead of numbered columns', o.join); j.input.onchange = () => { o.join = j.input.checked; run(); };
    const d = h.select([[',', 'Comma'], [';', 'Semicolon'], ['tab', 'Tab'], ['|', 'Pipe']], ','); d.onchange = () => { o.delim = d.value; run(); };
    root.append(h.card(h.drop({ accept: '.json,application/json', label: 'Drop a JSON file', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta), el('div', { class: 'mm-row', style: 'margin-top:8px' }, j, h.field('Delimiter', d))),
      status, prev, el('div', { class: 'mm-row' }, h.btn('Download CSV', () => T ? h.download(toCSV(T, o.delim === 'tab' ? '\t' : o.delim), 'data.csv', 'text/csv') : h.toast('Fix the JSON first', 'err'), 'primary'), h.btn('Download Excel', e => h.busy(e.currentTarget, async () => { if (!T) throw new Error('Fix the JSON first'); h.download(await toXLSX(T), 'data.xlsx'); })), h.btn('Copy CSV', () => T && h.copy(toCSV(T, o.delim === 'tab' ? '\t' : o.delim)))));
    run();
  });

  /* ============ JSON formatter / validator / viewer ============ */
  MM.tool('json-formatter', (root) => {
    const o = { indent: '2', sort: false, mode: 'pretty' };
    const ta = h.textarea({ rows: 12, value: '{"name":"Magic Site","tools":548,"free":true,"tags":["school","privacy"],"owner":{"name":"Mr. Morris"}}' });
    const outB = h.out({ class: 'mm-out mm-mono' }); const status = el('div'); let out = '';
    const run = () => {
      status.innerHTML = ''; if (!ta.value.trim()) { outB.textContent = ''; out = ''; return; }
      const r = parseJSON(ta.value);
      if (!r.ok) { status.append(h.note(`❌ Line ${r.err.line}, column ${r.err.col}: ${r.err.msg}`, 'err')); outB.textContent = errSnippet(ta.value, r.err); out = ''; return; }
      let v = o.sort ? sortKeys(r.value) : r.value;
      out = o.mode === 'min' ? JSON.stringify(v) : JSON.stringify(v, null, o.indent === 'tab' ? '\t' : +o.indent);
      outB.textContent = out;
      const a = new Blob([ta.value]).size, b = new Blob([out]).size;
      status.append(h.note(`✅ Valid. ${h.fmtBytes(a)} → ${h.fmtBytes(b)}`, 'ok'));
    };
    ta.oninput = h.debounce(run, 200);
    const sel = (k, l, list) => { const s = h.select(list, o[k]); s.onchange = () => { o[k] = s.value; run(); }; return h.field(l, s); };
    const sk = h.check('Sort keys A→Z', false); sk.input.onchange = () => { o.sort = sk.input.checked; run(); };
    root.append(h.card(el('div', { class: 'mm-row' }, sel('mode', 'Mode', [['pretty', 'Beautify'], ['min', 'Minify']]), sel('indent', 'Indent', [['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tab'], ['1', '1 space']]), sk,
      (() => { const d = h.drop({ accept: '.json,.txt', label: 'Open file', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }); d.style.padding = '8px 14px'; d.querySelector('.mm-drop-icon').remove(); return d; })()), el('div', { style: 'margin-top:10px' }, ta)),
      status, outB, el('div', { class: 'mm-row' }, h.btn('Copy', () => h.copy(out)), h.btn('Download', () => out && h.download(out, o.mode === 'min' ? 'data.min.json' : 'data.json', 'application/json'), 'primary'), h.btn('Use output as input', () => { if (out) { ta.value = out; run(); } })));
    run();
  });

  MM.tool('json-validator', (root) => {
    const ta = h.textarea({ rows: 14, value: '{\n  "name": "Ava",\n  "grade": 9,\n  "clubs": ["chess", "robotics",],\n  \'teacher\': "Mr. Morris"\n}' });
    const out = el('div', { style: 'display:grid;gap:10px' });
    const run = () => {
      out.innerHTML = ''; const t = ta.value; if (!t.trim()) { out.append(h.note('Paste JSON to check it.')); return; }
      const r = parseJSON(t);
      if (r.ok) { const s = jsonStats(r.value); out.append(h.note('✅ This is valid JSON.', 'ok'), h.stats([['Size', h.fmtBytes(new Blob([t]).size)], ['Keys', s.keys], ['Values', s.nodes], ['Max depth', s.depth], ['Lines', t.split('\n').length]])); return; }
      const e = r.err;
      const tips = [];
      if (/single quotes/.test(e.msg)) tips.push('JSON only allows "double quotes" around keys and text.');
      if (/Trailing comma/.test(e.msg)) tips.push('Delete the comma after the last item in a list or object.');
      if (/missing comma/.test(e.msg)) tips.push('Each item needs a comma after it, except the last one.');
      if (/Keys must be in double quotes/.test(e.msg)) tips.push('Wrap the key in double quotes, e.g. "name": "Ava".');
      if (/Comments/.test(e.msg)) tips.push('Remove // or /* */ comments; plain JSON has none.');
      out.append(h.note(`❌ Error on line ${e.line}, column ${e.col} (character ${e.pos + 1}): ${e.msg}`, 'err'), h.out({ class: 'mm-out mm-mono', text: errSnippet(t, e) }), tips.length ? h.note('💡 ' + tips.join(' ')) : '',
        el('div', { class: 'mm-row' }, h.btn('Highlight the spot', () => { ta.focus(); ta.setSelectionRange(e.pos, Math.min(t.length, e.pos + 1)); }, 'primary'),
          h.btn('Try auto-fix', () => { let f = t.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').replace(/,\s*([}\]])/g, '$1').replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (m, s) => JSON.stringify(s)).replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null'); ta.value = f; run(); })));
    };
    ta.oninput = h.debounce(run, 200);
    root.append(h.card(h.drop({ accept: '.json,.txt', label: 'Drop a JSON file', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta)), out,
      h.note('The checker reads the text character by character, so it points to the exact line and column even when browsers give vague messages.'));
    run();
  });

  MM.tool('json-viewer', (root) => {
    styled(root);
    const tree = jsonTree(); const status = el('div');
    const ta = h.textarea({ rows: 6, value: SAMPLE_JSON });
    const run = () => { status.innerHTML = ''; if (!ta.value.trim()) return; const r = parseJSON(ta.value); if (!r.ok) { status.append(h.note(`Line ${r.err.line}, column ${r.err.col}: ${r.err.msg}`, 'err')); return; } const s = jsonStats(r.value); status.append(h.stats([['Size', h.fmtBytes(new Blob([ta.value]).size)], ['Keys', s.keys], ['Values', s.nodes], ['Depth', s.depth]])); tree.set(r.value); };
    ta.oninput = h.debounce(run, 300);
    root.append(h.card(h.drop({ accept: '.json,.geojson,.txt', label: 'Drop a JSON file (big ones are fine)', onFiles: async ([f]) => { const t = await f.text(); ta.value = t.length > 2e6 ? '' : t; const r = parseJSON(t); if (!r.ok) return h.toast(`Line ${r.err.line}, col ${r.err.col}: ${r.err.msg}`, 'err'); if (t.length > 2e6) h.toast('Large file: the text box is left empty to stay fast'); const s = jsonStats(r.value); status.innerHTML = ''; status.append(h.stats([['Size', h.fmtBytes(f.size)], ['Keys', s.keys], ['Values', s.nodes], ['Depth', s.depth]])); tree.set(r.value); } }), el('div', { style: 'margin-top:10px' }, ta)), status, tree);
    run();
  });

  /* ============ JSON Schema ============ */
  function inferSchema(v, o) {
    const fmtOf = s => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/.test(s) ? 'date-time' : /^\d{4}-\d{2}-\d{2}$/.test(s) ? 'date' : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s) ? 'email' : /^https?:\/\/\S+$/.test(s) ? 'uri' : /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s) ? 'uuid' : /^(\d{1,3}\.){3}\d{1,3}$/.test(s) ? 'ipv4' : null;
    const one = x => {
      if (x === null) return { type: 'null' };
      if (Array.isArray(x)) { const s = { type: 'array' }; if (x.length) s.items = x.map(one).reduce(merge); return s; }
      if (typeof x === 'object') { const s = { type: 'object', properties: {} }; Object.keys(x).forEach(k => (s.properties[k] = one(x[k]))); if (o.required) s.required = Object.keys(x); if (o.strict) s.additionalProperties = false; return s; }
      if (typeof x === 'number') { const s = { type: Number.isInteger(x) ? 'integer' : 'number' }; if (o.examples) s.examples = [x]; return s; }
      if (typeof x === 'boolean') return { type: 'boolean' };
      const s = { type: 'string' }; const f = o.formats && fmtOf(x); if (f) s.format = f; if (o.examples) s.examples = [x]; return s;
    };
    const types = s => Array.isArray(s.type) ? s.type : [s.type];
    function merge(a, b) {
      if (!a) return b; if (!b) return a;
      const ta = types(a), tb = types(b);
      if (ta.length === 1 && tb.length === 1 && ta[0] === tb[0]) {
        const t = ta[0], s = { ...a };
        if (t === 'object') { s.properties = { ...a.properties }; for (const k in b.properties) s.properties[k] = s.properties[k] ? merge(s.properties[k], b.properties[k]) : b.properties[k]; if (o.required) s.required = (a.required || []).filter(k => (b.required || []).includes(k)); }
        if (t === 'array') { if (a.items && b.items) s.items = merge(a.items, b.items); else s.items = a.items || b.items; if (!s.items) delete s.items; }
        if (t === 'string' && a.format !== b.format) delete s.format;
        if (s.examples && b.examples) s.examples = [...new Set([...s.examples, ...b.examples])].slice(0, 3);
        return s;
      }
      if ((ta.includes('integer') && tb.includes('number')) || (ta.includes('number') && tb.includes('integer'))) { const u = [...new Set([...ta, ...tb].map(t => t === 'integer' ? 'number' : t))]; return { ...a, ...b, type: u.length === 1 ? u[0] : u }; }
      const u = [...new Set([...ta, ...tb])];
      const m = { ...b, ...a, type: u };
      return m;
    }
    const s = one(v);
    return Object.assign({ $schema: 'https://json-schema.org/draft/2020-12/schema', title: o.title || undefined }, s);
  }
  MM.tool('json-schema', (root) => {
    const o = { required: true, strict: false, formats: true, examples: false, title: 'Student' };
    const ta = h.textarea({ rows: 12, value: JSON.stringify([{ id: 1, name: 'Ava', email: 'ava@school.org', gpa: 3.8, enrolled: '2026-09-01', clubs: ['chess'], guardian: { name: 'Rosa', phone: null } }, { id: 2, name: 'Ben', email: 'ben@school.org', gpa: 3, enrolled: '2026-09-02', clubs: [], guardian: { name: 'Tom', phone: '555-0102' }, nickname: 'B' }], null, 2) });
    const status = el('div'); const cb = el('pre', { class: 'mm-out mm-mono' }); let out = '';
    const run = () => {
      status.innerHTML = ''; const r = parseJSON(ta.value);
      if (!r.ok) { status.append(h.note(`Line ${r.err.line}, column ${r.err.col}: ${r.err.msg}`, 'err')); return; }
      out = JSON.stringify(inferSchema(r.value, o), null, 2); cb.textContent = out;
      status.append(h.note('✅ Schema inferred. Items in arrays are merged, so keys missing from some items are left out of "required".', 'ok'));
    };
    ta.oninput = h.debounce(run, 300);
    const C = (k, l) => { const c = h.check(l, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
    const ti = h.input({ value: o.title }); ti.oninput = h.debounce(() => { o.title = ti.value; run(); }, 200);
    root.append(h.card(h.drop({ accept: '.json', label: 'Drop a sample JSON file', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta),
      el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.field('Title', ti), C('required', 'Mark keys as required'), C('strict', 'No extra properties allowed'), C('formats', 'Detect formats (email, date, uri…)'), C('examples', 'Include examples'))),
      status, cb, el('div', { class: 'mm-row' }, h.btn('Copy schema', () => h.copy(out)), h.btn('Download', () => h.download(out, 'schema.json', 'application/schema+json'), 'primary')));
    run();
  });

  /* ============ JSON Diff ============ */
  function jsonDiff(a, b, o, path = '$', out = []) {
    const t = x => x === null ? 'null' : Array.isArray(x) ? 'array' : typeof x;
    if (t(a) !== t(b)) { out.push(['chg', path, a, b]); return out; }
    if (t(a) === 'object') {
      for (const k of Object.keys(a)) if (!(k in b)) out.push(['del', pathKey(path, k), a[k]]); else jsonDiff(a[k], b[k], o, pathKey(path, k), out);
      for (const k of Object.keys(b)) if (!(k in a)) out.push(['add', pathKey(path, k), b[k]]);
      return out;
    }
    if (t(a) === 'array') {
      if (o.ignoreOrder) {
        const ca = a.map(x => JSON.stringify(sortKeys(x))), cb = b.map(x => JSON.stringify(sortKeys(x)));
        const pool = cb.slice(); ca.forEach((c, i) => { const j = pool.indexOf(c); if (j >= 0) pool[j] = null; else out.push(['del', `${path}[${i}]`, a[i]]); });
        const pa = ca.slice(); cb.forEach((c, i) => { const j = pa.indexOf(c); if (j >= 0) pa[j] = null; else out.push(['add', `${path}[${i}]`, b[i]]); });
        return out;
      }
      const n = Math.max(a.length, b.length);
      for (let i = 0; i < n; i++) { if (i >= a.length) out.push(['add', `${path}[${i}]`, b[i]]); else if (i >= b.length) out.push(['del', `${path}[${i}]`, a[i]]); else jsonDiff(a[i], b[i], o, `${path}[${i}]`, out); }
      return out;
    }
    let x = a, y = b; if (o.icase && typeof a === 'string') { x = a.toLowerCase(); y = b.toLowerCase(); }
    if (x !== y) out.push(['chg', path, a, b]);
    return out;
  }
  MM.tool('json-diff', (root) => {
    styled(root);
    const o = { ignoreOrder: false, icase: false };
    const A = h.textarea({ rows: 12, value: JSON.stringify({ name: 'Ava', grade: 9, clubs: ['chess', 'robotics'], address: { city: 'Austin', zip: '73301' }, active: true }, null, 2) });
    const Bt = h.textarea({ rows: 12, value: JSON.stringify({ active: true, name: 'Ava', grade: 10, clubs: ['chess', 'robotics', 'band'], address: { city: 'Austin' }, email: 'ava@school.org' }, null, 2) });
    const out = el('div', { style: 'display:grid;gap:10px' }); let report = '';
    const short = v => { const s = JSON.stringify(v); return s.length > 160 ? s.slice(0, 160) + '…' : s; };
    const run = () => {
      out.innerHTML = '';
      const ra = parseJSON(A.value), rb = parseJSON(Bt.value);
      if (!ra.ok) return out.append(h.note(`Left side: line ${ra.err.line}, column ${ra.err.col}: ${ra.err.msg}`, 'err'));
      if (!rb.ok) return out.append(h.note(`Right side: line ${rb.err.line}, column ${rb.err.col}: ${rb.err.msg}`, 'err'));
      const d = jsonDiff(ra.value, rb.value, o);
      const c = k => d.filter(x => x[0] === k).length;
      out.append(h.stats([['Added', c('add')], ['Removed', c('del')], ['Changed', c('chg')]]));
      if (!d.length) { out.append(h.note('✅ The two documents are the same (key order ignored).', 'ok')); report = 'identical'; return; }
      report = d.map(([k, p, x, y]) => k === 'add' ? `+ ${p}: ${short(x)}` : k === 'del' ? `- ${p}: ${short(x)}` : `~ ${p}: ${short(x)} → ${short(y)}`).join('\n');
      out.append(el('div', { class: 'dt-diff mm-card' }, d.map(([k, p, x, y]) => el('div', { class: { add: 'dt-add', del: 'dt-del', chg: 'dt-chg' }[k] }, k === 'add' ? `+ ${p}: ${short(x)}` : k === 'del' ? `− ${p}: ${short(x)}` : `~ ${p}: ${short(x)}  →  ${short(y)}`))), el('div', { class: 'mm-row' }, h.btn('Copy report', () => h.copy(report))));
    };
    A.oninput = Bt.oninput = h.debounce(run, 300);
    const C = (k, l) => { const c = h.check(l, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
    const dropTo = ta => { const d = h.drop({ accept: '.json', label: 'Open file', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }); d.style.padding = '8px'; d.querySelector('.mm-drop-icon').remove(); return d; };
    root.append(h.grid(h.section('Original (left)', A, el('div', { style: 'margin-top:8px' }, dropTo(A))), h.section('Changed (right)', Bt, el('div', { style: 'margin-top:8px' }, dropTo(Bt)))),
      h.card(el('div', { class: 'mm-row' }, C('ignoreOrder', 'Ignore order inside arrays'), C('icase', 'Ignore upper/lower case in text'), h.btn('⇄ Swap sides', () => { [A.value, Bt.value] = [Bt.value, A.value]; run(); }))), out);
    run();
  });

  /* ============ delimiter converters ============ */
  function delimTool(root, preset) {
    const o = { from: preset.from, to: preset.to, custom: '', quote: 'minimal', eol: '\n' };
    const ta = h.textarea({ rows: 10, value: preset.sample });
    const outP = h.out({ class: 'mm-out mm-mono' }); const info = el('div'); let out = '', name = 'data';
    const D = { comma: ',', semicolon: ';', tab: '\t', pipe: '|' };
    const run = async () => {
      info.innerHTML = ''; if (!ta.value.trim()) { outP.textContent = ''; out = ''; return; }
      const T = await parseCSV(ta.value, { header: false, delimiter: o.from === 'auto' ? '' : D[o.from] });
      const to = o.to === 'custom' ? (o.custom || ',') : D[o.to];
      out = [...T.rows].map(r => r.map(v => o.quote === 'none' ? v : csvCell(v, to, o.quote)).join(to)).join(o.eol) + o.eol;
      outP.textContent = out.length > 200000 ? out.slice(0, 200000) + '\n… (preview cut; download has everything)' : out;
      const names = { ',': 'comma', ';': 'semicolon', '\t': 'tab', '|': 'pipe' };
      info.append(h.note(`Read ${T.rows.length} rows using ${names[T.delimiter] || JSON.stringify(T.delimiter)} as the separator. Cells containing the new separator, quotes or line breaks are quoted.`, 'ok'), ...(T.errors || []).slice(0, 3).map(e => h.note(`Row ${(e.row ?? 0) + 1}: ${e.message}`, 'warn')));
    };
    ta.oninput = h.debounce(run, 250);
    const sel = (k, l, list) => { const s = h.select(list, o[k]); s.onchange = () => { o[k] = s.value; cu.style.display = o.to === 'custom' ? '' : 'none'; run(); }; return h.field(l, s); };
    const cu = h.input({ placeholder: 'custom separator', style: 'max-width:160px;display:' + (o.to === 'custom' ? '' : 'none') }); cu.oninput = () => { o.custom = cu.value; run(); };
    const ext = () => o.to === 'tab' ? 'tsv' : o.to === 'comma' ? 'csv' : 'txt';
    root.append(h.card(h.drop({ accept: '.csv,.tsv,.txt,.tab', label: 'Drop a ' + preset.what + ' file', onFiles: async ([f]) => { name = h.baseName(f.name); ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta)),
      h.card(el('div', { class: 'mm-row' }, sel('from', 'From', [['auto', 'Auto-detect'], ['comma', 'Comma ,'], ['semicolon', 'Semicolon ;'], ['tab', 'Tab'], ['pipe', 'Pipe |']]), sel('to', 'To', [['comma', 'Comma ,'], ['semicolon', 'Semicolon ;'], ['tab', 'Tab'], ['pipe', 'Pipe |'], ['custom', 'Custom']]), cu,
        sel('quote', 'Quoting', [['minimal', 'Only when needed'], ['all', 'Quote every cell'], ['nonnumeric', 'Quote text, not numbers'], ['none', 'Never (may break data)']]), sel('eol', 'Line endings', [['\n', 'LF (Mac/Linux)'], ['\r\n', 'CRLF (Windows)']]))),
      info, outP, el('div', { class: 'mm-row' }, h.btn('Copy', () => h.copy(out)), h.btn('Download', () => out && h.download(out, `${name}.${ext()}`, 'text/plain'), 'primary')));
    run();
  }
  const TSV_SAMPLE = 'name\tcity\tnote\nAva\tAustin, TX\tLikes "math"\nBen\tColumbus\tPlays bass\nChloe\tSeattle\t';
  MM.tool('tsv-to-csv', root => delimTool(root, { from: 'tab', to: 'comma', what: 'TSV', sample: TSV_SAMPLE }));
  MM.tool('csv-to-tsv', root => delimTool(root, { from: 'comma', to: 'tab', what: 'CSV', sample: SAMPLE_CSV.split('\n').slice(0, 5).join('\n') }));
  MM.tool('csv-delimiter-converter', root => delimTool(root, { from: 'auto', to: 'semicolon', what: 'CSV', sample: 'product,price,notes\n"Pencils, 12 pack",3.50,yellow\nNotebook,2.25,"wide ruled; 70 pages"\nEraser,0.99,pink' }));

  /* ============ CSV validator ============ */
  MM.tool('csv-validator', (root) => {
    const ta = h.textarea({ rows: 10, value: 'id,name,score,name\n1,Ava,88\n2,Ben,"72\n3,Chloe,95,extra,cells\n4, Diego ,abc\n\n5,Emma,91' });
    const out = el('div', { style: 'display:grid;gap:10px' });
    const o = { delim: '' };
    const run = async () => {
      out.innerHTML = ''; const raw = ta.value; if (!raw.trim()) return;
      const Papa = await h.vendor('papaparse');
      const issues = []; const add = (lvl, msg) => issues.push([lvl, msg]);
      if (raw.charCodeAt(0) === 0xFEFF) add('warn', 'Starts with a byte-order mark (BOM). Most apps cope, but some show a strange character in the first header.');
      const crlf = (raw.match(/\r\n/g) || []).length, lf = (raw.match(/(?<!\r)\n/g) || []).length;
      if (crlf && lf) add('warn', `Mixed line endings: ${crlf} Windows (CRLF) and ${lf} Unix (LF).`);
      const r = Papa.parse(raw.replace(/^\uFEFF/, ''), { delimiter: o.delim, skipEmptyLines: false });
      const rows = r.data; const d = r.meta.delimiter;
      r.errors.forEach(e => add('err', `Row ${(e.row ?? 0) + 1}: ${e.message}${e.code === 'MissingQuotes' ? ' (a quote is opened but never closed, so the rest of the file is swallowed into one cell)' : ''}`));
      if (!rows.length) return out.append(h.note('No rows found.', 'err'));
      const head = rows[0]; const w = head.length;
      const seen = {}; head.forEach((c, i) => { const k = c.trim(); if (!k) add('err', `Header ${i + 1} is empty.`); if (c !== k) add('warn', `Header "${c}" has spaces at its edges.`); if (k) { if (seen[k]) add('err', `Duplicate header "${k}" (columns ${seen[k]} and ${i + 1}).`); else seen[k] = i + 1; } });
      let empty = 0; const ragged = [];
      rows.slice(1).forEach((row, i) => { const line = i + 2; if (row.length === 1 && row[0] === '') { if (i < rows.length - 2) empty++; return; } if (row.length !== w) ragged.push([line, row.length]); });
      if (empty) add('warn', `${empty} blank row(s) inside the data.`);
      ragged.slice(0, 20).forEach(([l, n]) => add('err', `Row ${l} has ${n} field${n === 1 ? '' : 's'} but the header has ${w}.`));
      if (ragged.length > 20) add('err', `…and ${ragged.length - 20} more rows with the wrong number of fields.`);
      const body = rows.slice(1).filter(r => !(r.length === 1 && r[0] === ''));
      head.forEach((c, i) => {
        const vals = body.map(r => r[i]).filter(v => v != null && v.trim() !== '');
        const nums = vals.filter(v => isFinite(toNum(v)));
        if (vals.length >= 3 && nums.length / vals.length >= 0.7 && nums.length < vals.length) { const bad = body.map((r, j) => [j + 2, r[i]]).filter(([, v]) => v != null && v.trim() !== '' && !isFinite(toNum(v))).slice(0, 5); add('warn', `Column "${c}" is mostly numbers but has text: ${bad.map(([l, v]) => `row ${l} = "${v}"`).join(', ')}.`); }
        const padded = body.filter(r => r[i] != null && r[i] !== r[i].trim()).length; if (padded) add('info', `Column "${c}": ${padded} cell(s) with extra spaces at the edges.`);
      });
      const errs = issues.filter(x => x[0] === 'err').length, warns = issues.filter(x => x[0] === 'warn').length;
      out.append(h.stats([['Rows (incl. header)', rows.length], ['Columns', w], ['Separator', { ',': 'comma', ';': 'semicolon', '\t': 'tab', '|': 'pipe' }[d] || JSON.stringify(d)], ['Errors', errs], ['Warnings', warns]]),
        !errs && !warns ? h.note('✅ This CSV looks valid and consistent.', 'ok') : h.note(errs ? `❌ Found ${errs} error(s) that will likely break imports.` : '⚠️ Valid, with a few things worth checking.', errs ? 'err' : 'warn'),
        ...issues.map(([lvl, m]) => h.note((lvl === 'err' ? '⛔ ' : lvl === 'warn' ? '⚠️ ' : 'ℹ️ ') + m, lvl === 'info' ? '' : lvl)));
    };
    ta.oninput = h.debounce(run, 300);
    const ds = h.select([['', 'Auto-detect'], [',', 'Comma'], [';', 'Semicolon'], ['\t', 'Tab'], ['|', 'Pipe']], ''); ds.onchange = () => { o.delim = ds.value; run(); };
    root.append(h.card(h.drop({ accept: '.csv,.tsv,.txt', label: 'Drop a CSV to check', onFiles: async ([f]) => { ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta), el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.field('Separator', ds))), out);
    run();
  });

  /* ============ CSV formatter ============ */
  MM.tool('csv-formatter', (root) => {
    const o = { delim: ',', quote: 'minimal', eol: '\n', trim: true, empty: true, pad: true, header: 'keep', bom: false, align: false };
    const ta = h.textarea({ rows: 10, value: 'Name ,  Score,City\n  Ava,88 , "Austin"\r\nBen,72,Columbus\n\n"Chloe",95\n' });
    const outP = h.out({ class: 'mm-out mm-mono' }); const info = el('div'); let out = '', name = 'data';
    const run = async () => {
      info.innerHTML = ''; if (!ta.value.trim()) return;
      const T = await parseCSV(ta.value, { keepEmpty: !o.empty });
      if (o.trim) OPS.trim(T); if (o.empty) OPS.emptyRows(T);
      if (o.header !== 'keep') T.cols = T.cols.map(c => headerCase(c, o.header));
      if (!o.pad) T.rows = T.rows.map(r => { let x = r.slice(); while (x.length && x[x.length - 1] === '') x.pop(); return x; });
      const d = o.delim === 'tab' ? '\t' : o.delim;
      if (o.align) { const all = [T.cols, ...T.rows]; const w = T.cols.map((_, i) => arrMax(all.map(r => (r[i] ?? '').length))); out = all.map(r => r.map((v, i) => (v ?? '').padEnd(w[i])).join(' | ').trimEnd()).join('\n') + '\n'; }
      else out = (o.bom ? '\uFEFF' : '') + toCSV(T, d, o.quote, o.eol);
      outP.textContent = out;
      info.append(h.note(`${T.rows.length} rows × ${T.cols.length} columns formatted.${o.align ? ' Aligned view is for reading only; download it as .txt.' : ''}`, 'ok'));
    };
    ta.oninput = h.debounce(run, 250);
    const sel = (k, l, list) => { const s = h.select(list, o[k]); s.onchange = () => { o[k] = s.value; run(); }; return h.field(l, s); };
    const C = (k, l) => { const c = h.check(l, o[k]); c.input.onchange = () => { o[k] = c.input.checked; run(); }; return c; };
    root.append(h.card(h.drop({ accept: '.csv,.tsv,.txt', label: 'Drop a CSV file', onFiles: async ([f]) => { name = h.baseName(f.name); ta.value = await f.text(); run(); } }), el('div', { style: 'margin-top:10px' }, ta)),
      h.card(el('div', { class: 'mm-row' }, sel('delim', 'Separator', [[',', 'Comma'], [';', 'Semicolon'], ['tab', 'Tab'], ['|', 'Pipe']]), sel('quote', 'Quoting', [['minimal', 'Only when needed'], ['all', 'Every cell'], ['nonnumeric', 'Text cells only']]), sel('eol', 'Line endings', [['\n', 'LF'], ['\r\n', 'CRLF (Excel on Windows)']]), sel('header', 'Header names', [['keep', 'Keep'], ['snake', 'snake_case'], ['lower', 'lowercase'], ['title', 'Title Case']])),
        el('div', { class: 'mm-row', style: 'margin-top:8px' }, C('trim', 'Trim cells'), C('empty', 'Remove empty rows'), C('pad', 'Pad short rows to full width'), C('bom', 'Add BOM (helps Excel read UTF-8)'), C('align', 'Aligned text view'))),
      info, outP, el('div', { class: 'mm-row' }, h.btn('Copy', () => h.copy(out)), h.btn('Download', () => out && h.download(out, name + (o.align ? '-aligned.txt' : o.delim === 'tab' ? '.tsv' : '-formatted.csv'), 'text/plain'), 'primary')));
    run();
  });

  /* ============ Statistics ============ */
  const SAMPLE_NUMS = '12, 15, 15, 18, 21, 22, 22, 22, 25, 29, 31, 48';
  const listShort = (a, n = 40) => a.slice(0, n).map(v => fmt(v)).join(', ') + (a.length > n ? ` … (${a.length} values)` : '');
  function numbersInput(run, value = SAMPLE_NUMS) {
    const ta = h.textarea({ rows: 4, value, placeholder: 'Type or paste numbers separated by commas, spaces or new lines' });
    ta.oninput = h.debounce(() => run(parseNumbers(ta.value)), 200);
    const drop = h.drop({ accept: '.csv,.txt,.tsv,.xlsx,.xls', label: 'Or drop a file of numbers (CSV, text or Excel)', onFiles: async ([f]) => {
      try { if (/xlsx?$/.test(h.ext(f.name))) { const T = await readFileTable(f); ta.value = T.rows.flat().filter(v => isFinite(toNum(v))).join(', '); } else ta.value = await f.text(); run(parseNumbers(ta.value)); } catch (e) { h.toast(e.message, 'err'); }
    } });
    drop.style.padding = '12px';
    return { el: h.card(h.field('Your numbers', ta), el('div', { style: 'margin-top:8px' }, drop)), go: () => run(parseNumbers(ta.value)) };
  }
  MM.tool('statistics-calculator', (root) => {
    styled(root);
    let method = 'linear', nums = [];
    const out = el('div', { style: 'display:grid;gap:12px' });
    const run = list => {
      nums = list; out.innerHTML = '';
      if (nums.length < 1) return out.append(h.note('Enter at least one number.', 'warn'));
      const d = describe(nums, method), n = d.n;
      const med = n % 2 ? `n is odd, so the median is the middle value (position ${(n + 1) / 2}): ${fmt(d.median)}` : `n is even, so average the two middle values (positions ${n / 2} and ${n / 2 + 1}): (${fmt(d.sorted[n / 2 - 1])} + ${fmt(d.sorted[n / 2])}) ÷ 2 = ${fmt(d.median)}`;
      out.append(h.stats([['Count (n)', n], ['Sum', fmt(d.sum)], ['Mean', fmt(d.mean)], ['Median', fmt(d.median)], ['Mode', d.modes.length ? d.modes.map(v => fmt(v)).join(', ') : 'none'], ['Range', fmt(d.range)], ['Min', fmt(d.min)], ['Max', fmt(d.max)],
        ['Std dev (sample, s)', fmt(d.sdS)], ['Std dev (population, σ)', fmt(d.sdP)], ['Variance (sample)', fmt(d.varS)], ['Variance (population)', fmt(d.varP)], ['Q1', fmt(d.q1)], ['Q3', fmt(d.q3)], ['IQR', fmt(d.iqr)], ['Std error of mean', fmt(d.se)], ['Skewness', fmt(d.skew, 3)], ['Geometric mean', fmt(d.geo)]]));
      const work = [
        `Sorted: ${listShort(d.sorted)}`,
        '',
        `Mean = sum ÷ n = ${fmt(d.sum)} ÷ ${n} = ${fmt(d.mean)}`,
        `Median: ${med}`,
        `Mode: ${d.modes.length ? `${d.modes.map(v => fmt(v)).join(', ')} (appears ${d.maxF} times)` : 'no value repeats, so there is no mode'}`,
        `Range = max − min = ${fmt(d.max)} − ${fmt(d.min)} = ${fmt(d.range)}`,
        '',
        `Sum of squared differences from the mean: Σ(x − ${fmt(d.mean)})² = ${fmt(d.ss)}`,
        `Population variance σ² = ${fmt(d.ss)} ÷ n (${n}) = ${fmt(d.varP)}  →  σ = √${fmt(d.varP)} = ${fmt(d.sdP)}`,
        n > 1 ? `Sample variance s² = ${fmt(d.ss)} ÷ (n − 1) (${n - 1}) = ${fmt(d.varS)}  →  s = √${fmt(d.varS)} = ${fmt(d.sdS)}` : 'Sample variance needs at least 2 values.',
        '',
        `Quartiles use: ${PCT_METHODS[method].name}`,
        `Q1 = ${fmt(d.q1)}, Q3 = ${fmt(d.q3)}, IQR = Q3 − Q1 = ${fmt(d.iqr)}`,
        `Outlier fences = Q1 − 1.5×IQR = ${fmt(d.lf)} and Q3 + 1.5×IQR = ${fmt(d.uf)}`,
        `Outliers: ${d.outliers.length ? listShort(d.outliers) : 'none'}`,
      ].join('\n');
      const freq = new Map(); nums.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
      const box = el('div', { html: n > 1 && d.range ? chartSVG({ type: 'bar', ...histogram(nums), series: [{ name: 'Count', values: histogram(nums).values }], labels: histogram(nums).labels, title: 'Distribution', yLabel: 'Count', width: 760, height: 340 }) : '' , class: n > 1 && d.range ? 'dt-chart' : '' });
      out.append(h.section('Show the working', h.out({ class: 'mm-out mm-mono', text: work }), el('div', { class: 'mm-row', style: 'margin-top:8px' }, h.copyBtn(work, 'Copy working'))), box,
        h.section('Frequency table', h.table(['Value', 'Count', 'Relative %', 'Cumulative %'], (() => { let c = 0; return [...freq].sort((a, b) => a[0] - b[0]).slice(0, 300).map(([v, f]) => { c += f; return [fmt(v), f, round(f / n * 100, 2) + '%', round(c / n * 100, 2) + '%']; }); })())));
    };
    const ni = numbersInput(run);
    const ms = h.select(Object.entries(PCT_METHODS).map(([k, v]) => [k, v.name]), method); ms.onchange = () => { method = ms.value; run(nums); };
    root.append(ni.el, h.card(h.field('Quartile method', ms)), out);
    ni.go();
  });

  MM.tool('standard-deviation', (root) => {
    let nums = []; const out = el('div', { style: 'display:grid;gap:12px' });
    const run = list => {
      nums = list; out.innerHTML = ''; if (nums.length < 2) return out.append(h.note('Enter at least two numbers.', 'warn'));
      const d = describe(nums), n = d.n;
      out.append(h.grid(
        h.section('Sample (s) · data is part of a bigger group', el('div', { class: 'mm-big' }, fmt(d.sdS)), h.out({ class: 'mm-out mm-mono', text: `s² = Σ(x − x̄)² ÷ (n − 1)\n   = ${fmt(d.ss)} ÷ ${n - 1}\n   = ${fmt(d.varS)}\ns  = √${fmt(d.varS)} = ${fmt(d.sdS)}` })),
        h.section('Population (σ) · data is the whole group', el('div', { class: 'mm-big' }, fmt(d.sdP)), h.out({ class: 'mm-out mm-mono', text: `σ² = Σ(x − μ)² ÷ n\n   = ${fmt(d.ss)} ÷ ${n}\n   = ${fmt(d.varP)}\nσ  = √${fmt(d.varP)} = ${fmt(d.sdP)}` }))),
        h.stats([['n', n], ['Mean', fmt(d.mean)], ['Σ(x − mean)²', fmt(d.ss)], ['Coefficient of variation', fmt(d.sdS / d.mean * 100, 2) + '%'], ['Std error (s ÷ √n)', fmt(d.se)], ['Within ±1 s', `${nums.filter(v => Math.abs(v - d.mean) <= d.sdS).length} of ${n}`]]),
        h.section('Step by step', el('p', null, `1. Mean x̄ = ${fmt(d.sum)} ÷ ${n} = ${fmt(d.mean)}. 2. Subtract the mean from each value. 3. Square each difference. 4. Add the squares. 5. Divide by n − 1 (sample) or n (population). 6. Take the square root.`),
          h.table(['#', 'x', 'x − mean', '(x − mean)²'], [...nums.slice(0, 500).map((v, i) => [i + 1, fmt(v), fmt(v - d.mean), fmt((v - d.mean) ** 2)]), ['Σ', fmt(d.sum), fmt(nums.reduce((a, v) => a + v - d.mean, 0)), fmt(d.ss)]])),
        h.note('Not sure which to use? If your numbers are every member of the group (the whole class), use population σ. If they are a sample used to estimate a bigger group, use sample s.'));
    };
    const ni = numbersInput(run, '4, 8, 6, 5, 3, 7, 9, 5');
    root.append(ni.el, out); ni.go();
  });

  MM.tool('percentile-calculator', (root) => {
    styled(root);
    let nums = [], method = 'linear', p = 90, val = '';
    const out = el('div', { style: 'display:grid;gap:12px' });
    const run = list => {
      nums = list; out.innerHTML = ''; if (!nums.length) return out.append(h.note('Enter some numbers.', 'warn'));
      const s = sortNum(nums), n = s.length, M = PCT_METHODS[method];
      const P = q => percentile(s, q, method).v;
      const r = percentile(s, p / 100, method);
      const rawRank = M.rank(p / 100, n);
      let work = `Method: ${M.name}\nSorted (${n} values, positions start at 1): ${listShort(s)}\n\n`;
      if (method === 'linear') work += `rank = (n − 1) × p + 1 = (${n} − 1) × ${p / 100} + 1 = ${fmt(rawRank + 1)}\n`;
      else if (method === 'exclusive') work += `rank = (n + 1) × p = (${n} + 1) × ${p / 100} = ${fmt(rawRank + 1)}${rawRank < 0 || rawRank > n - 1 ? '  (outside 1…n, so it is clamped to the nearest end)' : ''}\n`;
      else if (method === 'nearest') work += `rank = ceil(p × n) = ceil(${p / 100} × ${n}) = ${rawRank + 1}\n`;
      else work += `rank = (n − 1) × p + 1 = ${fmt((n - 1) * p / 100 + 1)}\n`;
      if (M.discrete) work += `Take the value at position ${r.r + 1}: ${fmt(r.v)}`;
      else if (r.lo === r.hi) work += `The rank is a whole number, so P${p} = value at position ${r.lo + 1} = ${fmt(r.v)}`;
      else if (M.mid) work += `Halfway between positions ${r.lo + 1} (${fmt(s[r.lo])}) and ${r.hi + 1} (${fmt(s[r.hi])}) = ${fmt(r.v)}`;
      else work += `Between positions ${r.lo + 1} (${fmt(s[r.lo])}) and ${r.hi + 1} (${fmt(s[r.hi])}), fraction ${fmt(r.f)}:\nP${p} = ${fmt(s[r.lo])} + ${fmt(r.f)} × (${fmt(s[r.hi])} − ${fmt(s[r.lo])}) = ${fmt(r.v)}`;
      const q1 = P(0.25), q2 = P(0.5), q3 = P(0.75);
      out.append(el('div', { class: 'mm-big' }, `P${p} = ${fmt(r.v)}`), h.section('Show the working', h.out({ class: 'mm-out mm-mono', text: work })),
        h.stats([['Q1 (P25)', fmt(q1)], ['Median (P50)', fmt(q2)], ['Q3 (P75)', fmt(q3)], ['IQR', fmt(q3 - q1)], ['Min', fmt(s[0])], ['Max', fmt(s[n - 1])]]));
      const v = parseFloat(val);
      if (isFinite(v)) { const below = s.filter(x => x < v).length, eq = s.filter(x => x === v).length; out.append(h.note(`Percentile rank of ${v}: ${fmt((below + 0.5 * eq) / n * 100, 2)}% (${below} values below it, ${eq} equal; rank = (below + ½·equal) ÷ n × 100).`, 'ok')); }
      out.append(h.section('Percentile table', h.table(['Percentile', 'Value'], [1, 5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95, 99].map(q => ['P' + q, fmt(P(q / 100))]))));
      // box plot
      const lo = s[0], hi = s[n - 1], W = 700, X = x => 30 + (hi === lo ? 0.5 : (x - lo) / (hi - lo)) * (W - 60);
      out.append(el('div', { class: 'dt-chart', html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 110" font-family="system-ui" font-size="12"><line x1="${X(lo)}" x2="${X(hi)}" y1="45" y2="45" stroke="#666" stroke-width="2"/><rect x="${X(q1)}" y="22" width="${Math.max(1, X(q3) - X(q1))}" height="46" rx="4" fill="#257de0" fill-opacity=".25" stroke="#257de0" stroke-width="2"/><line x1="${X(q2)}" x2="${X(q2)}" y1="22" y2="68" stroke="#191919" stroke-width="2.5"/>${[[lo, 'min'], [q1, 'Q1'], [q2, 'median'], [q3, 'Q3'], [hi, 'max']].map(([x, l], i) => `<line x1="${X(x)}" x2="${X(x)}" y1="${i % 4 === 0 ? 35 : 68}" y2="${i % 4 === 0 ? 55 : 74}" stroke="#666" stroke-width="2"/><text x="${X(x)}" y="${i % 2 ? 98 : 88}" text-anchor="middle" fill="#191919">${l} ${fmt(x, 2)}</text>`).join('')}<circle cx="${X(r.v)}" cy="12" r="5" fill="#f47230"/><text x="${X(r.v)}" y="9" dx="9" fill="#191919">P${p}</text></svg>` }));
    };
    const ni = numbersInput(run);
    const ms = h.select(Object.entries(PCT_METHODS).map(([k, v]) => [k, v.name]), method); ms.onchange = () => { method = ms.value; run(nums); };
    const pi = h.num({ value: p, min: 0, max: 100 }); pi.oninput = () => { const x = +pi.value; if (x >= 0 && x <= 100) { p = x; run(nums); } };
    const vi = h.num({ placeholder: 'optional' }); vi.oninput = () => { val = vi.value; run(nums); };
    root.append(ni.el, h.card(el('div', { class: 'mm-row' }, h.field('Percentile (0–100)', pi), h.field('Method', ms), h.field('Percentile rank of value', vi))), out,
      h.note('Different programs compute percentiles differently. Excel PERCENTILE / PERCENTILE.INC and NumPy’s default match "Linear interpolation".'));
    ni.go();
  });
})();
