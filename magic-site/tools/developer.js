/* Developer tools for Mr. Morris' Magic Site.
 * Main file: shared helpers, encoders, JSON and URL tools, plus registration of every tool.
 * Heavier engines live in tools/developer-*.js and load on demand. */
(function () {
  'use strict';
  const D = window.MMDev = window.MMDev || {};
  const h0 = MM.h, el = h0.el;
  const part = name => h0.loadScript('tools/developer-' + name + '.js');
  D.part = part;

  /* ------------------------------------------------------------------ styles */
  const CSS = `
.dv-seg{display:inline-flex;flex-wrap:wrap;gap:6px}
.mm-stats.dv-wstats{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
.mm-stats.dv-wstats .mm-stat b{word-break:normal;overflow-wrap:anywhere;font-size:19px}
.dv-seg .mm-btn.on{background:var(--gold);color:var(--plum)}
.dv-out{min-height:60px}
.dv-hl{white-space:pre-wrap;word-break:break-word}
.dv-mark{background:var(--gold);color:var(--plum);border-radius:3px;box-shadow:0 0 0 1px var(--plum) inset}
.dv-mark.alt{background:var(--teal)}
.dv-mark.zero{border-left:2px solid var(--coral);background:none;box-shadow:none}
.dv-code .k{color:#7c3aed;font-weight:700}.dv-code .s{color:#0a7d55}.dv-code .n{color:#c2410c}.dv-code .c{color:#7a7a8c;font-style:italic}
.dv-code .f{color:#1d4ed8}.dv-code .t{color:#b4235a}.dv-code .a{color:#a16207}.dv-code .p{color:#0e7490}.dv-code .o{color:#6b21a8}.dv-code .b{color:#be185d}.dv-code .v{color:#0369a1}
[data-theme=dark] .dv-code .k{color:#c9a0ff}[data-theme=dark] .dv-code .s{color:#7ee2b0}[data-theme=dark] .dv-code .n{color:#ffb37a}[data-theme=dark] .dv-code .c{color:#9c92b5}
[data-theme=dark] .dv-code .f{color:#8cb8ff}[data-theme=dark] .dv-code .t{color:#ff8fb8}[data-theme=dark] .dv-code .a{color:#f6d365}[data-theme=dark] .dv-code .p{color:#67e8f9}[data-theme=dark] .dv-code .o{color:#e0b3ff}[data-theme=dark] .dv-code .b{color:#ff9ad5}[data-theme=dark] .dv-code .v{color:#7dd3fc}
.dv-diff{width:100%;border-collapse:collapse;font:13px/1.45 var(--mono);table-layout:fixed}
.dv-diff td{padding:1px 6px;vertical-align:top;white-space:pre-wrap;word-break:break-word}
.dv-diff td.ln{width:3.6em;text-align:right;color:var(--muted);user-select:none;background:var(--soft)}
.dv-diff tr.del td.tx.l,.dv-diff td.del{background:color-mix(in srgb,var(--coral) 22%,transparent)}
.dv-diff tr.ins td.tx.r,.dv-diff td.ins{background:color-mix(in srgb,var(--teal) 24%,transparent)}
.dv-diff tr.gap td{background:var(--soft);color:var(--muted);text-align:center;font-style:italic}
.dv-del{background:color-mix(in srgb,var(--coral) 55%,transparent);text-decoration:line-through;border-radius:2px}
.dv-ins{background:color-mix(in srgb,var(--teal) 55%,transparent);text-decoration:none;border-radius:2px}
.dv-pill{display:inline-block;padding:1px 9px;border-radius:999px;border:2px solid var(--line);font:600 12px var(--display);background:var(--soft);margin:2px}
.dv-pill.ok{background:#c9f7ef;color:#063b37}.dv-pill.bad{background:#ffd6d2;color:#5c0f0a}.dv-pill.warn{background:#fff1b8;color:#4a3600}
.dv-kv{display:grid;grid-template-columns:minmax(110px,max-content) 1fr auto;gap:4px 10px;align-items:center;font-size:14px}
.dv-kv>b{font-family:var(--display);font-weight:600}
.dv-kv>code{font-family:var(--mono);word-break:break-all;background:var(--field);border:1.5px solid color-mix(in srgb,var(--line) 30%,transparent);border-radius:7px;padding:3px 7px}
.dv-list{display:flex;flex-direction:column;gap:10px}
.dv-item{border:2.5px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--field)}
.dv-item h4{margin:0 0 4px;font:600 16px var(--display)}
.dv-item code,.dv-inline{font-family:var(--mono);font-size:13px;background:var(--soft);border-radius:6px;padding:1px 6px;word-break:break-all}
.dv-tok{font:600 15px var(--mono);word-break:break-all;line-height:1.6}
.dv-tok .h{color:#dc2626}.dv-tok .p{color:#7c3aed}.dv-tok .s{color:#0891b2}
[data-theme=dark] .dv-tok .h{color:#ff8a8a}[data-theme=dark] .dv-tok .p{color:#d2b0ff}[data-theme=dark] .dv-tok .s{color:#6ee7f9}
.dv-frame{width:100%;height:420px;border:2.5px solid var(--line);border-radius:11px;background:#fff}
.dv-console{font:13px/1.45 var(--mono);background:#16102a;color:#eee;border:2.5px solid var(--line);border-radius:11px;padding:8px;max-height:320px;overflow:auto;min-height:80px}
.dv-console div{padding:2px 4px;border-bottom:1px solid #ffffff14;white-space:pre-wrap;word-break:break-word}
.dv-console .warn{color:#ffd76a;background:#ffd76a12}.dv-console .error{color:#ff8a80;background:#ff8a8014}.dv-console .info{color:#8cd3ff}.dv-console .sys{color:#9c92b5;font-style:italic}
.dv-editor{font:13.5px/1.5 var(--mono);tab-size:2;white-space:pre;overflow:auto}
.dv-kbd{display:inline-block;min-width:1.6em;text-align:center;padding:1px 6px;border:2px solid var(--line);border-bottom-width:3.5px;border-radius:7px;font:600 12px var(--mono);background:var(--field);margin:1px}
.dv-keys{display:flex;flex-direction:column;gap:4px;overflow-x:auto;padding-bottom:4px}
.dv-keys .r{display:flex;gap:4px}
.dv-keys .key{flex:none;height:38px;min-width:38px;display:grid;place-items:center;border:2px solid var(--line);border-bottom-width:4px;border-radius:8px;font:600 11px var(--display);background:var(--field);padding:0 4px;transition:background .1s}
.dv-keys .key.seen{background:color-mix(in srgb,var(--teal) 35%,var(--field))}
.dv-keys .key.down{background:var(--gold);color:var(--plum);transform:translateY(2px)}
.dv-swatch{display:inline-block;width:14px;height:14px;border-radius:4px;border:1.5px solid var(--line);vertical-align:middle}
.dv-tbl td code{font-family:var(--mono)}
.dv-scroll{max-height:560px;overflow:auto}
details.dv-help{border:2px dashed color-mix(in srgb,var(--line) 40%,transparent);border-radius:12px;padding:8px 12px}
details.dv-help summary{cursor:pointer;font:600 15px var(--display)}
`;
  if (!document.getElementById('dv-style')) document.head.append(el('style', { id: 'dv-style', text: CSS }));

  /* ------------------------------------------------------------------ small helpers */
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  D.enc = enc; D.dec = dec;
  D.utf8 = s => enc.encode(s);
  D.fromUtf8 = b => dec.decode(b);
  D.bytesToB64 = bytes => {
    let s = ''; const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  };
  D.b64ToBytes = str => {
    let s = String(str).replace(/^data:[^,]*,/, '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (/[^A-Za-z0-9+/=]/.test(s)) throw new Error('That is not valid Base64: it contains characters outside A–Z, a–z, 0–9, + / (or - _ for URL-safe).');
    s = s.replace(/=+$/, '');
    if (s.length % 4 === 1) throw new Error('That Base64 has the wrong length (one character too many or missing).');
    s += '='.repeat((4 - s.length % 4) % 4);
    const bin = atob(s); const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  D.b64url = bytes => D.bytesToB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  D.hex = (bytes, upper) => { let s = ''; for (const b of bytes) s += b.toString(16).padStart(2, '0'); return upper ? s.toUpperCase() : s; };
  D.hexToBytes = s => { s = s.replace(/[^0-9a-f]/gi, ''); if (s.length % 2) throw new Error('Hex needs an even number of digits.'); const o = new Uint8Array(s.length / 2); for (let i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16); return o; };
  D.randBytes = n => crypto.getRandomValues(new Uint8Array(n));
  D.pascal = s => (String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[A-Za-z0-9]+/g) || ['Item']).map(w => w[0].toUpperCase() + w.slice(1)).join('').replace(/^(\d)/, '_$1');
  D.pre = (text, cls) => el('pre', { class: 'mm-out' + (cls ? ' ' + cls : '') }, text);
  D.code = text => el('code', { class: 'dv-inline' }, text);
  D.pill = (text, kind) => el('span', { class: 'dv-pill' + (kind ? ' ' + kind : '') }, text);
  /* a little key/value grid with optional copy buttons */
  D.kv = (pairs, copy = true) => {
    const g = el('div', { class: 'dv-kv' });
    for (const [k, v, note] of pairs) {
      if (v == null || v === '') continue;
      g.append(el('b', null, k), el('code', null, String(v)), copy ? h0.btn('Copy', () => h0.copy(String(v)), 'small') : el('span'));
      if (note) g.append(el('span'), el('small', { class: 'mm-muted', style: 'margin-top:-4px' }, note), el('span'));
    }
    return g;
  };
  /* segmented buttons: D.seg([['a','A'],...], 'a', v => ...) ; .value */
  D.seg = (opts, value, on) => {
    const box = el('div', { class: 'dv-seg', role: 'tablist' });
    const btns = opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; const b = h0.btn(l, () => box.set(v, true), 'small'); b.dataset.v = v; return b; });
    box.set = (v, fire) => { box.value = v; btns.forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); if (fire && on) on(v); };
    box.append(...btns); box.set(value); return box;
  };
  /* textarea with Tab key inserting spaces */
  D.editor = (props = {}) => {
    const ta = h0.textarea(Object.assign({ class: 'mm-input mm-ta dv-editor', wrap: 'off' }, props));
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
        if (s === en && !e.shiftKey) { ta.setRangeText('  ', s, en, 'end'); }
        else {
          const ls = v.lastIndexOf('\n', s - 1) + 1; const block = v.slice(ls, en);
          const nb = e.shiftKey ? block.replace(/^ {1,2}/gm, '') : block.replace(/^/gm, '  ');
          ta.setRangeText(nb, ls, en, 'select');
        }
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    return ta;
  };
  /* button that opens a text file into a textarea */
  D.openBtn = (ta, accept = '', label = '📂 Open file') => {
    const inp = el('input', { type: 'file', accept, hidden: true });
    inp.onchange = async () => { const f = inp.files[0]; if (!f) return; ta.value = await f.text(); inp.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); h0.toast('Loaded ' + f.name); };
    const b = h0.btn(label, () => inp.click()); b.append(inp); return b;
  };
  D.shellQuote = s => /^[A-Za-z0-9_\/.:@%+=,-]+$/.test(s) ? s : "'" + String(s).replace(/'/g, "'\\''") + "'";

  /* JSON with helpful errors; optional comments / trailing commas */
  D.stripJsonc = text => {
    let out = '', i = 0; const n = text.length;
    while (i < n) {
      const c = text[i];
      if (c === '"') { let j = i + 1; while (j < n && text[j] !== '"') { if (text[j] === '\\') j++; j++; } out += text.slice(i, j + 1); i = j + 1; }
      else if (c === '/' && text[i + 1] === '/') { while (i < n && text[i] !== '\n') i++; }
      else if (c === '/' && text[i + 1] === '*') { const e = text.indexOf('*/', i + 2); const chunk = text.slice(i, e < 0 ? n : e + 2); out += chunk.replace(/[^\n]/g, ' '); i = e < 0 ? n : e + 2; }
      else { out += c; i++; }
    }
    return out.replace(/,(\s*[}\]])/g, ' $1');
  };
  D.jsonErr = (e, text) => {
    const msg = String(e.message || e);
    let pos = null, m;
    if ((m = msg.match(/line (\d+) column (\d+)/))) {
      const L = +m[1], C = +m[2]; const lines = text.split('\n');
      return `${msg.replace(/^JSON\.parse: /, '')}\n\n${lines[L - 1] ?? ''}\n${' '.repeat(Math.max(0, C - 1))}^`;
    }
    if ((m = msg.match(/position (\d+)/))) pos = +m[1];
    else if (/Unexpected end/.test(msg)) pos = text.length;
    if (pos == null) return msg;
    const before = text.slice(0, pos); const L = before.split('\n').length; const C = pos - before.lastIndexOf('\n');
    const line = text.split('\n')[L - 1] ?? '';
    return `${msg.replace(/^JSON\.parse: /, '').replace(/\s*\(line \d+ column \d+\)/, '')} (line ${L}, column ${C})\n\n${line}\n${' '.repeat(Math.max(0, C - 1))}^`;
  };
  D.parseJSON = (text, lenient) => {
    const src = lenient ? D.stripJsonc(text) : text;
    if (!src.trim()) throw new Error('Paste some JSON first.');
    try { return JSON.parse(src); } catch (e) { throw new Error(D.jsonErr(e, src)); }
  };
  D.indentOf = v => v === 'tab' ? '\t' : +v;

  /* ------------------------------------------------------------------ text in / text out builder */
  /* D.tio(root, h, { inLabel, outLabel, sample, placeholder, controls:[nodes], run(text) => string | {out, html, note:[text,kind], stats}, file, mime, swap, html, rows, buttons, open }) */
  D.tio = (root, h, o) => {
    const inp = o.inEl || D.editor({ rows: o.rows || 10, placeholder: o.placeholder || 'Type or paste here…', wrap: o.wrap || 'soft' });
    if (o.sample != null && !o.inEl) inp.value = o.sample;
    const out = o.html ? el('pre', { class: 'mm-out dv-out dv-code dv-hl' }) : h.textarea({ rows: o.rows || 10, readOnly: true, class: 'mm-input mm-ta', placeholder: o.outPlaceholder || 'The result appears here' });
    const msg = el('div', { class: 'dv-msg' });
    const stats = h.stats([]); stats.hidden = true;
    const extra = el('div', { class: 'mm-toolbody' });
    let last = '';
    const st = { inp, out, msg, stats, extra, get: () => last };
    const update = async () => {
      msg.innerHTML = '';
      try {
        let r = await o.run(inp.value, st);
        if (r == null) r = '';
        if (typeof r === 'string') r = { out: r };
        last = r.out ?? '';
        if (o.html) out.innerHTML = r.html ?? h.esc(last); else out.value = last;
        if (r.note) { const ns = Array.isArray(r.note[0]) ? r.note : [r.note]; ns.forEach(n => msg.append(typeof n === 'string' ? h.note(n) : h.note(n[0], n[1]))); }
        if (r.stats) { stats.set(r.stats); stats.hidden = false; } else stats.hidden = true;
        extra.innerHTML = ''; if (r.extra) extra.append(...[].concat(r.extra));
      } catch (e) {
        last = ''; if (o.html) out.textContent = ''; else out.value = '';
        stats.hidden = true; extra.innerHTML = '';
        msg.append(el('div', { class: 'mm-note err', style: 'white-space:pre-wrap;font-family:var(--mono);font-weight:500' }, '⚠️ ' + (e.message || e)));
      }
    };
    st.update = update;
    const deb = h.debounce(update, o.delay || 160);
    inp.addEventListener('input', deb);
    const ctl = o.controls && o.controls.length ? h.card(h.row(...o.controls)) : null;
    if (ctl) { ctl.addEventListener('input', deb); ctl.addEventListener('change', deb); }
    const btns = h.row(
      h.copyBtn(() => last, '📋 Copy result'),
      o.file ? h.downloadBtn(() => last || null, typeof o.file === 'function' ? o.file : () => o.file, '💾 Download', o.mime || 'text/plain') : null,
      o.swap ? h.btn('⇅ Result → input', () => { if (o.swapFn) o.swapFn(last, st); else inp.value = last; update(); }) : null,
      o.open !== false ? D.openBtn(inp, o.accept || '') : null,
      h.btn('🧹 Clear', () => { inp.value = ''; update(); inp.focus(); }),
      ...(o.buttons || []));
    const io = o.stack ? el('div', { class: 'mm-toolbody' }, h.field(o.inLabel || 'Input', inp), h.field(o.outLabel || 'Result', out))
      : h.grid(h.field(o.inLabel || 'Input', inp), h.field(o.outLabel || 'Result', out));
    root.append(...[o.top, ctl, io, msg, stats, btns, extra, o.bottom].filter(Boolean));
    update();
    return st;
  };

  /* ------------------------------------------------------------------ Base64 */
  D.sniff = bytes => {
    const b = bytes, s = (i, str) => [...str].every((c, j) => b[i + j] === c.charCodeAt(0));
    if (b[0] === 0x89 && s(1, 'PNG')) return ['image/png', 'png'];
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['image/jpeg', 'jpg'];
    if (s(0, 'GIF8')) return ['image/gif', 'gif'];
    if (s(0, 'RIFF') && s(8, 'WEBP')) return ['image/webp', 'webp'];
    if (s(0, 'RIFF') && s(8, 'WAVE')) return ['audio/wav', 'wav'];
    if (s(0, 'RIFF') && s(8, 'AVI ')) return ['video/x-msvideo', 'avi'];
    if (s(0, '%PDF')) return ['application/pdf', 'pdf'];
    if (s(0, 'PK\x03\x04')) return ['application/zip', 'zip'];
    if (b[0] === 0x1f && b[1] === 0x8b) return ['application/gzip', 'gz'];
    if (s(0, 'ID3') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return ['audio/mpeg', 'mp3'];
    if (s(4, 'ftyp')) return s(8, 'heic') || s(8, 'heix') ? ['image/heic', 'heic'] : s(8, 'avif') ? ['image/avif', 'avif'] : s(8, 'M4A') ? ['audio/mp4', 'm4a'] : ['video/mp4', 'mp4'];
    if (s(0, 'OggS')) return ['audio/ogg', 'ogg'];
    if (s(0, 'fLaC')) return ['audio/flac', 'flac'];
    if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return ['video/webm', 'webm'];
    if (s(0, 'BM')) return ['image/bmp', 'bmp'];
    if (b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0) return ['image/x-icon', 'ico'];
    if (s(0, 'wOF2')) return ['font/woff2', 'woff2'];
    if (s(0, 'wOFF')) return ['font/woff', 'woff'];
    if (s(0, '7z\xbc\xaf')) return ['application/x-7z-compressed', '7z'];
    if (s(0, 'Rar!')) return ['application/vnd.rar', 'rar'];
    if (s(0, 'MZ')) return ['application/vnd.microsoft.portable-executable', 'exe'];
    if (s(0, 'SQLite format 3')) return ['application/vnd.sqlite3', 'sqlite'];
    if (s(0, '\0asm')) return ['application/wasm', 'wasm'];
    const head = dec.decode(b.subarray(0, 300)).trimStart();
    if (/^<svg|^<\?xml[^>]*>\s*<svg/i.test(head)) return ['image/svg+xml', 'svg'];
    if (/^<!doctype html|^<html/i.test(head)) return ['text/html', 'html'];
    if (/^<\?xml/.test(head)) return ['application/xml', 'xml'];
    if (/^[{[]/.test(head)) return ['application/json', 'json'];
    return null;
  };
  const isText = bytes => { try { new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return false; } for (let i = 0; i < Math.min(bytes.length, 4000); i++) { const c = bytes[i]; if (c < 9 || (c > 13 && c < 32 && c !== 27)) return false; } return true; };
  D.isText = isText;
  const wrap76 = (s, n = 76) => s.replace(new RegExp(`(.{${n}})`, 'g'), '$1\n').replace(/\n$/, '');

  MM.tool('base64', (root, h) => {
    const mode = D.seg([['text', '✍️ Text'], ['file', '📁 File']], 'text', v => { tbox.hidden = v !== 'text'; fbox.hidden = v !== 'file'; });
    const urlsafe = h.check('URL-safe (- and _ , no padding)', false), wrap = h.check('Wrap lines at 76 chars (MIME)', false);
    const tbox = el('div', { class: 'mm-toolbody' }), fbox = el('div', { class: 'mm-toolbody', hidden: true });
    root.append(h.row(mode), tbox, fbox);
    D.tio(tbox, h, {
      inLabel: 'Text', outLabel: 'Base64', sample: 'Hello, Magic Site! ✨', controls: [urlsafe, wrap], file: 'encoded.txt',
      run: t => {
        const b = enc.encode(t); let s = urlsafe.input.checked ? D.b64url(b) : D.bytesToB64(b);
        if (wrap.input.checked) s = wrap76(s);
        return { out: s, stats: [['Text bytes', b.length], ['Base64 chars', s.replace(/\n/g, '').length], ['Growth', b.length ? '+' + Math.round((s.length / b.length - 1) * 100) + '%' : '-']] };
      },
    });
    const res = el('div', { class: 'mm-toolbody' });
    fbox.append(h.drop({ label: 'Drop any file to encode', onFiles: async ([f]) => {
      res.innerHTML = '';
      if (f.size > 50e6) h.toast('Big file! This may take a moment…');
      const bytes = await h.readBytes(f); let b64 = urlsafe.input.checked ? D.b64url(bytes) : D.bytesToB64(bytes);
      if (wrap.input.checked) b64 = wrap76(b64);
      const type = f.type || (D.sniff(bytes) || ['application/octet-stream'])[0];
      const dataUrl = `data:${type};base64,${D.bytesToB64(bytes)}`;
      const ta1 = h.textarea({ rows: 6, readOnly: true }); ta1.value = b64.length > 4e6 ? b64.slice(0, 4e6) + '\n… (preview cut; use Copy or Download for the full text)' : b64;
      const ta2 = h.textarea({ rows: 4, readOnly: true }); ta2.value = dataUrl.length > 4e6 ? dataUrl.slice(0, 4e6) + '…' : dataUrl;
      res.append(h.stats([['File', f.name], ['Type', type], ['Size', h.fmtBytes(f.size)], ['Base64 size', h.fmtBytes(b64.length)]]),
        /^image\//.test(type) ? el('img', { class: 'mm-preview', src: dataUrl, style: 'max-height:220px' }) : null,
        h.field('Base64', ta1), h.row(h.copyBtn(b64, '📋 Copy Base64'), h.downloadBtn(b64, h.baseName(f.name) + '.b64.txt', '💾 Download .txt', 'text/plain')),
        h.field('Data URL (for src="…" or CSS url(…))', ta2), h.row(h.copyBtn(dataUrl, '📋 Copy data URL'),
          /^image\//.test(type) ? h.copyBtn(`background-image: url("${dataUrl}");`, '🎨 Copy as CSS') : null,
          /^image\//.test(type) ? h.copyBtn(`<img src="${dataUrl}" alt="">`, '🖼️ Copy as <img>') : null));
    } }), res);
  });

  MM.tool('base64-decode', (root, h) => {
    const box = el('div', { class: 'mm-toolbody' });
    let bytes = null, kind = null;
    const st = D.tio(root, h, {
      inLabel: 'Base64 or data URL', outLabel: 'Decoded text', sample: 'SGVsbG8sIE1hZ2ljIFNpdGUhIOKcqA==', bottom: box,
      run: t => {
        box.innerHTML = ''; bytes = null;
        if (!t.trim()) return '';
        const mimeFromUrl = (t.match(/^\s*data:([^;,]+)/) || [])[1];
        bytes = D.b64ToBytes(t.trim());
        kind = mimeFromUrl ? [mimeFromUrl, (mimeFromUrl.split('/')[1] || 'bin').replace(/\+.*/, '').replace('jpeg', 'jpg')] : D.sniff(bytes);
        const text = isText(bytes);
        const r = { stats: [['Bytes', bytes.length], ['Looks like', kind ? kind[0] : text ? 'text' : 'binary data']] };
        if (text) r.out = dec.decode(bytes);
        else { r.out = ''; r.note = ['This decodes to binary data, not text. Use Download to save it as a file. First bytes (hex): ' + D.hex(bytes.subarray(0, 24)).replace(/(..)/g, '$1 '), 'warn']; }
        if (kind && /^image\//.test(kind[0])) {
          const url = URL.createObjectURL(new Blob([bytes], { type: kind[0] }));
          box.append(h.field('Preview', el('img', { class: 'mm-preview', src: url, style: 'max-height:260px' })));
        }
        return r;
      },
      buttons: [h.btn('💾 Download as file', () => {
        if (!bytes) return h.toast('Nothing decoded yet', 'err');
        h.download(new Blob([bytes], { type: kind ? kind[0] : 'application/octet-stream' }), 'decoded.' + (kind ? kind[1] : isText(bytes) ? 'txt' : 'bin'));
      }, 'primary')],
    });
    return () => st;
  });

  /* ------------------------------------------------------------------ URL encode / decode */
  const safeDecode = (s, plus) => {
    if (plus) s = s.replace(/\+/g, ' ');
    return s.replace(/(%[0-9A-Fa-f]{2})+/g, m => { try { return decodeURIComponent(m); } catch { return m.replace(/%[0-9A-Fa-f]{2}/g, x => { const c = parseInt(x.slice(1), 16); return c < 128 ? String.fromCharCode(c) : x; }); } });
  };
  D.safeDecode = safeDecode;
  const paramTable = (h, text) => {
    let q = text.trim(); const i = q.indexOf('?'); if (i >= 0) q = q.slice(i + 1); q = q.replace(/#.*$/, '');
    if (!q.includes('=')) return null;
    const rows = q.split('&').filter(Boolean).map(p => { const j = p.indexOf('='); const k = j < 0 ? p : p.slice(0, j), v = j < 0 ? '' : p.slice(j + 1); return [safeDecode(k, true), safeDecode(v, true), p]; });
    return h.section('🔎 Query parameters (' + rows.length + ')', h.table(['Key', 'Value (decoded)', 'Raw'], rows));
  };
  MM.tool('url-encoder', (root, h) => {
    const mode = h.select([['component', 'Component (encodeURIComponent)'], ['uri', 'Whole URL (encodeURI)'], ['form', 'Form data (spaces → +)'], ['all', 'Every character (%XX)']], 'component');
    D.tio(root, h, {
      inLabel: 'Text or URL', outLabel: 'Encoded', sample: 'https://example.com/search?q=magic tricks & café ✨&page=2', controls: [h.field('Encoding style', mode)], swap: true,
      run: t => {
        let out;
        if (mode.value === 'component') out = encodeURIComponent(t).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
        else if (mode.value === 'uri') out = encodeURI(t);
        else if (mode.value === 'form') out = encodeURIComponent(t).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, '+');
        else out = [...enc.encode(t)].map(b => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('');
        const tbl = paramTable(h, t);
        return { out, stats: [['Input chars', [...t].length], ['Encoded chars', out.length]], extra: tbl };
      },
    });
    root.append(h.note('💡 Use "Component" for a single value inside a query string. Use "Whole URL" to keep : / ? & = working as URL punctuation.'));
  });
  MM.tool('url-decoder', (root, h) => {
    const plus = h.check('Treat + as a space', true), rep = h.check('Keep decoding until nothing changes (double-encoded)', false);
    D.tio(root, h, {
      inLabel: 'Encoded URL or text', outLabel: 'Decoded', sample: 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dmagic+tricks%20%26%20caf%C3%A9%20%E2%9C%A8%26page%3D2', controls: [plus, rep], swap: true,
      run: t => {
        let out = safeDecode(t, plus.input.checked), n = 1;
        if (rep.input.checked) { let prev; while (prev !== out && n < 10) { prev = out; out = safeDecode(out, false); if (out !== prev) n++; } }
        const bad = /%(?![0-9A-Fa-f]{2})/.test(t);
        return { out, note: bad ? ['Some % signs are not followed by two hex digits; they were left as they are.', 'warn'] : rep.input.checked && n > 1 ? ['Decoded ' + n + ' layers.', 'ok'] : null, extra: paramTable(h, out) };
      },
    });
  });

  /* ------------------------------------------------------------------ HTML entities */
  const LAT1 = 'nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml'.split(' ');
  const ENT = { 34: 'quot', 38: 'amp', 39: 'apos', 60: 'lt', 62: 'gt' };
  LAT1.forEach((n, i) => (ENT[160 + i] = n));
  const GREEK = 'Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho'.split(' ');
  GREEK.forEach((n, i) => { ENT[913 + i] = n; ENT[945 + i] = n.toLowerCase(); });
  'Sigma Tau Upsilon Phi Chi Psi Omega'.split(' ').forEach((n, i) => { ENT[931 + i] = n; ENT[963 + i] = n.toLowerCase(); });
  Object.assign(ENT, { 962: 'sigmaf', 977: 'thetasym', 978: 'upsih', 982: 'piv', 338: 'OElig', 339: 'oelig', 352: 'Scaron', 353: 'scaron', 376: 'Yuml', 402: 'fnof', 710: 'circ', 732: 'tilde',
    8194: 'ensp', 8195: 'emsp', 8201: 'thinsp', 8204: 'zwnj', 8205: 'zwj', 8206: 'lrm', 8207: 'rlm', 8211: 'ndash', 8212: 'mdash', 8216: 'lsquo', 8217: 'rsquo', 8218: 'sbquo', 8220: 'ldquo', 8221: 'rdquo', 8222: 'bdquo',
    8224: 'dagger', 8225: 'Dagger', 8226: 'bull', 8230: 'hellip', 8240: 'permil', 8242: 'prime', 8243: 'Prime', 8249: 'lsaquo', 8250: 'rsaquo', 8254: 'oline', 8260: 'frasl', 8364: 'euro', 8465: 'image', 8472: 'weierp', 8476: 'real', 8482: 'trade', 8501: 'alefsym',
    8592: 'larr', 8593: 'uarr', 8594: 'rarr', 8595: 'darr', 8596: 'harr', 8629: 'crarr', 8656: 'lArr', 8657: 'uArr', 8658: 'rArr', 8659: 'dArr', 8660: 'hArr', 8704: 'forall', 8706: 'part', 8707: 'exist', 8709: 'empty', 8711: 'nabla', 8712: 'isin', 8713: 'notin', 8715: 'ni',
    8719: 'prod', 8721: 'sum', 8722: 'minus', 8727: 'lowast', 8730: 'radic', 8733: 'prop', 8734: 'infin', 8736: 'ang', 8743: 'and', 8744: 'or', 8745: 'cap', 8746: 'cup', 8747: 'int', 8756: 'there4', 8764: 'sim', 8773: 'cong', 8776: 'asymp', 8800: 'ne', 8801: 'equiv', 8804: 'le', 8805: 'ge',
    8834: 'sub', 8835: 'sup', 8836: 'nsub', 8838: 'sube', 8839: 'supe', 8853: 'oplus', 8855: 'otimes', 8869: 'perp', 8901: 'sdot', 8968: 'lceil', 8969: 'rceil', 8970: 'lfloor', 8971: 'rfloor', 10216: 'lang', 10217: 'rang', 9674: 'loz', 9824: 'spades', 9827: 'clubs', 9829: 'hearts', 9830: 'diams' });
  D.ENT = ENT;
  D.decodeEntities = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };

  MM.tool('html-entities', (root, h) => {
    const mode = h.select([['min', 'Only the 5 special characters & < > " \''], ['nonascii', 'Special characters + everything non-ASCII'], ['named', 'Use named entities where they exist (&eacute;)'], ['all', 'Every single character']], 'nonascii');
    const fmt = h.select([['hex', 'Hex (&#x263A;)'], ['dec', 'Decimal (&#9786;)']], 'hex');
    const nl = h.check('Turn line breaks into <br>', false);
    D.tio(root, h, {
      inLabel: 'Text', outLabel: 'HTML-safe text', sample: 'Tom & Jerry say "<hello>" — it\'s café time ☕ 5 > 3', controls: [h.field('What to encode', mode), h.field('Number style', fmt), nl], swap: false,
      run: t => {
        const num = cp => fmt.value === 'hex' ? `&#x${cp.toString(16).toUpperCase()};` : `&#${cp};`;
        let n = 0;
        let out = [...t].map(ch => {
          const cp = ch.codePointAt(0); const special = cp === 38 || cp === 60 || cp === 62 || cp === 34 || cp === 39;
          let r = ch;
          if (special) r = cp === 39 ? (mode.value === 'named' ? '&apos;' : '&#39;') : '&' + ENT[cp] + ';';
          else if (mode.value === 'all' && cp !== 10 && cp !== 13) r = mode.value === 'named' && ENT[cp] ? `&${ENT[cp]};` : num(cp);
          else if (cp > 126 && mode.value !== 'min') r = mode.value === 'named' && ENT[cp] ? `&${ENT[cp]};` : num(cp);
          if (r !== ch) n++;
          return r;
        }).join('');
        if (nl.input.checked) out = out.replace(/\r?\n/g, '<br>\n');
        return { out, stats: [['Characters encoded', n], ['Length before', t.length], ['Length after', out.length]] };
      },
    });
  });
  MM.tool('html-decode', (root, h) => {
    const br = h.check('Turn <br> tags into line breaks', true), strip = h.check('Remove other HTML tags', false);
    D.tio(root, h, {
      inLabel: 'HTML with entities', outLabel: 'Plain text', sample: 'Tom &amp; Jerry say &quot;&lt;hello&gt;&quot; &mdash; it&#x27;s caf&eacute; time &#9749; 5 &gt; 3', controls: [br, strip],
      run: t => {
        let s = t;
        if (br.input.checked) s = s.replace(/<br\s*\/?>/gi, '\n');
        if (strip.input.checked) s = s.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-zA-Z][^>]*>/g, '');
        const out = D.decodeEntities(s);
        const n = (t.match(/&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);?/gi) || []).length;
        return { out, stats: [['Entities found', n]] };
      },
    });
    root.append(h.note('Every one of the 2,000+ named HTML5 entities is understood, plus decimal (&#169;) and hex (&#xA9;) codes.'));
  });

  /* ------------------------------------------------------------------ number-base engine (hex / binary / octal / decimal) */
  const RADIX = {
    16: { name: 'Hex', pfx: '0x', pad: 2, re: /^[0-9a-f]+$/i },
    2: { name: 'Binary', pfx: '0b', pad: 8, re: /^[01]+$/ },
    8: { name: 'Octal', pfx: '0o', pad: 3, re: /^[0-7]+$/ },
    10: { name: 'Decimal', pfx: '', pad: 0, re: /^\d+$/ },
  };
  function radixTool(root, h, base, dir0) {
    const R = RADIX[base];
    const dir = D.seg([['enc', 'Text → ' + R.name], ['dec', R.name + ' → Text']], dir0, () => st.update());
    const unit = h.select([['utf8', 'UTF-8 bytes'], ['cp', 'Unicode code points'], ['latin1', 'Latin-1 / single bytes']], base === 10 ? 'cp' : 'utf8');
    const sep = h.select([[' ', 'Space'], ['', 'Nothing'], [', ', 'Comma'], ['\n', 'New line'], [':', 'Colon']], ' ');
    const pfx = h.select([['', 'No prefix'], ['std', base === 16 ? '0x' : base === 2 ? '0b' : base === 8 ? '0o' : '(none)'], ...(base === 16 ? [['\\x', '\\x'], ['%', '%']] : base === 8 ? [['\\', '\\ (escape)']] : [])], '');
    const upper = h.check('Uppercase', true); if (base !== 16) upper.hidden = true;
    const pad = h.check('Pad to full width', true); if (base === 10) pad.hidden = true;
    const samples = { enc: 'Hi! ✨', dec: { 16: '48 69 21 20 E2 9C A8', 2: '01001000 01101001 00100001', 8: '110 151 041', 10: '72 105 33 32 10024' }[base] };
    const st = D.tio(root, h, {
      inLabel: 'Input', outLabel: 'Result', sample: dir0 === 'enc' ? samples.enc : samples.dec, swap: true,
      top: h.row(dir), controls: [h.field('Treat characters as', unit), h.field('Separator', sep), h.field('Prefix', pfx), upper, pad],
      swapFn: (last, s) => { s.inp.value = last; dir.set(dir.value === 'enc' ? 'dec' : 'enc'); },
      run: t => {
        if (dir.value === 'enc') {
          let units;
          if (unit.value === 'utf8') units = [...enc.encode(t)];
          else if (unit.value === 'cp') units = [...t].map(c => c.codePointAt(0));
          else { units = [...t].map(c => c.codePointAt(0)); if (units.some(u => u > 255)) throw new Error('Some characters are above 255 and do not fit in one Latin-1 byte. Choose UTF-8 bytes or code points.'); }
          const p = pfx.value === 'std' ? R.pfx : pfx.value;
          const out = units.map(u => { let s = u.toString(base); if (pad.input.checked && R.pad) s = s.padStart(unit.value === 'cp' && u > 255 ? Math.ceil(s.length / R.pad) * R.pad : R.pad, '0'); if (upper.input.checked) s = s.toUpperCase(); return p + s; }).join(sep.value);
          return { out, stats: [['Characters', [...t].length], [unit.value === 'utf8' ? 'Bytes' : 'Values', units.length]] };
        }
        let s = t.trim(); if (!s) return '';
        s = s.replace(/0x|0b|0o|\\x|\\u|\\|%|U\+/gi, ' ');
        let toks = s.split(/[\s,;:|_-]+/).filter(Boolean);
        if (toks.length === 1 && R.pad && toks[0].length > R.pad && unit.value !== 'cp') {
          const w = R.pad; if (toks[0].length % w) throw new Error(`Without separators, ${R.name.toLowerCase()} must come in groups of ${w} digits.`);
          toks = toks[0].match(new RegExp(`.{${w}}`, 'g'));
        }
        const vals = toks.map(x => { if (!R.re.test(x)) throw new Error(`"${x}" is not a valid ${R.name.toLowerCase()} number.`); return parseInt(x, base); });
        if (unit.value === 'cp') { if (vals.some(v => v > 0x10ffff)) throw new Error('A value is above U+10FFFF, the largest Unicode code point.'); return String.fromCodePoint(...vals); }
        if (vals.some(v => v > 255)) throw new Error('A value is bigger than one byte (255). Switch "Treat characters as" to code points.');
        const bytes = Uint8Array.from(vals);
        if (unit.value === 'latin1') return String.fromCharCode(...bytes);
        const out = dec.decode(bytes);
        return { out, note: out.includes('�') ? ['Some bytes are not valid UTF-8 and show as �. Try "Latin-1" instead.', 'warn'] : null, stats: [['Bytes', bytes.length], ['Characters', [...out].length]] };
      },
    });
  }
  MM.tool('hex-encoder', (r, h) => radixTool(r, h, 16, 'enc'));
  MM.tool('hex-decoder', (r, h) => radixTool(r, h, 16, 'dec'));
  MM.tool('binary-converter', (r, h) => radixTool(r, h, 2, 'enc'));
  MM.tool('octal-converter', (r, h) => radixTool(r, h, 8, 'enc'));
  MM.tool('ascii-converter', (r, h) => radixTool(r, h, 10, 'enc'));

  /* ------------------------------------------------------------------ Unicode escapes & code points */
  const ESC_STYLES = [['js', 'JavaScript / JSON  \\u00E9 (surrogate pairs)'], ['es6', 'Modern JS  \\u{1F600}'], ['py', 'Python / C  \\u00E9 \\U0001F600'], ['css', 'CSS  \\E9 '], ['html', 'HTML hex  &#xE9;'], ['htmld', 'HTML decimal  &#233;'], ['uplus', 'U+00E9']];
  const escapeOne = (cp, style) => {
    const H = (n, w) => n.toString(16).toUpperCase().padStart(w, '0');
    switch (style) {
      case 'js': return cp > 0xffff ? String.fromCodePoint(cp).split('').map(c => '\\u' + H(c.charCodeAt(0), 4)).join('') : '\\u' + H(cp, 4);
      case 'es6': return '\\u{' + H(cp, 1) + '}';
      case 'py': return cp > 0xffff ? '\\U' + H(cp, 8) : '\\u' + H(cp, 4);
      case 'css': return '\\' + H(cp, 1) + ' ';
      case 'html': return '&#x' + H(cp, 1) + ';';
      case 'htmld': return '&#' + cp + ';';
      case 'uplus': return 'U+' + H(cp, 4) + ' ';
    }
  };
  D.unescapeAll = s => s
    .replace(/\\u\{([0-9a-f]{1,6})\}/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)))
    .replace(/\\U([0-9a-f]{8})/g, (_, x) => String.fromCodePoint(parseInt(x, 16)))
    .replace(/\\u([0-9a-f]{4})/gi, (_, x) => String.fromCharCode(parseInt(x, 16)))
    .replace(/\\x([0-9a-f]{2})/gi, (_, x) => String.fromCharCode(parseInt(x, 16)))
    .replace(/&#x([0-9a-f]+);?/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)))
    .replace(/&#(\d+);?/g, (_, x) => String.fromCodePoint(+x))
    .replace(/U\+([0-9a-f]{4,6}) ?/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)));
  MM.tool('unicode-converter', (root, h) => {
    const dir = D.seg([['enc', 'Text → Escapes'], ['dec', 'Escapes → Text']], 'enc', () => st.update());
    const style = h.select(ESC_STYLES, 'js');
    const only = h.check('Only escape non-ASCII characters', true);
    const st = D.tio(root, h, {
      top: h.row(dir), controls: [h.field('Escape style', style), only], sample: 'Café ☕ and 🦄 magic', swap: true,
      swapFn: (last, s) => { s.inp.value = last; dir.set(dir.value === 'enc' ? 'dec' : 'enc'); },
      run: t => {
        if (dir.value === 'dec') {
          let s = D.unescapeAll(t);
          s = s.replace(/\\([0-9a-f]{1,6}) ?/gi, (m, x) => { const c = parseInt(x, 16); return c <= 0x10ffff ? String.fromCodePoint(c) : m; });
          return s;
        }
        return [...t].map(ch => { const cp = ch.codePointAt(0); return (only.input.checked && cp < 128) ? ch : escapeOne(cp, style.value); }).join('');
      },
    });
  });
  MM.tool('code-point-converter', (root, h) => {
    const dir = D.seg([['enc', 'Text → Code points'], ['dec', 'Code points → Text']], 'enc', () => st.update());
    const fmt = h.select([['u', 'U+0041'], ['hex', '0x41'], ['dec', '65 (decimal)']], 'u');
    const sep = h.select([[' ', 'Space'], ['\n', 'New line'], [', ', 'Comma']], ' ');
    const st = D.tio(root, h, {
      top: h.row(dir), controls: [h.field('Format', fmt), h.field('Separator', sep)], sample: 'Hi 👋 é', swap: true,
      swapFn: (last, s) => { s.inp.value = last; dir.set(dir.value === 'enc' ? 'dec' : 'enc'); },
      run: t => {
        if (dir.value === 'enc') {
          const cps = [...t].map(c => c.codePointAt(0));
          const out = cps.map(cp => fmt.value === 'u' ? 'U+' + cp.toString(16).toUpperCase().padStart(4, '0') : fmt.value === 'hex' ? '0x' + cp.toString(16).toUpperCase() : String(cp)).join(sep.value);
          return { out, stats: [['Code points', cps.length], ['UTF-16 units', t.length], ['Above U+FFFF', cps.filter(c => c > 0xffff).length]] };
        }
        const toks = t.split(/[\s,;]+/).filter(Boolean);
        return toks.map(x => {
          let m; let n;
          if ((m = x.match(/^(?:U\+|0x|\\u\{?|\\U)?([0-9a-f]+)\}?$/i)) && (/^(U\+|0x|\\)/i.test(x) || fmt.value !== 'dec')) n = parseInt(m[1], 16);
          else if (/^\d+$/.test(x)) n = +x;
          else throw new Error(`"${x}" doesn't look like a code point.`);
          if (n > 0x10ffff) throw new Error(`${x} is beyond U+10FFFF.`);
          return String.fromCodePoint(n);
        }).join('');
      },
    });
  });

  /* ------------------------------------------------------------------ Base32 */
  const B32 = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', hex: '0123456789ABCDEFGHIJKLMNOPQRSTUV', crock: '0123456789ABCDEFGHJKMNPQRSTVWXYZ' };
  D.b32enc = (bytes, alpha = B32.std, padding = true) => {
    let out = '', bits = 0, val = 0;
    for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += alpha[(val >>> (bits - 5)) & 31]; bits -= 5; } }
    if (bits > 0) out += alpha[(val << (5 - bits)) & 31];
    if (padding) while (out.length % 8) out += '=';
    return out;
  };
  D.b32dec = (str, alpha = B32.std) => {
    let s = str.toUpperCase().replace(/[\s=-]/g, '');
    if (alpha === B32.crock) s = s.replace(/O/g, '0').replace(/[IL]/g, '1');
    const out = []; let bits = 0, val = 0;
    for (const c of s) { const i = alpha.indexOf(c); if (i < 0) throw new Error(`"${c}" is not a Base32 character for this alphabet.`); val = ((val << 5) | i) & 0xffff; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
    return new Uint8Array(out);
  };
  MM.tool('base32-encoder', (root, h) => {
    const dir = D.seg([['enc', 'Encode'], ['dec', 'Decode']], 'enc', () => st.update());
    const alpha = h.select([['std', 'RFC 4648 standard (A–Z, 2–7)'], ['hex', 'base32hex (0–9, A–V)'], ['crock', 'Crockford (no I L O U)']], 'std');
    const padc = h.check('Add = padding', true);
    const st = D.tio(root, h, {
      top: h.row(dir), controls: [h.field('Alphabet', alpha), padc], sample: 'Hello, Base32!', swap: true,
      swapFn: (last, s) => { s.inp.value = last; dir.set(dir.value === 'enc' ? 'dec' : 'enc'); },
      run: t => {
        const a = B32[alpha.value];
        if (dir.value === 'enc') return D.b32enc(enc.encode(t), a, padc.input.checked && alpha.value !== 'crock');
        const b = D.b32dec(t, a);
        return isText(b) ? dec.decode(b) : { out: D.hex(b), note: ['Decoded bytes are binary, shown as hex.', 'warn'] };
      },
    });
    root.append(h.note('🔐 TOTP secrets (the code under an authenticator QR) are standard Base32. Lowercase input and spaces are fine.'));
  });

  /* ------------------------------------------------------------------ ROT13 & friends */
  MM.tool('rot13', (root, h) => {
    const kind = h.select([['13', 'ROT13 (letters)'], ['5', 'ROT5 (digits only)'], ['18', 'ROT18 (letters + digits)'], ['47', 'ROT47 (all visible ASCII)'], ['n', 'Custom shift (Caesar)']], '13');
    const n = h.num({ value: 3, min: -25, max: 25, style: 'max-width:90px' });
    const nf = h.field('Shift', n); nf.hidden = true;
    kind.addEventListener('change', () => (nf.hidden = kind.value !== 'n'));
    D.tio(root, h, {
      controls: [h.field('Cipher', kind), nf], sample: 'Why did the developer go broke? Because he used up all his cache.', swap: true,
      run: t => {
        const k = kind.value;
        const rotL = (c, s) => { const a = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - a + s % 26 + 26) % 26 + a); };
        const rotD = c => String.fromCharCode((c.charCodeAt(0) - 48 + 5) % 10 + 48);
        if (k === '47') return t.replace(/[!-~]/g, c => String.fromCharCode(33 + (c.charCodeAt(0) - 33 + 47) % 94));
        return t.replace(/[a-zA-Z0-9]/g, c => {
          if (/\d/.test(c)) return k === '5' || k === '18' ? rotD(c) : c;
          if (k === '5') return c;
          return rotL(c, k === 'n' ? (parseInt(n.value) || 0) : 13);
        });
      },
    });
    root.append(h.note('ROT13, ROT18 and ROT47 undo themselves: run the result through again to get the original back.'));
  });

  /* ------------------------------------------------------------------ Morse */
  const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', _: '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.' };
  const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
  MM.tool('morse-code', (root, h) => {
    const dir = D.seg([['auto', '✨ Auto-detect'], ['enc', 'Text → Morse'], ['dec', 'Morse → Text']], 'auto', () => st.update());
    const wpm = h.num({ value: 18, min: 5, max: 40, style: 'max-width:90px' }), freq = h.num({ value: 620, min: 200, max: 1200, style: 'max-width:100px' });
    let ac = null, playing = null;
    const stop = () => { if (ac) { ac.close(); ac = null; } if (playing) { clearTimeout(playing); playing = null; } lamp.style.background = 'var(--soft)'; };
    const lamp = el('span', { style: 'display:inline-block;width:34px;height:34px;border-radius:50%;border:3px solid var(--line);background:var(--soft);vertical-align:middle' });
    const play = () => {
      stop();
      const code = isMorse(st.inp.value) ? st.inp.value : st.get();
      if (!code.trim()) return h.toast('Nothing to play', 'err');
      ac = new AudioContext(); const unit = 1.2 / (+wpm.value || 18);
      const osc = ac.createOscillator(), g = ac.createGain(); osc.frequency.value = +freq.value || 620; osc.connect(g); g.connect(ac.destination); g.gain.value = 0;
      let t = ac.currentTime + 0.05; const t0 = t; const flashes = [];
      const on = d => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.005); g.gain.setValueAtTime(0.35, t + d - 0.005); g.gain.linearRampToValueAtTime(0, t + d); flashes.push([t - t0, d]); t += d; };
      const words = code.trim().split(/\s*[/|]\s*|\s{3,}/);
      words.forEach((w, wi) => { w.trim().split(/\s+/).forEach((l, li) => { [...l].forEach((s, si) => { on(s === '.' || s === '•' ? unit : 3 * unit); if (si < l.length - 1) t += unit; }); if (li < w.trim().split(/\s+/).length - 1) t += 3 * unit; }); if (wi < words.length - 1) t += 7 * unit; });
      osc.start(); osc.stop(t + 0.1);
      const start = performance.now();
      const tick = () => { const now = (performance.now() - start) / 1000; const lit = flashes.some(([s, d]) => now >= s && now < s + d); lamp.style.background = lit ? 'var(--gold)' : 'var(--soft)'; if (now < t - t0 + 0.1 && ac) playing = setTimeout(tick, 15); else stop(); };
      tick();
    };
    const isMorse = s => s.trim() && /^[\s.\-•·—_/|]+$/.test(s.trim());
    const st = D.tio(root, h, {
      top: h.row(dir), sample: 'SOS Magic 123', swap: true,
      run: t => {
        const mode = dir.value === 'auto' ? (isMorse(t) ? 'dec' : 'enc') : dir.value;
        if (mode === 'enc') {
          const skipped = new Set();
          const out = t.toUpperCase().trim().split(/\s+/).map(w => [...w].map(c => MORSE[c] || (skipped.add(c), '')).filter(Boolean).join(' ')).filter(Boolean).join(' / ');
          return { out, note: skipped.size ? ['No Morse code for: ' + [...skipped].join(' '), 'warn'] : null };
        }
        const s = t.replace(/[•·]/g, '.').replace(/[—_]/g, '-');
        return s.trim().split(/\s*[/|]\s*|\s{3,}/).map(w => w.trim().split(/\s+/).map(c => UNMORSE[c] || (c ? '�' : '')).join('')).join(' ');
      },
      buttons: [h.btn('🔊 Play sound', play, 'teal'), h.btn('⏹ Stop', stop)],
    });
    root.append(h.card(h.row(h.field('Speed (words per minute)', wpm), h.field('Tone (Hz)', freq), el('div', null, el('div', { class: 'mm-label' }, 'Light'), lamp))),
      h.note('Letters are split by spaces and words by " / ". A dot is one unit long, a dash three.'));
    return stop;
  });

  /* ------------------------------------------------------------------ Unicode inspector */
  const GC = [['Lu', 'Uppercase letter'], ['Ll', 'Lowercase letter'], ['Lt', 'Titlecase letter'], ['Lm', 'Modifier letter'], ['Lo', 'Other letter'], ['Mn', 'Nonspacing mark'], ['Mc', 'Spacing mark'], ['Me', 'Enclosing mark'], ['Nd', 'Decimal digit'], ['Nl', 'Letter number'], ['No', 'Other number'], ['Pc', 'Connector punctuation'], ['Pd', 'Dash'], ['Ps', 'Open punctuation'], ['Pe', 'Close punctuation'], ['Pi', 'Initial quote'], ['Pf', 'Final quote'], ['Po', 'Other punctuation'], ['Sm', 'Math symbol'], ['Sc', 'Currency symbol'], ['Sk', 'Modifier symbol'], ['So', 'Other symbol'], ['Zs', 'Space separator'], ['Zl', 'Line separator'], ['Zp', 'Paragraph separator'], ['Cc', 'Control'], ['Cf', 'Format (invisible)'], ['Cs', 'Surrogate'], ['Co', 'Private use'], ['Cn', 'Unassigned']].map(([k, n]) => [k, n, new RegExp(`^\\p{${k}}$`, 'u')]);
  const SCRIPTS = ['Latin', 'Greek', 'Cyrillic', 'Armenian', 'Hebrew', 'Arabic', 'Devanagari', 'Bengali', 'Gurmukhi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Thai', 'Lao', 'Tibetan', 'Georgian', 'Hangul', 'Ethiopic', 'Cherokee', 'Khmer', 'Mongolian', 'Hiragana', 'Katakana', 'Han', 'Bopomofo', 'Sinhala', 'Myanmar', 'Braille', 'Runic', 'Ogham', 'Common', 'Inherited'].map(s => [s, new RegExp(`^\\p{Script=${s}}$`, 'u')]);
  const SPECIAL_NAMES = { 0: 'NULL', 7: 'BELL', 8: 'BACKSPACE', 9: 'TAB', 10: 'LINE FEED', 11: 'VERTICAL TAB', 12: 'FORM FEED', 13: 'CARRIAGE RETURN', 27: 'ESCAPE', 32: 'SPACE', 127: 'DELETE', 160: 'NO-BREAK SPACE', 173: 'SOFT HYPHEN', 0x200b: 'ZERO WIDTH SPACE', 0x200c: 'ZERO WIDTH NON-JOINER', 0x200d: 'ZERO WIDTH JOINER', 0x200e: 'LEFT-TO-RIGHT MARK', 0x200f: 'RIGHT-TO-LEFT MARK', 0x2028: 'LINE SEPARATOR', 0x2029: 'PARAGRAPH SEPARATOR', 0x202f: 'NARROW NO-BREAK SPACE', 0x2060: 'WORD JOINER', 0xfeff: 'BYTE ORDER MARK / ZWNBSP', 0xfe0f: 'VARIATION SELECTOR-16 (emoji style)', 0xfe0e: 'VARIATION SELECTOR-15 (text style)', 0x2002: 'EN SPACE', 0x2003: 'EM SPACE', 0x2009: 'THIN SPACE', 0x3000: 'IDEOGRAPHIC SPACE', 0xfffd: 'REPLACEMENT CHARACTER', 0x00ad: 'SOFT HYPHEN', 0x2013: 'EN DASH', 0x2014: 'EM DASH', 0x2018: 'LEFT SINGLE QUOTE', 0x2019: 'RIGHT SINGLE QUOTE', 0x201c: 'LEFT DOUBLE QUOTE', 0x201d: 'RIGHT DOUBLE QUOTE', 0x2026: 'HORIZONTAL ELLIPSIS' };
  D.charInfo = ch => {
    const cp = ch.codePointAt(0);
    const gc = GC.find(g => g[2].test(ch)) || ['?', '?'];
    const sc = (SCRIPTS.find(s => s[1].test(ch)) || ['Other'])[0];
    return { cp, gc, sc, u8: [...enc.encode(ch)].map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' '), u16: ch.split('').map(c => c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' '), name: SPECIAL_NAMES[cp] || (cp < 32 ? 'CONTROL' : '') };
  };
  /* Full character names (Unicode 15.1) from vendor/unicode-names/names.txt.gz, fetched only when the inspector
     opens. Lines are "<hex gap>;NAME" (empty gap = next code point); "@start;end;PREFIX" lines are ranges whose
     names are PREFIX-<hex> (CJK ideographs and friends). Hangul syllables and Tangut are computed here. */
  const C0 = 'NULL|START OF HEADING|START OF TEXT|END OF TEXT|END OF TRANSMISSION|ENQUIRY|ACKNOWLEDGE|ALERT (BELL)|BACKSPACE|CHARACTER TABULATION (TAB)|LINE FEED|LINE TABULATION|FORM FEED|CARRIAGE RETURN|SHIFT OUT|SHIFT IN|DATA LINK ESCAPE|DEVICE CONTROL ONE|DEVICE CONTROL TWO|DEVICE CONTROL THREE|DEVICE CONTROL FOUR|NEGATIVE ACKNOWLEDGE|SYNCHRONOUS IDLE|END OF TRANSMISSION BLOCK|CANCEL|END OF MEDIUM|SUBSTITUTE|ESCAPE|INFORMATION SEPARATOR FOUR|INFORMATION SEPARATOR THREE|INFORMATION SEPARATOR TWO|INFORMATION SEPARATOR ONE'.split('|');
  const C1 = 'PADDING CHARACTER|HIGH OCTET PRESET|BREAK PERMITTED HERE|NO BREAK HERE|INDEX|NEXT LINE|START OF SELECTED AREA|END OF SELECTED AREA|CHARACTER TABULATION SET|CHARACTER TABULATION WITH JUSTIFICATION|LINE TABULATION SET|PARTIAL LINE FORWARD|PARTIAL LINE BACKWARD|REVERSE LINE FEED|SINGLE SHIFT TWO|SINGLE SHIFT THREE|DEVICE CONTROL STRING|PRIVATE USE ONE|PRIVATE USE TWO|SET TRANSMIT STATE|CANCEL CHARACTER|MESSAGE WAITING|START OF GUARDED AREA|END OF GUARDED AREA|START OF STRING|SINGLE GRAPHIC CHARACTER INTRODUCER|SINGLE CHARACTER INTRODUCER|CONTROL SEQUENCE INTRODUCER|STRING TERMINATOR|OPERATING SYSTEM COMMAND|PRIVACY MESSAGE|APPLICATION PROGRAM COMMAND'.split('|');
  const JL = 'G GG N D DD R M B BB S SS  J JJ C K T P H'.split(' '), JV = 'A AE YA YAE EO E YEO YE O WA WAE OE YO U WEO WE WI YU EU YI I'.split(' '), JT = ' G GG GS N NJ NH D L LG LM LB LS LT LP LH M B BS S SS NG J C K T P H'.split(' ');
  let UNI = null;
  D.unicodeNames = () => UNI || (UNI = (async () => {
    const res = await fetch('vendor/unicode-names/names.txt.gz'); if (!res.ok) throw new Error('names file missing (' + res.status + ')');
    const buf = new Uint8Array(await res.arrayBuffer()); let text;
    if (buf[0] !== 0x1f || buf[1] !== 0x8b) text = dec.decode(buf); /* a server already un-gzipped it */
    else if (typeof DecompressionStream === 'function') text = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    else { const ff = await h0.vendor('fflate'); text = dec.decode(ff.gunzipSync(buf)); }
    const map = new Map(), ranges = [[0x17000, 0x187f7, 'TANGUT IDEOGRAPH'], [0x18d00, 0x18d08, 'TANGUT IDEOGRAPH']]; let cp = -1, version = '';
    for (const line of text.split('\n')) {
      if (!line) continue;
      if (line[0] === '#') { version = line.replace(/^#unicode\s*/, ''); continue; }
      if (line[0] === '@') { const [a, b, p] = line.slice(1).split(';'); ranges.push([parseInt(a, 16), parseInt(b, 16), p]); continue; }
      const k = line.indexOf(';'); cp += k ? parseInt(line.slice(0, k), 16) : 1; map.set(cp, line.slice(k + 1));
    }
    const name = cp => {
      const n = map.get(cp); if (n) return n;
      if (cp >= 0xac00 && cp <= 0xd7a3) { const s = cp - 0xac00; return 'HANGUL SYLLABLE ' + JL[Math.floor(s / 588)] + JV[Math.floor((s % 588) / 28)] + JT[s % 28]; }
      for (const [a, b, p] of ranges) if (cp >= a && cp <= b) return p + '-' + cp.toString(16).toUpperCase().padStart(4, '0');
      if (cp < 32) return '<control> ' + C0[cp]; if (cp === 127) return '<control> DELETE'; if (cp >= 0x80 && cp <= 0x9f) return '<control> ' + C1[cp - 0x80];
      if (cp >= 0xd800 && cp <= 0xdfff) return '<surrogate>';
      if ((cp >= 0xe000 && cp <= 0xf8ff) || cp >= 0xf0000) return '<private use>';
      if ((cp & 0xfffe) === 0xfffe || (cp >= 0xfdd0 && cp <= 0xfdef)) return '<noncharacter>';
      return '';
    };
    const search = (q, limit = 200) => {
      q = q.trim(); if (!q) return [];
      const hex = /^(?:U\+|0x|\\u\{?)?([0-9a-f]{2,6})\}?$/i.exec(q);
      const out = []; const seen = new Set();
      const add = cp => { if (!seen.has(cp) && cp <= 0x10ffff && out.length < limit) { seen.add(cp); out.push([cp, name(cp)]); } };
      if (hex) add(parseInt(hex[1], 16));
      const words = q.toUpperCase().split(/[\s,]+/).filter(Boolean);
      const exact = q.toUpperCase().trim();
      for (const [c, n] of map) if (n === exact) add(c);
      const wbs = words.map(w => new RegExp('(^|[ -])' + w.replace(/[^\w-]/g, '') + '($|[ -])'));
      for (const [c, n] of map) { if (out.length >= limit) break; if (words.every(w => n.includes(w)) && wbs.every(r => r.test(n))) add(c); }
      for (const [c, n] of map) { if (out.length >= limit) break; if (words.every(w => n.includes(w))) add(c); }
      return out;
    };
    return { name, search, version, count: map.size };
  })().catch(e => { UNI = null; throw e; }));
  MM.tool('unicode-inspector', (root, h) => {
    const inp = h.textarea({ rows: 3 }); inp.value = 'Café ☕ 👩🏽‍💻 a​b “quotes”';
    const stats = h.stats([]), list = el('div');
    let names = null; const status = el('div');
    const draw = () => {
      const t = inp.value; const cps = [...t];
      const g = typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter().segment(t)].length : cps.length;
      const inv = cps.filter(c => /^[\p{Cf}\p{Cc}\p{Zs}]$/u.test(c) && c !== ' ' && c !== '\n').length;
      stats.set([['Visible characters (graphemes)', g], ['Code points', cps.length], ['UTF-16 units (JS length)', t.length], ['UTF-8 bytes', enc.encode(t).length], ['Invisible / unusual spaces', inv]]);
      const rows = cps.slice(0, 2000).map(c => {
        const i = D.charInfo(c); const full = names ? names.name(i.cp) : '';
        const short = i.name || (full.startsWith('<control>') ? full.slice(10) : '');
        const show = /^[\p{Cc}\p{Cf}\p{Z}]$/u.test(c) ? el('span', { class: 'dv-pill warn' }, short || 'invisible') : el('span', { style: 'font-size:22px' }, c);
        return [show, 'U+' + i.cp.toString(16).toUpperCase().padStart(4, '0'), full || i.name || '', `${i.gc[1]} (${i.gc[0]})`, i.sc, i.u8, i.u16, `&#x${i.cp.toString(16).toUpperCase()};`, escapeOne(i.cp, i.cp > 0xffff ? 'es6' : 'js')];
      });
      list.innerHTML = '';
      list.append(h.table(['Char', 'Code point', 'Name', 'Category', 'Script', 'UTF-8', 'UTF-16', 'HTML', 'JS'], rows));
      if (cps.length > 2000) list.append(h.note('Showing the first 2,000 characters.', 'warn'));
    };
    inp.addEventListener('input', h.debounce(draw, 150));
    /* search by name */
    const q = h.input({ type: 'search', placeholder: 'e.g. smiling cat, arrow left, greek small alpha, U+2603…', class: 'mm-input' });
    const found = el('div', { class: 'dv-scroll', style: 'max-height:360px' });
    const doSearch = () => {
      found.innerHTML = ''; if (!names) { if (q.value.trim()) found.append(h.note('Names are still loading…')); return; }
      const r = names.search(q.value); if (!q.value.trim()) return;
      if (!r.length) { found.append(h.note('No character has all of those words in its name.', 'warn')); return; }
      found.append(h.table(['Char', 'Code point', 'Name', ''], r.map(([cp, n]) => {
        const ch = String.fromCodePoint(cp);
        return [el('span', { style: 'font-size:22px' }, ch), 'U+' + cp.toString(16).toUpperCase().padStart(4, '0'), n, h.row(h.btn('Copy', () => h.copy(ch), 'small'), h.btn('＋ Add', () => { inp.value += ch; draw(); }, 'small'))];
      })));
      if (r.length >= 200) found.append(h.note('Showing the first 200 matches. Add more words to narrow it down.'));
    };
    q.addEventListener('input', h.debounce(doSearch, 200));
    status.append(h.note('Loading the Unicode name list…'));
    root.append(h.field('Paste text to inspect', inp), stats, list, h.section('🔎 Find a character by name', h.field('Name words or a code point', q), found), status);
    draw();
    D.unicodeNames().then(n => { names = n; status.innerHTML = ''; status.append(h.note(`Full names for all ${n.count.toLocaleString()} named characters plus CJK, Hangul and Tangut ranges (Unicode ${n.version}). The list is downloaded from this site only when this tool opens and is used entirely in your browser.`)); draw(); doSearch(); })
      .catch(e => { status.innerHTML = ''; status.append(h.note('Could not load the full name list (' + e.message + '), so only names of special and invisible characters are shown.', 'warn')); });
  });

  /* ------------------------------------------------------------------ JSON tools */
  const jsonIndent = (sel) => h0.select([['2', '2 spaces'], ['4', '4 spaces'], ['tab', 'Tabs'], ['0', 'Minified']], sel || '2');
  const lenientBox = () => h0.check('Allow comments & trailing commas', true);
  const SAMPLE_JSON = '{\n  // comments are OK here\n  "name": "Magic Site",\n  "version": 3,\n  "tags": ["tools", "free", "browser"],\n  "owner": { "first": "Mr.", "last": "Morris", "classes": [{ "room": 12, "subject": "CS" }, { "room": 14, "subject": "Web" }] },\n  "public": true,\n  "notes": null,\n}';
  MM.tool('json-minifier', (root, h) => {
    const len = lenientBox();
    D.tio(root, h, {
      inLabel: 'JSON', outLabel: 'Minified JSON', sample: SAMPLE_JSON, controls: [len], file: 'minified.json', mime: 'application/json', accept: '.json,application/json,text/*',
      run: t => {
        const v = D.parseJSON(t, len.input.checked); const out = JSON.stringify(v);
        const a = enc.encode(t).length, b = enc.encode(out).length;
        return { out, stats: [['Before', h.fmtBytes(a)], ['After', h.fmtBytes(b)], ['Saved', a ? Math.round((1 - b / a) * 100) + '%' : '0%']], note: ['✅ Valid JSON', 'ok'] };
      },
    });
  });
  const sortDeep = (v, cmp, arrays) => {
    if (Array.isArray(v)) { const a = v.map(x => sortDeep(x, cmp, arrays)); return arrays && a.every(x => x === null || typeof x !== 'object') ? a.slice().sort((x, y) => cmp(String(x), String(y))) : a; }
    if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort(cmp).forEach(k => (o[k] = sortDeep(v[k], cmp, arrays))); return o; }
    return v;
  };
  MM.tool('json-sort-keys', (root, h) => {
    const order = h.select([['az', 'A → Z'], ['za', 'Z → A'], ['ci', 'A → Z, ignore case'], ['nat', 'Natural (item2 before item10)'], ['len', 'Shortest key first']], 'az');
    const arr = h.check('Also sort arrays of simple values', false), ind = jsonIndent(), len = lenientBox();
    D.tio(root, h, {
      inLabel: 'JSON', outLabel: 'Sorted JSON', sample: '{"zebra":1,"apple":{"pear":2,"Banana":3,"item10":0,"item2":0},"list":["c","a","b"],"Mango":true}', controls: [h.field('Order', order), h.field('Indent', ind), arr, len], file: 'sorted.json', mime: 'application/json',
      run: t => {
        const v = D.parseJSON(t, len.input.checked);
        const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
        const cmp = { az: (a, b) => (a < b ? -1 : a > b ? 1 : 0), za: (a, b) => (a < b ? 1 : a > b ? -1 : 0), ci: (a, b) => a.toLowerCase().localeCompare(b.toLowerCase()), nat: coll.compare, len: (a, b) => a.length - b.length || (a < b ? -1 : 1) }[order.value];
        return JSON.stringify(sortDeep(v, cmp, arr.input.checked), null, D.indentOf(ind.value));
      },
    });
  });
  D.flatten = (v, sep = '.', brackets = false, keepEmpty = true) => {
    const out = {};
    const walk = (x, p) => {
      if (x && typeof x === 'object') {
        const keys = Object.keys(x);
        if (!keys.length) { if (keepEmpty && p) out[p] = Array.isArray(x) ? [] : {}; return; }
        for (const k of keys) {
          const np = Array.isArray(x) ? (brackets ? `${p}[${k}]` : p ? p + sep + k : k) : p ? p + sep + k : k;
          walk(x[k], np);
        }
      } else out[p] = x;
    };
    walk(v, '');
    return out;
  };
  D.unflatten = (obj, sep = '.', arrays = true) => {
    let root;
    for (const [key, val] of Object.entries(obj)) {
      const parts = [];
      key.split(sep).forEach(seg => { const m = seg.split(/\[(\d+)\]/).filter(x => x !== ''); const idx = seg.match(/\[(\d+)\]/g); if (!idx) { parts.push(seg); return; } parts.push(m[0]); idx.forEach(i => parts.push(Number(i.slice(1, -1)))); });
      const isIdx = p => typeof p === 'number' || (arrays && /^\d+$/.test(p));
      if (root === undefined) root = isIdx(parts[0]) ? [] : {};
      let cur = root;
      parts.forEach((p, i) => {
        const k = isIdx(p) ? Number(p) : p;
        if (i === parts.length - 1) { cur[k] = val; return; }
        if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = isIdx(parts[i + 1]) ? [] : {};
        cur = cur[k];
      });
    }
    return root ?? {};
  };
  MM.tool('json-flatten', (root, h) => {
    const sep = h.input({ value: '.', style: 'max-width:80px' }), br = h.check('Arrays as [0] instead of .0', false), ke = h.check('Keep empty {} and []', true), ind = jsonIndent(), len = lenientBox();
    D.tio(root, h, {
      inLabel: 'Nested JSON', outLabel: 'Flat JSON', sample: SAMPLE_JSON, controls: [h.field('Separator', sep), h.field('Indent', ind), br, ke, len], file: 'flat.json', mime: 'application/json',
      run: t => { const f = D.flatten(D.parseJSON(t, len.input.checked), sep.value || '.', br.input.checked, ke.input.checked); return { out: JSON.stringify(f, null, D.indentOf(ind.value)), stats: [['Keys', Object.keys(f).length]] }; },
    });
  });
  MM.tool('json-unflatten', (root, h) => {
    const sep = h.input({ value: '.', style: 'max-width:80px' }), arr = h.check('Number keys become arrays', true), ind = jsonIndent(), len = lenientBox();
    D.tio(root, h, {
      inLabel: 'Flat JSON (dot-path keys)', outLabel: 'Nested JSON', sample: '{\n  "user.name": "Ada",\n  "user.langs.0": "JS",\n  "user.langs.1": "Python",\n  "user.address.city": "Columbus",\n  "active": true\n}', controls: [h.field('Separator', sep), h.field('Indent', ind), arr, len], file: 'nested.json', mime: 'application/json',
      run: t => { const v = D.parseJSON(t, len.input.checked); if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Expected a flat object like {"a.b": 1}.'); return JSON.stringify(D.unflatten(v, sep.value || '.', arr.input.checked), null, D.indentOf(ind.value)); },
    });
  });
  MM.tool('json-escape', (root, h) => {
    const q = h.check('Wrap in double quotes', true), uni = h.check('Escape non-ASCII as \\uXXXX', false), sq = h.check("Also escape ' (for single-quoted JS)", false);
    D.tio(root, h, {
      inLabel: 'Plain text', outLabel: 'JSON string literal', sample: 'She said "hi"\nthen left.\tTab → done \\ ✨', controls: [q, uni, sq],
      run: t => {
        let s = JSON.stringify(t);
        if (uni.input.checked) s = s.replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
        if (sq.input.checked) s = s.replace(/'/g, "\\'");
        return q.input.checked ? s : s.slice(1, -1);
      },
    });
  });
  MM.tool('json-unescape', (root, h) => {
    D.tio(root, h, {
      inLabel: 'JSON string literal (with or without quotes)', outLabel: 'Plain text', sample: '"She said \\"hi\\"\\nthen left.\\tTab \\u2192 done \\\\ \\u2728"',
      run: t => {
        let s = t.trim(); if (!s) return '';
        if (!(s.startsWith('"') && s.endsWith('"') && s.length > 1)) s = '"' + s.replace(/(^|[^\\])((?:\\\\)*)"/g, '$1$2\\"') + '"';
        s = s.replace(/\r?\n/g, '\\n').replace(/\t/g, '\\t').replace(/\\'/g, "'");
        try { const v = JSON.parse(s); return typeof v === 'string' ? v : JSON.stringify(v, null, 2); } catch (e) { throw new Error(D.jsonErr(e, s)); }
      },
    });
  });

  /* JSONPath: a solid subset ($ . .. * [n] [a:b:c] ['k'] [a,b] [?(@.x op v)]) */
  D.jsonPath = (data, path) => {
    path = path.trim(); if (!path.startsWith('$')) path = '$' + (path.startsWith('.') || path.startsWith('[') ? '' : '.') + path;
    let i = 1; const n = path.length;
    let nodes = [{ v: data, p: '$' }];
    const kids = node => { const v = node.v; if (Array.isArray(v)) return v.map((x, k) => ({ v: x, p: `${node.p}[${k}]` })); if (v && typeof v === 'object') return Object.keys(v).map(k => ({ v: v[k], p: `${node.p}['${k.replace(/'/g, "\\'")}']` })); return []; };
    const all = node => { const out = []; const walk = c => { out.push(c); kids(c).forEach(walk); }; walk(node); return out; };
    const child = (node, key) => {
      const v = node.v; if (v == null || typeof v !== 'object') return [];
      if (Array.isArray(v)) {
        if (key === 'length') return [{ v: v.length, p: node.p + '.length' }];
        if (/^-?\d+$/.test(key)) { let k = +key; if (k < 0) k += v.length; return k >= 0 && k < v.length ? [{ v: v[k], p: `${node.p}[${k}]` }] : []; }
        return [];
      }
      return Object.prototype.hasOwnProperty.call(v, key) ? [{ v: v[key], p: `${node.p}['${String(key).replace(/'/g, "\\'")}']` }] : [];
    };
    const slice = (node, s) => {
      const v = node.v; if (!Array.isArray(v)) return [];
      let [a, b, c] = s.split(':').map(x => x.trim() === '' ? null : parseInt(x, 10)); c = c ?? 1; if (c === 0) throw new Error('Slice step cannot be 0.');
      const L = v.length; const norm = (x, d) => x == null ? d : x < 0 ? Math.max(L + x, c > 0 ? 0 : -1) : Math.min(x, c > 0 ? L : L - 1);
      a = norm(a, c > 0 ? 0 : L - 1); b = norm(b, c > 0 ? L : -1);
      const out = []; for (let k = a; c > 0 ? k < b : k > b; k += c) out.push({ v: v[k], p: `${node.p}[${k}]` }); return out;
    };
    /* filter expression parser */
    const filterFn = src => {
      const toks = []; let j = 0;
      const re = /\s*(?:(@|\$)((?:\.[A-Za-z_$][\w$-]*|\.\*|\[\s*(?:'[^']*'|"[^"]*"|-?\d+|\*)\s*\])*)|(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)|'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|(true|false|null)\b|\/((?:[^/\\]|\\.)+)\/([a-z]*)|(==|!=|<=|>=|=~|&&|\|\||[<>!()]|in\b|nin\b|contains\b))/y;
      while (j < src.length) {
        re.lastIndex = j; const m = re.exec(src);
        if (!m) { if (/^\s*$/.test(src.slice(j))) break; throw new Error('Could not read the filter near: ' + src.slice(j, j + 15)); }
        j = re.lastIndex;
        if (m[1]) toks.push({ t: 'path', root: m[1], rest: m[2] });
        else if (m[3] != null) toks.push({ t: 'lit', v: +m[3] });
        else if (m[4] != null) toks.push({ t: 'lit', v: m[4].replace(/\\(.)/g, '$1') });
        else if (m[5] != null) toks.push({ t: 'lit', v: m[5].replace(/\\(.)/g, '$1') });
        else if (m[6]) toks.push({ t: 'lit', v: m[6] === 'true' ? true : m[6] === 'false' ? false : null });
        else if (m[7] != null) toks.push({ t: 'lit', v: new RegExp(m[7], m[8]) });
        else toks.push({ t: 'op', v: m[9] });
      }
      let k = 0;
      const peek = () => toks[k], take = () => toks[k++];
      const resolve = (tk, cur) => {
        if (tk.t === 'lit') return tk.v;
        const base = tk.root === '@' ? cur : data;
        if (!tk.rest) return base;
        try { const r = D.jsonPath(base, '$' + tk.rest); return r.length ? r[0].v : undefined; } catch { return undefined; }
      };
      const primary = () => {
        const tk = take(); if (!tk) throw new Error('The filter ended too early.');
        if (tk.t === 'op' && tk.v === '(') { const e = orE(); const cl = take(); if (!cl || cl.v !== ')') throw new Error('Missing ) in filter.'); return e; }
        if (tk.t === 'op' && tk.v === '!') { const e = primary(); return c => !e(c); }
        if (tk.t === 'op') throw new Error('Unexpected "' + tk.v + '" in filter.');
        const nx = peek();
        if (nx && nx.t === 'op' && /^(==|!=|<=|>=|<|>|=~|in|nin|contains)$/.test(nx.v)) {
          take(); const rt = take(); if (!rt) throw new Error('Missing value after ' + nx.v);
          let rhs = rt;
          if (rt.t === 'op' && rt.v === '(') throw new Error('Use [..] lists are not supported; compare with single values.');
          const op = nx.v;
          return c => {
            const a = resolve(tk, c), b = resolve(rhs, c);
            switch (op) {
              case '==': return a === b || (a != null && b != null && typeof a !== 'object' && String(a) === String(b) && typeof a === typeof b);
              case '!=': return a !== b;
              case '<': return a < b; case '<=': return a <= b; case '>': return a > b; case '>=': return a >= b;
              case '=~': return b instanceof RegExp ? b.test(String(a ?? '')) : false;
              case 'in': return Array.isArray(b) && b.includes(a);
              case 'nin': return Array.isArray(b) && !b.includes(a);
              case 'contains': return Array.isArray(a) ? a.includes(b) : typeof a === 'string' && a.includes(b);
            }
          };
        }
        return c => { const v = resolve(tk, c); return tk.t === 'path' ? v !== undefined : !!v; };
      };
      const andE = () => { let l = primary(); while (peek() && peek().v === '&&') { take(); const r = primary(); const L = l; l = c => L(c) && r(c); } return l; };
      const orE = () => { let l = andE(); while (peek() && peek().v === '||') { take(); const r = andE(); const L = l; l = c => L(c) || r(c); } return l; };
      const f = orE(); if (k < toks.length) throw new Error('Unexpected "' + (toks[k].v ?? '') + '" in filter.');
      return f;
    };
    const readBracket = () => {
      let depth = 0, j = i, q = null;
      for (; j < n; j++) { const c = path[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; } if (c === "'" || c === '"') q = c; else if (c === '[' || c === '(') depth++; else if (c === ']' || c === ')') { depth--; if (depth === 0 && c === ']') break; } }
      if (j >= n) throw new Error('A [ is never closed.');
      const inner = path.slice(i + 1, j); i = j + 1; return inner.trim();
    };
    const applySel = (list, sel) => {
      const out = [];
      if (sel === '*') { list.forEach(nd => out.push(...kids(nd))); return out; }
      if (/^\?\s*\(/.test(sel)) { const f = filterFn(sel.replace(/^\?\s*\(/, '').replace(/\)\s*$/, '')); list.forEach(nd => kids(nd).forEach(c => { try { if (f(c.v)) out.push(c); } catch { /* ignore */ } })); return out; }
      if (/^\?/.test(sel)) { const f = filterFn(sel.slice(1)); list.forEach(nd => kids(nd).forEach(c => { try { if (f(c.v)) out.push(c); } catch { /* ignore */ } })); return out; }
      if (/^\(/.test(sel)) throw new Error('Script expressions like (@.length-1) are not supported. Use [-1] for the last item.');
      const parts = []; let cur = '', q = null;
      for (let j = 0; j < sel.length; j++) { const c = sel[j]; if (q) { if (c === '\\') { cur += sel[++j]; continue; } if (c === q) q = null; else cur += c; continue; } if (c === "'" || c === '"') { q = c; continue; } if (c === ',') { parts.push(cur.trim()); cur = ''; } else cur += c; }
      parts.push(cur.trim());
      const quoted = /^['"]/.test(sel);
      for (const nd of list) for (const p of parts) {
        if (!quoted && p.includes(':')) out.push(...slice(nd, p));
        else if (!quoted && p === '*') out.push(...kids(nd));
        else out.push(...child(nd, p));
      }
      return out;
    };
    while (i < n) {
      const c = path[i];
      if (c === ' ') { i++; continue; }
      if (c === '.' && path[i + 1] === '.') {
        i += 2; const pool = []; nodes.forEach(nd => pool.push(...all(nd)));
        if (path[i] === '[') { const sel = readBracket(); nodes = applySel(pool, sel); }
        else { const m = /^(\*|[^.[\s]+)/.exec(path.slice(i)); if (!m) throw new Error('Expected a name after ..'); i += m[1].length; nodes = m[1] === '*' ? applySel(pool, '*') : pool.flatMap(nd => child(nd, m[1])); }
      } else if (c === '.') {
        i++; const m = /^(\*|[^.[\s]+)/.exec(path.slice(i)); if (!m) throw new Error('Expected a name after the dot.');
        i += m[1].length; nodes = m[1] === '*' ? applySel(nodes, '*') : nodes.flatMap(nd => child(nd, m[1]));
      } else if (c === '[') { const sel = readBracket(); nodes = applySel(nodes, sel); }
      else throw new Error(`Unexpected "${c}" at position ${i + 1} of the path.`);
    }
    return nodes;
  };
  MM.tool('json-path', (root, h) => {
    const sample = { store: { book: [{ category: 'reference', author: 'Nigel Rees', title: 'Sayings of the Century', price: 8.95 }, { category: 'fiction', author: 'Evelyn Waugh', title: 'Sword of Honour', price: 12.99 }, { category: 'fiction', author: 'Herman Melville', title: 'Moby Dick', isbn: '0-553-21311-3', price: 8.99 }, { category: 'fiction', author: 'J. R. R. Tolkien', title: 'The Lord of the Rings', isbn: '0-395-19395-8', price: 22.99 }], bicycle: { color: 'red', price: 19.95 } }, expensive: 10 };
    const json = D.editor({ rows: 14 }); json.value = JSON.stringify(sample, null, 2);
    const q = h.input({ value: '$.store.book[*].title', class: 'mm-input mm-mono' });
    const showPaths = h.check('Show paths', false);
    const out = D.pre(''), msg = el('div');
    const run = () => {
      msg.innerHTML = '';
      try {
        const data = D.parseJSON(json.value, true);
        const r = D.jsonPath(data, q.value);
        out.textContent = showPaths.input.checked ? JSON.stringify(r.map(x => x.p), null, 2) : JSON.stringify(r.map(x => x.v), null, 2);
        msg.append(h.note(`${r.length} match${r.length === 1 ? '' : 'es'}`, r.length ? 'ok' : 'warn'));
      } catch (e) { out.textContent = ''; msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    const deb = h.debounce(run, 150);
    json.oninput = deb; q.oninput = deb; showPaths.input.onchange = run;
    const ex = [['$.store.book[*].author', 'All authors'], ['$..author', 'Every author anywhere'], ['$.store.*', 'Everything in store'], ['$.store..price', 'All prices'], ['$..book[2]', 'Third book'], ['$..book[-1]', 'Last book'], ['$..book[0,1]', 'First two (list)'], ['$..book[:2]', 'First two (slice)'], ['$..book[?(@.isbn)]', 'Books with an ISBN'], ['$..book[?(@.price < 10)]', 'Books under $10'], ['$..book[?(@.price > $.expensive)]', 'Pricier than $.expensive'], ["$..book[?(@.author =~ /tolkien/i)]", 'Regex match'], ["$..book[?(@.category == 'fiction' && @.price < 15)].title", 'Combined filter'], ['$..*', 'Every value']];
    root.append(h.field('JSONPath query', q), h.row(showPaths, h.copyBtn(() => out.textContent, '📋 Copy result')), msg,
      h.grid(h.field('JSON', json), h.field('Result', out)),
      h.section('📚 Try an example', el('div', { class: 'dv-seg' }, ex.map(([p, l]) => h.btn(l, () => { q.value = p; run(); }, 'small')))),
      el('details', { class: 'dv-help' }, el('summary', null, 'Syntax cheat sheet'), h.table(['Syntax', 'Meaning'], [['$', 'The root'], ['.name or [\'name\']', 'A child key'], ['..name', 'Search all levels for name'], ['* or [*]', 'All children'], ['[0], [-1]', 'Array index (negative counts from the end)'], ['[0,2]', 'Several indexes or keys'], ['[1:3], [::2]', 'Slice start:end:step'], ['[?(@.x > 5)]', 'Filter: == != < <= > >= =~ /re/ && || !'], ['[?(@.x)]', 'Items that have x'], ['.length', 'Length of an array']])));
    run();
  });

  /* JSON → TypeScript */
  D.jsonToTs = (value, o = {}) => {
    const rootName = D.pascal(o.root || 'Root');
    const newShape = () => ({ kinds: new Set(), fields: new Map(), objs: 0, el: null, arrays: 0 });
    const merge = (s, v) => {
      if (v === null) s.kinds.add('null');
      else if (Array.isArray(v)) { s.kinds.add('array'); s.arrays++; s.el = s.el || newShape(); v.forEach(x => merge(s.el, x)); }
      else if (typeof v === 'object') { s.kinds.add('object'); s.objs++; for (const k of Object.keys(v)) { if (!s.fields.has(k)) s.fields.set(k, { shape: newShape(), count: 0 }); const f = s.fields.get(k); f.count++; merge(f.shape, v[k]); } }
      else s.kinds.add(typeof v === 'number' && Number.isInteger(v) && o.intComment ? 'number' : typeof v);
      return s;
    };
    const shape = merge(newShape(), value);
    const decls = []; const byBody = new Map(); const used = new Set();
    const uniq = name => { let n = name, i = 2; while (used.has(n)) n = name + i++; used.add(n); return n; };
    const singular = s => s.replace(/ies$/i, 'y').replace(/(ss|us)$/i, '$1').replace(/([^s])s$/i, '$1');
    const keyStr = k => /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
    const emit = (s, name) => {
      const parts = [];
      if (s.kinds.has('string')) parts.push('string');
      if (s.kinds.has('number')) parts.push('number');
      if (s.kinds.has('boolean')) parts.push('boolean');
      if (s.kinds.has('object')) {
        const lines = [];
        const tmpName = D.pascal(name);
        for (const [k, f] of s.fields) {
          const opt = f.count < s.objs || (o.nullOptional && f.shape.kinds.size === 1 && f.shape.kinds.has('null'));
          let t = emit(f.shape, k);
          lines.push(`${o.readonly ? 'readonly ' : ''}${keyStr(k)}${opt && o.optional !== false ? '?' : ''}: ${t};`);
        }
        const body = lines.length ? '{\n' + lines.map(l => '  ' + l).join('\n') + '\n}' : (o.type ? 'Record<string, unknown>' : '{}');
        if (byBody.has(body)) parts.push(byBody.get(body));
        else {
          const nm = uniq(tmpName || 'Item'); byBody.set(body, nm);
          const ex = o.export ? 'export ' : '';
          decls.push(o.type || !lines.length && o.type ? `${ex}type ${nm} = ${body};` : `${ex}interface ${nm} ${lines.length ? body : '{}'}`);
          parts.push(nm);
        }
      }
      if (s.kinds.has('array')) {
        let t = s.el && s.el.kinds.size ? emit(s.el, singular(name)) : 'unknown';
        parts.push(/\|/.test(t) ? `(${t})[]` : `${t}[]`);
      }
      if (s.kinds.has('null')) parts.push('null');
      return parts.length ? parts.join(' | ') : 'unknown';
    };
    const top = emit(shape, rootName);
    if (!shape.kinds.has('object') || shape.kinds.size > 1) decls.push(`${o.export ? 'export ' : ''}type ${uniq(rootName === top ? rootName + 'Type' : rootName)} = ${top};`);
    return decls.reverse().join('\n\n');
  };
  MM.tool('json-to-typescript', (root, h) => {
    const name = h.input({ value: 'Root', style: 'max-width:160px' });
    const kind = h.select([['interface', 'interface'], ['type', 'type alias']], 'interface');
    const ex = h.check('export', true), opt = h.check('Optional when a key is missing in some items', true), ro = h.check('readonly', false);
    D.tio(root, h, {
      inLabel: 'JSON sample', outLabel: 'TypeScript', sample: '{\n  "id": 42,\n  "name": "Ada",\n  "email": null,\n  "tags": ["admin", "teacher"],\n  "classes": [\n    { "room": 12, "subject": "CS", "students": 28 },\n    { "room": 14, "subject": "Web", "online": true }\n  ],\n  "address": { "city": "Columbus", "zip": "43004" }\n}',
      controls: [h.field('Root name', name), h.field('Declare as', kind), ex, opt, ro], file: () => (D.pascal(name.value) || 'types') + '.ts', html: false,
      run: t => D.jsonToTs(D.parseJSON(t, true), { root: name.value, type: kind.value === 'type', export: ex.input.checked, optional: opt.input.checked, readonly: ro.input.checked }),
    });
  });

  /* ------------------------------------------------------------------ YAML */
  /* The "yaml" package (ISC, vendor/yaml) keeps comments, anchors and key order through its Document API.
     js-yaml (already vendored) stays as the fallback if it cannot load. */
  D.yamlDocLib = async () => { try { await h0.loadScript('vendor/yaml/yaml.min.js'); return window.MMYamlDoc && window.MMYamlDoc.YAML || null; } catch { return null; } };
  const yamlErr = (e, src) => {
    const lp = e.linePos && e.linePos[0];
    if (!lp) return e.message;
    const line = src.split('\n')[lp.line - 1] ?? '';
    return `${String(e.message).split('\n')[0]}\n\n${line}\n${' '.repeat(Math.max(0, lp.col - 1))}^`;
  };
  D.yamlDocs = (YL, src) => {
    const docs = YL.parseAllDocuments(src, { merge: true, prettyErrors: true });
    const list = Array.isArray(docs) ? docs : [];
    if (!Array.isArray(docs) && docs.errors && docs.errors.length) throw new Error(yamlErr(docs.errors[0], src));
    for (const d of list) if (d.errors.length) throw new Error(yamlErr(d.errors[0], src));
    return list;
  };
  const keyText = p => { const k = p.key; return k == null ? '' : typeof k === 'object' ? String(k.value ?? k.source ?? '') : String(k); };
  D.yamlTidy = (YL, doc, o = {}) => {
    YL.visit(doc, {
      Map(_, n) {
        if (o.block) n.flow = false;
        if (o.sort && n.items.length > 1) {
          const first = n.items[0], c = first.key && first.key.commentBefore;
          if (c && first.key) { first.key.commentBefore = undefined; n.commentBefore = (n.commentBefore ? n.commentBefore + '\n' : '') + c; }
          n.items.sort((a, b) => { const ka = keyText(a), kb = keyText(b); if (ka === '<<') return -1; if (kb === '<<') return 1; return ka.localeCompare(kb, undefined, { numeric: true }); });
        }
      },
      Seq(_, n) { if (o.block) n.flow = false; },
      Scalar(_, n) { if (o.plain && typeof n.value === 'string' && (n.type === 'QUOTE_DOUBLE' || n.type === 'QUOTE_SINGLE')) n.type = undefined; },
    });
    return doc;
  };
  D.yamlString = (docs, o) => docs.map((d, i) => { const s = d.toString({ indent: o.indent || 2, lineWidth: o.width > 0 ? o.width : 0, minContentWidth: 0 }); return i && !/^(---|%)/.test(s) ? '---\n' + s : s; }).join('');
  // JSON with // and block comments → YAML source with # comments (JSON is valid YAML flow syntax)
  D.jsoncToYamlSrc = j => {
    let t = '', i = 0; const n = j.length;
    while (i < n) {
      const c = j[i];
      if (c === '"') { let k = i + 1; while (k < n && j[k] !== '"') { if (j[k] === '\\') k++; k++; } t += j.slice(i, k + 1); i = k + 1; }
      else if (c === '/' && j[i + 1] === '/') { let k = j.indexOf('\n', i); if (k < 0) k = n; t += ' #' + j.slice(i + 2, k); i = k; }
      else if (c === '/' && j[i + 1] === '*') {
        let k = j.indexOf('*/', i + 2); if (k < 0) k = n; const body = j.slice(i + 2, k).split('\n').map(l => l.replace(/^\s*\*?\s?/, '').trimEnd()).filter((l, x, arr) => l || (x && x < arr.length - 1));
        i = Math.min(n, k + 2); let eol = j.indexOf('\n', i); if (eol < 0) eol = n; const rest = j.slice(i, eol);
        if (/^\s*,?\s*$/.test(rest)) { t += (rest.includes(',') ? ',' : '') + body.map((l, x) => (x ? '\n#' : ' #') + (l ? ' ' + l : '')).join(''); i = eol; }
        else t += '\n' + body.map(l => '#' + (l ? ' ' + l : '')).join('\n') + '\n';
      }
      else { t += c; i++; }
    }
    return t.replace(/,(\s*(?:#[^\n]*\s*)*[}\]])/g, '$1');
  };
  MM.tool('yaml-formatter', async (root, h) => {
    const YL = await D.yamlDocLib(); const Y = YL ? null : await h.vendor('yaml');
    const ind = h.select([['2', '2 spaces'], ['4', '4 spaces']], '2'), sort = h.check('Sort keys', false), width = h.select([['80', 'Wrap at 80'], ['120', 'Wrap at 120'], ['-1', 'Never wrap']], '80');
    const block = h.check('Turn [ ] and { } into block style', true);
    const outFmt = D.seg([['yaml', 'YAML'], ['json', 'JSON']], 'yaml', () => st.update());
    const st = D.tio(root, h, {
      top: h.row(el('span', { class: 'mm-label' }, 'Output as'), outFmt),
      inLabel: 'YAML', outLabel: 'Formatted', controls: [h.field('Indent', ind), h.field('Line width', width), sort, YL ? block : null].filter(Boolean), file: () => outFmt.value === 'json' ? 'data.json' : 'data.yaml', accept: '.yml,.yaml,text/*',
      sample: '# Class roster\nteacher:   Mr. Morris   # homeroom\nroom: 12\nsubjects: [CS, Web Design,   Robotics]\nstudents:\n  - name: Ada\n    grade: 10\n    clubs: [robotics]\n  - {name: Grace, grade: 11}\nanchors:\n  base: &base {color: purple}\n  theme:\n    <<: *base\n    accent: gold\n',
      run: t => {
        if (!t.trim()) return '';
        if (YL) {
          const docs = D.yamlDocs(YL, t);
          const okNote = ['✅ Valid YAML' + (docs.length > 1 ? ` (${docs.length} documents)` : '') + '. Comments, anchors and key order are kept.', 'ok'];
          if (outFmt.value === 'json') { const js = docs.map(d => d.toJS({ maxAliasCount: 10000 })); return { out: JSON.stringify(js.length === 1 ? js[0] : js, null, +ind.value), note: okNote }; }
          docs.forEach(d => D.yamlTidy(YL, d, { sort: sort.input.checked, block: block.input.checked }));
          return { out: D.yamlString(docs, { indent: +ind.value, width: +width.value }), note: okNote };
        }
        let docs;
        try { docs = Y.loadAll(t); } catch (e) { throw new Error(e.message); }
        if (outFmt.value === 'json') return { out: JSON.stringify(docs.length === 1 ? docs[0] : docs, null, +ind.value), note: ['✅ Valid YAML' + (docs.length > 1 ? ` (${docs.length} documents)` : ''), 'ok'] };
        const out = docs.map(d => Y.dump(d, { indent: +ind.value, sortKeys: sort.input.checked, lineWidth: +width.value, noRefs: true })).join('---\n');
        return { out, note: ['✅ Valid YAML' + (docs.length > 1 ? ` (${docs.length} documents)` : ''), 'ok'] };
      },
    });
    root.append(YL ? h.note('Comments, anchors (&name / *name) and the order of your keys survive formatting. JSON output expands anchors and merge keys, since JSON has neither.')
      : h.note('The comment-keeping YAML engine could not load, so a simpler one is used: comments are not kept and anchors are expanded.', 'warn'));
  });
  MM.tool('yaml-json', async (root, h) => {
    const YL = await D.yamlDocLib(); const Y = YL ? null : await h.vendor('yaml');
    const dir = D.seg([['y2j', 'YAML → JSON'], ['j2y', 'JSON → YAML']], 'y2j', v => { st.inp.value = v === 'y2j' ? ys : js; st.update(); });
    const ind = h.select([['2', '2 spaces'], ['4', '4 spaces']], '2');
    const ys = '# Site settings\nname: Magic Site\nversion: 3\nfree: true\ntools:\n  - regex tester\n  - json path   # most used\nowner:\n  name: Mr. Morris\n  room: 12\n';
    const js = '{\n  // comments become # comments in YAML\n  "name": "Magic Site",\n  "version": 3,\n  "free": true,\n  "tools": ["regex tester", "json path"],\n  "owner": { "name": "Mr. Morris", "room": 12 }\n}';
    const st = D.tio(root, h, {
      top: h.row(dir), controls: [h.field('Indent', ind)], sample: ys, swap: true, file: () => dir.value === 'y2j' ? 'data.json' : 'data.yaml',
      swapFn: (last, s) => { s.inp.value = last; dir.set(dir.value === 'y2j' ? 'j2y' : 'y2j'); s.inp.value = last; },
      run: t => {
        if (!t.trim()) return '';
        if (dir.value === 'y2j') {
          if (YL) { const docs = D.yamlDocs(YL, t).map(d => d.toJS({ maxAliasCount: 10000 })); const hasC = /(^|\s)#/.test(t); return { out: JSON.stringify(docs.length === 1 ? docs[0] : docs, null, +ind.value), note: hasC ? ['JSON cannot hold comments, so your # comments are left out. Key order is kept.', 'warn'] : null }; }
          const docs = Y.loadAll(t); return JSON.stringify(docs.length === 1 ? docs[0] : docs, null, +ind.value);
        }
        const data = D.parseJSON(t, true);
        if (YL) {
          try {
            const doc = YL.parseDocument(D.jsoncToYamlSrc(t), { uniqueKeys: false });
            if (doc.errors.length) throw doc.errors[0];
            D.yamlTidy(YL, doc, { block: true, plain: true });
            if (JSON.stringify(doc.toJS()) !== JSON.stringify(data)) throw new Error('mismatch');
            return doc.toString({ indent: +ind.value, lineWidth: 0 });
          } catch { return new YL.Document(data).toString({ indent: +ind.value, lineWidth: 0 }); }
        }
        return Y.dump(data, { indent: +ind.value, lineWidth: -1, noRefs: true });
      },
    });
  });

  /* ------------------------------------------------------------------ URL tools */
  const parseUrl = s => {
    s = s.trim(); if (!s) throw new Error('Paste a URL.');
    try { return new URL(s); } catch { }
    try { return new URL('https://' + s); } catch { throw new Error('That does not look like a URL.'); }
  };
  D.parseUrl = parseUrl;
  MM.tool('url-parser', (root, h) => {
    const inp = h.input({ value: 'https://user:pass@shop.example.co.uk:8443/path/to/page.html?q=magic+wand&color=gold&tag=a&tag=b#reviews', class: 'mm-input mm-mono' });
    const out = el('div', { class: 'mm-toolbody' });
    const draw = () => {
      out.innerHTML = '';
      try {
        const u = parseUrl(inp.value);
        const host = u.hostname; const parts = host.split('.');
        const twoLevel = /^(co|com|org|net|ac|gov|edu)$/.test(parts[parts.length - 2] || '') && parts.length > 2;
        const domain = parts.slice(twoLevel ? -3 : -2).join('.');
        const sub = parts.slice(0, parts.length - (twoLevel ? 3 : 2)).join('.');
        const segs = u.pathname.split('/').filter(Boolean);
        const file = segs.length && /\.[a-z0-9]+$/i.test(segs[segs.length - 1]) ? segs[segs.length - 1] : '';
        out.append(h.card(D.kv([['Protocol', u.protocol], ['Username', u.username && decodeURIComponent(u.username)], ['Password', u.password && decodeURIComponent(u.password)], ['Host', u.host], ['Hostname', host], ['Subdomain', sub], ['Domain', /^[\d.]+$|:/.test(host) ? '' : domain], ['Port', u.port || `(default ${u.protocol === 'https:' ? 443 : u.protocol === 'http:' ? 80 : '?'})`], ['Origin', u.origin], ['Path', u.pathname], ['File name', file], ['Extension', file && file.split('.').pop()], ['Query', u.search], ['Fragment', u.hash]])));
        if (segs.length) out.append(h.section('📁 Path segments', h.table(['#', 'Segment', 'Decoded'], segs.map((s, i) => [i + 1, s, D.safeDecode(s)]))));
        const ps = [...u.searchParams];
        if (ps.length) out.append(h.section(`🔎 Query parameters (${ps.length})`, h.table(['Key', 'Value'], ps)), h.row(h.copyBtn(() => JSON.stringify(Object.fromEntries([...new Set(ps.map(p => p[0]))].map(k => { const a = u.searchParams.getAll(k); return [k, a.length > 1 ? a : a[0]]; })), null, 2), '📋 Copy params as JSON')));
      } catch (e) { out.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    inp.oninput = h.debounce(draw, 150);
    root.append(h.field('URL', inp), out); draw();
  });

  const TRACK = [/^utm_/i, /^(fbclid|gclid|gclsrc|dclid|gbraid|wbraid|msclkid|yclid|twclid|ttclid|li_fat_id|igshid|igsh|mc_cid|mc_eid|_ga|_gl|_hsenc|_hsmi|__hstc|__hssc|__hsfp|hsctatracking|mkt_tok|oly_anon_id|oly_enc_id|vero_id|vero_conv|rb_clickid|s_cid|ncid|cmpid|wickedid|epik|_branch_match_id|_kx|sc_cid|trk|trkcampaign|sr_share|ref_src|ref_url|spm|scm|share_id|mibextid|rdt|_bta_tid|_bta_c|ga_source|ga_medium|ga_campaign|ga_term|ga_content|zanpid|irclickid|cjevent|wt_mc|at_medium|at_campaign|at_custom\d*|campaign_id|ad_id|adset_id|si|pp|feature)$/i, /^(pk|mtm|matomo|piwik)_/i];
  const cleanUrl = (s, opts) => {
    let u; try { u = new URL(s); } catch { return { url: s, removed: [] }; }
    const removed = [];
    if (opts.unwrap) {
      const host = u.hostname, path = u.pathname;
      const isWrap = (/(^|\.)google\.[a-z.]+$/.test(host) && path === '/url') || (/(^|\.)facebook\.com$/.test(host) && path === '/l.php') || host === 'l.instagram.com'
        || (/(^|\.)youtube\.com$/.test(host) && path === '/redirect') || /safelinks\.protection\.outlook\.com$/.test(host) || (/(^|\.)linkedin\.com$/.test(host) && path.startsWith('/safety/go'));
      const inner = u.searchParams.get('q') || u.searchParams.get('url') || u.searchParams.get('u');
      if (isWrap && inner && /^https?:\/\//.test(inner)) { const r = cleanUrl(inner, opts); return { url: r.url, removed: ['redirect wrapper', ...r.removed] }; }
    }
    const rules = opts.utmOnly ? [/^utm_/i] : TRACK;
    for (const k of [...u.searchParams.keys()]) {
      let hit = rules.some(r => r.test(k));
      if (!opts.utmOnly && /^(si|pp|feature)$/i.test(k) && !/youtube|youtu\.be|spotify/.test(u.hostname)) hit = false;
      if (!opts.utmOnly && /^(s|t)$/.test(k) && /(^|\.)(twitter|x)\.com$/.test(u.hostname)) hit = true;
      if (!opts.utmOnly && opts.affiliate && /^(tag|aff|affiliate|aff_id|affid|ref|referrer)$/i.test(k)) hit = true;
      if (hit) { removed.push(k); u.searchParams.delete(k); }
    }
    if (!opts.utmOnly && /amazon\./.test(u.hostname)) { const p = u.pathname.replace(/\/ref=[^/]*$/, ''); if (p !== u.pathname) { removed.push('ref= path'); u.pathname = p; } }
    if (opts.hash && u.hash) { removed.push('#fragment'); u.hash = ''; }
    let out = u.toString(); if (!u.search && out.endsWith('?')) out = out.slice(0, -1);
    return { url: out, removed };
  };
  D.cleanUrl = cleanUrl;
  function cleanerTool(root, h, utmOnly) {
    const un = h.check('Unwrap Google/Facebook/Outlook redirect links', true), aff = h.check('Also remove affiliate/referral tags', false), hs = h.check('Remove #fragment', false);
    if (utmOnly) { un.hidden = aff.hidden = hs.hidden = true; }
    D.tio(root, h, {
      inLabel: 'Links (one per line, or a whole message)', outLabel: 'Clean links', controls: [un, aff, hs],
      sample: utmOnly ? 'https://example.com/sale?utm_source=newsletter&utm_medium=email&utm_campaign=spring&id=42' : 'Check this out: https://shop.example.com/item/42?color=red&utm_source=facebook&utm_medium=social&fbclid=IwAR0abc123&gclid=xyz\nhttps://www.google.com/url?q=https://example.org/page?utm_campaign%3Dtest%26keep%3D1&sa=D\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ&si=AbCdEf123&feature=share',
      run: t => {
        let total = 0; const all = new Set();
        const out = t.replace(/https?:\/\/[^\s<>"')\]]+/g, m => { const r = cleanUrl(m, { utmOnly, unwrap: un.input.checked, affiliate: aff.input.checked, hash: hs.input.checked }); total += r.removed.length; r.removed.forEach(x => all.add(x)); return r.url; });
        return { out, stats: [['Links found', (t.match(/https?:\/\//g) || []).length], ['Things removed', total]], note: all.size ? ['Removed: ' + [...all].join(', '), 'ok'] : null };
      },
    });
  }
  MM.tool('url-cleaner', (r, h) => cleanerTool(r, h, false));
  MM.tool('utm-cleaner', (r, h) => cleanerTool(r, h, true));

  MM.tool('query-string-builder', (root, h) => {
    const base = h.input({ value: 'https://example.com/search', class: 'mm-input mm-mono' });
    const rowsBox = el('div', { class: 'mm-toolbody', style: 'gap:8px' });
    const plus = h.check('Spaces as + (form style)', false), skip = h.check('Skip empty values', true), sortc = h.check('Sort keys A→Z', false);
    const out = D.pre('');
    const addRow = (k = '', v = '') => {
      const ki = h.input({ value: k, placeholder: 'key' }), vi = h.input({ value: v, placeholder: 'value' });
      const r = h.row(h.field('Key', ki), h.field('Value', vi), h.btn('✖', () => { r.remove(); upd(); }, 'small danger'));
      rowsBox.append(r); ki.oninput = vi.oninput = upd;
    };
    const encode = s => { let e = encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()); return plus.input.checked ? e.replace(/%20/g, '+') : e; };
    let last = '';
    function upd() {
      let pairs = [...rowsBox.children].map(r => { const [k, v] = r.querySelectorAll('input'); return [k.value, v.value]; }).filter(([k, v]) => k && (!skip.input.checked || v !== ''));
      if (sortc.input.checked) pairs.sort((a, b) => a[0].localeCompare(b[0]));
      const qs = pairs.map(([k, v]) => encode(k) + '=' + encode(v)).join('&');
      const b = base.value.trim().replace(/[?&]+$/, '');
      last = b ? b + (qs ? (b.includes('?') ? '&' : '?') + qs : '') : qs;
      out.textContent = last || '(add some parameters)';
    }
    const importBtn = h.btn('⬇ Load params from the URL above', () => {
      try { const u = parseUrl(base.value); rowsBox.innerHTML = ''; [...u.searchParams].forEach(([k, v]) => addRow(k, v)); base.value = u.origin + u.pathname; if (!rowsBox.children.length) addRow(); upd(); } catch (e) { h.toast(e.message, 'err'); }
    });
    [['q', 'magic tricks'], ['page', '2'], ['sort', 'price & rating']].forEach(p => addRow(...p));
    base.oninput = upd; [plus, skip, sortc].forEach(c => (c.input.onchange = upd));
    root.append(h.card(h.field('Base URL (optional)', base), h.row(importBtn)), h.section('Parameters', rowsBox, h.row(h.btn('➕ Add parameter', () => { addRow(); upd(); }), plus, skip, sortc)),
      h.field('Result', out), h.row(h.copyBtn(() => last, '📋 Copy URL'), h.btn('🔗 Open', () => last && window.open(last, '_blank', 'noopener'))));
    upd();
  });
  MM.tool('query-string-parser', (root, h) => {
    const plus = h.check('Treat + as space', true);
    D.tio(root, h, {
      inLabel: 'URL or query string', outLabel: 'Parameters as JSON', controls: [plus], sample: 'https://example.com/?name=Ada%20Lovelace&langs=js&langs=py&filter[age]=10&empty=&flag&redirect=https%3A%2F%2Fexample.org%2F%3Fa%3D1',
      run: t => {
        let q = t.trim(); const i = q.indexOf('?'); if (i >= 0) q = q.slice(i + 1); q = q.replace(/#.*$/, '').replace(/^\?/, '');
        if (!q) return '';
        const rows = [], obj = {};
        for (const p of q.split(/[&;]/)) {
          if (!p) continue; const j = p.indexOf('=');
          const k = D.safeDecode(j < 0 ? p : p.slice(0, j), plus.input.checked), v = j < 0 ? '' : D.safeDecode(p.slice(j + 1), plus.input.checked);
          rows.push([k, v, j < 0 ? '(no =)' : v === '' ? '(empty)' : '']);
          if (k in obj) obj[k] = [].concat(obj[k], v); else obj[k] = v;
        }
        const dup = Object.values(obj).filter(Array.isArray).length;
        return { out: JSON.stringify(obj, null, 2), stats: [['Parameters', rows.length], ['Unique keys', Object.keys(obj).length], ['Repeated keys', dup]], extra: h.table(['Key', 'Value', 'Note'], rows) };
      },
    });
  });
  MM.tool('utm-builder', (root, h) => {
    const f = {};
    const mk = (k, label, ph, hint) => (f[k] = h.input({ placeholder: ph }), h.field(label, f[k], hint));
    const lower = h.check('Make values lowercase', true), spaces = h.select([['_', 'Spaces → _'], ['-', 'Spaces → -'], ['%20', 'Keep spaces (encoded)']], '_');
    const out = D.pre(''), warn = el('div'); let last = '';
    const presets = [['Facebook post', 'facebook', 'social'], ['Instagram bio', 'instagram', 'social'], ['Newsletter', 'newsletter', 'email'], ['Google Ads', 'google', 'cpc'], ['QR code poster', 'poster', 'qr'], ['LinkedIn', 'linkedin', 'social'], ['YouTube description', 'youtube', 'video']];
    const upd = () => {
      warn.innerHTML = '';
      const url = f.url.value.trim();
      const norm = v => { v = v.trim(); if (lower.input.checked) v = v.toLowerCase(); return spaces.value === '%20' ? v : v.replace(/\s+/g, spaces.value); };
      const ps = [['utm_source', f.src.value], ['utm_medium', f.med.value], ['utm_campaign', f.camp.value], ['utm_id', f.id.value], ['utm_term', f.term.value], ['utm_content', f.cont.value]].map(([k, v]) => [k, norm(v)]).filter(p => p[1]);
      if (!url) { out.textContent = 'Enter the page address first.'; last = ''; return; }
      try {
        const u = parseUrl(url); ps.forEach(([k, v]) => u.searchParams.set(k, v)); last = u.toString(); out.textContent = last;
        if (!f.src.value || !f.med.value || !f.camp.value) warn.append(h.note('Source, medium and campaign are the three that analytics tools expect.', 'warn'));
      } catch (e) { out.textContent = ''; last = ''; warn.append(h.note(e.message, 'err')); }
    };
    root.append(
      h.card(mk('url', 'Website URL *', 'https://example.com/landing'),
        h.grid(mk('src', 'Campaign source * (utm_source)', 'newsletter, facebook, google'), mk('med', 'Campaign medium * (utm_medium)', 'email, social, cpc'), mk('camp', 'Campaign name * (utm_campaign)', 'spring_sale'), mk('id', 'Campaign ID (utm_id)', 'optional'), mk('term', 'Term (utm_term)', 'paid keywords'), mk('cont', 'Content (utm_content)', 'banner_a, text_link')),
        h.row(lower, h.field('Spaces', spaces))),
      h.section('⚡ Quick presets', el('div', { class: 'dv-seg' }, presets.map(([l, s, m]) => h.btn(l, () => { f.src.value = s; f.med.value = m; upd(); }, 'small')))),
      warn, h.field('Your campaign link', out), h.row(h.copyBtn(() => last, '📋 Copy link'), h.btn('🧹 Clear', () => { Object.values(f).forEach(i => (i.value = '')); upd(); })));
    root.addEventListener('input', h.debounce(upd, 100)); root.addEventListener('change', upd);
    f.url.value = 'https://example.com/spring-sale'; f.src.value = 'newsletter'; f.med.value = 'email'; f.camp.value = 'Spring Sale 2026';
    upd();
  });

  MM.tool('github-url-parser', (root, h) => {
    const inp = h.input({ value: 'https://github.com/octocat/Hello-World/blob/main/src/app/index.js', class: 'mm-input mm-mono' });
    const out = el('div', { class: 'mm-toolbody' });
    const parse = s => {
      s = s.trim(); let m;
      if ((m = s.match(/^(?:ssh:\/\/)?git@github\.com[:/]([^/]+)\/([^/#?]+?)(?:\.git)?\/?$/i))) return { owner: m[1], repo: m[2], kind: 'SSH clone URL' };
      if ((m = s.match(/^git:\/\/github\.com\/([^/]+)\/([^/#?]+?)(?:\.git)?\/?$/i))) return { owner: m[1], repo: m[2], kind: 'git:// URL' };
      if ((m = s.match(/^(?:https?:\/\/)?raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/(?:refs\/heads\/)?([^/]+)\/(.+)$/i))) return { owner: m[1], repo: m[2], ref: m[3], path: m[4], kind: 'Raw file' };
      if ((m = s.match(/^(?:https?:\/\/)?gist\.github\.com\/(?:([^/]+)\/)?([0-9a-f]+)/i))) return { owner: m[1] || '', gist: m[2], kind: 'Gist' };
      if ((m = s.match(/^(?:https?:\/\/)?([a-z0-9-]+)\.github\.io(?:\/([^/#?]+))?/i))) return { owner: m[1], repo: m[2] || m[1] + '.github.io', kind: 'GitHub Pages site' };
      if ((m = s.match(/^([A-Za-z0-9-]+)\/([\w.-]+)$/))) return { owner: m[1], repo: m[2].replace(/\.git$/, ''), kind: 'owner/repo shorthand' };
      const u = parseUrl(s);
      if (!/^(www\.)?github\.com$/i.test(u.hostname)) throw new Error('That is not a github.com address.');
      const seg = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
      if (!seg.length) throw new Error('Add the owner and repository, like github.com/owner/repo');
      const r = { owner: seg[0], repo: (seg[1] || '').replace(/\.git$/, ''), kind: seg.length === 1 ? 'User or organization' : 'Repository' };
      const t = seg[2];
      if (t === 'tree' || t === 'blob' || t === 'raw' || t === 'blame' || t === 'commits' || t === 'edit') { r.ref = seg[3]; r.path = seg.slice(4).join('/'); r.kind = { tree: 'Folder', blob: 'File', raw: 'Raw file', blame: 'Blame view', commits: 'Commit history', edit: 'Edit view' }[t]; if (t === 'tree' && !r.path) r.kind = 'Branch / tag'; }
      else if (t === 'commit') { r.sha = seg[3]; r.kind = 'Commit'; }
      else if (t === 'pull') { r.pr = seg[3]; r.kind = 'Pull request'; }
      else if (t === 'issues' && seg[3]) { r.issue = seg[3]; r.kind = 'Issue'; }
      else if (t === 'releases') { r.ref = seg[4] || ''; r.kind = seg[3] === 'tag' ? 'Release' : 'Releases'; }
      else if (t === 'archive') { r.ref = seg.slice(3).join('/').replace(/^refs\/(heads|tags)\//, '').replace(/\.(zip|tar\.gz)$/, ''); r.kind = 'Archive download'; }
      else if (t === 'compare') { r.kind = 'Comparison'; r.ref = seg.slice(3).join('/'); }
      else if (t) r.kind = 'Repository › ' + t;
      if (u.hash && /^#L\d+/.test(u.hash)) r.lines = u.hash.slice(1);
      return r;
    };
    const draw = () => {
      out.innerHTML = '';
      try {
        const r = parse(inp.value);
        if (r.gist) { out.append(h.card(D.kv([['Type', r.kind], ['Owner', r.owner], ['Gist ID', r.gist], ['Gist page', `https://gist.github.com/${r.owner ? r.owner + '/' : ''}${r.gist}`], ['Clone (HTTPS)', `https://gist.github.com/${r.gist}.git`], ['Embed script', `<script src="https://gist.github.com/${r.owner ? r.owner + '/' : ''}${r.gist}.js"></script>`]]))); return; }
        const { owner, repo } = r; const ref = r.ref || r.sha || 'HEAD'; const base = `https://github.com/${owner}/${repo}`;
        const fileish = r.path && /\.[A-Za-z0-9]+$/.test(r.path);
        out.append(h.card(D.kv([['Type', r.kind], ['Owner', owner], ['Repository', repo], ['Branch / ref', r.ref], ['Commit', r.sha], ['Path', r.path], ['Lines', r.lines], ['Pull request', r.pr && '#' + r.pr], ['Issue', r.issue && '#' + r.issue]], false)));
        if (!repo) { out.append(h.card(D.kv([['Profile', `https://github.com/${owner}`], ['Repositories', `https://github.com/${owner}?tab=repositories`], ['API', `https://api.github.com/users/${owner}`]]))); return; }
        out.append(h.section('🔗 Handy links', D.kv([
          ['Repository', base], ['Clone (HTTPS)', base + '.git'], ['Clone (SSH)', `git@github.com:${owner}/${repo}.git`], ['GitHub CLI', `gh repo clone ${owner}/${repo}`],
          ['ZIP download', r.ref ? `${base}/archive/refs/heads/${r.ref}.zip` : `${base}/archive/HEAD.zip`], ['Tarball', r.ref ? `${base}/archive/refs/heads/${r.ref}.tar.gz` : `${base}/archive/HEAD.tar.gz`],
          ['File on GitHub', r.path ? `${base}/${fileish ? 'blob' : 'tree'}/${ref}/${r.path}` : ''], ['Raw file', fileish ? `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${r.path}` : ''],
          ['jsDelivr CDN', fileish ? `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${r.ref || 'latest'}/${r.path}` : ''], ['Commit history', r.path ? `${base}/commits/${ref}/${r.path}` : `${base}/commits`],
          ['API (repo)', `https://api.github.com/repos/${owner}/${repo}`], ['API (contents)', r.path ? `https://api.github.com/repos/${owner}/${repo}/contents/${r.path}${r.ref ? '?ref=' + r.ref : ''}` : ''],
          ['Pages site (if enabled)', `https://${owner.toLowerCase()}.github.io/${repo.toLowerCase() === owner.toLowerCase() + '.github.io' ? '' : repo + '/'}`], ['degit', `npx degit ${owner}/${repo}${r.path && !fileish ? '/' + r.path : ''}${r.ref ? '#' + r.ref : ''}`],
        ])), r.ref && r.path ? h.note('If the branch name itself has a slash (like feature/login), part of it may show up in the path. GitHub URLs cannot tell them apart.', 'warn') : null);
      } catch (e) { out.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    inp.oninput = h.debounce(draw, 150);
    root.append(h.field('GitHub URL, clone URL or owner/repo', inp), out); draw();
  });

  /* ------------------------------------------------------------------ registration of tools that live in parts */
  const NEEDS = { net: ['fmt'], ref: ['core'] };
  const P = (file, fn, opts) => async (root, h) => { await Promise.all([part(file), ...(NEEDS[file] || []).map(part)]); return D[fn](root, h, opts || {}); };
  const reg = (file, map) => { for (const id in map) { const [fn, opts] = map[id]; MM.tool(id, P(file, fn, Object.assign({ id }, opts))); } };

  reg('core', {
    'regex-tester': ['regexTester'], 'regex-escape': ['regexEscape'], 'regex-splitter': ['regexSplitter'], 'regex-match-extractor': ['regexExtractor'],
    'diff-checker': ['diffChecker'], 'jwt-decoder': ['jwtDecoder'], 'jwt-generator': ['jwtGenerator'],
    'hash-generator': ['hashTool'], 'uuid-generator': ['uuidTool'], 'nanoid-generator': ['nanoidTool'],
    'timestamp-converter': ['timestampTool'], 'cron-helper': ['cronTool'],
    'conventional-commit': ['commitTool'], 'git-branch-name': ['branchTool'], 'semver-calculator': ['semverCalc'], 'semver-parser': ['semverParse'], 'chmod-calculator': ['chmodTool'],
    'subnet-calculator': ['subnetTool'], 'cidr-splitter': ['cidrSplitTool'], 'ip-range-to-cidr': ['rangeToCidrTool'], 'ipv6-calculator': ['ipv6Tool'], 'ip-converter': ['ipConvTool'],
  });
  reg('fmt', {
    'sql-formatter': ['sqlFormatTool'], 'sql-minifier': ['sqlMinifyTool'], 'xml-formatter': ['xmlFormatTool'], 'xml-validator': ['xmlValidateTool'],
    'html-formatter': ['htmlFormatTool'], 'html-minifier': ['htmlMinifyTool'], 'css-formatter': ['cssFormatTool'], 'css-minifier': ['cssMinifyTool'],
    'html-playground': ['playground', { mode: 'full' }], 'css-playground': ['playground', { mode: 'css' }], 'javascript-playground': ['jsPlayground'], 'code-to-image': ['codeImageTool'],
  });
  reg('net', {
    'http-client': ['httpClient'], 'curl-converter': ['curlConverter'],
    'curl-generator': ['reqGenerator', { target: 'curl' }], 'fetch-generator': ['reqGenerator', { target: 'fetch' }], 'axios-generator': ['reqGenerator', { target: 'axios' }], 'httpie-generator': ['reqGenerator', { target: 'httpie' }],
    'csv-to-sql': ['toSqlTool', { src: 'csv' }], 'json-to-sql': ['toSqlTool', { src: 'json' }], 'sql-insert-generator': ['toSqlTool', { src: 'any' }], 'sql-in-clause': ['inClauseTool'],
    'mock-data-generator': ['mockTool', { mode: 'any' }], 'mock-json': ['mockTool', { mode: 'json' }], 'mock-csv': ['mockTool', { mode: 'csv' }],
  });
  reg('ref', {
    'regex-library': ['regexLibrary'], 'http-status': ['httpStatus'], 'mime-lookup': ['mimeLookup'], 'user-agent': ['uaTool'], 'browser-info': ['browserInfo'], 'keyboard-tester': ['keyboardTool'],
    'http-headers-reference': ['headersRef'], 'git-commands': ['gitRef'], 'ascii-table': ['asciiTable'], 'gitignore-generator': ['gitignoreTool'],
  });
})();
