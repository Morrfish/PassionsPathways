/* Mr. Morris' Magic Site: Everyday (utilities) tools.
 * Engines: form calculators, unit converter, finance, expression parser + scientific calculators,
 * dates & time zones, QR (qrcode-generator + jsQR), own barcode encoders, random tools,
 * number words, timers. Built from tools-src pieces; all code runs locally. */
(function () {
  'use strict';
  const H = MM.h, el = H.el;

  /* ---------- shared styles (scoped with ut-) ---------- */
  if (!document.getElementById('ut-style')) {
    document.head.append(el('style', { id: 'ut-style' }, `
.ut-card{display:flex;flex-direction:column;gap:12px}
.ut-res{display:flex;flex-direction:column;gap:12px}
.ut-hero{font:700 clamp(28px,6vw,46px)/1.15 var(--display);text-align:center;word-break:break-word;padding:6px 0}
.ut-hero small{display:block;font:600 15px var(--font);color:var(--muted);margin-top:4px}
.ut-big{font:700 clamp(30px,8vw,64px)/1.1 var(--mono);text-align:center;letter-spacing:1px;font-variant-numeric:tabular-nums}
.ut-btns{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ut-kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr auto;gap:6px 12px;align-items:center}
.ut-kv>span{font-weight:700;color:var(--muted);font-size:14px}
.ut-kv>code{font:14px var(--mono);word-break:break-all;background:var(--field);border:2px solid color-mix(in srgb,var(--line) 30%,transparent);border-radius:8px;padding:5px 8px}
.ut-pill{display:inline-block;background:var(--soft);border:2px solid var(--line);border-radius:999px;padding:2px 10px;font-weight:700;font-size:13px}
.ut-words{font:600 20px/1.5 var(--display);padding:12px 14px;background:var(--field);border:2.5px solid var(--line);border-radius:12px;min-height:50px}
.ut-swap{align-self:flex-end;min-width:46px}
.ut-chart{width:100%;height:auto;display:block}
.ut-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;font-weight:700}
.ut-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px;border:1.5px solid var(--line)}
.ut-tabs{display:flex;gap:6px;flex-wrap:wrap}
.ut-tabs .mm-btn.on{background:var(--purple-l);color:#fff}
.ut-calc{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.ut-calc .mm-btn{padding:10px 4px;font-size:17px;min-width:0}
.ut-calc .op{background:var(--soft)}
.ut-calc .eq{background:var(--teal);color:var(--plum)}
.ut-calc .fn{font-size:14px}
.ut-display{font:600 24px var(--mono);text-align:right;padding:12px}
.ut-result{font:700 30px var(--mono);text-align:right;min-height:40px;word-break:break-all}
.ut-hist{max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:4px}
.ut-hist button{all:unset;cursor:pointer;padding:5px 8px;border-radius:8px;font:14px var(--mono);text-align:right}
.ut-hist button:hover{background:var(--soft)}
.ut-canvas{width:100%;border:2.5px solid var(--line);border-radius:12px;background:var(--field);touch-action:none;cursor:grab;display:block}
.ut-clocks{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.ut-clock{border:3px solid var(--line);border-radius:16px;padding:12px 14px;background:var(--panel);box-shadow:var(--shadow-s);position:relative}
.ut-clock b{display:block;font:700 30px var(--mono);font-variant-numeric:tabular-nums}
.ut-clock .x{position:absolute;top:6px;right:8px}
.ut-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.ut-sw{border:3px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);box-shadow:var(--shadow-s)}
.ut-sw>div{height:90px;cursor:pointer}
.ut-sw p{margin:0;padding:6px 10px;font:13px var(--mono);cursor:pointer}
.ut-sw p:hover{background:var(--soft)}
.ut-dice{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;min-height:90px;padding:10px}
.ut-die{width:76px;height:76px;display:grid;place-items:center;font:700 26px var(--display);color:#fff}
.ut-die svg{width:76px;height:76px;filter:drop-shadow(3px 3px 0 rgba(0,0,0,.35))}
.ut-d6{background:#fffdf6;border:3px solid #1f0341;border-radius:16px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:9px;box-shadow:3px 3px 0 rgba(0,0,0,.35)}
.ut-d6 i{width:14px;height:14px;border-radius:50%;background:#1f0341;place-self:center;visibility:hidden}
.ut-d6 i.on{visibility:visible}
.ut-roll{animation:utroll .6s ease-out}
@keyframes utroll{0%{transform:rotate(-200deg) scale(.4);opacity:.3}70%{transform:rotate(15deg) scale(1.1)}100%{transform:none;opacity:1}}
.ut-coin{width:130px;height:130px;margin:6px auto;position:relative;transform-style:preserve-3d;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.ut-coin div{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font:700 22px var(--display);backface-visibility:hidden;border:5px solid #b8860b;background:radial-gradient(circle at 35% 30%,#ffe58a,#fcc005 55%,#d79e00);color:#5a3d00;box-shadow:inset 0 0 0 6px rgba(255,255,255,.35)}
.ut-coin div.t{transform:rotateY(180deg);background:radial-gradient(circle at 35% 30%,#e6e6f0,#b9bccb 55%,#8d90a3);border-color:#6d7083;color:#2b2d3a}
.ut-wrap{perspective:700px}
.ut-ring{display:block;margin:0 auto;max-width:280px;width:100%}
.ut-laps td:nth-child(n+2){font-family:var(--mono)}
.ut-laps tr.best td{color:#0a8a5a;font-weight:700}
.ut-laps tr.worst td{color:#c0392b;font-weight:700}
[data-theme=dark] .ut-laps tr.best td{color:#5ef0b0}
[data-theme=dark] .ut-laps tr.worst td{color:#ff8f86}
.ut-qrbox{display:grid;place-items:center;padding:12px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/18px 18px;border:2.5px solid var(--line);border-radius:12px;min-height:160px}
.ut-qrbox canvas,.ut-qrbox img,.ut-qrbox svg{max-width:100%;height:auto;image-rendering:pixelated}
.ut-video{width:100%;max-height:420px;border-radius:12px;border:2.5px solid var(--line);background:#000}
.ut-cheque{border:3px solid var(--line);border-radius:14px;padding:16px 18px;background:repeating-linear-gradient(135deg,#f5efe0 0 12px,#efe6d0 12px 24px);color:#2b2112;font-family:var(--font)}
.ut-cheque .ln{border-bottom:2px solid #6b5a3a;padding:4px 2px;font:600 17px/1.4 var(--display);min-height:30px}
.ut-cheque .amt{display:inline-block;border:2px solid #6b5a3a;padding:4px 10px;font:700 18px var(--mono);background:#fffdf6}
.ut-week td.on{background:var(--soft);font-weight:700}
.ut-pick{font:700 clamp(26px,6vw,44px) var(--display);text-align:center;min-height:60px;padding:8px;border:3px dashed var(--line);border-radius:16px;background:var(--field)}
@media (max-width:560px){.ut-kv{grid-template-columns:1fr auto}.ut-kv>span{grid-column:1/-1}}
`));
  }

  /* ---------- small helpers ---------- */
  const card = (...kids) => el('div', { class: 'mm-card ut-card' }, ...kids);
  const sec = (title, ...kids) => card(el('h3', { class: 'mm-h3' }, title), ...kids);
  const btns = (...kids) => el('div', { class: 'ut-btns' }, ...kids);
  const pnum = v => { if (typeof v === 'number') return v; const s = String(v ?? '').replace(/[,\s_]/g, ''); if (s === '') return NaN; return Number(s); };
  /** nice number formatting with significant digits */
  const fmt = (x, sig = 10) => {
    if (x == null || Number.isNaN(x)) return '-';
    if (!isFinite(x)) return x > 0 ? '∞' : '-∞';
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e15 || a < 1e-7) return x.toExponential(Math.min(sig - 1, 8)).replace(/\.?0+e/, 'e');
    return Number(x.toPrecision(sig)).toLocaleString('en-US', { maximumFractionDigits: 12 });
  };
  /** plain (no grouping) for copying */
  const plain = (x, sig = 12) => { if (!isFinite(x)) return String(x); const a = Math.abs(x); if (a !== 0 && (a >= 1e21 || a < 1e-7)) return x.toExponential(sig - 1).replace(/\.?0+e/, 'e'); return String(Number(x.toPrecision(sig))); };
  const fix = (x, d = 2) => isFinite(x) ? Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '-';
  const pad = (n, w = 2) => String(Math.floor(Math.abs(n))).padStart(w, '0');
  const stats = pairs => H.stats(pairs);
  const hero = (text, sub) => el('div', { class: 'ut-hero' }, text, sub ? el('small', null, sub) : null);
  const kvRow = (k, v) => [el('span', null, k), el('code', null, v), H.btn('Copy', () => H.copy(v), 'small')];
  const kv = pairs => el('div', { class: 'ut-kv' }, pairs.filter(Boolean).flatMap(([k, v]) => kvRow(k, String(v))));
  const fail = msg => { const e = new Error(msg); e.soft = true; throw e; };
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('mm-ut-' + k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('mm-ut-' + k, JSON.stringify(v)); } catch {} },
  };
  const cssVar = (name, fallback) => (getComputedStyle(document.documentElement).getPropertyValue(name) || fallback || '').trim() || fallback;

  /* secure random integer in [0, n) without modulo bias */
  const rnd = n => {
    if (n <= 0) return 0;
    if (n > 2 ** 32) return Math.floor(rndFloat() * n);
    const lim = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1);
    for (;;) { crypto.getRandomValues(a); if (a[0] < lim) return a[0] % n; }
  };
  const rndFloat = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return (a[0] * 2 ** 21 + (a[1] >>> 11)) / 2 ** 53; };
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = arr => arr[rnd(arr.length)];

  /* currencies used by money tools */
  const CURRENCIES = [['USD', '$ US dollar'], ['EUR', '€ Euro'], ['GBP', '£ British pound'], ['INR', '₹ Indian rupee'], ['CAD', '$ Canadian dollar'], ['AUD', '$ Australian dollar'], ['NZD', '$ NZ dollar'], ['JPY', '¥ Japanese yen'], ['CNY', '¥ Chinese yuan'], ['MXN', '$ Mexican peso'], ['ZAR', 'R South African rand'], ['NGN', '₦ Nigerian naira'], ['PHP', '₱ Philippine peso'], ['BRL', 'R$ Brazilian real'], ['CHF', 'Swiss franc'], ['SGD', '$ Singapore dollar'], ['AED', 'UAE dirham'], ['', 'No symbol']];
  const moneyFmt = cur => {
    if (!cur) return x => fix(x, 2);
    const loc = cur === 'INR' ? 'en-IN' : 'en-US';
    let f; try { f = new Intl.NumberFormat(loc, { style: 'currency', currency: cur }); } catch { return x => fix(x, 2); }
    return x => isFinite(x) ? f.format(x) : '-';
  };
  const curField = (v = 'USD') => ({ k: 'cur', label: 'Currency', type: 'select', opts: CURRENCIES, v });

  /* ---------- form engine ----------
   * spec.fields: [{k,label,type:'num'|'text'|'select'|'date'|'time'|'datetime'|'textarea'|'check'|'color',v,opts,hint,min,max,step,ph,show:v=>bool,wide}]
   * spec.compute(values, ctx) returns nodes (array) for the results area. Throw fail('msg') for friendly warnings. */
  function form(root, spec) {
    const inputs = {}, wraps = {};
    const mk = f => {
      let c;
      const t = f.type || 'num';
      if (t === 'select') c = H.select(f.opts, f.v);
      else if (t === 'text') c = H.input({ value: f.v ?? '', placeholder: f.ph || '' });
      else if (t === 'textarea') c = H.textarea({ value: f.v ?? '', rows: f.rows || 5, placeholder: f.ph || '' });
      else if (t === 'date') c = H.input({ type: 'date', value: f.v ?? '' });
      else if (t === 'time') c = H.input({ type: 'time', value: f.v ?? '', step: f.step || 1 });
      else if (t === 'datetime') c = H.input({ type: 'datetime-local', value: f.v ?? '', step: 1 });
      else if (t === 'color') c = H.color(f.v);
      else if (t === 'check') { const l = H.check(f.label, f.v); inputs[f.k] = l.input; const w = el('div', { class: 'mm-field', style: 'justify-content:flex-end;padding-bottom:8px' }, l); wraps[f.k] = w; return w; }
      else c = H.num({ value: f.v ?? '', min: f.min, max: f.max, step: f.step || 'any', placeholder: f.ph || '' });
      inputs[f.k] = c;
      const w = H.field(f.label, c, f.hint);
      if (f.wide) w.style.flexBasis = '100%';
      wraps[f.k] = w; return w;
    };
    const groups = [];
    let cur = [];
    for (const f of spec.fields) { if (f === '|') { groups.push(cur); cur = []; } else cur.push(f); }
    groups.push(cur);
    const box = card(...(spec.head || []), ...groups.filter(g => g.length).map(g => H.row(...g.map(mk))), ...(spec.extra || []));
    const out = el('div', { class: 'ut-res', 'aria-live': 'polite' });
    const values = () => {
      const v = {};
      for (const f of spec.fields) {
        if (f === '|') continue; const i = inputs[f.k], t = f.type || 'num';
        v[f.k] = t === 'check' ? i.checked : t === 'num' ? pnum(i.value) : i.value;
      }
      return v;
    };
    const run = () => {
      const v = values();
      for (const f of spec.fields) if (f !== '|' && f.show) wraps[f.k].style.display = f.show(v) ? '' : 'none';
      out.innerHTML = '';
      try {
        const r = spec.compute(v, ctx);
        const add = x => { if (x == null || x === false) return; if (Array.isArray(x)) x.forEach(add); else out.append(x instanceof Node ? x : el('div', null, String(x))); };
        add(r);
      } catch (e) {
        if (!e.soft) console.warn(e);
        out.append(H.note(e.soft ? e.message : 'Hmm, that did not work: ' + e.message, 'warn'));
      }
    };
    const ctx = { inputs, run, values, wraps };
    const deb = H.debounce(run, 120);
    for (const k in inputs) { inputs[k].addEventListener('input', deb); inputs[k].addEventListener('change', run); }
    root.append(box, out);
    run();
    return ctx;
  }
  const need = (cond, msg) => { if (!cond) fail(msg); };
  const pos = (x, name) => need(isFinite(x) && x > 0, `Enter a ${name} greater than zero.`);
  const fin = (x, name) => need(isFinite(x), `Enter a number for ${name}.`);

  /* simple SVG bar/area chart: series [{name,color,values[]}], labels[]; stacked bars */
  function barChart(labels, series, { money = x => fix(x, 0) } = {}) {
    const W = 760, Hh = 260, padL = 70, padB = 28, padT = 10, padR = 10;
    const n = labels.length; if (!n) return el('div');
    const totals = labels.map((_, i) => series.reduce((s, se) => s + Math.max(0, se.values[i] || 0), 0));
    const max = Math.max(...totals, 1);
    const step = niceStep(max / 4);
    const top = Math.ceil(max / step) * step;
    const cw = (W - padL - padR) / n, bw = Math.max(2, cw * 0.72);
    const y = v => padT + (Hh - padT - padB) * (1 - v / top);
    let s = `<svg class="ut-chart" viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg" role="img">`;
    for (let g = 0; g <= top + 1e-9; g += step) {
      s += `<line x1="${padL}" x2="${W - padR}" y1="${y(g)}" y2="${y(g)}" stroke="currentColor" stroke-opacity=".15"/><text x="${padL - 6}" y="${y(g) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".75">${H.esc(money(g))}</text>`;
    }
    const every = Math.ceil(n / 14);
    labels.forEach((lb, i) => {
      let acc = 0; const x = padL + i * cw + (cw - bw) / 2;
      series.forEach(se => {
        const v = Math.max(0, se.values[i] || 0); if (!v) return;
        s += `<rect x="${x.toFixed(1)}" y="${y(acc + v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(acc) - y(acc + v)).toFixed(1)}" fill="${se.color}"><title>${H.esc(lb + ' · ' + se.name + ': ' + money(v))}</title></rect>`;
        acc += v;
      });
      if (i % every === 0) s += `<text x="${(x + bw / 2).toFixed(1)}" y="${Hh - 9}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".8">${H.esc(lb)}</text>`;
    });
    s += '</svg>';
    return el('div', null, el('div', { html: s }), el('div', { class: 'ut-legend' }, series.map(se => el('span', null, el('i', { style: { background: se.color } }), se.name))));
  }
  function niceStep(x) { const p = 10 ** Math.floor(Math.log10(x || 1)); const m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
  const toCSV = (head, rows) => [head, ...rows].map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');

  /* Web Audio beeper shared by timers */
  function beeper() {
    let ac = null;
    const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
    const beep = (freq = 880, dur = 0.18, when = 0, vol = 0.25, type = 'sine') => {
      const a = ctx(); if (!a) return;
      const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    };
    return {
      unlock: () => ctx(),
      beep,
      alarm: () => { [0, 0.25, 0.5].forEach(w => beep(988, 0.18, w, 0.3, 'square')); beep(1318, 0.35, 0.8, 0.3, 'square'); },
      chime: () => { beep(660, 0.25, 0); beep(880, 0.25, 0.22); beep(1100, 0.4, 0.44); },
      close: () => { try { ac && ac.close(); } catch {} ac = null; },
    };
  }

  /* Background-proof timing for timers. Browsers slow down setInterval in hidden tabs (in Chrome, to once a
     minute after a while), so the end-of-time wake-up and a 1 s tick also come from a tiny Web Worker, whose
     timers are not throttled that way. All times are still computed from Date.now()/performance.now(). */
  function bgClock(onTick, onAt) {
    let w = null, to = 0, iv = 0;
    try {
      const url = URL.createObjectURL(new Blob(['let t=0,i=0;onmessage=e=>{const m=e.data;if("at" in m){clearTimeout(t);if(m.at>=0)t=setTimeout(()=>postMessage("at"),m.at)}if("every" in m){clearInterval(i);if(m.every>0)i=setInterval(()=>postMessage("tick"),m.every)}}'], { type: 'text/javascript' }));
      w = new Worker(url); URL.revokeObjectURL(url);
      w.onmessage = e => { if (e.data === 'at') onAt && onAt(); else onTick && onTick(); };
    } catch { w = null; }
    return {
      // wake up at a Date.now() time; a negative value cancels the wake-up
      at: when => { const d = when < 0 ? -1 : Math.max(0, when - Date.now()); if (w) w.postMessage({ at: d }); else { clearTimeout(to); if (d >= 0) to = setTimeout(() => onAt && onAt(), d); } },
      every: ms => { if (w) w.postMessage({ every: ms }); else { clearInterval(iv); if (ms > 0) iv = setInterval(() => onTick && onTick(), ms); } },
      stop: () => { if (w) w.postMessage({ at: -1, every: 0 }); clearTimeout(to); clearInterval(iv); },
      close() { this.stop(); if (w) w.terminate(); w = null; },
    };
  }

  /* "Alert me with a notification" option shared by timers. Permission is asked only when the box is ticked. */
  function notifier(tag, label = '🔔 Alert me with a notification') {
    const can = 'Notification' in window && window.isSecureContext !== false;
    const key = 'notify-timers'; // one choice shared by all timer tools
    const c = H.check(label, can && store.get(key, false) && Notification.permission === 'granted');
    const hint = el('small', { class: 'mm-muted', style: 'display:block;margin-top:2px' }, can
      ? 'Pops up even when you are in another tab or app. Keep this tab open (it can sit in the background): a closed tab can’t alert you.'
      : 'This browser can’t show notifications here, so use the sound and the tab title instead.');
    if (!can) c.input.disabled = true;
    c.input.addEventListener('change', async () => {
      if (!c.input.checked) { store.set(key, false); return; }
      let p = Notification.permission;
      if (p === 'default') { try { p = await Notification.requestPermission(); } catch { p = 'denied'; } }
      if (p !== 'granted') { c.input.checked = false; H.toast('Notifications are blocked for this site. Allow them in your browser’s site settings, then tick the box again.', 'err'); }
      store.set(key, c.input.checked);
    });
    return {
      el: el('div', null, c, hint),
      get on() { return can && c.input.checked && Notification.permission === 'granted'; },
      fire(title, body) {
        if (!this.on) return false;
        try { const n = new Notification(title, { body, tag: 'mm-' + tag, requireInteraction: true }); n.onclick = () => { try { window.focus(); } catch {} n.close(); }; return true; }
        catch { return false; } // e.g. Android Chrome only allows notifications from a service worker
      },
    };
  }

  /* date helpers (local calendar dates as Y-M-D) */
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYMD = s => { const m = /^(\d{1,6})-(\d{1,2})-(\d{1,2})$/.exec(String(s).trim()); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); d.setFullYear(+m[1]); return isNaN(d) ? null : d; };
  const dayNum = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const fromDayNum = n => { const u = new Date(n * 864e5); const d = new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); d.setFullYear(u.getUTCFullYear()); return d; };
  const longDate = d => d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const localDT = d => `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const today = () => ymd(new Date());
  const addMonths = (d, m) => { const r = new Date(d); const day = r.getDate(); r.setDate(1); r.setMonth(r.getMonth() + m); const last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(day, last)); return r; };
  /** calendar difference a<=b in y,m,d */
  function ymdDiff(a, b) {
    let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
    if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    return { y, m, d };
  }
  const plural = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
  const ymdText = ({ y, m, d }) => [y && plural(y, 'year'), m && plural(m, 'month'), (d || (!y && !m)) && plural(d, 'day')].filter(Boolean).join(', ');
  const hms = (sec, showMs) => {
    const neg = sec < 0; sec = Math.abs(sec);
    const hh = Math.floor(sec / 3600), mm = Math.floor(sec % 3600 / 60), ss = Math.floor(sec % 60);
    let s = `${hh}:${pad(mm)}:${pad(ss)}`;
    if (showMs) s += '.' + String(Math.floor((sec % 1) * 1000)).padStart(3, '0');
    return (neg ? '-' : '') + s;
  };
  let ZONES = null;
  const zones = () => {
    if (ZONES) return ZONES;
    try { ZONES = Intl.supportedValuesOf('timeZone').slice(); } catch { ZONES = []; }
    const extra = ['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'America/Toronto', 'America/Mexico_City', 'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Moscow', 'Africa/Cairo', 'Africa/Lagos', 'Africa/Johannesburg', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Shanghai', 'Asia/Tokyo', 'Asia/Singapore', 'Asia/Manila', 'Australia/Sydney', 'Pacific/Auckland'];
    for (const z of extra) if (!ZONES.includes(z)) { try { new Intl.DateTimeFormat('en', { timeZone: z }); ZONES.push(z); } catch {} }
    ZONES.sort(); return ZONES;
  };
  const localZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
  /** offset (minutes, east positive) of zone at instant */
  function zoneOffset(zone, date) {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    const p = {}; for (const x of f.formatToParts(date)) p[x.type] = x.value;
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return Math.round((asUTC - Math.floor(date.getTime() / 1000) * 1000) / 60000);
  }
  /** instant for wall-clock y,mo,d,h,mi,s in zone */
  function zonedToInstant(zone, y, mo, d, hh, mi, ss = 0) {
    const guess = Date.UTC(y, mo - 1, d, hh, mi, ss);
    let off = zoneOffset(zone, new Date(guess));
    let t = guess - off * 60000;
    const off2 = zoneOffset(zone, new Date(t));
    if (off2 !== off) t = guess - off2 * 60000;
    return new Date(t);
  }
  const offStr = min => { const s = min < 0 ? '-' : '+'; min = Math.abs(min); return `UTC${s}${pad(Math.floor(min / 60))}:${pad(min % 60)}`; };
  const zoneLabel = z => z.replace(/_/g, ' ');
  const cityOf = z => zoneLabel(z.split('/').pop());
  /** searchable zone picker: input with datalist */
  let dlCount = 0;
  function zonePicker(value, ph = 'Type a city or zone…') {
    const id = 'ut-zones-' + (++dlCount);
    const dl = el('datalist', { id }, zones().map(z => el('option', { value: z })));
    const inp = H.input({ value: value || '', placeholder: ph, list: id, autocomplete: 'off' });
    inp.setAttribute('list', id);
    const wrap = el('span', { style: 'display:contents' }, inp, dl);
    wrap.input = inp;
    wrap.valid = () => { const v = inp.value.trim(); if (!v) return null; const z = zones().find(x => x.toLowerCase() === v.toLowerCase()) || zones().find(x => x.toLowerCase().endsWith('/' + v.toLowerCase().replace(/ /g, '_'))); return z || null; };
    return wrap;
  }

  /* ================= UNIT CONVERSION ENGINE ================= */
  // each unit: [id, label, factor-to-base] ; temperature uses functions
  const UNITS = {
    length: { name: 'Length', base: 'm', units: [
      ['nm', 'Nanometer (nm)', 1e-9], ['um', 'Micrometer (µm)', 1e-6], ['mm', 'Millimeter (mm)', 1e-3], ['cm', 'Centimeter (cm)', 1e-2], ['dm', 'Decimeter (dm)', 0.1], ['m', 'Meter (m)', 1], ['km', 'Kilometer (km)', 1000],
      ['in', 'Inch (in)', 0.0254], ['ft', 'Foot (ft)', 0.3048], ['yd', 'Yard (yd)', 0.9144], ['mi', 'Mile (mi)', 1609.344], ['nmi', 'Nautical mile', 1852],
      ['mil', 'Thou / mil', 0.0000254], ['hand', 'Hand', 0.1016], ['furlong', 'Furlong', 201.168], ['au', 'Astronomical unit', 149597870700], ['ly', 'Light-year', 9460730472580800], ['pc', 'Parsec', 3.0856775814913673e16]] },
    weight: { name: 'Weight / Mass', base: 'kg', units: [
      ['ug', 'Microgram (µg)', 1e-9], ['mg', 'Milligram (mg)', 1e-6], ['g', 'Gram (g)', 1e-3], ['kg', 'Kilogram (kg)', 1], ['t', 'Metric ton (t)', 1000],
      ['oz', 'Ounce (oz)', 0.028349523125], ['lb', 'Pound (lb)', 0.45359237], ['st', 'Stone (st)', 6.35029318], ['ton', 'US short ton', 907.18474], ['lton', 'UK long ton', 1016.0469088],
      ['ct', 'Carat (ct)', 0.0002], ['gr', 'Grain (gr)', 0.00006479891], ['ozt', 'Troy ounce', 0.0311034768]] },
    temperature: { name: 'Temperature', base: 'C', units: [
      ['C', 'Celsius (°C)', [c => c, c => c]], ['F', 'Fahrenheit (°F)', [f => (f - 32) * 5 / 9, c => c * 9 / 5 + 32]], ['K', 'Kelvin (K)', [k => k - 273.15, c => c + 273.15]],
      ['R', 'Rankine (°R)', [r => (r - 491.67) * 5 / 9, c => (c + 273.15) * 9 / 5]], ['Re', 'Réaumur (°Ré)', [r => r * 5 / 4, c => c * 4 / 5]]] },
    speed: { name: 'Speed', base: 'mps', units: [
      ['mps', 'Meters per second (m/s)', 1], ['kph', 'Kilometers per hour (km/h)', 1 / 3.6], ['mph', 'Miles per hour (mph)', 0.44704], ['fps', 'Feet per second (ft/s)', 0.3048], ['kn', 'Knot (kn)', 1852 / 3600],
      ['mach', 'Mach (at sea level)', 340.29], ['c', 'Speed of light (c)', 299792458]] },
    area: { name: 'Area', base: 'm2', units: [
      ['mm2', 'Square millimeter (mm²)', 1e-6], ['cm2', 'Square centimeter (cm²)', 1e-4], ['m2', 'Square meter (m²)', 1], ['ha', 'Hectare (ha)', 1e4], ['km2', 'Square kilometer (km²)', 1e6],
      ['in2', 'Square inch (in²)', 0.00064516], ['ft2', 'Square foot (ft²)', 0.09290304], ['yd2', 'Square yard (yd²)', 0.83612736], ['ac', 'Acre', 4046.8564224], ['mi2', 'Square mile (mi²)', 2589988.110336]] },
    volume: { name: 'Volume', base: 'l', units: [
      ['ml', 'Milliliter (mL)', 1e-3], ['cl', 'Centiliter (cL)', 1e-2], ['dl', 'Deciliter (dL)', 0.1], ['l', 'Liter (L)', 1], ['m3', 'Cubic meter (m³)', 1000], ['cm3', 'Cubic centimeter (cm³)', 1e-3],
      ['tsp', 'US teaspoon', 0.00492892159375], ['tbsp', 'US tablespoon', 0.01478676478125], ['floz', 'US fluid ounce', 0.0295735295625], ['cup', 'US cup', 0.2365882365], ['pt', 'US pint', 0.473176473], ['qt', 'US quart', 0.946352946], ['gal', 'US gallon', 3.785411784],
      ['ukfloz', 'UK fluid ounce', 0.0284130625], ['ukpt', 'UK pint', 0.56826125], ['ukgal', 'UK gallon', 4.54609], ['in3', 'Cubic inch (in³)', 0.016387064], ['ft3', 'Cubic foot (ft³)', 28.316846592], ['bbl', 'Oil barrel', 158.987294928]] },
    data: { name: 'Data (bytes)', base: 'B', units: [
      ['bit', 'Bit (b)', 1 / 8], ['nib', 'Nibble', 0.5], ['B', 'Byte (B)', 1],
      ['kb', 'Kilobit (kb)', 125], ['KB', 'Kilobyte (KB, 1000)', 1e3], ['KiB', 'Kibibyte (KiB, 1024)', 1024],
      ['Mb', 'Megabit (Mb)', 125e3], ['MB', 'Megabyte (MB)', 1e6], ['MiB', 'Mebibyte (MiB)', 1024 ** 2],
      ['Gb', 'Gigabit (Gb)', 125e6], ['GB', 'Gigabyte (GB)', 1e9], ['GiB', 'Gibibyte (GiB)', 1024 ** 3],
      ['TB', 'Terabyte (TB)', 1e12], ['TiB', 'Tebibyte (TiB)', 1024 ** 4], ['PB', 'Petabyte (PB)', 1e15], ['PiB', 'Pebibyte (PiB)', 1024 ** 5], ['EB', 'Exabyte (EB)', 1e18]] },
    time: { name: 'Time', base: 's', units: [
      ['ns', 'Nanosecond', 1e-9], ['us', 'Microsecond', 1e-6], ['ms', 'Millisecond', 1e-3], ['s', 'Second', 1], ['min', 'Minute', 60], ['h', 'Hour', 3600], ['d', 'Day', 86400], ['wk', 'Week', 604800],
      ['mo', 'Month (avg)', 2629746], ['yr', 'Year (365.2425 d)', 31556952], ['dec', 'Decade', 315569520], ['cent', 'Century', 3155695200]] },
    pressure: { name: 'Pressure', base: 'Pa', units: [
      ['Pa', 'Pascal (Pa)', 1], ['hPa', 'Hectopascal (hPa)', 100], ['kPa', 'Kilopascal (kPa)', 1000], ['MPa', 'Megapascal (MPa)', 1e6], ['bar', 'Bar', 1e5], ['mbar', 'Millibar', 100],
      ['atm', 'Atmosphere (atm)', 101325], ['psi', 'PSI (lbf/in²)', 6894.757293168], ['mmHg', 'mmHg (torr)', 133.322387415], ['inHg', 'Inch of mercury', 3386.389]] },
    energy: { name: 'Energy', base: 'J', units: [
      ['J', 'Joule (J)', 1], ['kJ', 'Kilojoule (kJ)', 1000], ['cal', 'Calorie (cal)', 4.184], ['kcal', 'Kilocalorie (kcal / food Calorie)', 4184], ['Wh', 'Watt-hour (Wh)', 3600], ['kWh', 'Kilowatt-hour (kWh)', 3.6e6],
      ['BTU', 'BTU', 1055.05585262], ['eV', 'Electronvolt (eV)', 1.602176634e-19], ['ftlb', 'Foot-pound', 1.3558179483314]] },
    power: { name: 'Power', base: 'W', units: [
      ['mW', 'Milliwatt (mW)', 1e-3], ['W', 'Watt (W)', 1], ['kW', 'Kilowatt (kW)', 1000], ['MW', 'Megawatt (MW)', 1e6], ['hp', 'Horsepower (mech.)', 745.69987158227], ['ps', 'Metric horsepower', 735.49875], ['BTUh', 'BTU per hour', 0.29307107017]] },
    angle: { name: 'Angle', base: 'rad', units: [
      ['deg', 'Degree (°)', Math.PI / 180], ['rad', 'Radian', 1], ['grad', 'Gradian', Math.PI / 200], ['turn', 'Turn', 2 * Math.PI], ['arcmin', 'Arcminute', Math.PI / 10800], ['arcsec', 'Arcsecond', Math.PI / 648000]] },
    frequency: { name: 'Frequency', base: 'Hz', units: [['Hz', 'Hertz (Hz)', 1], ['kHz', 'Kilohertz', 1e3], ['MHz', 'Megahertz', 1e6], ['GHz', 'Gigahertz', 1e9], ['rpm', 'Revolutions per minute', 1 / 60]] },
    fuel: { name: 'Fuel economy', base: 'kpl', units: [
      ['kpl', 'Kilometers per liter', [x => x, x => x]], ['mpg', 'Miles per US gallon', [x => x * 0.425143707, x => x / 0.425143707]], ['mpguk', 'Miles per UK gallon', [x => x * 0.354006189, x => x / 0.354006189]],
      ['l100', 'Liters per 100 km', [x => 100 / x, x => 100 / x]]] },
  };
  const unitOf = (cat, id) => UNITS[cat].units.find(u => u[0] === id);
  function convert(cat, v, from, to) {
    const a = unitOf(cat, from), b = unitOf(cat, to);
    const base = Array.isArray(a[2]) ? a[2][0](v) : v * a[2];
    return Array.isArray(b[2]) ? b[2][1](base) : base / b[2];
  }
  const UNIT_PRESETS = {
    'unit-converter': ['length', 'm', 'ft', 1, true],
    'length-converter': ['length', 'cm', 'in', 10],
    'weight-converter': ['weight', 'kg', 'lb', 1],
    'temperature-converter': ['temperature', 'C', 'F', 20],
    'speed-converter': ['speed', 'kph', 'mph', 100],
    'area-converter': ['area', 'm2', 'ft2', 10],
    'volume-converter': ['volume', 'l', 'gal', 1],
    'bytes-converter': ['data', 'GB', 'MiB', 1],
  };
  function unitTool(root, [cat0, from0, to0, val0, any]) {
    let cat = cat0;
    const catSel = H.select(Object.entries(UNITS).map(([k, u]) => [k, u.name]), cat);
    const val = H.input({ value: String(val0), inputmode: 'decimal' });
    const fromSel = H.select([], null), toSel = H.select([], null);
    const res = H.input({ readOnly: true, class: 'mm-input mm-mono' });
    const formula = el('div', { class: 'mm-muted' });
    const sig = H.select([[6, '6 significant digits'], [10, '10 significant digits'], [15, '15 significant digits']], 10);
    const all = el('div');
    const fill = () => {
      const opts = UNITS[cat].units.map(u => [u[0], u[1]]);
      [fromSel, toSel].forEach(s => { s.innerHTML = ''; opts.forEach(([v, l]) => s.append(el('option', { value: v }, l))); });
    };
    const run = () => {
      const v = pnum(val.value), sd = +sig.value;
      if (!isFinite(v)) { res.value = ''; formula.textContent = 'Type a number to convert.'; all.innerHTML = ''; return; }
      const r = convert(cat, v, fromSel.value, toSel.value);
      res.value = plain(r, sd);
      const one = convert(cat, 1, fromSel.value, toSel.value);
      const fl = unitOf(cat, fromSel.value)[1], tl = unitOf(cat, toSel.value)[1];
      formula.textContent = Array.isArray(unitOf(cat, fromSel.value)[2]) ? `${fmt(v, sd)} ${fl} = ${fmt(r, sd)} ${tl}` : `${fmt(v, sd)} ${fl} = ${fmt(r, sd)} ${tl}   ·   1 ${fl} = ${fmt(one, sd)} ${tl}`;
      all.innerHTML = '';
      all.append(H.table(['Unit', 'Value'], UNITS[cat].units.map(u => {
        const x = convert(cat, v, fromSel.value, u[0]);
        return [u[1], el('span', { class: 'mm-mono', style: 'cursor:pointer', title: 'Click to copy', onclick: () => H.copy(plain(x, sd)) }, fmt(x, sd))];
      })));
    };
    catSel.onchange = () => { cat = catSel.value; fill(); const u = UNITS[cat].units; fromSel.value = u[0][0]; toSel.value = u[Math.min(1, u.length - 1)][0]; if (cat === 'temperature') { fromSel.value = 'C'; toSel.value = 'F'; } run(); };
    fill(); fromSel.value = from0; toSel.value = to0;
    const swap = H.btn('⇄', () => { const a = fromSel.value; fromSel.value = toSel.value; toSel.value = a; val.value = res.value || val.value; run(); }, 'ut-swap');
    swap.title = 'Swap units';
    [val, fromSel, toSel, sig].forEach(x => { x.addEventListener('input', run); x.addEventListener('change', run); });
    root.append(card(
      any ? H.field('What are you converting?', catSel) : null,
      H.row(H.field('Value', val), H.field('From', fromSel), swap, H.field('To', toSel)),
      H.row(H.field('Result', res), el('div', { class: 'ut-btns' }, H.copyBtn(() => res.value))),
      formula,
      H.row(H.field('Precision', sig)),
    ), sec('Every unit at once', el('p', { class: 'mm-muted', style: 'margin:0' }, 'Click a value to copy it.'), all));
    if (cat === 'data') root.append(H.note('KB, MB and GB are powers of 1000 (what drive makers use). KiB, MiB and GiB are powers of 1024 (what many computers show).'));
    run();
  }
  for (const id in UNIT_PRESETS) MM.tool(id, root => unitTool(root, UNIT_PRESETS[id]));

  /* ================= FINANCE ENGINE ================= */
  const C_PRIN = '#02bbb0', C_INT = '#fb695f', C_DEP = '#7a3fd6', C_GOLD = '#fcc005';
  /** monthly amortization. rate annual %, months n, extra monthly */
  function amortize(P, ratePct, n, extra = 0) {
    const r = ratePct / 100 / 12;
    const pay = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
    const rows = []; let bal = P, totI = 0;
    for (let i = 1; i <= n + 1 && bal > 0.005; i++) {
      const int = bal * r;
      let prin = pay - int + extra;
      if (prin > bal) prin = bal;
      bal -= prin; totI += int;
      rows.push({ n: i, pay: prin + int, int, prin, bal: Math.max(0, bal) });
      if (i > 1200 * 12) break;
    }
    return { pay, rows, totI, totP: P + totI };
  }
  function yearly(rows, startDate) {
    const years = [];
    rows.forEach((r, i) => {
      const yi = Math.floor(i / 12);
      if (!years[yi]) years[yi] = { y: yi + 1, pay: 0, int: 0, prin: 0, bal: 0 };
      const Y = years[yi]; Y.pay += r.pay; Y.int += r.int; Y.prin += r.prin; Y.bal = r.bal;
    });
    return years;
  }
  /** amortization output block (stats + chart + yearly/monthly table + CSV) */
  function amortBlock(P, ratePct, n, extra, money, startDate, extraStats = []) {
    if (n > 1200) fail('That term is too long. Use 100 years or less.');
    const base = amortize(P, ratePct, n, 0);
    const A = extra > 0 ? amortize(P, ratePct, n, extra) : base;
    const start = startDate ? parseYMD(startDate) : null;
    const when = i => start ? addMonths(start, i).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }) : 'Month ' + i;
    const nodes = [];
    nodes.push(hero(money(base.pay), 'monthly payment' + (extra > 0 ? ` (+ ${money(extra)} extra = ${money(base.pay + extra)})` : '')));
    const st = [['Loan amount', money(P)], ['Total interest', money(A.totI)], ['Total paid', money(A.totP)], ['Number of payments', A.rows.length]];
    if (start) st.push(['Paid off', addMonths(start, A.rows.length - 1).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })]);
    if (extra > 0) { st.push(['Interest saved', money(base.totI - A.totI)]); st.push(['Time saved', `${Math.floor((base.rows.length - A.rows.length) / 12)} yr ${(base.rows.length - A.rows.length) % 12} mo`]); }
    nodes.push(stats([...extraStats, ...st]));
    const ys = yearly(A.rows);
    nodes.push(sec('Principal vs. interest by year', barChart(ys.map(y => 'Year ' + y.y), [{ name: 'Principal', color: C_PRIN, values: ys.map(y => y.prin) }, { name: 'Interest', color: C_INT, values: ys.map(y => y.int) }], { money: x => money(x).replace(/\.\d\d$/, '') })));
    const tableBox = el('div');
    let mode = 'year';
    const tabs = el('div', { class: 'ut-tabs' });
    const draw = () => {
      tableBox.innerHTML = '';
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
      if (mode === 'year') tableBox.append(H.table(['Year', 'Paid', 'Principal', 'Interest', 'Balance'], ys.map(y => [start ? `${y.y} (${addMonths(start, (y.y - 1) * 12).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })})` : y.y, money(y.pay), money(y.prin), money(y.int), money(y.bal)])));
      else tableBox.append(H.table(['#', 'Date', 'Payment', 'Principal', 'Interest', 'Balance'], A.rows.map(r => [r.n, when(r.n - 1), money(r.pay), money(r.prin), money(r.int), money(r.bal)])));
    };
    tabs.append(...[['year', 'Yearly'], ['month', 'Monthly']].map(([m, l]) => { const b = H.btn(l, () => { mode = m; draw(); }, 'small'); b.dataset.m = m; return b; }));
    const csv = () => toCSV(['Payment', 'Date', 'Payment amount', 'Principal', 'Interest', 'Balance'], A.rows.map(r => [r.n, when(r.n - 1), r.pay.toFixed(2), r.prin.toFixed(2), r.int.toFixed(2), r.bal.toFixed(2)]));
    nodes.push(sec('Amortization schedule', btns(tabs, H.downloadBtn(csv, 'amortization-schedule.csv', 'Download CSV', 'text/csv'), H.btn('Print', () => window.print(), 'small')), tableBox));
    draw();
    return nodes;
  }

  MM.tool('loan-calculator', root => form(root, {
    fields: [{ k: 'P', label: 'Loan amount', v: 20000 }, { k: 'rate', label: 'Interest rate (% per year)', v: 7.5 }, { k: 'yrs', label: 'Term (years)', v: 5 }, { k: 'mos', label: '+ months', v: 0 }, '|',
      { k: 'extra', label: 'Extra payment each month', v: 0, hint: 'optional' }, { k: 'start', label: 'First payment', type: 'date', v: today() }, curField()],
    compute: v => {
      pos(v.P, 'loan amount'); need(isFinite(v.rate) && v.rate >= 0, 'Enter an interest rate (0 or more).');
      const n = Math.round((v.yrs || 0) * 12 + (v.mos || 0)); need(n >= 1, 'Enter a term of at least one month.');
      return amortBlock(v.P, v.rate, n, v.extra > 0 ? v.extra : 0, moneyFmt(v.cur), v.start);
    },
  }));

  MM.tool('emi-calculator', root => form(root, {
    fields: [{ k: 'P', label: 'Loan amount', v: 500000 }, { k: 'rate', label: 'Interest rate (% per year)', v: 9 }, { k: 'term', label: 'Tenure', v: 5 }, { k: 'unit', label: 'Tenure in', type: 'select', opts: [['y', 'Years'], ['m', 'Months']], v: 'y' }, '|',
      { k: 'start', label: 'First EMI date', type: 'date', v: today() }, curField('INR')],
    head: [el('p', { class: 'mm-muted', style: 'margin:0' }, 'EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where r is the monthly rate and n the number of months.')],
    compute: v => {
      pos(v.P, 'loan amount'); need(isFinite(v.rate) && v.rate >= 0, 'Enter an interest rate (0 or more).');
      const n = Math.round(v.unit === 'y' ? v.term * 12 : v.term); need(n >= 1, 'Enter a tenure of at least one month.');
      const money = moneyFmt(v.cur), A = amortize(v.P, v.rate, n);
      const pct = A.totI / A.totP * 100;
      return [el('div', { class: 'mm-muted', style: 'text-align:center' }, `Principal ${pct ? (100 - pct).toFixed(1) : 100}% · Interest ${pct.toFixed(1)}% of everything you pay`), ...amortBlock(v.P, v.rate, n, 0, money, v.start)];
    },
  }));

  MM.tool('mortgage-calculator', root => form(root, {
    fields: [{ k: 'price', label: 'Home price', v: 350000 }, { k: 'down', label: 'Down payment', v: 20 }, { k: 'downU', label: 'Down payment in', type: 'select', opts: [['pct', '% of price'], ['amt', 'Amount']], v: 'pct' }, { k: 'rate', label: 'Interest rate (% per year)', v: 6.5 }, { k: 'yrs', label: 'Term (years)', type: 'select', opts: [['30', '30 years'], ['25', '25 years'], ['20', '20 years'], ['15', '15 years'], ['10', '10 years']], v: '30' }, '|',
      { k: 'tax', label: 'Property tax per year', v: 3500 }, { k: 'ins', label: 'Home insurance per year', v: 1400 }, { k: 'hoa', label: 'HOA / fees per month', v: 0 }, { k: 'pmi', label: 'PMI (% of loan per year)', v: 0.5, hint: 'Applied while you own under 20%' }, { k: 'extra', label: 'Extra principal per month', v: 0 }, { k: 'start', label: 'First payment', type: 'date', v: today() }, curField()],
    compute: v => {
      pos(v.price, 'home price'); need(isFinite(v.down) && v.down >= 0, 'Enter a down payment (0 or more).');
      const down = v.downU === 'pct' ? v.price * v.down / 100 : v.down;
      need(down < v.price, 'The down payment must be less than the price.');
      const P = v.price - down, n = +v.yrs * 12, money = moneyFmt(v.cur);
      need(isFinite(v.rate) && v.rate >= 0, 'Enter an interest rate.');
      const A = amortize(P, v.rate, n);
      const tax = (v.tax || 0) / 12, ins = (v.ins || 0) / 12, hoa = v.hoa || 0;
      const pmi = down / v.price < 0.2 ? P * (v.pmi || 0) / 100 / 12 : 0;
      const total = A.pay + tax + ins + hoa + pmi;
      const parts = [['Principal & interest', A.pay, C_PRIN], ['Property tax', tax, C_DEP], ['Insurance', ins, C_GOLD], ['HOA / fees', hoa, '#9aa0b5'], ['PMI', pmi, C_INT]].filter(p => p[1] > 0);
      const bar = el('div', { style: 'display:flex;height:22px;border:2.5px solid var(--line);border-radius:999px;overflow:hidden' }, parts.map(p => el('div', { title: p[0], style: { width: (p[1] / total * 100) + '%', background: p[2] } })));
      return [hero(money(total), 'total monthly housing payment'), bar,
        el('div', { class: 'ut-legend' }, parts.map(p => el('span', null, el('i', { style: { background: p[2] } }), `${p[0]}: ${money(p[1])}`))),
        pmi ? H.note(`PMI is included because the down payment is under 20%. It usually stops once you reach 20% equity.`, 'warn') : null,
        ...amortBlock(P, v.rate, n, v.extra > 0 ? v.extra : 0, money, v.start, [['Down payment', money(down)]]).slice(1)];
    },
  }));

  MM.tool('compound-interest', root => form(root, {
    fields: [{ k: 'P', label: 'Starting amount', v: 1000 }, { k: 'rate', label: 'Interest rate (% per year)', v: 6 }, { k: 'yrs', label: 'Years', v: 10 }, { k: 'freq', label: 'Compounded', type: 'select', opts: [['1', 'Yearly'], ['2', 'Half-yearly'], ['4', 'Quarterly'], ['12', 'Monthly'], ['365', 'Daily'], ['0', 'Continuously']], v: '12' }, '|',
      { k: 'add', label: 'Regular deposit', v: 100 }, { k: 'addF', label: 'Deposit every', type: 'select', opts: [['12', 'Month'], ['1', 'Year']], v: '12' }, { k: 'when', label: 'Deposit at', type: 'select', opts: [['end', 'End of period'], ['start', 'Start of period']], v: 'end' }, curField()],
    compute: v => {
      need(isFinite(v.P) && v.P >= 0, 'Enter a starting amount (0 or more).'); fin(v.rate, 'interest rate'); pos(v.yrs, 'number of years'); need(v.yrs <= 200, 'Use 200 years or less.');
      const money = moneyFmt(v.cur), r = v.rate / 100, f = +v.freq;
      const mRate = f === 0 ? Math.exp(r / 12) - 1 : Math.pow(1 + r / f, f / 12) - 1;
      const add = v.add || 0, months = Math.round(v.yrs * 12);
      let bal = v.P, dep = v.P; const rows = [];
      let yInt = 0, yDep = 0;
      for (let m = 1; m <= months; m++) {
        const isDep = v.addF === '12' ? true : (v.when === 'start' ? (m - 1) % 12 === 0 : m % 12 === 0);
        if (isDep && v.when === 'start' && add) { bal += add; dep += add; yDep += add; }
        const i = bal * mRate; bal += i; yInt += i;
        if (isDep && v.when === 'end' && add) { bal += add; dep += add; yDep += add; }
        if (m % 12 === 0 || m === months) { rows.push({ y: Math.ceil(m / 12), dep: yDep, int: yInt, totDep: dep, bal }); yInt = 0; yDep = 0; }
      }
      const interest = bal - dep;
      const eff = f === 0 ? Math.exp(r) - 1 : Math.pow(1 + r / f, f) - 1;
      return [hero(money(bal), `after ${fmt(v.yrs)} years`),
        stats([['Total deposited', money(dep)], ['Interest earned', money(interest)], ['Effective yearly rate', (eff * 100).toFixed(3) + '%'], ['Growth', dep ? '×' + (bal / dep).toFixed(2) : '-']]),
        sec('Growth by year', barChart(rows.map(r => 'Y' + r.y), [{ name: 'Your deposits', color: C_DEP, values: rows.map(r => r.totDep) }, { name: 'Interest', color: C_PRIN, values: rows.map(r => r.bal - r.totDep) }], { money: x => money(x).replace(/\.\d\d$/, '') })),
        sec('Year by year', btns(H.downloadBtn(() => toCSV(['Year', 'Deposits', 'Interest', 'Total deposited', 'Balance'], rows.map(r => [r.y, r.dep.toFixed(2), r.int.toFixed(2), r.totDep.toFixed(2), r.bal.toFixed(2)])), 'compound-interest.csv', 'Download CSV', 'text/csv')),
          H.table(['Year', 'Deposits', 'Interest', 'Total deposited', 'Balance'], rows.map(r => [r.y, money(r.dep), money(r.int), money(r.totDep), money(r.bal)])))];
    },
  }));

  MM.tool('cagr-calculator', root => form(root, {
    fields: [{ k: 'a', label: 'Starting value', v: 10000 }, { k: 'b', label: 'Ending value', v: 18000 }, { k: 'yrs', label: 'Years', v: 5 }, curField()],
    compute: v => {
      pos(v.a, 'starting value'); need(isFinite(v.b) && v.b >= 0, 'Enter an ending value.'); pos(v.yrs, 'number of years');
      const money = moneyFmt(v.cur), cagr = Math.pow(v.b / v.a, 1 / v.yrs) - 1;
      const rows = []; for (let y = 0; y <= Math.min(Math.ceil(v.yrs), 100); y++) rows.push([y, money(v.a * Math.pow(1 + cagr, Math.min(y, v.yrs)))]);
      return [hero((cagr * 100).toFixed(2) + '%', 'compound annual growth rate'),
        stats([['Total change', ((v.b / v.a - 1) * 100).toFixed(2) + '%'], ['Gain', money(v.b - v.a)], ['Multiple', '×' + (v.b / v.a).toFixed(3)], ['Doubling time', cagr > 0 ? (Math.log(2) / Math.log(1 + cagr)).toFixed(1) + ' yrs' : '-']]),
        el('p', { class: 'mm-muted' }, 'CAGR = (ending ÷ starting)^(1 ÷ years) − 1. It is the steady yearly rate that would turn the start into the end.'),
        sec('Smooth growth path', H.table(['Year', 'Value'], rows))];
    },
  }));

  MM.tool('sip-calculator', root => form(root, {
    fields: [{ k: 'amt', label: 'Monthly investment', v: 5000 }, { k: 'rate', label: 'Expected return (% per year)', v: 12 }, { k: 'yrs', label: 'Years', v: 10 }, { k: 'step', label: 'Yearly step-up (%)', v: 0, hint: 'Raise the SIP each year' }, { k: 'lump', label: 'One-time amount at start', v: 0 }, curField('INR')],
    compute: v => {
      pos(v.amt, 'monthly amount'); fin(v.rate, 'return'); pos(v.yrs, 'number of years'); need(v.yrs <= 100, 'Use 100 years or less.');
      const money = moneyFmt(v.cur), i = v.rate / 100 / 12, months = Math.round(v.yrs * 12);
      let bal = v.lump || 0, inv = v.lump || 0, sip = v.amt; const rows = [];
      for (let m = 1; m <= months; m++) {
        bal += sip; inv += sip; bal *= 1 + i; // invest at start of month
        if (m % 12 === 0 || m === months) { rows.push({ y: Math.ceil(m / 12), inv, bal, sip }); if (m % 12 === 0) sip *= 1 + (v.step || 0) / 100; }
      }
      return [hero(money(bal), 'estimated value'),
        stats([['Amount invested', money(inv)], ['Estimated returns', money(bal - inv)], ['Wealth gained', inv ? '×' + (bal / inv).toFixed(2) : '-'], ['Last monthly SIP', money(rows[rows.length - 1].sip)]]),
        sec('Invested vs. returns', barChart(rows.map(r => 'Y' + r.y), [{ name: 'Invested', color: C_DEP, values: rows.map(r => r.inv) }, { name: 'Returns', color: C_PRIN, values: rows.map(r => r.bal - r.inv) }], { money: x => money(x).replace(/\.\d\d$/, '') })),
        sec('Year by year', H.table(['Year', 'Monthly SIP', 'Invested so far', 'Value'], rows.map(r => [r.y, money(r.sip), money(r.inv), money(r.bal)]))),
        H.note('Returns are an estimate with a steady rate; real markets go up and down.')];
    },
  }));

  MM.tool('inflation-calculator', root => form(root, {
    fields: [{ k: 'amt', label: 'Amount today', v: 100 }, { k: 'rate', label: 'Inflation rate (% per year)', v: 3 }, { k: 'yrs', label: 'Years', v: 10 }, { k: 'y0', label: 'Starting year', v: new Date().getFullYear() }, curField()],
    compute: v => {
      pos(v.amt, 'amount'); fin(v.rate, 'inflation rate'); pos(v.yrs, 'number of years'); need(v.yrs <= 200, 'Use 200 years or less.');
      const money = moneyFmt(v.cur), r = v.rate / 100;
      const fut = v.amt * Math.pow(1 + r, v.yrs), pp = v.amt / Math.pow(1 + r, v.yrs);
      const rows = []; for (let y = 0; y <= Math.ceil(v.yrs); y++) rows.push([isFinite(v.y0) ? v.y0 + y : y, money(v.amt * Math.pow(1 + r, y)), money(v.amt / Math.pow(1 + r, y))]);
      return [hero(money(fut), `what ${money(v.amt)} of stuff will cost in ${fmt(v.yrs)} years`),
        stats([['Buying power of ' + money(v.amt), money(pp)], ['Prices rise by', ((Math.pow(1 + r, v.yrs) - 1) * 100).toFixed(1) + '%'], ['Value lost', (100 - pp / v.amt * 100).toFixed(1) + '%'], ['Prices double in', r > 0 ? (Math.log(2) / Math.log(1 + r)).toFixed(1) + ' yrs' : '-']]),
        sec('Year by year', H.table(['Year', 'Future cost', 'Buying power of today\'s amount'], rows))];
    },
  }));

  MM.tool('savings-goal', root => form(root, {
    fields: [{ k: 'mode', label: 'I want to know', type: 'select', opts: [['time', 'How long it will take'], ['need', 'How much to save each month']], v: 'time', wide: true }, '|',
      { k: 'goal', label: 'Savings goal', v: 10000 }, { k: 'have', label: 'Saved already', v: 1000 }, { k: 'dep', label: 'Monthly deposit', v: 300, show: v => v.mode === 'time' }, { k: 'yrs', label: 'Reach it in (years)', v: 3, show: v => v.mode === 'need' }, { k: 'rate', label: 'Interest (% per year)', v: 4 }, curField()],
    compute: v => {
      pos(v.goal, 'goal'); const have = v.have > 0 ? v.have : 0, money = moneyFmt(v.cur), i = (v.rate || 0) / 100 / 12;
      if (have >= v.goal) return [hero('🎉 Already there!', 'You have reached this goal.')];
      if (v.mode === 'time') {
        need(v.dep > 0 || i > 0 && have > 0, 'Enter a monthly deposit.');
        let bal = have, m = 0, dep = have; const rows = [];
        while (bal < v.goal && m < 1200) { m++; bal = bal * (1 + i) + (v.dep || 0); dep += v.dep || 0; if (m % 12 === 0) rows.push([m / 12, money(dep), money(bal - dep), money(bal)]); }
        if (bal < v.goal) return H.note('At this rate it would take over 100 years. Try a bigger deposit.', 'warn');
        const d = addMonths(new Date(), m);
        return [hero(`${Math.floor(m / 12) ? Math.floor(m / 12) + ' yr ' : ''}${m % 12} mo`, `to reach ${money(v.goal)} (around ${d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })})`),
          stats([['Months', m], ['You deposit', money(dep)], ['Interest earned', money(bal - dep)], ['Final balance', money(bal)]]),
          rows.length ? sec('Year by year', H.table(['Year', 'Deposited', 'Interest', 'Balance'], rows)) : null];
      }
      pos(v.yrs, 'number of years');
      const n = Math.round(v.yrs * 12), grow = Math.pow(1 + i, n);
      const needM = i === 0 ? (v.goal - have) / n : (v.goal - have * grow) * i / (grow - 1);
      if (needM <= 0) return hero('$0 / month', 'Interest alone gets you there.');
      return [hero(money(needM), 'to save every month'), stats([['Months', n], ['You deposit', money(needM * n + have)], ['Interest earned', money(v.goal - needM * n - have)], ['Per week (about)', money(needM * 12 / 52)]])];
    },
  }));

  MM.tool('simple-interest', root => form(root, {
    fields: [{ k: 'P', label: 'Principal', v: 5000 }, { k: 'rate', label: 'Rate (% per year)', v: 5 }, { k: 't', label: 'Time', v: 3 }, { k: 'u', label: 'Time unit', type: 'select', opts: [['y', 'Years'], ['m', 'Months'], ['d', 'Days']], v: 'y' }, curField()],
    compute: v => {
      pos(v.P, 'principal'); fin(v.rate, 'rate'); pos(v.t, 'time');
      const yrs = v.u === 'y' ? v.t : v.u === 'm' ? v.t / 12 : v.t / 365, money = moneyFmt(v.cur);
      const I = v.P * v.rate / 100 * yrs;
      const rows = []; if (v.u === 'y' && v.t <= 100) for (let y = 1; y <= Math.ceil(v.t); y++) { const yy = Math.min(y, v.t); rows.push([y, money(v.P * v.rate / 100 * yy), money(v.P + v.P * v.rate / 100 * yy)]); }
      return [hero(money(I), 'simple interest'), stats([['Total amount', money(v.P + I)], ['Interest per year', money(v.P * v.rate / 100)], ['Interest per month', money(v.P * v.rate / 1200)], ['Time in years', fmt(yrs, 5)]]),
        el('p', { class: 'mm-muted' }, `I = P × r × t = ${fmt(v.P)} × ${fmt(v.rate / 100)} × ${fmt(yrs, 5)}`),
        rows.length ? sec('Year by year', H.table(['Year', 'Interest so far', 'Total'], rows)) : null];
    },
  }));

  MM.tool('rule-of-72', root => form(root, {
    fields: [{ k: 'mode', label: 'Solve for', type: 'select', opts: [['yrs', 'Years to double'], ['rate', 'Rate needed']], v: 'yrs' }, { k: 'rate', label: 'Yearly return (%)', v: 8, show: v => v.mode === 'yrs' }, { k: 'yrs', label: 'Years to double', v: 9, show: v => v.mode === 'rate' }],
    compute: v => {
      if (v.mode === 'yrs') {
        pos(v.rate, 'rate'); const exact = Math.log(2) / Math.log(1 + v.rate / 100);
        return [hero((72 / v.rate).toFixed(2) + ' years', 'to double (Rule of 72)'), stats([['Exact answer', exact.toFixed(2) + ' yrs'], ['Rule of 70', (70 / v.rate).toFixed(2) + ' yrs'], ['Rule of 69.3', (69.3 / v.rate).toFixed(2) + ' yrs'], ['To triple (exact)', (Math.log(3) / Math.log(1 + v.rate / 100)).toFixed(2) + ' yrs']]),
          el('p', { class: 'mm-muted' }, 'The rule of 72 is a mental shortcut: divide 72 by the yearly percent. It is closest to the exact answer for rates between about 6% and 10%.')];
      }
      pos(v.yrs, 'number of years');
      return [hero((72 / v.yrs).toFixed(2) + '%', 'yearly return needed (Rule of 72)'), stats([['Exact rate', ((Math.pow(2, 1 / v.yrs) - 1) * 100).toFixed(3) + '%']])];
    },
  }));

  /* ================= EVERYDAY CALCULATORS ================= */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const babs = a => a < 0n ? -a : a;
  /** scale decimals to integers then simplify a list */
  function simplifyRatio(list) {
    const dec = Math.max(...list.map(x => (String(x).split('.')[1] || '').length));
    const ints = list.map(x => Math.round(x * 10 ** dec));
    const g = ints.reduce((a, b) => gcd(a, b));
    return g ? ints.map(x => x / g) : ints;
  }
  const ratioName = (w, h) => { const [a, b] = simplifyRatio([w, h]); const names = { '16:9': 'Widescreen HD', '4:3': 'Classic TV / iPad', '3:2': 'DSLR photo', '1:1': 'Square', '21:9': 'Ultrawide', '9:16': 'Phone / Stories', '16:10': 'Laptop', '5:4': 'Old monitor', '4:5': 'Instagram portrait', '2:3': 'Portrait photo', '3:4': 'Portrait tablet' }; return names[a + ':' + b] || ''; };
  /** "1:30:15" / "90" (minutes) style time strings to seconds */
  const parseClock = s => { s = String(s).trim(); if (!s) return NaN; const p = s.split(':').map(Number); if (p.some(x => !isFinite(x))) return NaN; return p.reduce((a, x) => a * 60 + x, 0); };

  MM.tool('aspect-ratio', root => {
    const presets = [['', 'Pick a common size…'], ['1920x1080', '1920 × 1080 (16:9)'], ['1280x720', '1280 × 720 (16:9)'], ['3840x2160', '3840 × 2160 (4K)'], ['1080x1920', '1080 × 1920 (9:16)'], ['1080x1350', '1080 × 1350 (4:5)'], ['1080x1080', '1080 × 1080 (1:1)'], ['1024x768', '1024 × 768 (4:3)'], ['2560x1080', '2560 × 1080 (21:9)'], ['6000x4000', '6000 × 4000 (3:2)']];
    const ctx = form(root, {
      fields: [{ k: 'pre', label: 'Common sizes', type: 'select', opts: presets, v: '' }, '|', { k: 'w', label: 'Width', v: 1920 }, { k: 'h', label: 'Height', v: 1080 }, '|',
        { k: 'by', label: 'Scale to a new', type: 'select', opts: [['w', 'Width'], ['h', 'Height']], v: 'w' }, { k: 'nw', label: 'New width', v: 1280, show: v => v.by === 'w' }, { k: 'nh', label: 'New height', v: 720, show: v => v.by === 'h' }],
      compute: v => {
        pos(v.w, 'width'); pos(v.h, 'height');
        const [a, b] = simplifyRatio([v.w, v.h]);
        let nw, nh;
        if (v.by === 'w') { pos(v.nw, 'new width'); nw = v.nw; nh = v.nw * v.h / v.w; } else { pos(v.nh, 'new height'); nh = v.nh; nw = v.nh * v.w / v.h; }
        const name = ratioName(v.w, v.h);
        const W = 220, sc = W / Math.max(v.w, v.h);
        const box = el('div', { style: `width:${v.w * sc}px;height:${v.h * sc}px;border:3px solid var(--line);border-radius:8px;background:linear-gradient(135deg,var(--gold),var(--teal));margin:8px auto;display:grid;place-items:center;font:700 18px var(--display);color:var(--plum)` }, `${a}:${b}`);
        return [hero(`${fmt(a)} : ${fmt(b)}`, name || `decimal ${(v.w / v.h).toFixed(4)} : 1`), box,
          stats([['New size', `${fmt(nw, 8)} × ${fmt(nh, 8)}`], ['Rounded', `${Math.round(nw)} × ${Math.round(nh)}`], ['Decimal ratio', (v.w / v.h).toFixed(4)], ['Pixels', fmt(v.w * v.h)]])];
      },
    });
    ctx.inputs.pre.addEventListener('change', () => { const p = ctx.inputs.pre.value; if (!p) return; const [w, h] = p.split('x'); ctx.inputs.w.value = w; ctx.inputs.h.value = h; ctx.run(); });
  });

  MM.tool('percentage-calculator', root => {
    const mini = (title, fields, fn) => form(root, { head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, title)], fields, compute: fn });
    mini('What is X% of Y?', [{ k: 'p', label: 'Percent (%)', v: 15 }, { k: 'y', label: 'of', v: 80 }], v => { fin(v.p, 'percent'); fin(v.y, 'the number'); const r = v.p / 100 * v.y; return [hero(fmt(r), `${fmt(v.p)}% of ${fmt(v.y)}`)]; });
    mini('X is what percent of Y?', [{ k: 'x', label: 'Value', v: 12 }, { k: 'y', label: 'out of', v: 48 }], v => { fin(v.x, 'value'); need(v.y, 'The second number cannot be zero.'); return [hero(fmt(v.x / v.y * 100) + '%', `${fmt(v.x)} is this share of ${fmt(v.y)}`)]; });
    mini('X is Y% of what?', [{ k: 'x', label: 'Value', v: 30 }, { k: 'p', label: 'is this percent (%)', v: 25 }], v => { fin(v.x, 'value'); need(v.p, 'The percent cannot be zero.'); return [hero(fmt(v.x / (v.p / 100)), `${fmt(v.x)} is ${fmt(v.p)}% of this`)]; });
    mini('Increase or decrease by a percent', [{ k: 'x', label: 'Start value', v: 200 }, { k: 'op', label: 'Change', type: 'select', opts: [['+', 'Increase by'], ['-', 'Decrease by']], v: '+' }, { k: 'p', label: 'Percent (%)', v: 10 }], v => { fin(v.x, 'start'); fin(v.p, 'percent'); const r = v.x * (1 + (v.op === '+' ? 1 : -1) * v.p / 100); return [hero(fmt(r), `difference ${fmt(r - v.x)}`)]; });
  });

  MM.tool('percentage-change', root => form(root, {
    fields: [{ k: 'a', label: 'Old value', v: 50 }, { k: 'b', label: 'New value', v: 65 }],
    compute: v => {
      fin(v.a, 'old value'); fin(v.b, 'new value');
      const diff = v.b - v.a;
      const ch = v.a === 0 ? NaN : diff / Math.abs(v.a) * 100;
      const pd = (v.a + v.b) === 0 ? NaN : Math.abs(diff) / ((Math.abs(v.a) + Math.abs(v.b)) / 2) * 100;
      return [hero(isFinite(ch) ? (ch > 0 ? '+' : '') + fmt(ch, 6) + '%' : 'Undefined', isFinite(ch) ? (ch > 0 ? '📈 an increase' : ch < 0 ? '📉 a decrease' : 'no change') : 'Change from zero cannot be a percent'),
        stats([['Difference', (diff > 0 ? '+' : '') + fmt(diff)], ['Multiplier', v.a ? '×' + fmt(v.b / v.a, 6) : '-'], ['Percentage difference', isFinite(pd) ? fmt(pd, 6) + '%' : '-'], ['Percentage points', '']].filter(x => x[1] !== '')),
        el('p', { class: 'mm-muted' }, 'Percent change = (new − old) ÷ |old| × 100. Percentage difference compares the gap to the average of both values, so it is the same in either direction.')];
    },
  }));

  MM.tool('ratio-calculator', root => {
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Simplify a ratio')],
      fields: [{ k: 'r', label: 'Ratio (use : between parts)', type: 'text', v: '1920:1080', ph: 'e.g. 12:18 or 2.5:5:10' }],
      compute: v => {
        const parts = v.r.split(/[:\/,x×]/).map(s => pnum(s)); need(parts.length >= 2 && parts.every(x => isFinite(x) && x > 0), 'Type two or more positive numbers like 12:18.');
        const s = simplifyRatio(parts), sum = s.reduce((a, b) => a + b, 0);
        return [hero(s.join(' : '), 'simplest form'), stats([['As 1 : n', '1 : ' + s.slice(1).map(x => fmt(x / s[0], 6)).join(' : ')], ['As n : 1', s.slice(0, -1).map(x => fmt(x / s[s.length - 1], 6)).join(' : ') + ' : 1'], ['Shares', s.map(x => fmt(x / sum * 100, 4) + '%').join(' / ')]])];
      },
    });
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Solve A : B = C : x')],
      fields: [{ k: 'a', label: 'A', v: 3 }, { k: 'b', label: 'B', v: 4 }, { k: 'c', label: 'C', v: 15 }],
      compute: v => { fin(v.a, 'A'); fin(v.b, 'B'); fin(v.c, 'C'); need(v.a !== 0, 'A cannot be zero.'); const x = v.b * v.c / v.a; return [hero('x = ' + fmt(x), `${fmt(v.a)} : ${fmt(v.b)} = ${fmt(v.c)} : ${fmt(x)}`)]; },
    });
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Share an amount in a ratio')],
      fields: [{ k: 't', label: 'Total to share', v: 120 }, { k: 'r', label: 'Ratio', type: 'text', v: '2:3:5' }],
      compute: v => { fin(v.t, 'total'); const p = v.r.split(':').map(pnum); need(p.length > 1 && p.every(x => x >= 0) && p.some(x => x > 0), 'Type a ratio like 2:3:5.'); const s = p.reduce((a, b) => a + b, 0); return [stats(p.map((x, i) => ['Part ' + (i + 1) + ' (' + fmt(x) + ')', fmt(v.t * x / s, 8)]))]; },
    });
  });

  MM.tool('proportion-calculator', root => {
    form(root, {
      head: [el('p', { class: 'mm-muted', style: 'margin:0' }, 'Fill in three boxes and leave one empty (or type x). The empty one is solved so that A ÷ B = C ÷ D.')],
      fields: [{ k: 'a', label: 'A', type: 'text', v: '2' }, { k: 'b', label: 'B', type: 'text', v: '5' }, { k: 'c', label: 'C', type: 'text', v: '' }, { k: 'd', label: 'D', type: 'text', v: '35' }],
      compute: v => {
        const k = ['a', 'b', 'c', 'd'], val = {}; let unknown = [];
        for (const x of k) { const s = v[x].trim(); if (!s || /^x$/i.test(s)) unknown.push(x); else { val[x] = pnum(s); need(isFinite(val[x]), `${x.toUpperCase()} is not a number.`); } }
        need(unknown.length === 1, unknown.length ? 'Leave exactly one box empty.' : 'Clear one box to solve for it.');
        const u = unknown[0]; let r;
        if (u === 'a') r = val.b * val.c / val.d; if (u === 'b') r = val.a * val.d / val.c; if (u === 'c') r = val.a * val.d / val.b; if (u === 'd') r = val.b * val.c / val.a;
        need(isFinite(r), 'That proportion has no answer (a zero is in the way).');
        val[u] = r;
        return [hero(`${u.toUpperCase()} = ${fmt(r)}`, `${fmt(val.a)} / ${fmt(val.b)} = ${fmt(val.c)} / ${fmt(val.d)}`), stats([['Each ratio equals', fmt(val.a / val.b, 8)], ['Cross products', `${fmt(val.a * val.d)} = ${fmt(val.b * val.c)}`], ['A : B simplified', simplifyRatio([Math.abs(val.a), Math.abs(val.b)]).join(' : ')]])];
      },
    });
  });

  MM.tool('discount-calculator', root => form(root, {
    fields: [{ k: 'p', label: 'Original price', v: 80 }, { k: 'd', label: 'Discount (%)', v: 25 }, { k: 'd2', label: 'Extra discount (%)', v: 0, hint: 'Stacked on top, e.g. a coupon' }, { k: 'tax', label: 'Sales tax (%)', v: 0 }, curField()],
    compute: v => {
      pos(v.p, 'price'); need(v.d >= 0 && v.d <= 100, 'Discount should be between 0 and 100%.');
      const money = moneyFmt(v.cur), d2 = v.d2 > 0 ? v.d2 : 0;
      const sale = v.p * (1 - v.d / 100) * (1 - d2 / 100), withTax = sale * (1 + (v.tax || 0) / 100);
      const eff = (1 - sale / v.p) * 100;
      return [hero(money(sale), `you save ${money(v.p - sale)}`), stats([['Total discount', fmt(eff, 5) + '%'], ['Price with tax', money(withTax)], ['You pay', fmt(100 - eff, 5) + '% of price'], d2 ? ['Not the same as', `${fmt(v.d + d2)}% off (${money(v.p * (1 - (v.d + d2) / 100))})`] : null].filter(Boolean)),
        d2 ? H.note('Stacked discounts multiply: the second discount applies to the already reduced price.') : null];
    },
  }));

  MM.tool('tip-calculator', root => form(root, {
    fields: [{ k: 'bill', label: 'Bill amount', v: 64.5 }, { k: 'tip', label: 'Tip (%)', v: 18 }, { k: 'n', label: 'People', v: 1, min: 1, step: 1 }, { k: 'round', label: 'Round each share up', type: 'check', v: false }, curField()],
    compute: v => {
      pos(v.bill, 'bill'); need(v.tip >= 0, 'Tip cannot be negative.'); const n = Math.max(1, Math.round(v.n || 1)), money = moneyFmt(v.cur);
      let tip = v.bill * v.tip / 100, total = v.bill + tip, each = total / n;
      if (v.round) { each = Math.ceil(each); total = each * n; tip = total - v.bill; }
      return [hero(money(each), n > 1 ? 'each person pays' : 'total to pay'), stats([['Tip', money(tip)], ['Total', money(total)], ['Tip per person', money(tip / n)], ['Effective tip', fmt(tip / v.bill * 100, 4) + '%']]),
        sec('Quick tip table', H.table(['Tip', 'Tip amount', 'Total', 'Per person'], [10, 12, 15, 18, 20, 22, 25].map(p => [p + '%', money(v.bill * p / 100), money(v.bill * (1 + p / 100)), money(v.bill * (1 + p / 100) / n)])))];
    },
  }));

  MM.tool('split-bill', root => form(root, {
    fields: [{ k: 'bill', label: 'Bill before tax', v: 120 }, { k: 'tax', label: 'Tax (%)', v: 8 }, { k: 'tip', label: 'Tip (%)', v: 18 }, { k: 'tipOn', label: 'Tip on', type: 'select', opts: [['pre', 'Amount before tax'], ['post', 'Amount with tax']], v: 'pre' }, { k: 'n', label: 'People (even split)', v: 4, min: 1, step: 1 }, curField(), '|',
      { k: 'items', label: 'Uneven split (optional): one person per line, "Name: what they ordered"', type: 'textarea', v: '', ph: 'Ana: 32.50\nBen: 18\nChloe: 27.25', wide: true, rows: 4 }],
    compute: v => {
      const money = moneyFmt(v.cur);
      const lines = v.items.split('\n').map(s => s.trim()).filter(Boolean).map(s => { const m = /^(.*?)[:=\-\s]\s*([\d.,]+)\s*$/.exec(s); return m ? { name: m[1].trim() || '?', amt: pnum(m[2]) } : null; });
      const people = lines.filter(Boolean);
      let bill = v.bill;
      if (people.length) { need(people.every(p => isFinite(p.amt)), 'Check the amounts in the uneven split.'); bill = people.reduce((a, p) => a + p.amt, 0); }
      pos(bill, 'bill');
      const tax = bill * (v.tax || 0) / 100, tip = (v.tipOn === 'pre' ? bill : bill + tax) * (v.tip || 0) / 100, total = bill + tax + tip;
      const out = [hero(money(total), 'grand total'), stats([['Subtotal', money(bill)], ['Tax', money(tax)], ['Tip', money(tip)]])];
      if (people.length) {
        out.push(sec('Each person pays (tax and tip shared by what they ordered)', H.table(['Person', 'Ordered', 'Tax', 'Tip', 'Pays'], people.map(p => { const f = p.amt / bill; return [p.name, money(p.amt), money(tax * f), money(tip * f), el('b', null, money(total * f))]; }))));
        if (lines.some(l => !l)) out.push(H.note('Some lines were skipped because they had no amount at the end.', 'warn'));
      } else {
        const n = Math.max(1, Math.round(v.n || 1));
        out.push(stats([['People', n], ['Each pays', money(total / n)], ['Each pays (rounded up)', money(Math.ceil(total / n))]]));
      }
      return out;
    },
  }));

  MM.tool('dpi-calculator', root => form(root, {
    fields: [{ k: 'mode', label: 'Find', type: 'select', opts: [['size', 'Print size (from pixels and DPI)'], ['px', 'Pixels needed (from size and DPI)'], ['dpi', 'DPI (from pixels and size)']], v: 'size', wide: true }, '|',
      { k: 'pw', label: 'Width (px)', v: 3000, show: v => v.mode !== 'px' }, { k: 'ph', label: 'Height (px)', v: 2400, show: v => v.mode !== 'px' },
      { k: 'sw', label: 'Print width', v: 8, show: v => v.mode !== 'size' }, { k: 'sh', label: 'Print height', v: 10, show: v => v.mode !== 'size' }, { k: 'u', label: 'Size unit', type: 'select', opts: [['in', 'inches'], ['cm', 'cm'], ['mm', 'mm']], v: 'in' },
      { k: 'dpi', label: 'DPI / PPI', v: 300, show: v => v.mode !== 'dpi' }],
    compute: v => {
      const toIn = { in: 1, cm: 1 / 2.54, mm: 1 / 25.4 }[v.u], fromIn = 1 / toIn, U = v.u;
      const q = d => d >= 300 ? '🌟 Great for photo prints' : d >= 200 ? '👍 Good for most prints' : d >= 150 ? '🙂 OK for posters seen from afar' : '⚠️ May look blurry when printed';
      if (v.mode === 'size') { pos(v.pw, 'width'); pos(v.ph, 'height'); pos(v.dpi, 'DPI'); const w = v.pw / v.dpi * fromIn, h = v.ph / v.dpi * fromIn; return [hero(`${fmt(w, 4)} × ${fmt(h, 4)} ${U}`, `at ${v.dpi} DPI`), stats([['In inches', `${fmt(v.pw / v.dpi, 4)} × ${fmt(v.ph / v.dpi, 4)}`], ['In cm', `${fmt(v.pw / v.dpi * 2.54, 4)} × ${fmt(v.ph / v.dpi * 2.54, 4)}`], ['Megapixels', fmt(v.pw * v.ph / 1e6, 3)], ['At 150 DPI', `${fmt(v.pw / 150 * fromIn, 4)} × ${fmt(v.ph / 150 * fromIn, 4)} ${U}`]]), H.note(q(v.dpi))]; }
      if (v.mode === 'px') { pos(v.sw, 'width'); pos(v.sh, 'height'); pos(v.dpi, 'DPI'); const w = Math.round(v.sw * toIn * v.dpi), h = Math.round(v.sh * toIn * v.dpi); return [hero(`${w} × ${h} px`, `needed for ${fmt(v.sw)} × ${fmt(v.sh)} ${U} at ${v.dpi} DPI`), stats([['Megapixels', fmt(w * h / 1e6, 3)]])]; }
      pos(v.pw, 'width'); pos(v.ph, 'height'); pos(v.sw, 'print width'); pos(v.sh, 'print height');
      const dx = v.pw / (v.sw * toIn), dy = v.ph / (v.sh * toIn), d = Math.min(dx, dy);
      return [hero(`${Math.round(d)} DPI`, 'effective resolution'), stats([['Across', Math.round(dx) + ' DPI'], ['Down', Math.round(dy) + ' DPI']]), Math.abs(dx - dy) / d > 0.02 ? H.note('The image shape differs from the print shape, so it will be cropped or stretched.', 'warn') : null, H.note(q(d))];
    },
  }));

  MM.tool('resolution-calculator', root => form(root, {
    fields: [{ k: 'w', label: 'Width (px)', v: 2560 }, { k: 'h', label: 'Height (px)', v: 1440 }, { k: 'diag', label: 'Screen diagonal (inches)', v: 27, hint: 'Optional, for pixel density' }],
    compute: v => {
      pos(v.w, 'width'); pos(v.h, 'height');
      const [a, b] = simplifyRatio([Math.round(v.w), Math.round(v.h)]);
      const names = { '1280x720': 'HD (720p)', '1920x1080': 'Full HD (1080p)', '2560x1440': 'QHD / 1440p', '3840x2160': '4K UHD', '7680x4320': '8K UHD', '4096x2160': 'DCI 4K', '1366x768': 'WXGA', '3440x1440': 'UW-QHD', '2048x1536': 'QXGA', '640x480': 'VGA', '800x600': 'SVGA', '1024x768': 'XGA' };
      const nm = names[`${v.w}x${v.h}`] || names[`${v.h}x${v.w}`] || '';
      const st = [['Megapixels', fmt(v.w * v.h / 1e6, 4) + ' MP'], ['Total pixels', fmt(v.w * v.h)], ['Aspect ratio', `${a}:${b}` + (ratioName(v.w, v.h) ? ' · ' + ratioName(v.w, v.h) : '')], ['Print at 300 DPI', `${fmt(v.w / 300, 3)} × ${fmt(v.h / 300, 3)} in`]];
      if (v.diag > 0) { const ppi = Math.hypot(v.w, v.h) / v.diag; const wIn = v.diag * v.w / Math.hypot(v.w, v.h); st.push(['Pixel density', fmt(ppi, 4) + ' PPI'], ['Dot pitch', fmt(25.4 / ppi, 4) + ' mm'], ['Screen size', `${fmt(wIn, 3)} × ${fmt(wIn * v.h / v.w, 3)} in`]); }
      return [hero(`${fmt(v.w)} × ${fmt(v.h)}`, nm || 'resolution'), stats(st)];
    },
  }));

  MM.tool('unit-price', root => {
    const UNITQ = { g: ['mass', 1], kg: ['mass', 1000], oz: ['mass', 28.349523125], lb: ['mass', 453.59237], ml: ['vol', 1], l: ['vol', 1000], floz: ['vol', 29.5735295625], gal: ['vol', 3785.411784], pc: ['count', 1], m: ['len', 1], ft: ['len', 0.3048] };
    const show = { mass: ['100 g', 100], vol: ['1 L', 1000], count: ['item', 1], len: ['meter', 1] };
    const list = el('div', { style: 'display:flex;flex-direction:column;gap:8px' }), out = el('div', { class: 'ut-res' });
    const cur = H.select(CURRENCIES, 'USD');
    const rows = [];
    const addRow = (name = '', price = '', qty = '', unit = 'g', count = 1) => {
      const r = { name: H.input({ value: name, placeholder: 'Name' }), price: H.num({ value: price, placeholder: 'Price' }), qty: H.num({ value: qty, placeholder: 'Size' }), count: H.num({ value: count, min: 1, step: 1 }), unit: H.select([['g', 'g'], ['kg', 'kg'], ['oz', 'oz'], ['lb', 'lb'], ['ml', 'mL'], ['l', 'L'], ['floz', 'fl oz'], ['gal', 'gal'], ['pc', 'pieces'], ['m', 'm'], ['ft', 'ft']], unit) };
      r.box = H.row(H.field('Item', r.name), H.field('Price', r.price), H.field('Size each', r.qty), H.field('Unit', r.unit), H.field('How many in pack', r.count), H.btn('✕', () => { rows.splice(rows.indexOf(r), 1); r.box.remove(); run(); }, 'small'));
      Object.values(r).forEach(x => x.addEventListener && x.addEventListener('input', run));
      rows.push(r); list.append(r.box); run();
    };
    const run = () => {
      out.innerHTML = ''; const money = moneyFmt(cur.value);
      const items = rows.map((r, i) => { const p = pnum(r.price.value), q = pnum(r.qty.value) * (pnum(r.count.value) || 1), u = UNITQ[r.unit.value]; return { name: r.name.value || 'Item ' + (i + 1), p, q, kind: u[0], base: q * u[1] }; }).filter(x => isFinite(x.p) && x.p > 0 && x.base > 0);
      if (items.length < 1) { out.append(H.note('Enter a price and size for at least two items to compare.')); return; }
      const kinds = new Set(items.map(x => x.kind));
      if (kinds.size > 1) out.append(H.note('Some items use different kinds of units (for example grams and liters). Compare like with like.', 'warn'));
      for (const k of kinds) {
        const its = items.filter(x => x.kind === k).map(x => ({ ...x, per: x.p / x.base * show[k][1] })).sort((a, b) => a.per - b.per);
        const best = its[0];
        out.append(hero('🏆 ' + best.name, `best value at ${money(best.per)} per ${show[k][0]}`));
        out.append(H.table(['Item', 'Price', 'Price per ' + show[k][0], 'vs. best'], its.map(x => [x.name, money(x.p), money(x.per), x === best ? 'Best' : '+' + fmt((x.per / best.per - 1) * 100, 3) + '%'])));
      }
    };
    cur.onchange = run;
    root.append(card(list, btns(H.btn('+ Add item', () => addRow(), 'teal'), H.field('Currency', cur))), out);
    addRow('Small box', 3.49, 300, 'g'); addRow('Big box', 5.99, 600, 'g'); addRow('Twin pack', 6.49, 350, 'g', 2);
  });

  MM.tool('vat-calculator', root => {
    const ctx = form(root, {
      fields: [{ k: 'amt', label: 'Amount', v: 100 }, { k: 'rate', label: 'Tax rate (%)', v: 20 }, { k: 'pre', label: 'Common rates', type: 'select', opts: [['', 'Pick…'], ['20', 'UK VAT 20%'], ['5', 'UK reduced 5%'], ['19', 'Germany 19%'], ['20', 'France 20%'], ['21', 'Spain / Netherlands 21%'], ['22', 'Italy 22%'], ['18', 'India GST 18%'], ['12', 'India GST 12%'], ['28', 'India GST 28%'], ['5', 'Canada GST 5%'], ['13', 'Canada HST 13%'], ['10', 'Australia GST 10%'], ['15', 'New Zealand GST 15%'], ['15', 'South Africa VAT 15%'], ['7.25', 'California base 7.25%'], ['8.875', 'New York City 8.875%']], v: '' },
        { k: 'mode', label: 'The amount', type: 'select', opts: [['add', 'Excludes tax (add tax)'], ['rem', 'Includes tax (remove tax)']], v: 'add' }, curField()],
      compute: v => {
        fin(v.amt, 'amount'); need(v.rate >= 0, 'Enter a tax rate.'); const money = moneyFmt(v.cur), r = v.rate / 100;
        const net = v.mode === 'add' ? v.amt : v.amt / (1 + r), tax = net * r, gross = net + tax;
        return [hero(money(v.mode === 'add' ? gross : net), v.mode === 'add' ? 'price with tax' : 'price before tax'), stats([['Net (before tax)', money(net)], ['Tax', money(tax)], ['Gross (with tax)', money(gross)]]),
          el('p', { class: 'mm-muted' }, v.mode === 'add' ? `Gross = net × ${fmt(1 + r)}` : `Net = gross ÷ ${fmt(1 + r)} (not gross minus ${fmt(v.rate)}%)`)];
      },
    });
    ctx.inputs.pre.addEventListener('change', () => { if (ctx.inputs.pre.value) { ctx.inputs.rate.value = ctx.inputs.pre.value; ctx.run(); } });
  });

  const numList = s => (String(s).match(/-?\d[\d,]*\.?\d*(?:e[-+]?\d+)?|-?\.\d+/gi) || []).map(x => Number(x.replace(/,(?=\d{3}\b)/g, '').replace(/,/g, ''))).filter(isFinite);
  MM.tool('average-calculator', root => form(root, {
    fields: [{ k: 't', label: 'Numbers (separated by spaces, commas or new lines)', type: 'textarea', v: '72 85 91 64 85 78 99', wide: true, rows: 5 }],
    compute: v => {
      const a = String(v.t).split(/[\s;]+|,(?!\d{3}\b)/).map(s => s.replace(/,/g, '')).filter(Boolean).map(Number).filter(isFinite);
      need(a.length, 'Type some numbers.');
      const n = a.length, sum = a.reduce((x, y) => x + y, 0), mean = sum / n, s = a.slice().sort((x, y) => x - y);
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      const cnt = new Map(); a.forEach(x => cnt.set(x, (cnt.get(x) || 0) + 1)); const mx = Math.max(...cnt.values());
      const modes = mx > 1 ? [...cnt].filter(([, c]) => c === mx).map(([x]) => fmt(x)).join(', ') : 'none';
      const vp = a.reduce((t, x) => t + (x - mean) ** 2, 0) / n, vs = n > 1 ? vp * n / (n - 1) : NaN;
      const allPos = a.every(x => x > 0);
      return [hero(fmt(mean), 'mean (average)'), stats([['Count', n], ['Sum', fmt(sum)], ['Median', fmt(med)], ['Mode', modes], ['Min', fmt(s[0])], ['Max', fmt(s[n - 1])], ['Range', fmt(s[n - 1] - s[0])], ['Std dev (population)', fmt(Math.sqrt(vp), 6)], ['Std dev (sample)', fmt(Math.sqrt(vs), 6)], ['Geometric mean', allPos ? fmt(Math.exp(a.reduce((t, x) => t + Math.log(x), 0) / n), 6) : '-'], ['Harmonic mean', allPos ? fmt(n / a.reduce((t, x) => t + 1 / x, 0), 6) : '-']]),
        el('div', { class: 'mm-muted' }, 'Sorted: ' + s.map(x => fmt(x)).join(', '))];
    },
  }));
  void numList;

  MM.tool('weighted-average', root => form(root, {
    fields: [{ k: 't', label: 'One item per line: value then weight (e.g. a grade and its weight)', type: 'textarea', v: 'Homework 92 20%\nQuizzes 85 30%\nFinal exam 78 50%', wide: true, rows: 6 }],
    head: [el('p', { class: 'mm-muted', style: 'margin:0' }, 'Labels are optional. Weights can be percents, credits or counts; they do not need to add to 100.')],
    compute: v => {
      const rows = v.t.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const nums = l.match(/-?\d*\.?\d+%?/g) || []; if (nums.length < 2) return { l, bad: true }; const w = nums[nums.length - 1], x = nums[nums.length - 2]; return { l, label: l.slice(0, l.indexOf(x)).trim() || '', x: parseFloat(x), w: parseFloat(w) }; });
      const ok = rows.filter(r => !r.bad && isFinite(r.x) && isFinite(r.w));
      need(ok.length, 'Type at least one line with a value and a weight.');
      const W = ok.reduce((a, r) => a + r.w, 0); need(W !== 0, 'The weights add up to zero.');
      const avg = ok.reduce((a, r) => a + r.x * r.w, 0) / W, plainAvg = ok.reduce((a, r) => a + r.x, 0) / ok.length;
      return [hero(fmt(avg, 6), 'weighted average'), stats([['Items', ok.length], ['Total weight', fmt(W)], ['Simple average', fmt(plainAvg, 6)]]),
        H.table(['Item', 'Value', 'Weight', 'Share', 'Contribution'], ok.map(r => [r.label || '-', fmt(r.x), fmt(r.w), fmt(r.w / W * 100, 4) + '%', fmt(r.x * r.w / W, 6)])),
        rows.some(r => r.bad) ? H.note('Lines without two numbers were skipped.', 'warn') : null];
    },
  }));

  /* ---- number theory with BigInt ---- */
  const modpow = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
  function isPrimeB(n) {
    if (n < 2n) return false;
    for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) { if (n === p) return true; if (n % p === 0n) return false; }
    let d = n - 1n, s = 0; while (!(d & 1n)) { d >>= 1n; s++; }
    for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n]) {
      let x = modpow(a, d, n); if (x === 1n || x === n - 1n) continue;
      let comp = true; for (let i = 1; i < s; i++) { x = x * x % n; if (x === n - 1n) { comp = false; break; } }
      if (comp) return false;
    }
    return true;
  }
  function rho(n) {
    if (n % 2n === 0n) return 2n;
    for (let c = 1n; c < 50n; c++) {
      let x = 2n, y = 2n, d = 1n; const f = v => (v * v + c) % n; let it = 0;
      while (d === 1n && it++ < 200000) { x = f(x); y = f(f(y)); d = bgcd(babs(x - y), n); }
      if (d !== n && d !== 1n) return d;
    }
    return null;
  }
  function factorB(n, out = [], deadline = performance.now() + 3000) {
    if (n === 1n) return out;
    for (const p of [2n, 3n, 5n, 7n, 11n, 13n]) while (n % p === 0n) { out.push(p); n /= p; }
    for (let p = 17n; p < 10000n && p * p <= n; p += 2n) while (n % p === 0n) { out.push(p); n /= p; }
    const stack = n > 1n ? [n] : [];
    while (stack.length) {
      const m = stack.pop();
      if (isPrimeB(m)) { out.push(m); continue; }
      if (performance.now() > deadline) { out.push(m); out.incomplete = true; continue; }
      const d = rho(m); if (!d) { out.push(m); out.incomplete = true; continue; }
      stack.push(d, m / d);
    }
    return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }
  const parseBig = s => { s = String(s).trim().replace(/[,_\s]/g, ''); if (!/^-?\d+$/.test(s)) return null; return BigInt(s); };
  const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

  MM.tool('prime-checker', root => form(root, {
    fields: [{ k: 'n', label: 'Whole number (as big as you like)', type: 'text', v: '1000003' }],
    compute: v => {
      const n = parseBig(v.n); need(n != null, 'Type a whole number like 97.'); need(n >= 0n, 'Use a positive number.');
      need(String(n).length <= 60, 'Numbers up to 60 digits are supported.');
      const p = isPrimeB(n);
      let next = n + 1n; while (!isPrimeB(next)) next++;
      let prev = n - 1n; while (prev >= 2n && !isPrimeB(prev)) prev--;
      const out = [hero(p ? '✅ Prime' : n < 2n ? '❌ Not prime' : '❌ Not prime (composite)', p ? `${n} has exactly two divisors: 1 and itself.` : n < 2n ? '0 and 1 are not prime by definition.' : '')];
      if (!p && n > 1n) {
        const f = factorB(n), cnt = new Map(); f.forEach(x => cnt.set(String(x), (cnt.get(String(x)) || 0) + 1));
        out.push(sec('Prime factorization', el('div', { class: 'ut-words mm-mono' }, [...cnt].map(([b, e]) => e > 1 ? b + sup(e) : b).join(' × ')), f.incomplete ? H.note('One factor was too big to split quickly; it is shown as is.', 'warn') : null));
        let divs = 1; cnt.forEach(e => (divs *= e + 1)); out.push(stats([['Smallest factor', String(f[0])], ['Number of divisors', f.incomplete ? '?' : divs]]));
      }
      out.push(stats([['Next prime', String(next)], ['Previous prime', prev >= 2n ? String(prev) : 'none'], ['Even or odd', n % 2n ? 'Odd' : 'Even'], ['Digits', String(n).length]]));
      return out;
    },
  }));

  MM.tool('gcd-lcm', root => form(root, {
    fields: [{ k: 't', label: 'Whole numbers (two or more)', type: 'text', v: '84, 126, 210', wide: true }],
    compute: v => {
      const ns = v.t.split(/[\s,;]+/).filter(Boolean).map(parseBig); need(ns.length >= 2 && ns.every(x => x != null), 'Type two or more whole numbers, like 12, 18.');
      need(ns.every(x => x !== 0n), 'Zero has no LCM; leave it out.');
      const g = ns.reduce(bgcd), l = ns.reduce((a, b) => babs(a * b) / bgcd(a, b));
      const steps = []; let a = babs(ns[0]), b = babs(ns[1]); while (b && steps.length < 40) { steps.push(`${a} = ${a / b} × ${b} + ${a % b}`); [a, b] = [b, a % b]; }
      return [stats([['GCD (greatest common divisor)', String(g)], ['LCM (least common multiple)', String(l)]]), ns.length === 2 ? sec('Euclid\'s steps for the first two', el('pre', { class: 'mm-out' }, steps.join('\n'))) : null,
        g === 1n ? H.note('These numbers are co-prime: they share no factor except 1.', 'ok') : null];
    },
  }));

  MM.tool('factorial-calculator', root => form(root, {
    fields: [{ k: 'n', label: 'n', v: 25, min: 0, step: 1, hint: 'Exact up to 20,000' }],
    compute: v => {
      need(Number.isInteger(v.n) && v.n >= 0, 'Type a whole number 0 or more.'); need(v.n <= 20000, 'Use 20,000 or less for an exact answer.');
      let f = 1n; for (let i = 2n; i <= BigInt(v.n); i++) f *= i;
      const s = f.toString(); let tz = 0; for (let k = 5; k <= v.n; k *= 5) tz += Math.floor(v.n / k);
      const sci = s.length > 15 ? `${s[0]}.${s.slice(1, 10)} × 10${sup(s.length - 1)}` : Number(s).toLocaleString('en-US');
      return [hero(`${v.n}! = ${sci}`), stats([['Digits', s.length.toLocaleString()], ['Trailing zeros', tz], ['Digit sum', [...s].reduce((a, d) => a + +d, 0).toLocaleString()]]),
        sec('Exact value', btns(H.copyBtn(s), H.downloadBtn(s, `factorial-${v.n}.txt`, 'Download .txt', 'text/plain')), el('pre', { class: 'mm-out', style: 'max-height:260px' }, s))];
    },
  }));

  MM.tool('exponent-calculator', root => {
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Power: xⁿ')],
      fields: [{ k: 'b', label: 'Base x', v: 2 }, { k: 'e', label: 'Exponent n', v: 10 }],
      compute: v => {
        fin(v.b, 'base'); fin(v.e, 'exponent'); const r = Math.pow(v.b, v.e);
        let exact = null; if (Number.isInteger(v.b) && Number.isInteger(v.e) && v.e >= 0 && v.e <= 5000 && Math.abs(v.b) < 1e6) exact = (BigInt(v.b) ** BigInt(v.e)).toString();
        need(!isNaN(r) || exact, 'That power is not a real number (e.g. a negative base with a fractional exponent).');
        return [hero(exact && exact.length < 40 ? BigInt(exact).toLocaleString('en-US') : fmt(r, 12), `${fmt(v.b)}${sup(v.e).includes('-') ? '^' + v.e : /^\d+$/.test(String(v.e)) ? sup(v.e) : '^' + v.e}`), exact && exact.length >= 40 ? sec(`Exact (${exact.length} digits)`, btns(H.copyBtn(exact)), el('pre', { class: 'mm-out', style: 'max-height:200px' }, exact)) : null];
      },
    });
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Root: ⁿ√x')],
      fields: [{ k: 'x', label: 'Number x', v: 125 }, { k: 'n', label: 'Root n', v: 3 }],
      compute: v => {
        fin(v.x, 'number'); need(isFinite(v.n) && v.n !== 0, 'The root cannot be zero.');
        let r; if (v.x < 0) { need(Number.isInteger(v.n) && Math.abs(v.n) % 2 === 1, 'Even roots of negative numbers are not real.'); r = -Math.pow(-v.x, 1 / v.n); } else r = Math.pow(v.x, 1 / v.n);
        const near = Math.round(r); const exact = Math.abs(Math.pow(near, v.n) - v.x) < 1e-9;
        return [hero(fmt(r, 12), exact ? 'a perfect root ✨' : `${v.n === 2 ? 'square' : v.n === 3 ? 'cube' : v.n + 'th'} root of ${fmt(v.x)}`)];
      },
    });
  });

  MM.tool('logarithm-calculator', root => form(root, {
    fields: [{ k: 'x', label: 'Number x', v: 1000 }, { k: 'b', label: 'Base b', type: 'text', v: '10', hint: 'Any positive number except 1, or e' }],
    compute: v => {
      pos(v.x, 'number'); const b = /^e$/i.test(v.b.trim()) ? Math.E : pnum(v.b); need(b > 0 && b !== 1, 'Base must be positive and not 1.');
      const r = Math.log(v.x) / Math.log(b);
      const clean = Math.abs(r - Math.round(r)) < 1e-12 ? Math.round(r) : r;
      return [hero(`log${b === Math.E ? '' : sub(v.b.trim())}(${fmt(v.x)}) = ${fmt(clean, 12)}`, b === Math.E ? 'natural log' : `because ${fmt(b)}^${fmt(clean, 8)} = ${fmt(v.x)}`),
        stats([['ln x', fmt(Math.log(v.x), 12)], ['log₁₀ x', fmt(Math.log10(v.x), 12)], ['log₂ x', fmt(Math.log2(v.x), 12)], ['Antilog: bˣ', fmt(Math.pow(b, v.x), 10)]])];
    },
  }));
  const sub = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

  MM.tool('modulo-calculator', root => form(root, {
    fields: [{ k: 'a', label: 'Dividend a', type: 'text', v: '-17' }, { k: 'n', label: 'Divisor n', type: 'text', v: '5' }],
    compute: v => {
      const A = parseBig(v.a), N = parseBig(v.n);
      if (A != null && N != null) {
        need(N !== 0n, 'Cannot divide by zero.');
        const rem = A % N, q = A / N, eu = ((A % babs(N)) + babs(N)) % babs(N);
        const floorMod = rem !== 0n && ((rem < 0n) !== (N < 0n)) ? rem + N : rem;
        return [hero(`${A} mod ${N} = ${floorMod}`, 'math style (result has the sign of the divisor)'),
          stats([['Remainder (truncated, like % in C/JS)', String(rem)], ['Euclidean mod (always ≥ 0)', String(eu)], ['Integer quotient (truncated)', String(q)], ['Floor quotient', String((A - floorMod) / N)]]),
          el('p', { class: 'mm-muted' }, `Check: ${N} × ${q} + ${rem} = ${N * q + rem}. With negative numbers, languages disagree: JavaScript, C and Java keep the sign of a; Python and math keep the sign of n.`)];
      }
      const a = pnum(v.a), n = pnum(v.n); fin(a, 'a'); fin(n, 'n'); need(n !== 0, 'Cannot divide by zero.');
      const rem = a % n, fm = a - n * Math.floor(a / n);
      return [hero(`${fmt(a)} mod ${fmt(n)} = ${fmt(fm, 12)}`), stats([['Truncated remainder', fmt(rem, 12)], ['Floor quotient', fmt(Math.floor(a / n))]])];
    },
  }));

  MM.tool('quadratic-solver', root => form(root, {
    head: [el('p', { class: 'mm-muted', style: 'margin:0' }, 'Solve ax² + bx + c = 0')],
    fields: [{ k: 'a', label: 'a', v: 1 }, { k: 'b', label: 'b', v: -3 }, { k: 'c', label: 'c', v: -10 }],
    compute: v => {
      fin(v.a, 'a'); fin(v.b, 'b'); fin(v.c, 'c');
      const { a, b, c } = v;
      if (a === 0) { need(b !== 0, 'With a = 0 and b = 0 there is no x to solve for.'); return [hero('x = ' + fmt(-c / b, 10), 'a = 0, so this is a straight line (linear equation)')]; }
      const D = b * b - 4 * a * c, vx = -b / (2 * a), vy = c - b * b / (4 * a);
      let roots, txt;
      if (D > 0) { const s = Math.sqrt(D); const q = -0.5 * (b + Math.sign(b || 1) * s); const r1 = q / a, r2 = c / q; roots = [Math.min(r1, r2), Math.max(r1, r2)]; txt = `x₁ = ${fmt(roots[0], 10)},  x₂ = ${fmt(roots[1], 10)}`; }
      else if (D === 0) { roots = [vx]; txt = `x = ${fmt(vx, 10)} (double root)`; }
      else { const im = Math.sqrt(-D) / (2 * Math.abs(a)); roots = []; txt = `x = ${fmt(vx, 8)} ± ${fmt(im, 8)}i`; }
      const sD = Math.sqrt(Math.abs(D)), sq = Number.isInteger(sD) ? String(sD) : `√${fmt(Math.abs(D))}`;
      const exact = D >= 0 ? `x = (${fmt(-b)} ± ${sq}) / ${fmt(2 * a)}` : `x = (${fmt(-b)} ± ${sq}i) / ${fmt(2 * a)}`;
      // graph
      const span = Math.max(4, ...roots.map(r => Math.abs(r - vx) * 1.6), 2);
      const x0 = vx - span, x1 = vx + span, pts = [];
      for (let i = 0; i <= 120; i++) { const x = x0 + (x1 - x0) * i / 120; pts.push([x, a * x * x + b * x + c]); }
      let y0 = Math.min(...pts.map(p => p[1]), 0), y1 = Math.max(...pts.map(p => p[1]), 0); const pd = (y1 - y0) * 0.08 || 1; y0 -= pd; y1 += pd;
      const W = 600, Hh = 280, X = x => (x - x0) / (x1 - x0) * W, Y = y => Hh - (y - y0) / (y1 - y0) * Hh;
      let svg = `<svg class="ut-chart" viewBox="0 0 ${W} ${Hh}" style="max-width:600px;border:2.5px solid var(--line);border-radius:12px;background:var(--field)"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="currentColor" stroke-opacity=".5"/>`;
      if (x0 < 0 && x1 > 0) svg += `<line y1="0" y2="${Hh}" x1="${X(0)}" x2="${X(0)}" stroke="currentColor" stroke-opacity=".5"/>`;
      svg += `<polyline fill="none" stroke="#7a3fd6" stroke-width="3" points="${pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>`;
      roots.forEach(r => (svg += `<circle cx="${X(r)}" cy="${Y(0)}" r="6" fill="#fb695f" stroke="#1f0341" stroke-width="2"/>`));
      svg += `<circle cx="${X(vx)}" cy="${Y(vy)}" r="5" fill="#02bbb0" stroke="#1f0341" stroke-width="2"/></svg>`;
      const fac = D >= 0 && roots.length ? `${fmt(a) === '1' ? '' : fmt(a)}(x ${roots[0] > 0 ? '−' : '+'} ${fmt(Math.abs(roots[0]), 8)})(x ${(roots[1] ?? roots[0]) > 0 ? '−' : '+'} ${fmt(Math.abs(roots[1] ?? roots[0]), 8)})` : 'no real factors';
      return [hero(txt, D > 0 ? 'two real roots' : D === 0 ? 'one real root' : 'two complex roots'), stats([['Discriminant b² − 4ac', fmt(D)], ['Vertex', `(${fmt(vx, 6)}, ${fmt(vy, 6)})`], ['Axis of symmetry', `x = ${fmt(vx, 6)}`], ['Opens', a > 0 ? 'Up ∪' : 'Down ∩'], ['y-intercept', fmt(c)]]),
        el('p', { class: 'mm-mono' }, 'Formula: ' + exact), el('p', { class: 'mm-mono' }, 'Factored: ' + fac), el('div', { html: svg, style: 'color:var(--ink)' })];
    },
  }));

  /* ---- fractions ---- */
  function parseFrac(s) {
    s = String(s).trim(); if (!s) return null;
    let m;
    if ((m = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s))) { const sg = m[1] ? -1 : 1; return norm(sg * (+m[2] * +m[4] + +m[3]), +m[4]); }
    if ((m = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(s))) return norm(+m[1], +m[2]);
    if ((m = /^-?\d*\.?\d+$/.exec(s))) { const d = (s.split('.')[1] || '').length; return norm(Math.round(parseFloat(s) * 10 ** d), 10 ** d); }
    return null;
  }
  function norm(n, d) { if (d === 0) fail('A fraction cannot have 0 on the bottom.'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; }
  const fracStr = ([n, d]) => d === 1 ? String(n) : `${n}/${d}`;
  const mixed = ([n, d]) => { if (d === 1 || Math.abs(n) < d) return fracStr([n, d]); const w = Math.trunc(n / d), r = Math.abs(n % d); return r ? `${w} ${r}/${d}` : String(w); };
  MM.tool('fraction-calculator', root => form(root, {
    head: [el('p', { class: 'mm-muted', style: 'margin:0' }, 'Type fractions like 3/4, mixed numbers like 1 1/2, or decimals like 0.25.')],
    fields: [{ k: 'a', label: 'First fraction', type: 'text', v: '1 1/2' }, { k: 'op', label: 'Operation', type: 'select', opts: [['+', '+ add'], ['-', '− subtract'], ['*', '× multiply'], ['/', '÷ divide']], v: '+' }, { k: 'b', label: 'Second fraction', type: 'text', v: '3/4' }],
    compute: v => {
      const A = parseFrac(v.a), B = parseFrac(v.b); need(A && B, 'Type both fractions, like 2/3.');
      const [a, b] = A, [c, d] = B; let r, step;
      if (v.op === '+') { r = norm(a * d + c * b, b * d); step = `${a}/${b} + ${c}/${d} = (${a}×${d} + ${c}×${b}) / (${b}×${d}) = ${a * d + c * b}/${b * d}`; }
      if (v.op === '-') { r = norm(a * d - c * b, b * d); step = `${a}/${b} − ${c}/${d} = (${a}×${d} − ${c}×${b}) / (${b}×${d}) = ${a * d - c * b}/${b * d}`; }
      if (v.op === '*') { r = norm(a * c, b * d); step = `${a}/${b} × ${c}/${d} = (${a}×${c}) / (${b}×${d}) = ${a * c}/${b * d}`; }
      if (v.op === '/') { need(c !== 0, 'Cannot divide by zero.'); r = norm(a * d, b * c); step = `${a}/${b} ÷ ${c}/${d} = ${a}/${b} × ${d}/${c} = ${a * d}/${b * c}`; }
      need(Number.isSafeInteger(r[0]) && Number.isSafeInteger(r[1]), 'Those numbers are too big to keep exact.');
      return [hero(fracStr(r), r[1] !== 1 && Math.abs(r[0]) > r[1] ? 'mixed: ' + mixed(r) : ''), stats([['Decimal', fmt(r[0] / r[1], 12)], ['Mixed number', mixed(r)], ['Percent', fmt(r[0] / r[1] * 100, 8) + '%']]),
        sec('How it works', el('pre', { class: 'mm-out' }, step + `\nSimplified: ${fracStr(r)}`))];
    },
  }));

  /* ---- health & everyday ---- */
  MM.tool('bmi-calculator', root => form(root, {
    fields: [{ k: 'u', label: 'Units', type: 'select', opts: [['m', 'Metric (kg, cm)'], ['i', 'US (lb, ft + in)']], v: 'm' }, '|',
      { k: 'kg', label: 'Weight (kg)', v: 68, show: v => v.u === 'm' }, { k: 'cm', label: 'Height (cm)', v: 172, show: v => v.u === 'm' },
      { k: 'lb', label: 'Weight (lb)', v: 150, show: v => v.u === 'i' }, { k: 'ft', label: 'Height (ft)', v: 5, show: v => v.u === 'i' }, { k: 'in', label: '+ inches', v: 8, show: v => v.u === 'i' }],
    compute: v => {
      const kg = v.u === 'm' ? v.kg : v.lb * 0.45359237, m = v.u === 'm' ? v.cm / 100 : ((v.ft || 0) * 12 + (v.in || 0)) * 0.0254;
      pos(kg, 'weight'); pos(m, 'height');
      const bmi = kg / (m * m);
      const cats = [[18.5, 'Underweight', '#5aa9e6'], [25, 'Healthy weight', '#02bbb0'], [30, 'Overweight', '#fcc005'], [Infinity, 'Obesity', '#fb695f']];
      const cat = cats.find(c => bmi < c[0]);
      const lo = 18.5 * m * m, hi = 24.9 * m * m, w = x => v.u === 'm' ? fmt(x, 3) + ' kg' : fmt(x / 0.45359237, 3) + ' lb';
      const pct = Math.max(0, Math.min(100, (bmi - 12) / (42 - 12) * 100));
      const scale = el('div', { style: 'position:relative;height:26px;border:2.5px solid var(--line);border-radius:999px;background:linear-gradient(90deg,#5aa9e6 0 21.6%,#02bbb0 21.6% 43.3%,#fcc005 43.3% 60%,#fb695f 60%);margin:10px 0 4px' },
        el('div', { style: `position:absolute;left:calc(${pct}% - 9px);top:-9px;width:18px;height:40px;border-radius:9px;background:var(--panel);border:3px solid var(--line)` }));
      return [hero(bmi.toFixed(1), cat[1]), scale, el('div', { class: 'ut-legend' }, cats.map((c, i) => el('span', null, el('i', { style: { background: c[2] } }), c[1] + (i === 0 ? ' < 18.5' : i === 3 ? ' ≥ 30' : ` ${cats[i - 1][0]}–${c[0]}`)))),
        stats([['Healthy weight for your height', `${w(lo)} – ${w(hi)}`], ['BMI Prime', (bmi / 25).toFixed(2)]]),
        H.note('BMI is a rough screening number for adults. It does not measure body fat, and it works differently for kids, athletes and older adults.')];
    },
  }));

  MM.tool('calorie-calculator', root => form(root, {
    fields: [{ k: 'u', label: 'Units', type: 'select', opts: [['m', 'Metric (kg, cm)'], ['i', 'US (lb, ft + in)']], v: 'm' }, { k: 'sex', label: 'Sex', type: 'select', opts: [['f', 'Female'], ['m', 'Male']], v: 'f' }, { k: 'age', label: 'Age', v: 30 }, '|',
      { k: 'kg', label: 'Weight (kg)', v: 65, show: v => v.u === 'm' }, { k: 'cm', label: 'Height (cm)', v: 168, show: v => v.u === 'm' },
      { k: 'lb', label: 'Weight (lb)', v: 145, show: v => v.u === 'i' }, { k: 'ft', label: 'Height (ft)', v: 5, show: v => v.u === 'i' }, { k: 'in', label: '+ inches', v: 6, show: v => v.u === 'i' },
      { k: 'act', label: 'Activity', type: 'select', opts: [['1.2', 'Mostly sitting'], ['1.375', 'Light exercise 1–3 days/week'], ['1.55', 'Moderate 3–5 days/week'], ['1.725', 'Hard 6–7 days/week'], ['1.9', 'Very hard / physical job']], v: '1.375' }],
    compute: v => {
      const kg = v.u === 'm' ? v.kg : v.lb * 0.45359237, cm = v.u === 'm' ? v.cm : ((v.ft || 0) * 12 + (v.in || 0)) * 2.54;
      pos(kg, 'weight'); pos(cm, 'height'); need(v.age >= 15 && v.age <= 100, 'This formula is for ages 15 to 100.');
      const bmr = 10 * kg + 6.25 * cm - 5 * v.age + (v.sex === 'm' ? 5 : -161), tdee = bmr * +v.act;
      const per = v.u === 'm' ? [['0.25 kg', 275], ['0.5 kg', 550], ['1 kg', 1100]] : [['½ lb', 250], ['1 lb', 500], ['2 lb', 1000]];
      const floor = v.sex === 'm' ? 1500 : 1200;
      return [hero(Math.round(tdee).toLocaleString() + ' kcal/day', 'to keep your current weight'), stats([['Resting (BMR)', Math.round(bmr).toLocaleString() + ' kcal']]),
        H.table(['Goal', 'Calories per day'], [...per.map(([l, d]) => ['Lose ' + l + ' per week', Math.max(floor, Math.round(tdee - d)).toLocaleString() + (tdee - d < floor ? ' (minimum)' : '')]), ['Maintain', Math.round(tdee).toLocaleString()], ...per.slice(0, 2).map(([l, d]) => ['Gain ' + l + ' per week', Math.round(tdee + d).toLocaleString()])]),
        H.note('Estimate from the Mifflin-St Jeor equation. Bodies differ; check with a doctor or dietitian before big changes.')];
    },
  }));

  MM.tool('fuel-cost-calculator', root => form(root, {
    fields: [{ k: 'd', label: 'Distance', v: 250 }, { k: 'du', label: 'Distance unit', type: 'select', opts: [['km', 'km'], ['mi', 'miles']], v: 'mi' }, { k: 'rt', label: 'Round trip', type: 'check', v: false }, '|',
      { k: 'e', label: 'Fuel economy', v: 30 }, { k: 'eu', label: 'Economy unit', type: 'select', opts: [['mpg', 'mpg (US)'], ['mpguk', 'mpg (UK)'], ['l100', 'L/100 km'], ['kpl', 'km/L']], v: 'mpg' },
      { k: 'p', label: 'Fuel price', v: 3.4 }, { k: 'pu', label: 'Price per', type: 'select', opts: [['gal', 'US gallon'], ['l', 'liter'], ['ukgal', 'UK gallon']], v: 'gal' }, { k: 'n', label: 'Split between people', v: 1, min: 1, step: 1 }, curField()],
    compute: v => {
      pos(v.d, 'distance'); pos(v.e, 'fuel economy'); pos(v.p, 'fuel price');
      const km = v.d * (v.du === 'mi' ? 1.609344 : 1) * (v.rt ? 2 : 1);
      const kpl = convert('fuel', v.e, v.eu, 'kpl'); const liters = km / kpl;
      const perL = v.p / ({ gal: 3.785411784, l: 1, ukgal: 4.54609 }[v.pu]);
      const cost = liters * perL, money = moneyFmt(v.cur), n = Math.max(1, Math.round(v.n || 1));
      return [hero(money(cost), `fuel for ${fmt(v.du === 'mi' ? km / 1.609344 : km, 6)} ${v.du}`), stats([['Fuel used', `${fmt(liters, 4)} L · ${fmt(liters / 3.785411784, 4)} US gal`], ['Cost per ' + (v.du === 'mi' ? 'mile' : 'km'), money(cost / (v.du === 'mi' ? km / 1.609344 : km))], n > 1 ? ['Each person', money(cost / n)] : null, ['Cost per 100 ' + v.du, money(cost / (v.du === 'mi' ? km / 1.609344 : km) * 100)]].filter(Boolean))];
    },
  }));

  MM.tool('electricity-cost-calculator', root => { const ctx = form(root, {
    fields: [{ k: 'w', label: 'Power use (watts)', v: 150 }, { k: 'h', label: 'Hours per day', v: 5 }, { k: 'days', label: 'Days used per week', v: 7, min: 0, max: 7 }, { k: 'n', label: 'How many devices', v: 1, min: 1 }, { k: 'p', label: 'Price per kWh', v: 0.16 }, curField(), '|',
      { k: 'pre', label: 'Typical devices', type: 'select', opts: [['', 'Pick one…'], ['10', 'LED bulb (10 W)'], ['60', 'Laptop (60 W)'], ['150', 'Desktop PC (150 W)'], ['350', 'Gaming PC (350 W)'], ['100', 'TV (100 W)'], ['150', 'Fridge (150 W avg)'], ['1000', 'Microwave (1000 W)'], ['1500', 'Space heater (1500 W)'], ['2000', 'Kettle (2000 W)'], ['3500', 'AC unit (3500 W)'], ['7000', 'EV charger (7 kW)'], ['5', 'Phone charger (5 W)']], v: '' }],
    compute: v => {
      pos(v.w, 'wattage'); need(v.h >= 0 && v.h <= 24, 'Hours per day must be 0 to 24.'); need(v.p >= 0, 'Enter the price per kWh.');
      const n = v.n > 0 ? v.n : 1, days = isFinite(v.days) ? Math.min(7, Math.max(0, v.days)) : 7;
      const kwhDay = v.w * v.h * n / 1000, money = moneyFmt(v.cur);
      const kwhWeek = kwhDay * days, kwhYear = kwhWeek * 52.1429, kwhMonth = kwhYear / 12;
      return [hero(money(kwhMonth * v.p), 'per month'), H.table(['Period', 'Energy', 'Cost'], [['Per hour of use', fmt(v.w * n / 1000, 4) + ' kWh', money(v.w * n / 1000 * v.p)], ['Per day used', fmt(kwhDay, 4) + ' kWh', money(kwhDay * v.p)], ['Per week', fmt(kwhWeek, 4) + ' kWh', money(kwhWeek * v.p)], ['Per month', fmt(kwhMonth, 4) + ' kWh', money(kwhMonth * v.p)], ['Per year', fmt(kwhYear, 4) + ' kWh', money(kwhYear * v.p)]])];
    },
  });
    ctx.inputs.pre.addEventListener('change', () => { if (ctx.inputs.pre.value) { ctx.inputs.w.value = ctx.inputs.pre.value; ctx.run(); } });
  });

  MM.tool('pace-calculator', root => {
    const RACES = [['5K', 5], ['10K', 10], ['Half marathon', 21.0975], ['Marathon', 42.195], ['1 mile', 1.609344]];
    form(root, {
      fields: [{ k: 'mode', label: 'I know my', type: 'select', opts: [['time', 'Distance and time → pace'], ['pace', 'Pace and distance → finish time']], v: 'time', wide: true }, '|',
        { k: 'race', label: 'Race', type: 'select', opts: [['', 'Custom distance'], ...RACES.map(r => [String(r[1]), r[0]])], v: '' }, { k: 'd', label: 'Distance', v: 5 }, { k: 'du', label: 'Unit', type: 'select', opts: [['km', 'km'], ['mi', 'miles']], v: 'km' },
        { k: 't', label: 'Time (h:mm:ss)', type: 'text', v: '0:27:30', show: v => v.mode === 'time' }, { k: 'p', label: 'Pace (mm:ss per unit)', type: 'text', v: '5:30', show: v => v.mode === 'pace' }],
      compute: v => {
        const km = v.race ? +v.race : v.d * (v.du === 'mi' ? 1.609344 : 1); pos(km, 'distance');
        let secs;
        if (v.mode === 'time') { secs = parseClock(v.t); pos(secs, 'time like 0:27:30'); }
        else { const p = parseClock(v.p); pos(p, 'pace like 5:30'); secs = p * (v.du === 'mi' ? km / 1.609344 : km); }
        const perKm = secs / km, perMi = perKm * 1.609344, kph = km / (secs / 3600);
        const mmss = s => { const r = Math.round(s); return `${Math.floor(r / 60)}:${pad(r % 60)}`; };
        return [hero(v.mode === 'time' ? `${mmss(v.du === 'mi' ? perMi : perKm)} /${v.du}` : hms(Math.round(secs)), v.mode === 'time' ? 'your pace' : 'finish time'),
          stats([['Pace per km', mmss(perKm)], ['Pace per mile', mmss(perMi)], ['Speed', `${fmt(kph, 4)} km/h · ${fmt(kph / 1.609344, 4)} mph`], ['Time', hms(Math.round(secs))]]),
          sec('Race predictions (Riegel formula)', H.table(['Race', 'Predicted time', 'Pace /km'], RACES.map(([n, d]) => { const t = secs * Math.pow(d / km, 1.06); return [n, hms(Math.round(t)), mmss(t / d)]; }))),
          H.note('Predictions assume similar training for each distance; longer races are harder to pace.')];
      },
    });
  });

  /* ================= EXPRESSION PARSER (no eval) ================= */
  const MATH_CONST = { pi: Math.PI, e: Math.E, phi: (1 + Math.sqrt(5)) / 2, tau: 2 * Math.PI };
  const PHYS_CONST = {
    c: [299792458, 'Speed of light (m/s)'], g: [9.80665, 'Standard gravity (m/s²)'], G: [6.6743e-11, 'Gravitational constant (N·m²/kg²)'], h: [6.62607015e-34, 'Planck constant (J·s)'],
    NA: [6.02214076e23, 'Avogadro constant (1/mol)'], kB: [1.380649e-23, 'Boltzmann constant (J/K)'], R: [8.314462618, 'Gas constant (J/(mol·K))'], qe: [1.602176634e-19, 'Elementary charge (C)'],
    me: [9.1093837015e-31, 'Electron mass (kg)'], mp: [1.67262192369e-27, 'Proton mass (kg)'], eps0: [8.8541878128e-12, 'Vacuum permittivity (F/m)'], mu0: [1.25663706212e-6, 'Vacuum permeability (N/A²)'],
    atm: [101325, 'Standard atmosphere (Pa)'], au: [149597870700, 'Astronomical unit (m)'], ly: [9460730472580800, 'Light-year (m)'], sigma: [5.670374419e-8, 'Stefan–Boltzmann (W/(m²·K⁴))'],
  };
  function gamma(z) {
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    z -= 1; const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
    const t = z + g + 0.5; return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }
  function fact(n) {
    if (!isFinite(n) || n < 0 && Number.isInteger(n)) return NaN;
    if (Number.isInteger(n)) { if (n > 170) return Infinity; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
    return gamma(n + 1);
  }
  const nCr = (n, r) => { if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || n < 0) return NaN; if (r > n) return 0; r = Math.min(r, n - r); let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };
  const nPr = (n, r) => { if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || n < 0) return NaN; if (r > n) return 0; let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
  const snap = x => Math.abs(x) < 1e-15 ? 0 : x;
  const toRad = (env, x) => env.deg ? x * Math.PI / 180 : x;
  const fromRad = (env, x) => env.deg ? x * 180 / Math.PI : x;
  const trig = f => (env, x) => {
    if (env.deg && Number.isInteger(x / 90)) { const k = ((x / 90) % 4 + 4) % 4; const s = [0, 1, 0, -1][k], c = [1, 0, -1, 0][k]; if (f === 'sin') return s; if (f === 'cos') return c; if (f === 'tan') { if (c === 0) return NaN; return 0; } }
    return snap(Math[f](toRad(env, x)));
  };
  const FN = {
    sin: [trig('sin'), 1], cos: [trig('cos'), 1], tan: [trig('tan'), 1],
    sec: [(e, x) => 1 / trig('cos')(e, x), 1], csc: [(e, x) => 1 / trig('sin')(e, x), 1], cot: [(e, x) => 1 / trig('tan')(e, x), 1],
    asin: [(e, x) => fromRad(e, Math.asin(x)), 1], acos: [(e, x) => fromRad(e, Math.acos(x)), 1], atan: [(e, x) => fromRad(e, Math.atan(x)), 1], atan2: [(e, y, x) => fromRad(e, Math.atan2(y, x)), 2],
    sinh: [(e, x) => Math.sinh(x), 1], cosh: [(e, x) => Math.cosh(x), 1], tanh: [(e, x) => Math.tanh(x), 1], asinh: [(e, x) => Math.asinh(x), 1], acosh: [(e, x) => Math.acosh(x), 1], atanh: [(e, x) => Math.atanh(x), 1],
    ln: [(e, x) => Math.log(x), 1], log: [(e, x, b) => b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b), 1, 2], log10: [(e, x) => Math.log10(x), 1], log2: [(e, x) => Math.log2(x), 1], exp: [(e, x) => Math.exp(x), 1],
    sqrt: [(e, x) => Math.sqrt(x), 1], cbrt: [(e, x) => Math.cbrt(x), 1], root: [(e, x, n) => x < 0 && Number.isInteger(n) && n % 2 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n), 2],
    abs: [(e, x) => Math.abs(x), 1], floor: [(e, x) => Math.floor(x), 1], ceil: [(e, x) => Math.ceil(x), 1], trunc: [(e, x) => Math.trunc(x), 1], sign: [(e, x) => Math.sign(x), 1],
    round: [(e, x, d = 0) => { const p = 10 ** d; return Math.round(x * p) / p; }, 1, 2],
    fact: [(e, x) => fact(x), 1], gamma: [(e, x) => gamma(x), 1], nCr: [(e, n, r) => nCr(n, r), 2], nPr: [(e, n, r) => nPr(n, r), 2],
    gcd: [(e, ...a) => a.reduce((x, y) => gcd(Math.round(x), Math.round(y))), 2, 99], lcm: [(e, ...a) => a.reduce((x, y) => Math.abs(Math.round(x) * Math.round(y)) / gcd(Math.round(x), Math.round(y))), 2, 99],
    min: [(e, ...a) => Math.min(...a), 1, 99], max: [(e, ...a) => Math.max(...a), 1, 99], sum: [(e, ...a) => a.reduce((x, y) => x + y, 0), 1, 99], avg: [(e, ...a) => a.reduce((x, y) => x + y, 0) / a.length, 1, 99],
    hypot: [(e, ...a) => Math.hypot(...a), 1, 99], mod: [(e, x, y) => x - y * Math.floor(x / y), 2], rand: [() => rndFloat(), 0], randint: [(e, a, b) => Math.ceil(a) + rnd(Math.floor(b) - Math.ceil(a) + 1), 2],
    deg: [(e, x) => x * 180 / Math.PI, 1], rad: [(e, x) => x * Math.PI / 180, 1],
  };
  FN.lg = FN.log10; FN.arcsin = FN.asin; FN.arccos = FN.acos; FN.arctan = FN.atan;
  const TOK = /\s+|((?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([A-Za-z_][A-Za-z_]*\d*)|(\*\*|[+\-*/^%!(),=√∛])/y;
  function tokenize(src) {
    const s = String(src).replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, ' pi ').replace(/τ/g, ' tau ').replace(/φ/g, ' phi ').replace(/²/g, '^2').replace(/³/g, '^3');
    const out = []; TOK.lastIndex = 0; let m;
    while (TOK.lastIndex < s.length) {
      const at = TOK.lastIndex;
      m = TOK.exec(s);
      if (!m) throw new Error(`I don't understand "${s.slice(at, at + 6)}"`);
      if (m[1] !== undefined) out.push({ t: 'num', v: parseFloat(m[1]) });
      else if (m[2] !== undefined) {
        let id = m[2]; const sp = /^([A-Za-z_]+)(\d+)$/.exec(id);
        if (sp && !FN[id] && !PHYS_CONST[id] && FN[sp[1]]) { out.push({ t: 'id', v: sp[1] }); out.push({ t: 'num', v: +sp[2] }); }
        else out.push({ t: 'id', v: id });
      } else if (m[3] !== undefined) out.push({ t: 'op', v: m[3] === '**' ? '^' : m[3] });
    }
    return out;
  }
  function compileExpr(src) {
    const toks = tokenize(src); let i = 0;
    if (!toks.length) throw new Error('Type an expression');
    const peek = () => toks[i], isOp = v => toks[i] && toks[i].t === 'op' && toks[i].v === v;
    const expect = v => { if (!isOp(v)) throw new Error(i >= toks.length ? `Missing "${v}"` : `Expected "${v}" but found "${toks[i].v}"`); i++; };
    const starts = t => t && (t.t === 'num' || (t.t === 'id' && t.v !== 'mod') || (t.t === 'op' && (t.v === '(' || t.v === '√' || t.v === '∛')));
    function expr() { let a = term(); while (isOp('+') || isOp('-')) { const o = toks[i++].v, b = term(), A = a; a = o === '+' ? e => A(e) + b(e) : e => A(e) - b(e); } return a; }
    function term() {
      let a = unary();
      for (;;) {
        if (isOp('*') || isOp('/')) { const o = toks[i++].v, b = unary(), A = a; a = o === '*' ? e => A(e) * b(e) : e => A(e) / b(e); }
        else if (peek() && peek().t === 'id' && peek().v === 'mod') { i++; const b = unary(), A = a; a = e => { const x = A(e), y = b(e); return x - y * Math.floor(x / y); }; }
        else if (starts(peek())) { const b = power(), A = a; a = e => A(e) * b(e); }
        else break;
      }
      return a;
    }
    function unary() { if (isOp('-')) { i++; const a = unary(); return e => -a(e); } if (isOp('+')) { i++; return unary(); } return power(); }
    function power() { const b = postfix(); if (isOp('^')) { i++; const x = unary(); return e => Math.pow(b(e), x(e)); } return b; }
    function postfix() { let a = primary(); for (;;) { if (isOp('!')) { i++; const A = a; a = e => fact(A(e)); } else if (isOp('%')) { i++; const A = a; a = e => A(e) / 100; } else break; } return a; }
    function primary() {
      const t = toks[i++]; if (!t) throw new Error('The expression ends too soon');
      if (t.t === 'num') { const v = t.v; return () => v; }
      if (t.t === 'op') {
        if (t.v === '(') { const a = expr(); expect(')'); return a; }
        if (t.v === '√') { const a = postfix(); return e => Math.sqrt(a(e)); }
        if (t.v === '∛') { const a = postfix(); return e => Math.cbrt(a(e)); }
        throw new Error(`Unexpected "${t.v}"`);
      }
      const name = t.v, f = FN[name];
      if (f) {
        let args = [];
        if (isOp('(')) { i++; if (!isOp(')')) { args.push(expr()); while (isOp(',')) { i++; args.push(expr()); } } expect(')'); }
        else if (f[1] > 0) args = [power()];
        const lo = f[1], hi = f[2] || f[1];
        if (args.length < lo || args.length > hi) throw new Error(`${name}() needs ${lo === hi ? lo : lo + ' to ' + hi} value${hi === 1 ? '' : 's'}`);
        const fn = f[0];
        if (args.length === 1) { const a0 = args[0]; return e => fn(e, a0(e)); }
        if (args.length === 2) { const a0 = args[0], a1 = args[1]; return e => fn(e, a0(e), a1(e)); }
        return e => fn(e, ...args.map(a => a(e)));
      }
      return e => {
        const v = e.vars[name]; if (v !== undefined) return v;
        if (name in MATH_CONST) return MATH_CONST[name];
        if (e.pro && PHYS_CONST[name]) return PHYS_CONST[name][0];
        if (name === 'E') throw new Error('Put a number after E, like 3E8');
        throw new Error(`Unknown name "${name}"`);
      };
    }
    let assign = null;
    if (toks.length > 2 && toks[0].t === 'id' && toks[1].t === 'op' && toks[1].v === '=') { assign = toks[0].v; i = 2; }
    const fn = expr();
    if (i < toks.length) throw new Error(`Unexpected "${toks[i].v}"`);
    return { fn, assign };
  }
  const fmtR = x => {
    if (Number.isNaN(x)) return 'Not a number';
    if (!isFinite(x)) return x > 0 ? '∞' : '-∞';
    if (Number.isInteger(x) && Math.abs(x) < 1e21) return String(x);
    const p = parseFloat(x.toPrecision(14));
    return Math.abs(p) >= 1e21 || (Math.abs(p) < 1e-9 && p !== 0) ? p.toExponential().replace('e+', 'e') : String(p);
  };
  MM.calcEval = (src, deg) => compileExpr(src).fn({ deg, vars: {}, pro: true }); // handy for tests

  /* ================= SCIENTIFIC CALCULATOR UI ================= */
  function sciCalc(root, pro) {
    const KEY = pro ? 'scipro' : 'sci';
    let deg = store.get(KEY + '-deg', true), mem = store.get(KEY + '-mem', 0), hist = store.get(KEY + '-hist', []), vars = pro ? store.get('sci-vars', {}) : {};
    let ans = hist.length ? hist[0].r : 0, fresh = false;
    const disp = H.input({ class: 'mm-input ut-display', placeholder: 'Type or tap… e.g. 2(3+4)^2', autocomplete: 'off', spellcheck: false, 'aria-label': 'Expression' });
    const prev = el('div', { class: 'mm-muted mm-mono', style: 'text-align:right;min-height:22px' });
    const live = el('div', { class: 'ut-result' });
    const modeTag = el('span', { class: 'ut-pill' }), memTag = el('span', { class: 'ut-pill' });
    const env = () => ({ deg, pro, vars: Object.assign({}, vars, { ans }) });
    const paintTags = () => { modeTag.textContent = deg ? 'DEG' : 'RAD'; memTag.textContent = 'M = ' + fmtR(mem); memTag.style.opacity = mem ? 1 : .5; degBtn.textContent = deg ? 'DEG' : 'RAD'; };
    const evalSrc = src => { const { fn, assign } = compileExpr(src); const r = fn(env()); if (typeof r !== 'number' || Number.isNaN(r)) throw new Error('Not a real number'); return { r, assign }; };
    const preview = () => {
      const s = disp.value.trim(); if (!s) { live.textContent = ''; return; }
      try { const { r } = evalSrc(s); live.textContent = '= ' + fmtR(r); live.style.opacity = .55; } catch { live.textContent = ''; }
    };
    const histBox = el('div', { class: 'ut-hist' });
    const renderHist = () => {
      histBox.innerHTML = '';
      if (!hist.length) histBox.append(el('p', { class: 'mm-muted' }, 'Your answers will show up here. Tap one to use it again.'));
      hist.forEach(x => histBox.append(el('button', { type: 'button', title: 'Use this expression', onclick: () => { disp.value = x.e; fresh = false; preview(); disp.focus(); } }, el('div', { class: 'mm-muted' }, x.e + ' ='), el('b', null, fmtR(x.r)))));
    };
    const equals = () => {
      const s = disp.value.trim(); if (!s) return;
      try {
        const { r, assign } = evalSrc(s);
        if (assign) {
          if (!pro) throw new Error('Variables are in Scientific Calculator Pro');
          if (FN[assign] || assign in MATH_CONST || PHYS_CONST[assign] || assign === 'ans') throw new Error(`"${assign}" is a built-in name`);
          vars[assign] = r; store.set('sci-vars', vars); renderVars && renderVars();
        }
        ans = r; hist.unshift({ e: s, r }); hist = hist.slice(0, 60); store.set(KEY + '-hist', hist); renderHist();
        prev.textContent = s + ' ='; disp.value = fmtR(r).replace('∞', 'Infinity'); live.textContent = (assign ? assign + ' = ' : '') + fmtR(r); live.style.opacity = 1; fresh = true;
      } catch (e) { live.textContent = '⚠️ ' + e.message; live.style.opacity = 1; }
    };
    const insert = txt => {
      const isOpStart = /^[+\-*/^%!×÷−,)]/.test(txt) || txt === '^2';
      if (fresh && !isOpStart) { disp.value = ''; }
      fresh = false;
      const a = disp.selectionStart ?? disp.value.length, b = disp.selectionEnd ?? disp.value.length;
      disp.value = disp.value.slice(0, a) + txt + disp.value.slice(b);
      const p = a + txt.length; disp.setSelectionRange(p, p); preview();
    };
    const back = () => { const a = disp.selectionStart ?? disp.value.length, b = disp.selectionEnd ?? a; if (a !== b) disp.value = disp.value.slice(0, a) + disp.value.slice(b); else if (a > 0) { disp.value = disp.value.slice(0, a - 1) + disp.value.slice(a); disp.setSelectionRange(a - 1, a - 1); } fresh = false; preview(); };
    const clear = () => { disp.value = ''; live.textContent = ''; prev.textContent = ''; fresh = false; };
    const curVal = () => { const s = disp.value.trim(); if (!s) return 0; return evalSrc(s).r; };
    const wrap = (pre, post = ')') => { disp.value = pre + (disp.value || '0') + post; fresh = false; preview(); };
    const memOp = f => { try { mem = f(mem); store.set(KEY + '-mem', mem); paintTags(); } catch (e) { live.textContent = '⚠️ ' + e.message; } };
    const degBtn = H.btn('DEG', () => { deg = !deg; store.set(KEY + '-deg', deg); paintTags(); preview(); });
    degBtn.title = 'Switch degrees / radians';
    const K = (label, act, cls = '', title) => { const b = label === 'DEG' ? degBtn : H.btn(label, () => { typeof act === 'function' ? act() : insert(act); if (!matchMedia('(pointer:coarse)').matches) disp.focus(); }); if (cls) b.className += ' ' + cls; if (title) b.title = title; return b; };
    const keys = [
      K('DEG'), K('MC', () => memOp(() => 0), 'fn', 'Memory clear'), K('MR', () => insert(fmtR(mem)), 'fn', 'Memory recall'), K('M+', () => memOp(m => m + curVal()), 'fn', 'Add to memory'), K('M−', () => memOp(m => m - curVal()), 'fn', 'Subtract from memory'),
      K('sin', 'sin(', 'fn'), K('cos', 'cos(', 'fn'), K('tan', 'tan(', 'fn'), K('(', '('), K(')', ')'),
      K('sin⁻¹', 'asin(', 'fn'), K('cos⁻¹', 'acos(', 'fn'), K('tan⁻¹', 'atan(', 'fn'), K('x²', '^2', 'fn'), K('xʸ', '^', 'fn'),
      K('ln', 'ln(', 'fn'), K('log', 'log(', 'fn'), K('√', '√(', 'fn'), K('x!', '!', 'fn'), K('π', 'π'),
      ...(pro ? [K('sinh', 'sinh(', 'fn'), K('cosh', 'cosh(', 'fn'), K('tanh', 'tanh(', 'fn'), K('nCr', 'nCr(', 'fn', 'Combinations nCr(n, r)'), K('nPr', 'nPr(', 'fn', 'Permutations nPr(n, r)'),
        K('∛', '∛(', 'fn'), K('eˣ', 'e^', 'fn'), K('|x|', 'abs(', 'fn'), K('mod', ' mod ', 'fn'), K(',', ','),
        K('x', 'x', 'fn', 'The variable x (for graphs)'), K('a=', '=', 'fn', 'Assign a variable: a = 5'), K('rand', 'rand()', 'fn'), K('log₂', 'log2(', 'fn'), K('ʸ√x', 'root(', 'fn', 'root(x, n)')] : []),
      K('7', '7'), K('8', '8'), K('9', '9'), K('÷', '÷', 'op'), K('AC', clear, 'op', 'Clear (Esc)'),
      K('4', '4'), K('5', '5'), K('6', '6'), K('×', '×', 'op'), K('⌫', back, 'op', 'Backspace'),
      K('1', '1'), K('2', '2'), K('3', '3'), K('−', '−', 'op'), K('e', 'e'),
      K('0', '0'), K('.', '.'), K('EXP', 'E', 'fn', 'Times ten to the power, e.g. 3E8'), K('+', '+', 'op'), K('=', equals, 'eq', 'Equals (Enter)'),
      K('%', '%', 'fn', 'Percent: divides by 100'), K('1/x', () => wrap('1/('), 'fn'), K('±', () => wrap('-('), 'fn'), K('10ˣ', '10^', 'fn'), K('Ans', 'ans', 'fn', 'Last answer'),
    ];
    disp.addEventListener('input', () => { fresh = false; preview(); });
    disp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); equals(); } else if (e.key === 'Escape') { e.preventDefault(); clear(); } });
    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t === disp || /INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) return;
      if (/^[0-9.+\-*/^()!%,=a-zA-Z]$/.test(e.key)) { e.preventDefault(); disp.focus(); insert(e.key); }
      else if (e.key === 'Enter') { e.preventDefault(); equals(); }
      else if (e.key === 'Backspace') { e.preventDefault(); back(); }
      else if (e.key === 'Escape') clear();
    };
    document.addEventListener('keydown', onKey);
    const calcCard = card(btns(modeTag, memTag), prev, disp, live, el('div', { class: 'ut-calc' }, keys),
      el('div', { class: 'mm-muted', style: 'font-size:13px' }, 'Keyboard works too: type the expression, Enter = equals, Esc = clear. Tap the DEG button to switch to radians.' + (pro ? ' Make a variable with a = 5, then use it anywhere.' : '')));
    const side = el('div', { class: 'ut-card' });
    let renderVars = null;
    const histCard = sec('History', btns(H.btn('Copy answer', () => H.copy(fmtR(ans)), 'small'), H.btn('Clear history', () => { hist = []; store.set(KEY + '-hist', hist); renderHist(); }, 'small danger')), histBox);
    if (!pro) root.append(H.grid(calcCard, histCard));
    else {
      const varBox = el('div'), vName = H.input({ placeholder: 'name', style: 'max-width:110px' }), vVal = H.input({ placeholder: 'value or expression' });
      renderVars = () => {
        varBox.innerHTML = ''; const ks = Object.keys(vars);
        if (!ks.length) { varBox.append(el('p', { class: 'mm-muted' }, 'No variables yet. Type rate = 0.05 in the display, or add one here.')); return; }
        varBox.append(H.table(['Name', 'Value', ''], ks.map(k => [el('b', { class: 'mm-mono', style: 'cursor:pointer', onclick: () => insert(k) }, k), fmtR(vars[k]), H.btn('✕', () => { delete vars[k]; store.set('sci-vars', vars); renderVars(); }, 'small')])));
      };
      const addVar = () => {
        const n = vName.value.trim(); if (!/^[A-Za-z_]\w*$/.test(n)) return H.toast('Names start with a letter, like rate or v1', 'err');
        if (FN[n] || n in MATH_CONST || PHYS_CONST[n] || n === 'ans') return H.toast(`"${n}" is a built-in name`, 'err');
        try { vars[n] = evalSrc(vVal.value).r; store.set('sci-vars', vars); vName.value = vVal.value = ''; renderVars(); } catch (e) { H.toast(e.message, 'err'); }
      };
      const constBox = H.table(['Name', 'Value', 'Meaning'], [['pi (π)', fmtR(Math.PI), 'Circle constant'], ['e', fmtR(Math.E), 'Euler\'s number'], ['phi', fmtR(MATH_CONST.phi), 'Golden ratio'], ['tau', fmtR(MATH_CONST.tau), '2π'],
        ...Object.entries(PHYS_CONST).map(([k, [v, d]]) => [el('b', { class: 'mm-mono', style: 'cursor:pointer', title: 'Insert', onclick: () => insert(k) }, k), fmtR(v), d])]);
      const tabs = el('div', { class: 'ut-tabs' }), panes = { History: histCard, Variables: sec('Variables', H.row(H.field('Name', vName), H.field('Value', vVal), H.btn('Add', addVar, 'teal')), varBox), Constants: sec('Constants (tap a name to insert)', constBox) };
      const show = n => { side.querySelectorAll(':scope > .mm-card').forEach(c => c.remove()); side.append(panes[n]); tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === n)); };
      Object.keys(panes).forEach(n => tabs.append(H.btn(n, () => show(n), 'small')));
      side.append(tabs); show('History'); renderVars();
      root.append(H.grid(calcCard, side));
    }
    renderHist(); paintTags();
    let gClean = null;
    if (pro) gClean = grapher(root, () => vars);
    return () => { document.removeEventListener('keydown', onKey); gClean && gClean(); };
  }

  /* ---- graphing y = f(x) on a canvas ---- */
  function grapher(root, getVars) {
    const COLORS = ['#7a3fd6', '#02bbb0', '#fb695f', '#e0a800'];
    const defs = ['sin(x)', 'x^2/4 - 2', '', ''];
    const fs = defs.map((d, i) => ({ inp: H.input({ value: store.get('graph-f' + i, d), placeholder: 'e.g. 2x+1', class: 'mm-input mm-mono' }), color: COLORS[i], err: el('small', { style: 'color:var(--coral);font-weight:700' }), fn: null }));
    const canvas = el('canvas', { class: 'ut-canvas', height: 380 }), info = el('div', { class: 'mm-muted mm-mono', style: 'min-height:22px' });
    /* kx = x units per y unit on screen: 1 in radians, 180/π in degrees so sin(x) keeps its shape */
    let gdeg = !!store.get('graph-deg', false); const KX = () => gdeg ? 180 / Math.PI : 1;
    let view = { cx: 0, cy: 0, s: 40 };
    const degStep = raw => { const opts = [15, 30, 45, 90, 180, 360, 720, 1440]; return raw <= 10 ? niceStep(raw) : opts.find(o => o >= raw) || niceStep(raw); };
    const compileAll = () => fs.forEach((f, i) => { f.err.textContent = ''; f.fn = null; store.set('graph-f' + i, f.inp.value); const s = f.inp.value.trim().replace(/^y\s*=\s*/i, ''); if (!s) return; try { f.fn = compileExpr(s).fn; const e = { deg: gdeg, pro: true, vars: Object.assign({}, getVars(), { x: 1, ans: 0 }) }; f.fn(e); } catch (er) { f.err.textContent = er.message; f.fn = null; } });
    let hover = null;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1, W = canvas.clientWidth || 600, Hh = 380;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr);
      const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ink = cssVar('--ink', '#1f0341'), bg = cssVar('--field', '#fff');
      c.fillStyle = bg; c.fillRect(0, 0, W, Hh);
      const sxs = view.s / KX();
      const X = x => W / 2 + (x - view.cx) * sxs, Y = y => Hh / 2 - (y - view.cy) * view.s;
      const step = niceStep(70 / view.s), xstep = gdeg ? degStep(70 / sxs) : step;
      c.lineWidth = 1; c.font = '11px system-ui, sans-serif'; c.fillStyle = ink;
      const x0 = view.cx - W / 2 / sxs, x1 = view.cx + W / 2 / sxs, y0 = view.cy - Hh / 2 / view.s, y1 = view.cy + Hh / 2 / view.s;
      c.strokeStyle = ink; c.globalAlpha = 0.12; c.beginPath();
      for (let g = Math.ceil(x0 / xstep) * xstep; g <= x1; g += xstep) { c.moveTo(X(g), 0); c.lineTo(X(g), Hh); }
      for (let g = Math.ceil(y0 / step) * step; g <= y1; g += step) { c.moveTo(0, Y(g)); c.lineTo(W, Y(g)); }
      c.stroke(); c.globalAlpha = 0.7; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W, Y(0)); c.moveTo(X(0), 0); c.lineTo(X(0), Hh); c.stroke();
      c.globalAlpha = 0.8;
      const lab = v => fmtR(Math.abs(v) < step / 1e6 ? 0 : parseFloat(v.toPrecision(6)));
      const ay = Math.min(Hh - 4, Math.max(12, Y(0) + 13)), ax = Math.min(W - 30, Math.max(4, X(0) + 4));
      for (let g = Math.ceil(x0 / xstep) * xstep; g <= x1; g += xstep) if (Math.abs(g) > xstep / 2) c.fillText(lab(g) + (gdeg ? '°' : ''), X(g) + 2, ay);
      for (let g = Math.ceil(y0 / step) * step; g <= y1; g += step) if (Math.abs(g) > step / 2) c.fillText(lab(g), ax, Y(g) - 3);
      c.globalAlpha = 1;
      const env = { deg: gdeg, pro: true, vars: Object.assign({}, getVars(), { x: 0, ans: 0 }) };
      for (const f of fs) {
        if (!f.fn) continue;
        c.strokeStyle = f.color; c.lineWidth = 2.5; c.beginPath(); let pen = false, py = 0;
        for (let px = 0; px <= W; px += 0.5) {
          env.vars.x = view.cx + (px - W / 2) / sxs;
          let y; try { y = f.fn(env); } catch { y = NaN; }
          const sy = Y(y);
          if (!isFinite(sy) || Math.abs(sy) > 1e6) { pen = false; continue; }
          if (pen && Math.abs(sy - py) > Hh * 1.5) pen = false;
          if (pen) c.lineTo(px, sy); else c.moveTo(px, sy);
          pen = true; py = sy;
        }
        c.stroke();
      }
      if (hover) {
        const x = view.cx + (hover.px - W / 2) / sxs; env.vars.x = x;
        c.strokeStyle = ink; c.globalAlpha = .35; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(hover.px, 0); c.lineTo(hover.px, Hh); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        const parts = ['x = ' + fmtR(parseFloat(x.toPrecision(6))) + (gdeg ? '°' : '')];
        fs.forEach((f, i) => { if (!f.fn) return; let y; try { y = f.fn(env); } catch { y = NaN; } if (isFinite(y)) { c.fillStyle = f.color; c.beginPath(); c.arc(hover.px, Y(y), 5, 0, 7); c.fill(); } parts.push(`f${i + 1} = ${isFinite(y) ? fmtR(parseFloat(y.toPrecision(6))) : '-'}`); });
        info.textContent = parts.join('   ');
      }
    };
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect(); hover = { px: e.clientX - r.left };
      if (drag) { view.cx = drag.cx - (e.clientX - drag.x) / view.s * KX(); view.cy = drag.cy + (e.clientY - drag.y) / view.s; }
      draw();
    });
    canvas.addEventListener('pointerup', () => { drag = null; canvas.style.cursor = ''; });
    canvas.addEventListener('pointerleave', () => { hover = null; info.textContent = ''; draw(); });
    canvas.addEventListener('wheel', e => {
      e.preventDefault(); const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      const wx = view.cx + (px - r.width / 2) / view.s * KX(), wy = view.cy - (py - 190) / view.s;
      const k = e.deltaY < 0 ? 1.15 : 1 / 1.15; view.s = Math.min(1e6, Math.max(1e-4, view.s * k));
      view.cx = wx - (px - r.width / 2) / view.s * KX(); view.cy = wy + (py - 190) / view.s; draw();
    }, { passive: false });
    const zoom = k => { view.s = Math.min(1e6, Math.max(1e-4, view.s * k)); draw(); };
    const redraw = H.debounce(() => { compileAll(); draw(); }, 150);
    fs.forEach(f => f.inp.addEventListener('input', redraw));
    const angSel = H.select([['rad', 'Radians'], ['deg', 'Degrees']], gdeg ? 'deg' : 'rad');
    angSel.setAttribute('aria-label', 'Graph angle unit'); angSel.className += ' ut-gangle';
    angSel.onchange = () => { const was = KX(); gdeg = angSel.value === 'deg'; store.set('graph-deg', gdeg); view.cx = view.cx / was * KX(); hint.textContent = hintText(); compileAll(); draw(); };
    const hintText = () => `Drag to move, scroll to zoom, hover to read values. Angles are in ${gdeg ? 'degrees (sin(90) = 1; the x axis is marked in degrees)' : 'radians (sin(π/2) = 1)'}. Graphs can use your variables.`;
    const hint = el('div', { class: 'mm-muted', style: 'font-size:13px' }, hintText());
    root.append(sec('📈 Graph y = f(x)',
      el('div', { class: 'mm-grid2' }, fs.map((f, i) => H.field(el('span', null, el('i', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;background:${f.color};margin-right:6px` }), `f${i + 1}(x) =`), f.inp, f.err))),
      btns(el('label', { class: 'mm-muted', style: 'display:inline-flex;align-items:center;gap:6px;font-weight:700' }, 'Angles', angSel), H.btn('＋ Zoom in', () => zoom(1.5), 'small'), H.btn('－ Zoom out', () => zoom(1 / 1.5), 'small'), H.btn('Reset view', () => { view = { cx: 0, cy: 0, s: 40 }; draw(); }, 'small'),
        H.btn('Download PNG', async () => { const b = await H.toBlob(canvas); H.download(b, 'graph.png'); }, 'small primary')),
      canvas, info, hint));
    const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
    compileAll(); draw();
    MM._graphTest = { setDeg: v => { angSel.value = v ? 'deg' : 'rad'; angSel.onchange(); }, sample: (i, x) => fs[i].fn ? fs[i].fn({ deg: gdeg, pro: true, vars: Object.assign({}, getVars(), { x, ans: 0 }) }) : null };
    return () => ro.disconnect();
  }

  MM.tool('scientific-calculator', root => sciCalc(root, false));
  MM.tool('scientific-calculator-pro', root => sciCalc(root, true));

  /* ================= DATES & TIME ================= */
  const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function isoWeek(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCFullYear(d.getFullYear());
    const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    const y = t.getUTCFullYear(), j1 = new Date(Date.UTC(y, 0, 1)); j1.setUTCFullYear(y);
    return { y, w: Math.ceil(((t - j1) / 864e5 + 1) / 7), day };
  }
  const isoWeeksIn = y => isoWeek(new Date(y, 11, 28)).w;
  const isoWeekMonday = (y, w) => { const j4 = new Date(y, 0, 4); j4.setFullYear(y); const day = j4.getDay() || 7; return fromDayNum(dayNum(j4) - (day - 1) + (w - 1) * 7); };
  const dayOfYear = d => dayNum(d) - dayNum(new Date(d.getFullYear(), 0, 1)) + 1;
  const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  /** parts of an instant in a zone */
  function zparts(date, zone) {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' });
    const p = {}; for (const x of f.formatToParts(date)) p[x.type] = x.value; p.hour = String(+p.hour % 24).padStart(2, '0'); return p;
  }
  const fmtInZone = (date, zone, opts) => new Intl.DateTimeFormat(undefined, Object.assign({ timeZone: zone }, opts)).format(date);
  const parseLocalDT = s => { const m = /^(\d{4,6})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?/.exec(s || ''); return m ? m.slice(1, 7).map(x => +(x || 0)) : null; };
  const relFmt = (ms, lang = undefined, style = 'long', numeric = 'auto') => {
    const rtf = new Intl.RelativeTimeFormat(lang, { numeric, style }); const s = ms / 1000, a = Math.abs(s);
    const [v, u] = a < 45 ? [s, 'second'] : a < 2700 ? [s / 60, 'minute'] : a < 79200 ? [s / 3600, 'hour'] : a < 26 * 86400 ? [s / 86400, 'day'] : a < 320 * 86400 ? [s / 2629746, 'month'] : [s / 31556952, 'year'];
    return rtf.format(Math.round(v), u);
  };
  const breakdown = ms => { let s = Math.floor(Math.abs(ms) / 1000); const d = Math.floor(s / 86400); s %= 86400; const hh = Math.floor(s / 3600); s %= 3600; const mm = Math.floor(s / 60); s %= 60; return [d && plural(d, 'day'), hh && plural(hh, 'hour'), mm && plural(mm, 'minute'), plural(s, 'second')].filter(Boolean).join(', '); };

  MM.tool('unix-timestamp', root => {
    const nowS = el('b'), nowMs = el('b'), nowIso = el('b');
    const live = card(el('h3', { class: 'mm-h3', style: 'margin:0' }, '⏱️ Right now'), el('div', { class: 'ut-big' }, nowS),
      el('div', { class: 'mm-stats' }, el('div', { class: 'mm-stat' }, nowMs, el('span', null, 'Milliseconds')), el('div', { class: 'mm-stat' }, nowIso, el('span', null, 'ISO 8601 (UTC)'))),
      btns(H.btn('Copy seconds', () => H.copy(String(Math.floor(Date.now() / 1000)))), H.btn('Copy milliseconds', () => H.copy(String(Date.now())))));
    const tick = () => { const n = Date.now(); nowS.textContent = Math.floor(n / 1000); nowMs.textContent = n; nowIso.textContent = new Date(n).toISOString().replace(/\.\d+Z/, 'Z'); };
    tick(); const iv = setInterval(tick, 250);
    root.append(live);
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Timestamp → date')],
      fields: [{ k: 'ts', label: 'Unix timestamp', type: 'text', v: String(Math.floor(Date.now() / 1000) - 86400 * 30) }, { k: 'u', label: 'Unit', type: 'select', opts: [['auto', 'Detect automatically'], ['s', 'Seconds'], ['ms', 'Milliseconds'], ['us', 'Microseconds'], ['ns', 'Nanoseconds']], v: 'auto' }],
      compute: v => {
        const s = v.ts.trim().replace(/[,_\s]/g, ''); need(/^-?\d+(\.\d+)?$/.test(s), 'Type a number of seconds since 1 January 1970 (UTC).');
        const digits = s.replace(/^-/, '').split('.')[0].length;
        const u = v.u !== 'auto' ? v.u : digits <= 11 ? 's' : digits <= 14 ? 'ms' : digits <= 17 ? 'us' : 'ns';
        const ms = parseFloat(s) / { s: 1e-3, ms: 1, us: 1e3, ns: 1e6 }[u];
        const d = new Date(ms); need(!isNaN(d), 'That timestamp is out of range.');
        return [el('div', { class: 'mm-muted' }, 'Read as ' + { s: 'seconds', ms: 'milliseconds', us: 'microseconds', ns: 'nanoseconds' }[u]), kv([['Your time', d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' })], ['UTC', d.toUTCString()], ['ISO 8601', d.toISOString()], ['Relative', relFmt(ms - Date.now())], ['Seconds', String(Math.floor(ms / 1000))], ['Milliseconds', String(Math.round(ms))]])];
      },
    });
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Date → timestamp')],
      fields: [{ k: 'dt', label: 'Date and time', type: 'datetime', v: localDT(new Date()) }, { k: 'z', label: 'That time is in', type: 'select', opts: [['local', 'My time zone (' + localZone() + ')'], ['UTC', 'UTC']], v: 'local' }],
      compute: v => {
        const p = parseLocalDT(v.dt); need(p, 'Pick a date and time.');
        const d = v.z === 'UTC' ? new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3], p[4], p[5])) : new Date(p[0], p[1] - 1, p[2], p[3], p[4], p[5]);
        return kv([['Seconds', String(Math.floor(d / 1000))], ['Milliseconds', String(d.getTime())], ['ISO 8601', d.toISOString()]]);
      },
    });
    return () => clearInterval(iv);
  });

  MM.tool('time-calculator', root => {
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Add or subtract time')],
      fields: [{ k: 't', label: 'Start time', type: 'time', v: '09:30:00' }, { k: 'op', label: 'Do', type: 'select', opts: [['+', 'Add'], ['-', 'Subtract']], v: '+' }, { k: 'h', label: 'Hours', v: 2 }, { k: 'm', label: 'Minutes', v: 45 }, { k: 's', label: 'Seconds', v: 0 }],
      compute: v => {
        const base = parseClock(v.t); need(isFinite(base), 'Pick a start time.');
        const delta = ((v.h || 0) * 3600 + (v.m || 0) * 60 + (v.s || 0)) * (v.op === '+' ? 1 : -1);
        const tot = base + delta, days = Math.floor(tot / 86400), r = ((tot % 86400) + 86400) % 86400;
        const d = new Date(2000, 0, 1, 0, 0, r);
        const t12 = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: r % 60 ? '2-digit' : undefined });
        return [hero(hms(r).replace(/^(\d):/, '0$1:'), t12 + (days ? ` · ${days > 0 ? '+' : ''}${days} day${Math.abs(days) === 1 ? '' : 's'}` : ' · same day')), stats([['Change', (delta < 0 ? '−' : '+') + hms(Math.abs(delta))], ['In minutes', fmt(delta / 60)], ['In hours', fmt(delta / 3600, 6)]])];
      },
    });
    form(root, {
      head: [el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Time between two clock times')],
      fields: [{ k: 'a', label: 'From', type: 'time', v: '08:15:00' }, { k: 'b', label: 'To', type: 'time', v: '17:40:00' }, { k: 'brk', label: 'Minus a break (minutes)', v: 30 }],
      compute: v => {
        const a = parseClock(v.a), b = parseClock(v.b); need(isFinite(a) && isFinite(b), 'Pick both times.');
        let d = b - a, next = false; if (d < 0) { d += 86400; next = true; }
        d -= (v.brk || 0) * 60; need(d >= 0, 'The break is longer than the time between.');
        return [hero(hms(d), next ? 'ends the next day' : 'between the two times'), stats([['Hours (decimal)', fmt(d / 3600, 6)], ['Minutes', fmt(d / 60)], ['Seconds', fmt(d)]])];
      },
    });
  });

  MM.tool('date-difference', root => {
    const t = new Date(), later = new Date(t.getFullYear(), 11, 25); if (later < t) later.setFullYear(later.getFullYear() + 1);
    form(root, {
      fields: [{ k: 'a', label: 'Start date', type: 'date', v: today() }, { k: 'b', label: 'End date', type: 'date', v: ymd(later) }, { k: 'inc', label: 'Count the end date too', type: 'check', v: false }],
      compute: v => {
        let a = parseYMD(v.a), b = parseYMD(v.b); need(a && b, 'Pick both dates.');
        let swapped = false; if (b < a) { [a, b] = [b, a]; swapped = true; }
        const days = dayNum(b) - dayNum(a) + (v.inc ? 1 : 0);
        const bEnd = v.inc ? fromDayNum(dayNum(b) + 1) : b;
        let biz = 0; const n0 = dayNum(a); for (let i = 0; i < days && i < 400000; i++) { const wd = (new Date((n0 + i) * 864e5)).getUTCDay(); if (wd && wd !== 6) biz++; }
        return [hero(ymdText(ymdDiff(a, bEnd)), swapped ? '(the end date was before the start, so they were swapped)' : ''),
          stats([['Total days', days.toLocaleString()], ['Weeks', `${Math.floor(days / 7)} wk ${days % 7} d`], ['Weekdays (Mon–Fri)', biz.toLocaleString()], ['Weekend days', (days - biz).toLocaleString()], ['Months (approx.)', fmt(days / 30.436875, 4)], ['Hours', (days * 24).toLocaleString()], ['Minutes', (days * 1440).toLocaleString()], ['Seconds', (days * 86400).toLocaleString()]]),
          el('p', { class: 'mm-muted' }, `${longDate(a)} → ${longDate(b)}`)];
      },
    });
  });

  function workdayCounter(v) {
    const wk = new Set([0, 1, 2, 3, 4, 5, 6].filter(d => v['w' + d]));
    const hol = new Set(); const bad = [];
    v.hol.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean).forEach(s => { const d = parseYMD(s.split(/\s/)[0]); if (d) hol.add(dayNum(d)); else bad.push(s); });
    const isWork = n => { const wd = new Date(n * 864e5).getUTCDay(); return !wk.has(wd) && !hol.has(n); };
    return { wk, hol, bad, isWork };
  }
  const weekendFields = [0, 1, 2, 3, 4, 5, 6].map(d => ({ k: 'w' + d, label: 'Skip ' + DOW[d].slice(0, 3), type: 'check', v: d === 0 || d === 6 }));
  MM.tool('working-days', root => form(root, {
    fields: [{ k: 'mode', label: 'Find', type: 'select', opts: [['count', 'Working days between two dates'], ['add', 'The date after N working days']], v: 'count', wide: true }, '|',
      { k: 'a', label: 'Start date', type: 'date', v: today() }, { k: 'b', label: 'End date', type: 'date', v: ymd(addMonths(new Date(), 1)), show: v => v.mode === 'count' }, { k: 'n', label: 'Working days to add', v: 10, show: v => v.mode === 'add' }, { k: 'inc', label: 'Include the start date', type: 'check', v: true, show: v => v.mode === 'count' }, '|',
      ...weekendFields, '|', { k: 'hol', label: 'Holidays to skip (one date per line, YYYY-MM-DD; text after the date is ignored)', type: 'textarea', v: `${new Date().getFullYear()}-12-25 Christmas\n${new Date().getFullYear() + 1}-01-01 New Year`, rows: 4, wide: true }],
    compute: v => {
      const { wk, hol, bad, isWork } = workdayCounter(v); need(wk.size < 7, 'Leave at least one day of the week as a working day.');
      const a = parseYMD(v.a); need(a, 'Pick a start date.');
      const warn = bad.length ? H.note('Could not read: ' + bad.join(', '), 'warn') : null;
      if (v.mode === 'add') {
        need(Number.isInteger(v.n), 'Type a whole number of days.');
        let n = dayNum(a), left = Math.abs(v.n), step = v.n < 0 ? -1 : 1, guard = 0;
        while (left > 0 && guard++ < 400000) { n += step; if (isWork(n)) left--; }
        const d = fromDayNum(n);
        return [hero(longDate(d), `${Math.abs(v.n)} working days ${v.n < 0 ? 'before' : 'after'} ${a.toLocaleDateString()}`), stats([['Calendar days', Math.abs(n - dayNum(a))]]), warn];
      }
      let b = parseYMD(v.b); need(b, 'Pick an end date.');
      let A = dayNum(a), B = dayNum(b), sign = 1; if (B < A) { [A, B] = [B, A]; sign = -1; }
      if (!v.inc) A++;
      let work = 0, wkd = 0, hols = 0;
      for (let n = A; n <= B && n - A < 400000; n++) { const wd = new Date(n * 864e5).getUTCDay(); if (wk.has(wd)) wkd++; else if (hol.has(n)) hols++; else work++; }
      return [hero(plural(work * sign, 'working day')), stats([['Calendar days', Math.max(0, B - A + 1)], ['Weekend days', wkd], ['Holidays skipped', hols], ['Working weeks', fmt(work / Math.max(1, 7 - wk.size), 4)]]), warn];
    },
  }));

  MM.tool('add-days', root => form(root, {
    fields: [{ k: 'd', label: 'Start date', type: 'date', v: today() }, { k: 'op', label: 'Do', type: 'select', opts: [['+', 'Add'], ['-', 'Subtract']], v: '+' }, { k: 'n', label: 'Amount', v: 90 }, { k: 'u', label: 'Unit', type: 'select', opts: [['d', 'Days'], ['w', 'Weeks'], ['m', 'Months'], ['y', 'Years'], ['b', 'Business days (Mon–Fri)']], v: 'd' }],
    compute: v => {
      const d = parseYMD(v.d); need(d, 'Pick a date.'); need(Number.isInteger(v.n) && v.n >= 0, 'Type a whole number 0 or more.');
      const k = v.op === '+' ? v.n : -v.n; let r;
      if (v.u === 'd') r = fromDayNum(dayNum(d) + k); else if (v.u === 'w') r = fromDayNum(dayNum(d) + 7 * k); else if (v.u === 'm') r = addMonths(d, k); else if (v.u === 'y') r = addMonths(d, 12 * k);
      else { let n = dayNum(d), left = Math.abs(k); const st = Math.sign(k) || 1; while (left > 0) { n += st; const wd = new Date(n * 864e5).getUTCDay(); if (wd && wd !== 6) left--; } r = fromDayNum(n); }
      const iw = isoWeek(r);
      return [hero(longDate(r), ymd(r)), stats([['Day of week', DOW[r.getDay()]], ['Calendar days apart', Math.abs(dayNum(r) - dayNum(d)).toLocaleString()], ['Day of year', dayOfYear(r)], ['ISO week', `${iw.y}-W${pad(iw.w)}`]]),
        (v.u === 'm' || v.u === 'y') && r.getDate() !== d.getDate() ? H.note('That month is shorter, so the result moved to its last day.') : null];
    },
  }));

  MM.tool('age-calculator', root => form(root, {
    fields: [{ k: 'dob', label: 'Date of birth', type: 'date', v: '2012-05-17' }, { k: 'at', label: 'Age on', type: 'date', v: today() }],
    compute: v => {
      const b = parseYMD(v.dob), a = parseYMD(v.at); need(b && a, 'Pick both dates.'); need(a >= b, 'The "age on" date is before the birth date.');
      const diff = ymdDiff(b, a), days = dayNum(a) - dayNum(b);
      let nb = new Date(a.getFullYear(), b.getMonth(), b.getDate()); if (b.getMonth() === 1 && b.getDate() === 29 && !isLeap(a.getFullYear())) nb = new Date(a.getFullYear(), 2, 1);
      if (dayNum(nb) < dayNum(a)) nb = new Date(a.getFullYear() + 1, b.getMonth(), b.getDate());
      const until = dayNum(nb) - dayNum(a);
      const Z = [['Capricorn ♑', 120], ['Aquarius ♒', 219], ['Pisces ♓', 320], ['Aries ♈', 420], ['Taurus ♉', 521], ['Gemini ♊', 621], ['Cancer ♋', 722], ['Leo ♌', 823], ['Virgo ♍', 923], ['Libra ♎', 1023], ['Scorpio ♏', 1122], ['Sagittarius ♐', 1222], ['Capricorn ♑', 1232]];
      const md = (b.getMonth() + 1) * 100 + b.getDate(), z = Z.find(x => md < x[1])[0];
      const cn = ['Monkey 🐒', 'Rooster 🐓', 'Dog 🐕', 'Pig 🐖', 'Rat 🐀', 'Ox 🐂', 'Tiger 🐅', 'Rabbit 🐇', 'Dragon 🐉', 'Snake 🐍', 'Horse 🐎', 'Goat 🐐'][((b.getFullYear() % 12) + 12) % 12];
      return [hero(`${diff.y} years old`, `${plural(diff.y, 'year')}, ${plural(diff.m, 'month')}, ${plural(diff.d, 'day')}`),
        stats([['Next birthday', until === 0 ? '🎂 Today!' : `in ${plural(until, 'day')}`], ['Turns', diff.y + (until === 0 ? 0 : 1)], ['Born on a', DOW[b.getDay()]], ['Total months', (diff.y * 12 + diff.m).toLocaleString()], ['Total weeks', Math.floor(days / 7).toLocaleString()], ['Total days', days.toLocaleString()], ['Total hours (about)', (days * 24).toLocaleString()], ['Star sign', z], ['Chinese zodiac (approx.)', cn]])];
    },
  }));

  MM.tool('week-number', root => {
    const tbl = el('div');
    form(root, {
      fields: [{ k: 'd', label: 'Date', type: 'date', v: today() }],
      compute: v => {
        const d = parseYMD(v.d); need(d, 'Pick a date.');
        const iw = isoWeek(d), mon = fromDayNum(dayNum(d) - (iw.day - 1)), sun = fromDayNum(dayNum(mon) + 6);
        const y = d.getFullYear(), j1 = new Date(y, 0, 1), usW = Math.floor((dayOfYear(d) - 1 + j1.getDay()) / 7) + 1;
        const doy = dayOfYear(d), len = isLeap(y) ? 366 : 365;
        const out = [hero(`Week ${iw.w}`, `ISO ${iw.y}-W${pad(iw.w)}-${iw.day} · ${mon.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${sun.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`),
          stats([['Day of year', `${doy} of ${len}`], ['Days left in year', len - doy], ['Weeks in ' + iw.y + ' (ISO)', isoWeeksIn(iw.y)], ['US week (Sun start)', usW], ['Quarter', 'Q' + (Math.floor(d.getMonth() / 3) + 1)], ['Ordinal date', `${y}-${String(doy).padStart(3, '0')}`]]),
          el('p', { class: 'mm-muted' }, 'ISO weeks start on Monday, and week 1 is the week with the year\'s first Thursday. That is why early January can belong to the last week of the year before.')];
        const n = isoWeeksIn(iw.y);
        const rows = []; for (let w = 1; w <= n; w++) { const m = isoWeekMonday(iw.y, w), s = fromDayNum(dayNum(m) + 6); rows.push([w, m.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }), s.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })]); }
        tbl.innerHTML = ''; const t = H.table(['Week', 'Starts (Monday)', 'Ends (Sunday)'], rows); t.classList.add('ut-week');
        const tr = t.querySelectorAll('tbody tr')[iw.w - 1]; if (tr) tr.querySelectorAll('td').forEach(td => td.classList.add('on'));
        tbl.append(t);
        out.push(sec(`All ISO weeks of ${iw.y}`, btns(H.downloadBtn(() => toCSV(['Week', 'Start', 'End'], rows.map((r, i) => [r[0], ymd(isoWeekMonday(iw.y, i + 1)), ymd(fromDayNum(dayNum(isoWeekMonday(iw.y, i + 1)) + 6))])), `iso-weeks-${iw.y}.csv`, 'Download CSV', 'text/csv')), tbl));
        return out;
      },
    });
  });

  MM.tool('iso-8601-formatter', root => {
    const zp = zonePicker(localZone());
    const ctx = form(root, {
      fields: [{ k: 's', label: 'Date and time (ISO, a normal date, or a Unix timestamp)', type: 'text', v: new Date().toISOString(), wide: true }],
      extra: [H.row(H.field('Show offsets in time zone', zp), btns(H.btn('Now', () => { ctx.inputs.s.value = new Date().toISOString(); ctx.run(); })))],
      compute: v => {
        const s = v.s.trim(); need(s, 'Type a date.');
        let d;
        if (/^-?\d{9,}$/.test(s)) d = new Date(s.length > 11 ? +s : +s * 1000);
        else d = new Date(/^\d{4}-\d\d-\d\d$/.test(s) ? s + 'T00:00:00' : s);
        need(!isNaN(d), 'I could not read that date. Try 2026-12-08T14:30:00Z or December 8, 2026 2:30 PM.');
        const z = zp.valid() || localZone();
        const p = zparts(d, z), off = zoneOffset(z, d), offS = offStr(off).slice(3) || '+00:00';
        const iw = isoWeek(new Date(+p.year, +p.month - 1, +p.day));
        const doy = dayOfYear(new Date(+p.year, +p.month - 1, +p.day));
        const local = `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
        const rfc2822 = `${p.weekday}, ${p.day} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p.month - 1]} ${p.year} ${p.hour}:${p.minute}:${p.second} ${offS.replace(':', '')}`;
        return kv([['ISO 8601 (UTC)', d.toISOString()], ['ISO 8601 with offset', local + offS], ['Date only', `${p.year}-${p.month}-${p.day}`], ['Time only', `${p.hour}:${p.minute}:${p.second}${offS}`], ['Week date', `${iw.y}-W${pad(iw.w)}-${iw.day}`], ['Ordinal date', `${p.year}-${String(doy).padStart(3, '0')}`],
          ['Basic format', d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')], ['RFC 2822 / email', rfc2822], ['RFC 3339', local + offS], ['HTTP date', d.toUTCString()], ['SQL datetime', `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`],
          ['Unix seconds', String(Math.floor(d / 1000))], ['Unix milliseconds', String(d.getTime())], ['Readable', fmtInZone(d, z, { dateStyle: 'full', timeStyle: 'long' })], ['Time zone', `${z} (${offStr(off)})`]]);
      },
    });
    zp.input.addEventListener('change', ctx.run); zp.input.addEventListener('input', H.debounce(ctx.run, 300));
  });

  MM.tool('relative-time', root => {
    const ctx = form(root, {
      fields: [{ k: 'dt', label: 'Date and time', type: 'datetime', v: localDT(new Date(Date.now() - 3 * 86400e3 - 5 * 3600e3)) }, { k: 'lang', label: 'Language', type: 'select', opts: [['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português'], ['it', 'Italiano'], ['nl', 'Nederlands'], ['hi', 'हिन्दी'], ['zh', '中文'], ['ja', '日本語'], ['ko', '한국어'], ['ar', 'العربية'], ['ru', 'Русский']], v: 'en' },
        { k: 'style', label: 'Style', type: 'select', opts: [['long', 'Long'], ['short', 'Short'], ['narrow', 'Narrow']], v: 'long' }, { k: 'num', label: 'Wording', type: 'select', opts: [['auto', '"yesterday" style'], ['always', '"1 day ago" style']], v: 'auto' }],
      extra: [btns(H.btn('Now', () => { ctx.inputs.dt.value = localDT(new Date()); ctx.run(); }, 'small'), H.btn('1 week ago', () => { ctx.inputs.dt.value = localDT(new Date(Date.now() - 7 * 864e5)); ctx.run(); }, 'small'), H.btn('In 2 hours', () => { ctx.inputs.dt.value = localDT(new Date(Date.now() + 2 * 3600e3)); ctx.run(); }, 'small'))],
      compute: v => {
        const p = parseLocalDT(v.dt); need(p, 'Pick a date and time.');
        const d = new Date(p[0], p[1] - 1, p[2], p[3], p[4], p[5]), ms = d - Date.now();
        const t = relFmt(ms, v.lang, v.style, v.num);
        return [hero(t, longDate(d) + ' ' + d.toLocaleTimeString()), stats([['Exactly', breakdown(ms) + (ms < 0 ? ' ago' : ' from now')], ['In days', fmt(ms / 864e5, 5)], ['In hours', fmt(ms / 3600e3, 6)]]), btns(H.copyBtn(t, 'Copy text'))];
      },
    });
    const iv = setInterval(() => { if (!root.contains(document.activeElement)) ctx.run(); }, 1000);
    return () => clearInterval(iv);
  });

  MM.tool('countdown-timer', root => {
    const y = new Date().getFullYear(), nowD = new Date();
    const nextOf = (m, d) => { const t = new Date(y, m, d); return t < nowD ? new Date(y + 1, m, d) : t; };
    const presets = [['New Year 🎆', nextOf(0, 1)], ['Valentine\'s Day 💘', nextOf(1, 14)], ['Halloween 🎃', nextOf(9, 31)], ['Christmas 🎄', nextOf(11, 25)], ['First day of summer ☀️', nextOf(5, 21)]];
    const saved = store.get('countdown', null);
    const name = H.input({ value: saved?.name || presets[0][0] }), when = H.input({ type: 'datetime-local', step: 1, value: saved?.when || localDT(presets[0][1]) });
    const tiles = el('div', { class: 'mm-stats', style: 'grid-template-columns:repeat(4,1fr)' }), title = el('div', { class: 'ut-hero' }), sub = el('p', { class: 'mm-muted', style: 'text-align:center;margin:0' });
    const oldTitle = document.title, notify = notifier('countdown'), bp = beeper();
    let armedFor = null; // the target time we are waiting for while this page is open
    const bg = bgClock(() => document.hidden && tick(), () => tick());
    const tick = () => {
      const p = parseLocalDT(when.value); if (!p) { title.textContent = 'Pick a date'; tiles.innerHTML = ''; armedFor = null; bg.at(-1); return; }
      const t = new Date(p[0], p[1] - 1, p[2], p[3], p[4], p[5]), ms = t - Date.now(), past = ms < 0;
      if (!past && armedFor !== +t) { armedFor = +t; bg.at(+t); }
      if (past && armedFor === +t) { // it just happened while the page was open
        armedFor = null; bp.chime(); H.toast('🎉 ' + (name.value || 'Countdown') + ' is here!');
        notify.fire('🎉 ' + (name.value || 'Countdown') + ' is here!', 'The countdown reached ' + t.toLocaleString());
      }
      let s = Math.floor(Math.abs(ms) / 1000); const d = Math.floor(s / 86400); s %= 86400; const hh = Math.floor(s / 3600); s %= 3600; const mm = Math.floor(s / 60); s %= 60;
      title.textContent = (past ? '🎉 ' : '⏳ ') + (name.value || 'Countdown');
      sub.textContent = (past ? 'Time since ' : 'Until ') + longDate(t) + ', ' + t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      tiles.innerHTML = '';
      [[d, 'days'], [hh, 'hours'], [mm, 'minutes'], [s, 'seconds']].forEach(([v, l]) => tiles.append(el('div', { class: 'mm-stat', style: 'text-align:center' }, el('b', { style: 'font-size:clamp(26px,6vw,48px);font-family:var(--mono)' }, String(v).padStart(2, '0')), el('span', null, l))));
      document.title = `${past ? '+' : ''}${d}d ${pad(hh)}:${pad(mm)}:${pad(s)} · ${name.value || 'Countdown'}`;
    };
    const save = () => { store.set('countdown', { name: name.value, when: when.value }); tick(); };
    name.addEventListener('input', save); when.addEventListener('input', save);
    root.append(card(title, tiles, sub), card(H.row(H.field('Event name', name), H.field('Date and time', when)), el('div', { class: 'ut-btns' }, el('span', { class: 'mm-muted' }, 'Quick picks: '), presets.map(([n, d]) => H.btn(n, () => { name.value = n; when.value = localDT(d); save(); }, 'small'))), notify.el, el('p', { class: 'mm-muted', style: 'margin:0' }, 'Your countdown is saved in this browser. The tab title shows the time left too, and a chime plays when it reaches zero while this page is open.')));
    tick(); const iv = setInterval(tick, 1000); bg.every(1000);
    return () => { clearInterval(iv); bg.close(); bp.close(); document.title = oldTitle; };
  });

  /* duration text parser: 1h 30m, 2:20:00, 45m, PT1H30M, 1.5 hours, -10m */
  function parseDuration(s) {
    s = s.trim(); if (!s) return null; let sign = 1;
    if (/^[-−]/.test(s)) { sign = -1; s = s.slice(1).trim(); } else if (s[0] === '+') s = s.slice(1).trim();
    let m = /^P(?:(\d+(?:\.\d+)?)W)?(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i.exec(s);
    if (m && s.length > 1 && !/T$/i.test(s)) return sign * ((+m[1] || 0) * 604800 + (+m[2] || 0) * 86400 + (+m[3] || 0) * 3600 + (+m[4] || 0) * 60 + (+m[5] || 0));
    if (/^\d+:\d{1,2}(:\d{1,2}(\.\d+)?)?$/.test(s)) { const p = s.split(':').map(Number); return sign * (p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 3600 + p[1] * 60); }
    if (/^\d+(\.\d+)?$/.test(s)) return sign * parseFloat(s) * 60;
    const re = /(\d+(?:\.\d+)?)\s*(weeks?|wks?|w|days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)(?![a-z])/gi; const mult = { w: 604800, d: 86400, h: 3600, m: 60, s: 1 };
    let tot = 0, any = false; while ((m = re.exec(s))) { any = true; tot += parseFloat(m[1]) * mult[m[2][0].toLowerCase()]; }
    if (!any || s.replace(re, '').replace(/\band\b|[,\s]/gi, '') !== '') return NaN;
    return sign * tot;
  }
  const isoDur = sec => { const neg = sec < 0; sec = Math.round(Math.abs(sec)); const d = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), mm = Math.floor(sec % 3600 / 60), ss = sec % 60; let t = (hh ? hh + 'H' : '') + (mm ? mm + 'M' : '') + (ss ? ss + 'S' : ''); return (neg ? '-' : '') + 'P' + (d ? d + 'D' : '') + (t ? 'T' + t : (d ? '' : 'T0S')); };
  MM.tool('duration-calculator', root => form(root, {
    fields: [{ k: 't', label: 'Durations, one per line (start a line with − to subtract)', type: 'textarea', v: '1h 30m\n2:20:00\n45 min\n-10m\nPT1H15M', rows: 7, wide: true }],
    head: [el('p', { class: 'mm-muted', style: 'margin:0' }, 'Understands 1h 30m, 2 hours 5 minutes, 1:30 (hours:minutes), 1:30:15, 1.5h, 90 (minutes) and ISO 8601 like PT1H30M.')],
    compute: v => {
      const lines = v.t.split('\n').map(l => l.trim()).filter(Boolean); need(lines.length, 'Type at least one duration.');
      const rows = lines.map(l => [l, parseDuration(l)]); const good = rows.filter(r => isFinite(r[1]));
      const tot = good.reduce((a, r) => a + r[1], 0);
      return [hero(hms(Math.round(tot)), breakdown(tot * 1000).replace(/, 0 seconds|^0 seconds$/, '') || '0 seconds'), stats([['Total hours', fmt(tot / 3600, 6)], ['Total minutes', fmt(tot / 60, 6)], ['Total seconds', fmt(tot)], ['ISO 8601', isoDur(tot)]]),
        H.table(['You typed', 'Read as'], rows.map(([l, s]) => [l, isFinite(s) ? (s < 0 ? '− ' : '+ ') + hms(Math.abs(s)) : '⚠️ not understood'])), btns(H.copyBtn(() => hms(Math.round(tot)), 'Copy total'), H.copyBtn(() => isoDur(tot), 'Copy ISO 8601'))];
    },
  }));

  /* ---- time zones ---- */
  const DEFAULT_ZONES = ['America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
  MM.tool('timezone-converter', root => {
    const src = zonePicker(localZone()), dt = H.input({ type: 'datetime-local', value: localDT(new Date()).slice(0, 16) });
    let list = store.get('tz-list', [...new Set(['UTC', ...DEFAULT_ZONES])]);
    const add = zonePicker('', 'Add a city or zone…');
    const out = el('div', { class: 'ut-res' });
    const run = () => {
      out.innerHTML = '';
      const z = src.valid(); if (!z) { out.append(H.note('Pick a "from" time zone from the list.', 'warn')); return; }
      const p = parseLocalDT(dt.value); if (!p) { out.append(H.note('Pick a date and time.', 'warn')); return; }
      const inst = zonedToInstant(z, p[0], p[1], p[2], p[3], p[4], p[5]);
      const so = zoneOffset(z, inst), sDay = Date.UTC(p[0], p[1] - 1, p[2]) / 864e5;
      out.append(hero(fmtInZone(inst, z, { weekday: 'short', hour: 'numeric', minute: '2-digit' }), `${zoneLabel(z)} · ${offStr(so)}`));
      const rows = list.map(zz => {
        const pp = zparts(inst, zz), o = zoneOffset(zz, inst), dd = Date.UTC(+pp.year, +pp.month - 1, +pp.day) / 864e5 - sDay, diff = (o - so) / 60;
        return [el('b', null, zoneLabel(zz)), el('span', { style: 'font:700 18px var(--mono)' }, fmtInZone(inst, zz, { hour: 'numeric', minute: '2-digit' })), fmtInZone(inst, zz, { weekday: 'short', month: 'short', day: 'numeric' }) + (dd ? ` (${dd > 0 ? '+' : ''}${dd}d)` : ''), offStr(o), (diff >= 0 ? '+' : '') + fmt(diff) + ' h',
          H.btn('✕', () => { list = list.filter(x => x !== zz); store.set('tz-list', list); run(); }, 'small')];
      });
      out.append(H.table(['Zone', 'Time', 'Date', 'Offset', 'Difference', ''], rows));
      // meeting planner: each hour of the source day
      const hrs = [];
      for (let hgt = 0; hgt < 24; hgt++) {
        const t = zonedToInstant(z, p[0], p[1], p[2], hgt, 0, 0);
        hrs.push([z, ...list].map((zz, i) => { const hh = +zparts(t, zz).hour; const cell = el('span', { style: `display:block;text-align:center;border-radius:6px;padding:1px 4px;${hh >= 9 && hh < 17 ? 'background:color-mix(in srgb,var(--teal) 45%,transparent);font-weight:700' : hh >= 22 || hh < 7 ? 'opacity:.45' : ''}` }, fmtInZone(t, zz, { hour: 'numeric', minute: '2-digit' })); if (i === 0 && hgt === p[3]) cell.style.outline = '2.5px solid var(--gold)'; return cell; }));
      }
      out.append(sec('Meeting planner (green = 9 AM to 5 PM there)', H.table([cityOf(z) + ' (from)', ...list.map(cityOf)], hrs)));
    };
    const addBtn = H.btn('Add', () => { const z = add.valid(); if (!z) return H.toast('Pick a zone from the list', 'err'); if (!list.includes(z)) list.push(z); store.set('tz-list', list); add.input.value = ''; run(); }, 'teal');
    add.input.addEventListener('keydown', e => { if (e.key === 'Enter') addBtn.click(); });
    [src.input, dt].forEach(x => { x.addEventListener('change', run); x.addEventListener('input', H.debounce(run, 250)); });
    root.append(card(H.row(H.field('Date and time', dt), H.field('In time zone', src), btns(H.btn('Now', () => { dt.value = localDT(new Date()).slice(0, 16); src.input.value = localZone(); run(); }))),
      H.row(H.field('Compare with', add), addBtn), el('small', { class: 'mm-muted' }, `${zones().length} time zones available. Daylight saving time is handled automatically.`)), out);
    run();
  });

  MM.tool('world-clock', root => {
    let list = store.get('clock-list', ['America/Los_Angeles', 'America/New_York', 'Europe/London', 'Europe/Paris', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney']);
    let h12 = store.get('clock-12', true);
    const grid = el('div', { class: 'ut-clocks' }), add = zonePicker('', 'Add a city or zone…');
    const mine = el('div', { class: 'ut-big' }), mineSub = el('div', { class: 'mm-muted', style: 'text-align:center' });
    const fmtT = (d, z) => new Intl.DateTimeFormat(undefined, { timeZone: z, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: h12 }).format(d);
    let cards = [];
    const build = () => {
      grid.innerHTML = ''; cards = list.map(z => {
        const t = el('b'), dd = el('div', { class: 'mm-muted' }), off = el('small', { class: 'mm-muted' }), ic = el('span', { style: 'font-size:20px' });
        const c = el('div', { class: 'ut-clock' }, el('div', { style: 'font:600 17px var(--display)' }, ic, ' ', cityOf(z)), t, dd, off, H.btn('✕', () => { list = list.filter(x => x !== z); store.set('clock-list', list); build(); }, 'small x'));
        grid.append(c); return { z, t, dd, off, ic };
      });
      tick();
    };
    const tick = () => {
      const n = new Date(), lz = localZone(), lo = zoneOffset(lz, n);
      mine.textContent = fmtT(n, lz); mineSub.textContent = `${longDate(n)} · ${zoneLabel(lz)} (${offStr(lo)})`;
      for (const c of cards) {
        const o = zoneOffset(c.z, n), hh = +zparts(n, c.z).hour, diff = (o - lo) / 60;
        c.t.textContent = fmtT(n, c.z); c.dd.textContent = fmtInZone(n, c.z, { weekday: 'long', month: 'short', day: 'numeric' });
        c.off.textContent = `${offStr(o)} · ${diff === 0 ? 'same as you' : (diff > 0 ? '+' : '') + fmt(diff) + ' h from you'}`;
        c.ic.textContent = hh >= 6 && hh < 18 ? '☀️' : '🌙';
      }
    };
    const addBtn = H.btn('Add clock', () => { const z = add.valid(); if (!z) return H.toast('Pick a zone from the list', 'err'); if (!list.includes(z)) list.push(z); store.set('clock-list', list); add.input.value = ''; build(); }, 'teal');
    add.input.addEventListener('keydown', e => { if (e.key === 'Enter') addBtn.click(); });
    const fmtBtn = H.btn(h12 ? 'Use 24-hour' : 'Use 12-hour', () => { h12 = !h12; store.set('clock-12', h12); fmtBtn.textContent = h12 ? 'Use 24-hour' : 'Use 12-hour'; tick(); }, 'small');
    root.append(card(el('div', { class: 'mm-muted', style: 'text-align:center;font-weight:700' }, '📍 Your time'), mine, mineSub), card(H.row(H.field('Add a city', add), addBtn, fmtBtn)), grid);
    build(); const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  });

  /* ================= QR CODES ================= */
  async function qrMatrix(text, ecc) {
    const qr = await H.vendor('qrcode');
    qr.stringToBytes = qr.stringToBytesFuncs['UTF-8'];
    const q = qr(0, ecc);
    q.addData(text, 'Byte');
    try { q.make(); } catch (e) { throw new Error('That is too much data for one QR code. Shorten it or pick a lower error correction level.'); }
    const n = q.getModuleCount();
    return { n, dark: (r, c) => q.isDark(r, c) };
  }
  function qrCanvas(M, size, margin, fg, bg) {
    const tot = M.n + margin * 2, sc = size / tot;
    const { c, ctx } = H.canvas(size, size);
    if (bg !== 'transparent') { ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size); }
    ctx.fillStyle = fg;
    for (let r = 0; r < M.n; r++) for (let col = 0; col < M.n; col++) if (M.dark(r, col)) {
      const x0 = Math.round((col + margin) * sc), y0 = Math.round((r + margin) * sc), x1 = Math.round((col + margin + 1) * sc), y1 = Math.round((r + margin + 1) * sc);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    return c;
  }
  function qrSVG(M, size, margin, fg, bg) {
    const tot = M.n + margin * 2; let d = '';
    for (let r = 0; r < M.n; r++) { let c = 0; while (c < M.n) { if (M.dark(r, c)) { let e = c; while (e < M.n && M.dark(r, e)) e++; d += `M${c + margin} ${r + margin}h${e - c}v1h${c - e}z`; c = e; } else c++; } }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${tot} ${tot}" shape-rendering="crispEdges">${bg !== 'transparent' ? `<rect width="${tot}" height="${tot}" fill="${bg}"/>` : ''}<path d="${d}" fill="${fg}"/></svg>`;
  }
  const wifiEsc = s => String(s).replace(/([\\;,:"])/g, '\\$1');
  const vEsc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const QR_TYPES = {
    url: { name: '🔗 Website link', fields: [['url', 'Web address', 'https://example.com']], build: f => { let u = f.url.trim(); if (u && !/^[a-z][\w+.-]*:/i.test(u)) u = 'https://' + u; return u; } },
    text: { name: '📝 Plain text', fields: [['text', 'Text', 'Hello from Mr. Morris\' class!', 'ta']], build: f => f.text },
    wifi: {
      name: '📶 Wi-Fi network', fields: [['ssid', 'Network name (SSID)', 'ClassroomWiFi'], ['pass', 'Password', 'supersecret123'], ['sec', 'Security', 'WPA', ['WPA', 'WPA/WPA2/WPA3'], ['WEP', 'WEP (old)'], ['nopass', 'None (open)']], ['hidden', 'Hidden network', false, 'check']],
      build: f => { need(f.ssid.trim(), 'Type the network name.'); return `WIFI:T:${f.sec};S:${wifiEsc(f.ssid)};${f.sec !== 'nopass' ? `P:${wifiEsc(f.pass)};` : ''}${f.hidden ? 'H:true;' : ''};`; },
    },
    vcard: {
      name: '👤 Contact card (vCard)', fields: [['first', 'First name', 'Jordan'], ['last', 'Last name', 'Morris'], ['org', 'Organization', 'Lincoln High School'], ['title', 'Job title', 'Teacher'], ['tel', 'Phone', '+1 555 010 2030'], ['email', 'Email', 'j.morris@example.edu'], ['url', 'Website', ''], ['street', 'Street', ''], ['city', 'City', ''], ['region', 'State / region', ''], ['zip', 'Postal code', ''], ['country', 'Country', ''], ['note', 'Note', '']],
      build: f => {
        need(f.first.trim() || f.last.trim() || f.org.trim(), 'Type at least a name or organization.');
        const L = ['BEGIN:VCARD', 'VERSION:3.0', `N:${vEsc(f.last)};${vEsc(f.first)};;;`, `FN:${vEsc([f.first, f.last].filter(Boolean).join(' ') || f.org)}`];
        if (f.org) L.push('ORG:' + vEsc(f.org)); if (f.title) L.push('TITLE:' + vEsc(f.title)); if (f.tel) L.push('TEL;TYPE=CELL:' + f.tel); if (f.email) L.push('EMAIL:' + f.email); if (f.url) L.push('URL:' + f.url);
        if (f.street || f.city || f.region || f.zip || f.country) L.push(`ADR;TYPE=WORK:;;${vEsc(f.street)};${vEsc(f.city)};${vEsc(f.region)};${vEsc(f.zip)};${vEsc(f.country)}`);
        if (f.note) L.push('NOTE:' + vEsc(f.note));
        L.push('END:VCARD'); return L.join('\r\n');
      },
    },
    email: { name: '✉️ Email', fields: [['to', 'To', 'teacher@example.edu'], ['subject', 'Subject', 'Question about homework'], ['body', 'Message', '', 'ta']], build: f => { need(f.to.trim(), 'Type an email address.'); const q = [f.subject && 'subject=' + encodeURIComponent(f.subject), f.body && 'body=' + encodeURIComponent(f.body)].filter(Boolean).join('&'); return `mailto:${f.to.trim()}${q ? '?' + q : ''}`; } },
    phone: { name: '📞 Phone call', fields: [['tel', 'Phone number', '+1 555 010 2030']], build: f => { need(f.tel.trim(), 'Type a phone number.'); return 'tel:' + f.tel.replace(/[^\d+]/g, ''); } },
    sms: { name: '💬 Text message', fields: [['tel', 'Phone number', '+1 555 010 2030'], ['msg', 'Message', 'Hi!', 'ta']], build: f => { need(f.tel.trim(), 'Type a phone number.'); return `SMSTO:${f.tel.replace(/[^\d+]/g, '')}:${f.msg}`; } },
    geo: { name: '📍 Map location', fields: [['lat', 'Latitude', '40.7484'], ['lng', 'Longitude', '-73.9857']], build: f => { const a = pnum(f.lat), b = pnum(f.lng); need(Math.abs(a) <= 90 && Math.abs(b) <= 180, 'Latitude is -90 to 90 and longitude -180 to 180.'); return `geo:${a},${b}`; } },
  };
  function qrTool(root, type0, lockType) {
    const typeSel = H.select(Object.entries(QR_TYPES).map(([k, t]) => [k, t.name]), type0);
    const fieldBox = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    let inputs = {};
    const saved = store.get('qr-opts', {});
    const ecc = H.select([['L', 'Low (7%)'], ['M', 'Medium (15%)'], ['Q', 'Quartile (25%)'], ['H', 'High (30%)']], saved.ecc || 'M');
    const size = H.num({ value: saved.size || 512, min: 64, max: 4096, step: 32 });
    const margin = H.num({ value: saved.margin ?? 4, min: 0, max: 20, step: 1 });
    const fg = H.color(saved.fg || '#1f0341'), bg = H.color(saved.bg || '#ffffff'), transp = H.check('Transparent background', !!saved.transp);
    const preview = el('div', { class: 'ut-qrbox' }), info = el('div', { class: 'mm-muted' }), warn = el('div');
    let payload = '', M = null;
    const buildFields = () => {
      fieldBox.innerHTML = ''; inputs = {};
      const t = QR_TYPES[typeSel.value]; const row = [];
      for (const [k, label, v, kind, ...opts] of t.fields) {
        let c;
        if (kind === 'ta') c = H.textarea({ value: v, rows: 3 });
        else if (kind === 'check') { const l = H.check(label, v); inputs[k] = l.input; l.input.addEventListener('change', update); row.push(el('div', { class: 'mm-field', style: 'justify-content:flex-end;padding-bottom:8px' }, l)); continue; }
        else if (Array.isArray(kind)) c = H.select([kind, ...opts], v);
        else c = H.input({ value: v, placeholder: label });
        if (k === 'pass') c.type = 'text';
        inputs[k] = c; c.addEventListener('input', deb); c.addEventListener('change', update);
        row.push(H.field(label, c));
      }
      fieldBox.append(t.fields.length > 3 ? el('div', { class: 'mm-grid2', style: 'grid-template-columns:repeat(auto-fit,minmax(200px,1fr))' }, row) : H.row(...row));
    };
    const vals = () => { const o = {}; for (const k in inputs) o[k] = inputs[k].type === 'checkbox' ? inputs[k].checked : inputs[k].value; return o; };
    const colors = () => [fg.value, transp.input.checked ? 'transparent' : bg.value];
    const update = async () => {
      warn.innerHTML = '';
      store.set('qr-opts', { ecc: ecc.value, size: +size.value, margin: +margin.value, fg: fg.value, bg: bg.value, transp: transp.input.checked });
      try {
        payload = QR_TYPES[typeSel.value].build(vals());
        if (!payload) { preview.innerHTML = ''; preview.append(el('span', { class: 'mm-muted' }, 'Type something to make a code')); M = null; return; }
        M = await qrMatrix(payload, ecc.value);
        const sz = Math.max(64, Math.min(4096, +size.value || 512)), mg = Math.max(0, Math.min(20, Math.round(+margin.value || 0)));
        const cv = qrCanvas(M, sz, mg, ...colors());
        cv.style.width = Math.min(sz, 320) + 'px';
        preview.innerHTML = ''; preview.append(cv);
        info.textContent = `${M.n} × ${M.n} modules (version ${(M.n - 17) / 4}) · ${new TextEncoder().encode(payload).length} bytes · ${sz} px`;
        const lum = hx => { const n = parseInt(hx.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
        if (!transp.input.checked && lum(fg.value) > lum(bg.value) - 0.35) warn.append(H.note('Low contrast or light-on-dark colors: some phone scanners may struggle. Dark code on a light background works best.', 'warn'));
        if (mg < 2) warn.append(H.note('A margin (quiet zone) of at least 2–4 modules helps scanners.', 'warn'));
      } catch (e) { M = null; preview.innerHTML = ''; warn.append(H.note(e.message, 'warn')); }
    };
    const deb = H.debounce(update, 200);
    typeSel.onchange = () => { buildFields(); paintType(); update(); };
    [ecc, size, margin, fg, bg, transp.input].forEach(x => { x.addEventListener('input', deb); x.addEventListener('change', update); });
    const fname = ext => `qr-${typeSel.value}.${ext}`;
    const dlPng = H.btn('Download PNG', async () => { if (!M) return H.toast('Nothing to download yet', 'err'); const cv = qrCanvas(M, Math.max(64, Math.min(4096, +size.value || 512)), Math.round(+margin.value || 0), ...colors()); H.download(await H.toBlob(cv), fname('png')); }, 'primary');
    const dlSvg = H.btn('Download SVG', () => { if (!M) return H.toast('Nothing to download yet', 'err'); H.download(qrSVG(M, Math.max(64, +size.value || 512), Math.round(+margin.value || 0), ...colors()), fname('svg'), 'image/svg+xml'); }, 'teal');
    const extra = H.btn('Download .vcf', () => { if (!payload) return; const f = vals(); H.download(payload, ((f.first + '-' + f.last).replace(/^-|-$/g, '') || 'contact') + '.vcf', 'text/vcard'); });
    const wifiTip = el('p', { class: 'mm-muted', style: 'margin:0' }, 'Phones join the network when they scan this. Print it for guests; the password is inside the code, so share it with care.');
    const paintType = () => { extra.style.display = typeSel.value === 'vcard' ? '' : 'none'; wifiTip.style.display = typeSel.value === 'wifi' ? '' : 'none'; };
    buildFields();
    root.append(H.grid(
      card(lockType ? null : H.field('What should the code open?', typeSel), fieldBox,
        el('details', { open: true }, el('summary', { style: 'cursor:pointer;font-weight:700' }, '🎨 Look and size'),
          el('div', { style: 'display:flex;flex-direction:column;gap:10px;margin-top:10px' }, H.row(H.field('Size (px)', size), H.field('Margin (modules)', margin), H.field('Error correction', ecc, 'Higher survives smudges')), H.row(H.field('Code color', fg), H.field('Background', bg), transp)))),
      card(preview, info, warn, btns(dlPng, dlSvg, extra, H.btn('Copy text inside', () => payload && H.copy(payload))),
        wifiTip)));
    paintType(); update();
  }
  MM.tool('qr-generator', root => qrTool(root, 'url', false));
  MM.tool('wifi-qr', root => qrTool(root, 'wifi', true));
  MM.tool('vcard-qr', root => qrTool(root, 'vcard', true));

  /* ---- QR scanner ---- */
  function describeQR(t) {
    const rows = [];
    let m;
    if (/^https?:\/\//i.test(t)) rows.push(['Type', 'Web link'], ['Link', el('a', { href: t, target: '_blank', rel: 'noopener noreferrer' }, t)]);
    else if ((m = /^WIFI:(.*)$/i.exec(t))) { const get = k => (new RegExp('(?:^|;)' + k + ':((?:\\\\.|[^;])*)').exec(m[1]) || [])[1]?.replace(/\\(.)/g, '$1') || ''; rows.push(['Type', 'Wi-Fi network'], ['Network', get('S')], ['Password', get('P') || '(none)'], ['Security', get('T') || 'open']); }
    else if (/^BEGIN:VCARD/i.test(t)) { rows.push(['Type', 'Contact card']); t.split(/\r?\n/).forEach(l => { const [k, ...v] = l.split(':'); const key = k.split(';')[0].toUpperCase(); const lab = { FN: 'Name', ORG: 'Organization', TEL: 'Phone', EMAIL: 'Email', URL: 'Website', TITLE: 'Title' }[key]; if (lab) rows.push([lab, v.join(':').replace(/\\(.)/g, '$1')]); }); }
    else if (/^mailto:/i.test(t)) rows.push(['Type', 'Email'], ['Address', decodeURIComponent(t.slice(7).split('?')[0])]);
    else if (/^tel:/i.test(t)) rows.push(['Type', 'Phone number'], ['Number', t.slice(4)]);
    else if (/^SMSTO:/i.test(t)) rows.push(['Type', 'Text message'], ['To', t.split(':')[1]], ['Message', t.split(':').slice(2).join(':')]);
    else if (/^geo:/i.test(t)) rows.push(['Type', 'Map location'], ['Coordinates', t.slice(4)]);
    else rows.push(['Type', 'Text']);
    return H.table(null, rows);
  }
  MM.tool('qr-scanner', root => {
    const out = el('div', { class: 'ut-res' }), imgBox = el('div');
    let stream = null, raf = 0, last = '';
    const showResult = (code, srcLabel) => {
      out.innerHTML = '';
      out.append(sec('✅ Found a QR code' + (srcLabel ? ' · ' + srcLabel : ''), el('pre', { class: 'mm-out' }, code.data), btns(H.copyBtn(code.data), /^https?:\/\//i.test(code.data) ? el('a', { class: 'mm-btn teal', href: code.data, target: '_blank', rel: 'noopener noreferrer', style: 'text-decoration:none' }, 'Open link ↗') : null), describeQR(code.data)));
    };
    const scanImageData = (jsQR, data, w, hh, inv = 'attemptBoth') => jsQR(data, w, hh, { inversionAttempts: inv });
    const scanFile = async f => {
      const jsQR = await H.vendor('jsqr');
      const img = await H.loadImage(f);
      let found = null, used = null;
      for (const max of [1600, 1000, 640, 2400]) {
        const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const { c, ctx } = H.canvas(img.naturalWidth * sc, img.naturalHeight * sc);
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        const d = ctx.getImageData(0, 0, c.width, c.height);
        found = scanImageData(jsQR, d.data, c.width, c.height);
        if (found) { used = { c, ctx }; break; }
      }
      imgBox.innerHTML = '';
      if (!found) { const { c, ctx } = H.canvas(Math.min(600, img.naturalWidth), Math.min(600, img.naturalWidth) * img.naturalHeight / img.naturalWidth); ctx.drawImage(img, 0, 0, c.width, c.height); c.className = 'mm-preview'; imgBox.append(c); out.innerHTML = ''; out.append(H.note('No QR code found in that picture. Try a sharper, closer image with the whole code visible.', 'warn')); return; }
      const L = found.location, { c, ctx } = used;
      ctx.strokeStyle = '#fb695f'; ctx.lineWidth = Math.max(3, c.width / 150); ctx.beginPath(); ctx.moveTo(L.topLeftCorner.x, L.topLeftCorner.y); ctx.lineTo(L.topRightCorner.x, L.topRightCorner.y); ctx.lineTo(L.bottomRightCorner.x, L.bottomRightCorner.y); ctx.lineTo(L.bottomLeftCorner.x, L.bottomLeftCorner.y); ctx.closePath(); ctx.stroke();
      c.className = 'mm-preview'; imgBox.append(c);
      showResult(found, f.name);
    };
    const drop = H.drop({ accept: 'image/*', label: 'Drop a picture or screenshot of a QR code', onFiles: fs => H.busy(null, () => scanFile(fs[0])) });
    const video = el('video', { class: 'ut-video', playsinline: true, muted: true, autoplay: true, hidden: true });
    video.setAttribute('playsinline', ''); video.muted = true;
    const camNote = el('div');
    const camSel = H.select([], null); camSel.hidden = true;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.hidden = true; video.srcObject = null; startBtn.textContent = '📷 Start camera'; };
    const start = async deviceId => {
      stop(); camNote.innerHTML = '';
      if (!navigator.mediaDevices?.getUserMedia) { camNote.append(H.note('This browser cannot use the camera here. Upload a photo instead.', 'warn')); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: 'environment' } }, audio: false });
      } catch (e) { camNote.append(H.note(e.name === 'NotAllowedError' ? 'Camera permission was blocked. Allow it in the address bar, or upload a photo instead.' : 'Could not open a camera: ' + e.message, 'warn')); return; }
      video.srcObject = stream; video.hidden = false; startBtn.textContent = '⏹ Stop camera';
      try { await video.play(); } catch {}
      try { const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); if (devs.length > 1) { camSel.innerHTML = ''; devs.forEach((d, i) => camSel.append(el('option', { value: d.deviceId }, d.label || 'Camera ' + (i + 1)))); camSel.value = stream.getVideoTracks()[0].getSettings().deviceId || ''; camSel.hidden = false; } } catch {}
      const jsQR = await H.vendor('jsqr');
      const { c, ctx } = H.canvas(640, 480);
      const loop = () => {
        if (!stream) return;
        if (video.readyState >= 2 && video.videoWidth) {
          const sc = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
          c.width = Math.round(video.videoWidth * sc); c.height = Math.round(video.videoHeight * sc);
          ctx.drawImage(video, 0, 0, c.width, c.height);
          const d = ctx.getImageData(0, 0, c.width, c.height);
          const code = scanImageData(jsQR, d.data, c.width, c.height, 'dontInvert');
          if (code && code.data && code.data !== last) { last = code.data; showResult(code, 'camera'); if (navigator.vibrate) navigator.vibrate(80); }
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
    };
    const startBtn = H.btn('📷 Start camera', () => (stream ? stop() : start()), 'primary');
    camSel.onchange = () => start(camSel.value);
    root.append(H.grid(card(el('h3', { class: 'mm-h3', style: 'margin:0' }, 'From a picture'), drop, imgBox), card(el('h3', { class: 'mm-h3', style: 'margin:0' }, 'With your camera'), btns(startBtn, camSel), camNote, video, el('p', { class: 'mm-muted', style: 'margin:0' }, 'Hold the code steady inside the picture. Everything is read on this device; nothing is uploaded.'))), out);
    return stop;
  });

  /* ================= BARCODES (own encoders) ================= */
  const C128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
  const widthsToBits = ws => { let s = '', bar = true; for (const w of ws) { s += (bar ? '1' : '0').repeat(+w); bar = !bar; } return s; };
  /* Code 128 with the shortest possible symbol: a dynamic program over (position, code set) that weighs
     staying, switching (CODE A/B/C), single-character SHIFT and set C digit pairs. FNC1 is token -1. */
  const FNC1 = -1;
  function c128Values(toks) {
    const n = toks.length, INF = 1e9, A = 0, B = 1, C = 2;
    const inA = t => t === FNC1 || (t >= 0 && t < 96), inB = t => t === FNC1 || (t >= 32 && t < 128);
    const isDig = t => t >= 48 && t <= 57;
    const stay = Array.from({ length: n + 1 }, () => [INF, INF, INF]), best = Array.from({ length: n + 1 }, () => [INF, INF, INF]);
    const stayHow = Array.from({ length: n + 1 }, () => [null, null, null]), bestHow = Array.from({ length: n + 1 }, () => [null, null, null]);
    best[n] = [0, 0, 0]; stay[n] = [0, 0, 0];
    for (let i = n - 1; i >= 0; i--) {
      const t = toks[i];
      for (const s of [A, B]) {
        const fits = s === A ? inA(t) : inB(t), other = s === A ? inB(t) : inA(t);
        if (fits && 1 + best[i + 1][s] < stay[i][s]) { stay[i][s] = 1 + best[i + 1][s]; stayHow[i][s] = 'char'; }
        if (!fits && other && 2 + best[i + 1][s] < stay[i][s]) { stay[i][s] = 2 + best[i + 1][s]; stayHow[i][s] = 'shift'; }
      }
      if (t === FNC1) { stay[i][C] = 1 + best[i + 1][C]; stayHow[i][C] = 'fnc1'; }
      else if (i + 1 < n && isDig(t) && isDig(toks[i + 1])) { stay[i][C] = 1 + best[i + 2][C]; stayHow[i][C] = 'pair'; }
      for (const s of [A, B, C]) {
        best[i][s] = stay[i][s]; bestHow[i][s] = s;
        for (const u of [B, A, C]) if (u !== s && 1 + stay[i][u] < best[i][s]) { best[i][s] = 1 + stay[i][u]; bestHow[i][s] = u; }
      }
    }
    if (!n) fail('Type something to encode.');
    let set = B; for (const s of [C, B, A]) if (stay[0][s] < stay[0][set] || (stay[0][s] === stay[0][set] && s === C && toks.length > 1)) set = s;
    if (stay[0][set] >= INF) fail('That text cannot be encoded in Code 128.');
    const vals = [103 + set];
    const charVal = (t, s) => t === FNC1 ? 102 : s === A ? (t < 32 ? t + 64 : t - 32) : t - 32;
    let i = 0;
    while (i < n) {
      const u = bestHow[i][set];
      if (u !== set) { vals.push(u === A ? 101 : u === B ? 100 : 99); set = u; }
      const how = stayHow[i][set], t = toks[i];
      if (how === 'pair') { vals.push((toks[i] - 48) * 10 + toks[i + 1] - 48); i += 2; }
      else if (how === 'fnc1') { vals.push(102); i++; }
      else if (how === 'char') { vals.push(charVal(t, set)); i++; }
      else { vals.push(98, charVal(t, set === A ? B : A)); i++; }
    }
    let sum = vals[0]; for (let k = 1; k < vals.length; k++) sum += vals[k] * k;
    const check = sum % 103; vals.push(check, 106);
    return { vals, check };
  }
  function code128(text) {
    need(text.length, 'Type something to encode.');
    for (const ch of text) need(ch.charCodeAt(0) < 128, `"${ch}" cannot go in Code 128 (plain ASCII only).`);
    const { vals, check } = c128Values([...text].map(c => c.charCodeAt(0)));
    return { bits: vals.map(v => widthsToBits(C128[v])).join(''), text, check, quiet: 10, symbols: vals.length - 3 };
  }
  /* GS1-128: "(01)09506000134352(17)251231(10)ABC123". Fixed-length AIs (by their first two digits) need no
     separator; variable-length fields get an FNC1 after them unless they come last. */
  const AI_FIXED = { '00': 18, '01': 14, '02': 14, '03': 14, '04': 16, '11': 6, '12': 6, '13': 6, '14': 6, '15': 6, '16': 6, '17': 6, '18': 6, '19': 6, '20': 2, '31': 6, '32': 6, '33': 6, '34': 6, '35': 6, '36': 6, '41': 13 };
  const AI_INFO = [
    [/^00$/, 'SSCC (shipping container)', /^\d{18}$/, 'check'], [/^01$/, 'GTIN (trade item)', /^\d{14}$/, 'check'], [/^02$/, 'GTIN of contained items', /^\d{14}$/, 'check'],
    [/^1[0]$/, 'Batch / lot', /^[\x21-\x7e]{1,20}$/], [/^11$/, 'Production date (YYMMDD)', /^\d{6}$/, 'date'], [/^13$/, 'Packaging date (YYMMDD)', /^\d{6}$/, 'date'],
    [/^15$/, 'Best before (YYMMDD)', /^\d{6}$/, 'date'], [/^16$/, 'Sell by (YYMMDD)', /^\d{6}$/, 'date'], [/^17$/, 'Expiry date (YYMMDD)', /^\d{6}$/, 'date'],
    [/^20$/, 'Variant', /^\d{2}$/], [/^21$/, 'Serial number', /^[\x21-\x7e]{1,20}$/], [/^22$/, 'Consumer product variant', /^[\x21-\x7e]{1,20}$/],
    [/^240$/, 'Additional product ID', /^[\x21-\x7e]{1,30}$/], [/^241$/, 'Customer part number', /^[\x21-\x7e]{1,30}$/], [/^30$/, 'Count of items', /^\d{1,8}$/], [/^37$/, 'Count of trade items', /^\d{1,8}$/],
    [/^310\d$/, 'Net weight (kg)', /^\d{6}$/], [/^320\d$/, 'Net weight (lb)', /^\d{6}$/], [/^39[0-3]\d$/, 'Amount / price', /^\d{1,18}$/],
    [/^400$/, 'Customer order number', /^[\x21-\x7e]{1,30}$/], [/^41[0-7]$/, 'Global location number', /^\d{13}$/, 'check'], [/^420$/, 'Ship-to postal code', /^[\x21-\x7e]{1,20}$/], [/^421$/, 'Ship-to postal code + country', /^\d{3}[\x21-\x7e]{1,9}$/],
    [/^422$/, 'Country of origin', /^\d{3}$/], [/^8005$/, 'Price per unit', /^\d{6}$/], [/^9\d$/, 'Company internal', /^[\x21-\x7e]{1,90}$/],
  ];
  function gs1Parse(raw) {
    const s = raw.replace(/\s+(?=\()/g, '').trim();
    need(s.length, 'Type GS1 data like (01)09506000134352(17)261231(10)LOT42');
    need(s[0] === '(', 'Start with an application identifier in brackets, like (01).');
    const fields = []; const re = /\((\d{2,4})\)([^()]*)/y; let pos = 0;
    while (pos < s.length) {
      re.lastIndex = pos; const m = re.exec(s);
      need(m, `Could not read "${s.slice(pos, pos + 12)}…". Each field looks like (AI)data, e.g. (10)ABC123.`);
      pos = re.lastIndex; const ai = m[1], data = m[2].trim();
      need(data.length, `(${ai}) has no data after it.`);
      for (const ch of data) need(ch.charCodeAt(0) > 32 && ch.charCodeAt(0) < 127, `"${ch}" is not allowed in GS1 data (${ai}).`);
      const info = AI_INFO.find(x => x[0].test(ai));
      const fixed = AI_FIXED[ai.slice(0, 2)];
      if (info) need(info[2].test(data), `(${ai}) ${info[1]}: "${data}" has the wrong format.`);
      if (fixed) need(data.length === fixed, `(${ai}) needs exactly ${fixed} characters, not ${data.length}.`);
      let note = null;
      if (info && info[3] === 'check') { const ck = gs1Check(data.slice(0, -1)); if (+data.slice(-1) !== ck) note = `(${ai}) check digit should be ${ck}, not ${data.slice(-1)}.`; }
      if (info && info[3] === 'date') { const mm = +data.slice(2, 4), dd = +data.slice(4, 6); if (mm < 1 || mm > 12 || dd > 31) note = `(${ai}) ${data} is not a real YYMMDD date.`; }
      fields.push({ ai, data, name: info ? info[1] : 'Other AI', fixed: !!fixed, note });
    }
    return fields;
  }
  function gs1128(raw) {
    const fields = gs1Parse(raw);
    const toks = [FNC1];
    fields.forEach((f, k) => { for (const ch of f.ai + f.data) toks.push(ch.charCodeAt(0)); if (!f.fixed && k < fields.length - 1) toks.push(FNC1); });
    const { vals, check } = c128Values(toks);
    const hri = fields.map(f => `(${f.ai})${f.data}`).join('');
    const notes = fields.filter(f => f.note).map(f => f.note);
    return { bits: vals.map(v => widthsToBits(C128[v])).join(''), text: hri, value: hri, check, quiet: 10, fields, warnMsg: notes.join(' ') || null, symbols: vals.length - 3, vals };
  }
  const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const EAN_R = EAN_L.map(s => s.replace(/./g, b => (b === '1' ? '0' : '1')));
  const EAN_G = EAN_R.map(s => [...s].reverse().join(''));
  const EAN_PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  /** GS1 check digit: weights 3,1 from the rightmost data digit */
  const gs1Check = digits => { let s = 0; [...digits].reverse().forEach((d, i) => (s += +d * (i % 2 ? 1 : 3))); return (10 - (s % 10)) % 10; };
  function gtinPrep(raw, len, name) {
    const d = raw.replace(/[\s-]/g, '');
    need(/^\d+$/.test(d), `${name} uses digits only.`);
    need(d.length === len - 1 || d.length === len, `${name} needs ${len - 1} digits (the check digit is added for you) or all ${len}.`);
    const body = d.slice(0, len - 1), ck = gs1Check(body);
    let warnMsg = null;
    if (d.length === len && +d[len - 1] !== ck) warnMsg = `The last digit should be ${ck}, not ${d[len - 1]}. The barcode below uses the correct check digit.`;
    return { full: body + ck, ck, warnMsg };
  }
  function ean13(raw) {
    const { full, ck, warnMsg } = gtinPrep(raw, 13, 'EAN-13');
    const par = EAN_PAR[+full[0]];
    let bits = '101'; for (let i = 1; i <= 6; i++) bits += (par[i - 1] === 'L' ? EAN_L : EAN_G)[+full[i]];
    bits += '01010'; for (let i = 7; i <= 12; i++) bits += EAN_R[+full[i]]; bits += '101';
    const guards = new Set([0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94]);
    const texts = [[full[0], -5], ...[...full.slice(1, 7)].map((d, i) => [d, 3 + 7 * i + 3.5]), ...[...full.slice(7)].map((d, i) => [d, 50 + 7 * i + 3.5])];
    return { bits, guards, texts, check: ck, warnMsg, value: full, quiet: 11 };
  }
  function upca(raw) {
    const { full, ck, warnMsg } = gtinPrep(raw, 12, 'UPC-A');
    const e = ean13('0' + full);
    const guards = new Set([...e.guards]); for (let i = 3; i < 10; i++) guards.add(i); for (let i = 85; i < 92; i++) guards.add(i);
    const texts = [[full[0], -5], ...[...full.slice(1, 6)].map((d, i) => [d, 10 + 7 * i + 3.5]), ...[...full.slice(6, 11)].map((d, i) => [d, 50 + 7 * i + 3.5]), [full[11], 100]];
    return { bits: e.bits, guards, texts, check: ck, warnMsg, value: full, quiet: 11 };
  }
  function ean8(raw) {
    const { full, ck, warnMsg } = gtinPrep(raw, 8, 'EAN-8');
    let bits = '101'; for (let i = 0; i < 4; i++) bits += EAN_L[+full[i]]; bits += '01010'; for (let i = 4; i < 8; i++) bits += EAN_R[+full[i]]; bits += '101';
    const guards = new Set([0, 1, 2, 31, 32, 33, 34, 35, 64, 65, 66]);
    const texts = [...[...full.slice(0, 4)].map((d, i) => [d, 3 + 7 * i + 3.5]), ...[...full.slice(4)].map((d, i) => [d, 36 + 7 * i + 3.5])];
    return { bits, guards, texts, check: ck, warnMsg, value: full, quiet: 7 };
  }
  /* EAN/UPC 2- and 5-digit add-ons (periodicals, book prices): start 01011, digits split by 01 */
  const ADD5_PAR = ['GGLLL', 'GLGLL', 'GLLGL', 'GLLLG', 'LGGLL', 'LLGGL', 'LLLGG', 'LGLGL', 'LGLLG', 'LLGLG'];
  function addonBits(d) {
    need(/^\d{2}$|^\d{5}$/.test(d), 'The add-on must be exactly 2 or 5 digits.');
    const par = d.length === 2 ? ['LL', 'LG', 'GL', 'GG'][+d % 4] : ADD5_PAR[(3 * (+d[0] + +d[2] + +d[4]) + 9 * (+d[1] + +d[3])) % 10];
    return '01011' + [...d].map((c, i) => (par[i] === 'L' ? EAN_L : EAN_G)[+c]).join('01');
  }
  function withAddon(B, addon) {
    addon = (addon || '').replace(/[\s-]/g, '');
    if (!addon) return B;
    const gap = 9, start = B.bits.length + gap, ab = addonBits(addon);
    const texts = [...addon].map((c, i) => [c, start + 5 + 9 * i + 3.5]);
    return Object.assign({}, B, { bits: B.bits + '0'.repeat(gap) + ab, addon: { start, digits: addon, texts }, quietR: 5, value: B.value + ' ' + addon });
  }
  const C39 = { 0: 'nnnwwnwnn', 1: 'wnnwnnnnw', 2: 'nnwwnnnnw', 3: 'wnwwnnnnn', 4: 'nnnwwnnnw', 5: 'wnnwwnnnn', 6: 'nnwwwnnnn', 7: 'nnnwnnwnw', 8: 'wnnwnnwnn', 9: 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '$': 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn' };
  const C39_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';
  function code39(raw, withCheck) {
    let t = raw.toUpperCase(); need(t.length, 'Type something to encode.');
    for (const ch of t) need(C39_CHARS.includes(ch), `"${ch}" cannot go in Code 39. Use A–Z, 0–9, space and - . $ / + %`);
    let ck = null; if (withCheck) { ck = C39_CHARS[[...t].reduce((a, ch) => a + C39_CHARS.indexOf(ch), 0) % 43]; t += ck; }
    const bits = [...('*' + t + '*')].map(ch => widthsToBits([...C39[ch]].map(x => (x === 'w' ? 3 : 1)))).join('0');
    return { bits, text: '*' + t + '*', check: ck, quiet: 10 };
  }
  function barcodeSVG(B, o) {
    const m = o.mod, q = (o.quiet ?? B.quiet) * m, barH = o.height, fs = Math.max(10, Math.round(m * 9)), textH = o.text ? fs + 6 : 0;
    const qR = B.addon ? Math.max(5 * m, q / 2) : q, ad = B.addon, adTop = ad && o.text ? fs + 2 : 0;
    const W = B.bits.length * m + q + qR, Hh = barH + textH + m * 2;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" shape-rendering="crispEdges">`;
    if (o.bg !== 'transparent') s += `<rect width="${W}" height="${Hh}" fill="${o.bg}"/>`;
    let i = 0;
    while (i < B.bits.length) {
      if (B.bits[i] === '1') { let j = i; while (j < B.bits.length && B.bits[j] === '1') j++; const long = B.guards && o.text && B.guards.has(i); const inAd = ad && i >= ad.start; const top = inAd ? adTop : 0; s += `<rect x="${q + i * m}" y="${m + top}" width="${(j - i) * m}" height="${barH + (long || (inAd && o.text) ? fs * 0.6 : 0) - top}" fill="${o.fg}"/>`; i = j; }
      else i++;
    }
    if (o.text) {
      const ty = m + barH + fs;
      if (ad) for (const [d, x] of ad.texts) s += `<text x="${q + x * m}" y="${m + fs - 1}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="${fs}" text-anchor="middle" fill="${o.fg}">${d}</text>`;
      if (B.texts) for (const [d, x] of B.texts) s += `<text x="${q + x * m}" y="${ty}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="${fs}" text-anchor="middle" fill="${o.fg}">${d}</text>`;
      else s += `<text x="${q + B.bits.length * m / 2}" y="${ty}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="${fs}" text-anchor="middle" fill="${o.fg}">${H.esc(B.text)}</text>`;
    }
    return s + '</svg>';
  }
  const BC_TYPES = {
    code128: { name: 'Code 128 (letters, numbers, symbols)', def: 'MAGIC-2026', make: (t) => code128(t), help: 'Any plain ASCII text. The check character is worked out automatically, and the code sets (A, B, C) are chosen to make the shortest barcode.' },
    gs1128: { name: 'GS1-128 (shipping labels, with AIs)', def: '(01)09506000134352(17)261231(10)LOT42', make: t => gs1128(t), help: 'Type fields as (AI)data, e.g. (01) GTIN, (17) expiry YYMMDD, (10) batch, (21) serial. FNC1 separators are added for you.' },
    ean13: { name: 'EAN-13 (retail, worldwide)', def: '400638133393', addon: true, make: (t, o) => withAddon(ean13(t), o.addon), help: 'Type 12 digits and the 13th (check digit) is added, or type all 13 to have it checked. Optional 2- or 5-digit add-on (magazines, book prices).' },
    upca: { name: 'UPC-A (retail, US/Canada)', def: '03600029145', addon: true, make: (t, o) => withAddon(upca(t), o.addon), help: 'Type 11 digits and the 12th (check digit) is added, or type all 12 to have it checked. Optional 2- or 5-digit add-on.' },
    ean8: { name: 'EAN-8 (small packages)', def: '9638507', make: t => ean8(t), help: 'Type 7 digits and the check digit is added, or all 8 to check it.' },
    code39: { name: 'Code 39 (A–Z, 0–9, few symbols)', def: 'CLASS 7B', make: (t, o) => code39(t, o.c39check), help: 'Capital letters, digits, space and - . $ / + %. Lowercase becomes uppercase.' },
  };
  async function svgToPng(svg) {
    const img = await H.loadImage(URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
    const { c, ctx } = H.canvas(img.naturalWidth, img.naturalHeight); ctx.drawImage(img, 0, 0); URL.revokeObjectURL(img.src);
    return H.toBlob(c);
  }
  function barcodeTool(root, type0, lock) {
    const typeSel = H.select(Object.entries(BC_TYPES).map(([k, t]) => [k, t.name]), type0);
    const data = H.input({ value: BC_TYPES[type0].def, class: 'mm-input mm-mono' });
    const mod = H.num({ value: 3, min: 1, max: 10, step: 1 }), height = H.num({ value: 110, min: 20, max: 600, step: 10 });
    const fg = H.color('#000000'), bg = H.color('#ffffff'), showText = H.check('Show the numbers / text', true), c39 = H.check('Add mod-43 check character', false);
    const addon = H.input({ value: '', placeholder: 'e.g. 12 or 51234', class: 'mm-input mm-mono', inputmode: 'numeric', maxlength: 6, style: 'max-width:150px' }), addonF = H.field('Add-on (2 or 5 digits, optional)', addon);
    const help = el('p', { class: 'mm-muted', style: 'margin:0' }), preview = el('div', { class: 'ut-qrbox' }), msg = el('div'), facts = el('div');
    let svg = '', value = '';
    const opts = () => ({ mod: Math.max(1, Math.min(10, +mod.value || 3)), height: Math.max(20, Math.min(600, +height.value || 110)), fg: fg.value, bg: bg.value, text: showText.input.checked, c39check: c39.input.checked, addon: addon.value });
    const run = () => {
      msg.innerHTML = ''; facts.innerHTML = ''; const T = BC_TYPES[typeSel.value]; help.textContent = T.help; c39.style.display = typeSel.value === 'code39' ? '' : 'none'; addonF.style.display = T.addon ? '' : 'none';
      try {
        const o = opts(), B = T.make(data.value.trim(), o);
        svg = barcodeSVG(B, o); value = B.value || data.value.trim();
        preview.innerHTML = svg; const sv = preview.querySelector('svg'); sv.style.maxWidth = '100%'; sv.style.height = 'auto';
        if (B.warnMsg) msg.append(H.note('⚠️ ' + B.warnMsg, 'warn'));
        else if (B.value && !B.fields && data.value.replace(/[\s-]/g, '').length === B.value.split(' ')[0].length) msg.append(H.note('✅ Check digit is correct.', 'ok'));
        const is128 = /128/.test(typeSel.value);
        facts.append(stats([['Encoded', B.value || B.text.replace(/^\*|\*$/g, '')], ['Check ' + (is128 ? 'value' : 'digit'), B.check ?? 'none'], ['Width (modules)', B.bits.length], ...(B.symbols ? [['Symbols (shortest)', B.symbols]] : [])]));
        if (B.fields) facts.append(H.table(['AI', 'Meaning', 'Data'], B.fields.map(f => ['(' + f.ai + ')', f.name, f.data])));
      } catch (e) { svg = ''; preview.innerHTML = ''; msg.append(H.note(e.message, 'warn')); }
    };
    typeSel.onchange = () => { data.value = BC_TYPES[typeSel.value].def; run(); };
    [data, addon, mod, height, fg, bg, showText.input, c39.input].forEach(x => { x.addEventListener('input', run); x.addEventListener('change', run); });
    const base = () => `barcode-${typeSel.value}-${(value || 'code').replace(/[^\w-]+/g, '_').slice(0, 40)}`;
    root.append(card(lock ? null : H.field('Barcode type', typeSel), H.row(el('div', { style: 'flex:1;min-width:220px' }, H.field(lock ? (type0 === 'ean13' ? 'EAN-13 number' : 'UPC-A number') : 'Data', data)), addonF), help,
      H.row(H.field('Bar width (px per module)', mod), H.field('Bar height (px)', height), H.field('Bars', fg), H.field('Background', bg), showText, c39)),
    card(preview, msg, facts, btns(H.btn('Download SVG', () => svg ? H.download(svg, base() + '.svg', 'image/svg+xml') : H.toast('Fix the data first', 'err'), 'primary'), H.btn('Download PNG', b => H.busy(b.currentTarget, async () => { if (!svg) throw new Error('Fix the data first'); H.download(await svgToPng(svg), base() + '.png'); }), 'teal'), H.btn('Copy SVG code', () => svg && H.copy(svg)))),
    H.note('Real retail barcodes need numbers assigned by GS1. Made-up numbers are fine for practice, labels and school projects.'));
    run();
  }
  MM.tool('barcode-generator', root => barcodeTool(root, 'code128', false));
  MM.tool('ean-barcode', root => barcodeTool(root, 'ean13', true));
  MM.tool('upc-barcode', root => barcodeTool(root, 'upca', true));
  MM.barcodeTest = { code128, ean13, upca, ean8, code39, gs1Check, gs1128, withAddon, addonBits, barcodeSVG };

  /* ================= RANDOM TOOLS (crypto.getRandomValues) ================= */
  MM.tool('random-number', root => {
    const out = el('div', { class: 'ut-res' });
    let last = [];
    const ctx = form(root, {
      fields: [{ k: 'min', label: 'From', v: 1 }, { k: 'max', label: 'To', v: 100 }, { k: 'n', label: 'How many', v: 1, min: 1, max: 10000, step: 1 }, { k: 'dec', label: 'Decimal places', v: 0, min: 0, max: 10, step: 1 }, '|',
        { k: 'uniq', label: 'No repeats', type: 'check', v: true }, { k: 'sort', label: 'Sort them', type: 'check', v: false }],
      extra: [btns(H.btn('🎲 Generate', () => gen(), 'primary'), H.copyBtn(() => last.join('\n'), 'Copy all'), H.downloadBtn(() => last.join('\n'), 'random-numbers.txt', 'Download .txt', 'text/plain'))],
      compute: () => null,
    });
    const gen = () => {
      const v = ctx.values(); out.innerHTML = '';
      try {
        fin(v.min, 'From'); fin(v.max, 'To'); need(v.max >= v.min, '"To" must be bigger than "From".');
        const n = Math.round(v.n || 1); need(n >= 1 && n <= 10000, 'Pick between 1 and 10,000 numbers.');
        const dec = Math.max(0, Math.min(10, Math.round(v.dec || 0))), p = 10 ** dec;
        const lo = Math.ceil(v.min * p), hi = Math.floor(v.max * p), span = hi - lo + 1;
        need(span >= 1, 'There are no numbers in that range with those decimal places.');
        if (v.uniq) need(n <= span, `Only ${span.toLocaleString()} different numbers fit in that range.`);
        let ints;
        if (v.uniq) {
          if (span <= 200000 && n > span / 4) { const all = Array.from({ length: span }, (_, i) => lo + i); ints = shuffle(all).slice(0, n); }
          else { const s = new Set(); while (s.size < n) s.add(lo + rnd(span)); ints = [...s]; }
        } else ints = Array.from({ length: n }, () => lo + rnd(span));
        if (v.sort) ints.sort((a, b) => a - b);
        last = ints.map(x => (x / p).toFixed(dec));
        if (n === 1) out.append(el('div', { class: 'ut-hero ut-roll', style: 'font-size:clamp(48px,14vw,110px)' }, last[0]));
        else out.append(el('pre', { class: 'mm-out', style: 'font-size:18px' }, last.join(n <= 200 ? ', ' : '\n')), stats([['Count', n], ['Sum', fmt(last.reduce((a, x) => a + +x, 0))], ['Smallest', fmt(Math.min(...last.map(Number)))], ['Largest', fmt(Math.max(...last.map(Number)))]]));
      } catch (e) { out.append(H.note(e.message, 'warn')); }
    };
    root.append(out, H.note('Uses your browser\'s cryptographic random generator with no modulo bias, so every number is equally likely.'));
    gen();
  });

  const hsl2rgb = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0), f(8), f(4)].map(x => Math.round(x * 255)); };
  const rgb2hex = rgb => '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
  const rgb2hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let hh = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; } return [Math.round(hh), Math.round(s * 100), Math.round(l * 100)]; };
  MM.tool('random-color', root => {
    const mode = H.select([['any', 'Any color'], ['pastel', 'Pastel'], ['vivid', 'Vivid'], ['dark', 'Dark'], ['light', 'Light'], ['gray', 'Grays'], ['harmony', 'Matching palette']], 'any');
    const count = H.num({ value: 8, min: 1, max: 60, step: 1 });
    const grid = el('div', { class: 'ut-swatches' }); let cur = [];
    const one = (m, baseH) => {
      const H0 = rnd(360);
      if (m === 'any') return [rnd(256), rnd(256), rnd(256)];
      if (m === 'pastel') return hsl2rgb(H0, 55 + rnd(30), 78 + rnd(10));
      if (m === 'vivid') return hsl2rgb(H0, 85 + rnd(15), 48 + rnd(10));
      if (m === 'dark') return hsl2rgb(H0, 40 + rnd(50), 15 + rnd(18));
      if (m === 'light') return hsl2rgb(H0, 30 + rnd(60), 82 + rnd(12));
      if (m === 'gray') { const g = rnd(256); return [g, g, g]; }
      return hsl2rgb((baseH + [0, 30, 150, 180, 210, 330][rnd(6)] + rnd(16) - 8 + 360) % 360, 55 + rnd(35), 35 + rnd(40));
    };
    const draw = () => {
      grid.innerHTML = '';
      cur.forEach(rgb => {
        const hex = rgb2hex(rgb), [hh, s, l] = rgb2hsl(rgb), lines = [hex.toUpperCase(), `rgb(${rgb.join(', ')})`, `hsl(${hh}, ${s}%, ${l}%)`];
        grid.append(el('div', { class: 'ut-sw' }, el('div', { style: { background: hex }, title: 'Click to copy ' + hex, onclick: () => H.copy(hex.toUpperCase()) }), lines.map(t => el('p', { title: 'Copy', onclick: () => H.copy(t) }, t))));
      });
    };
    const gen = () => { const n = Math.max(1, Math.min(60, Math.round(+count.value || 8))), bh = rnd(360); cur = Array.from({ length: n }, () => one(mode.value, bh)); draw(); };
    const css = () => ':root {\n' + cur.map((c, i) => `  --color-${i + 1}: ${rgb2hex(c)};`).join('\n') + '\n}';
    mode.onchange = gen;
    root.append(card(H.row(H.field('Style', mode), H.field('How many', count), btns(H.btn('🎨 New colors', gen, 'primary'), H.copyBtn(() => cur.map(rgb2hex).join(', '), 'Copy HEX list'), H.copyBtn(css, 'Copy as CSS'))), el('p', { class: 'mm-muted', style: 'margin:0' }, 'Click a swatch or any code to copy it. Press Space for a new set.')), grid);
    const onKey = e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); gen(); } };
    document.addEventListener('keydown', onKey);
    gen();
    return () => document.removeEventListener('keydown', onKey);
  });

  /* own name lists: a mix of cultures, all common given names and surnames */
  const NAMES_F = 'Amara Ava Aisha Beatriz Camila Chloe Dalia Elena Emma Esperanza Fatima Freya Grace Hana Imani Isla Jasmine Keiko Leila Lucia Maya Mei Nadia Naomi Olivia Priya Quinn Rosa Sakura Sofia Talia Uma Valentina Wren Ximena Yara Zara Ingrid Noor Anaya Lena Mila Zoe Harper Ruby Ines Sienna Thandi Adaeze Kalani'.split(' ');
  const NAMES_M = 'Aarav Adrian Ahmed Ben Carlos Daniel Diego Elijah Emeka Felix Gabriel Hiro Ibrahim Isaac Jamal Javier Kai Kenji Leo Liam Lucas Malik Mateo Noah Omar Oscar Pablo Rafael Ravi Samuel Santiago Theo Tomas Umar Victor Wei Xavier Yusuf Zane Arjun Finn Hugo Jonah Kofi Luca Marcus Nikolai Owen Rowan Tariq'.split(' ');
  const NAMES_N = 'Alex Avery Bailey Blake Cameron Casey Charlie Dakota Drew Eden Emerson Finley Harley Hayden Jordan Jules Kendall Logan Morgan Parker Peyton Reese Riley River Robin Rowan Sage Sam Skyler Taylor'.split(' ');
  const SURN = 'Adams Ahmed Alvarez Anderson Bauer Bennett Brooks Castillo Chen Cohen Costa Davies Diaz Dubois Edwards Evans Fernandez Fischer Garcia Gonzalez Gupta Hall Hansen Harris Hernandez Ito Jackson Jensen Johnson Kaur Khan Kim Kowalski Kumar Larsen Lee Lopez Martin Martinez Mensah Miller Moreau Morris Murphy Nakamura Nguyen Novak Okafor Olsen Ortiz Owusu Park Patel Perez Petrov Quinn Ramirez Reyes Rossi Russo Santos Sato Schmidt Silva Singh Smith Sullivan Suzuki Tanaka Taylor Thompson Torres Tran Walker Wang Weber Williams Wilson Wong Yamamoto Young Zhang'.split(' ');
  const ADJ = 'brave bright calm clever cosmic crispy dizzy eager fancy fuzzy gentle golden happy jolly lucky mellow mighty misty nimble noble quick quiet rapid shiny silly sleepy snappy sparkly speedy sunny swift tiny witty zesty'.split(' ');
  const NOUN = 'badger comet dragon falcon fox gecko koala lemur lynx meteor moose narwhal otter owl panda pixel puffin quasar raven rocket robin sloth sparrow tiger toucan turtle unicorn walrus wizard wombat yeti'.split(' ');
  MM.tool('random-name', root => {
    const out = el('div', { class: 'ut-res' }); let last = [];
    const ctx = form(root, {
      fields: [{ k: 'what', label: 'Make', type: 'select', opts: [['full', 'Full names'], ['first', 'First names'], ['last', 'Last names'], ['user', 'Usernames'], ['email', 'Test emails (example.com)'], ['handle', 'Fun gamer tags']], v: 'full' },
        { k: 'g', label: 'First names', type: 'select', opts: [['any', 'Any'], ['f', 'Feminine'], ['m', 'Masculine'], ['n', 'Gender-neutral']], v: 'any', show: v => ['full', 'first', 'user', 'email'].includes(v.what) },
        { k: 'n', label: 'How many', v: 10, min: 1, max: 1000, step: 1 }, { k: 'mid', label: 'Add a middle initial', type: 'check', v: false, show: v => v.what === 'full' }],
      extra: [btns(H.btn('✨ Generate', () => gen(), 'primary'), H.copyBtn(() => last.join('\n'), 'Copy all'), H.downloadBtn(() => 'name\n' + last.map(x => /[",]/.test(x) ? `"${x}"` : x).join('\n'), 'random-names.csv', 'Download CSV', 'text/csv'))],
      compute: () => null,
    });
    const gen = () => {
      const v = ctx.values(), n = Math.max(1, Math.min(1000, Math.round(v.n || 10)));
      const firstPool = v.g === 'f' ? NAMES_F : v.g === 'm' ? NAMES_M : v.g === 'n' ? NAMES_N : [...NAMES_F, ...NAMES_M, ...NAMES_N];
      const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const make = () => {
        const f = pickOne(firstPool), l = pickOne(SURN);
        switch (v.what) {
          case 'first': return f;
          case 'last': return l;
          case 'user': return pickOne([() => slug(f) + '_' + slug(l), () => slug(f[0] + l) + (rnd(90) + 10), () => slug(f) + '.' + slug(l) + rnd(10), () => slug(l) + slug(f[0]) + (1990 + rnd(36))])();
          case 'email': return pickOne([slug(f) + '.' + slug(l), slug(f[0] + l), slug(f) + rnd(100)]) + '@example.com';
          case 'handle': return pickOne(ADJ)[0].toUpperCase() + pickOne(ADJ).slice(1) + pickOne(NOUN)[0].toUpperCase() + pickOne(NOUN).slice(1) + (rnd(3) ? rnd(1000) : '');
          default: return v.mid ? `${f} ${'ABCDEFGHJKLMNPRSTW'[rnd(18)]}. ${l}` : `${f} ${l}`;
        }
      };
      const set = new Set(); let guard = 0; while (set.size < n && guard++ < n * 30) set.add(make());
      last = [...set]; out.innerHTML = '';
      out.append(el('div', { class: 'mm-tools', style: 'grid-template-columns:repeat(auto-fill,minmax(190px,1fr))' }, last.map(x => el('button', { type: 'button', class: 'mm-btn', style: 'text-align:left', title: 'Copy', onclick: () => H.copy(x) }, x))));
      if (set.size < n) out.append(H.note(`Only ${set.size} different results were possible with these settings.`, 'warn'));
    };
    root.append(out, H.note('Names are mixed randomly from built-in lists, so any match with a real person is a coincidence. Emails use example.com, which can never receive mail.'));
    gen();
  });

  MM.tool('random-picker', root => {
    const ta = H.textarea({ rows: 8, value: store.get('picker', 'Ana\nBen\nChloe\nDev\nElla\nFinn\nGia\nHugo') });
    const n = H.num({ value: 1, min: 1, step: 1 }), remove = H.check('Remove winners from the list', false);
    const show = el('div', { class: 'ut-pick' }, '🎯'), out = el('div', { class: 'ut-res' });
    let spinning = 0;
    const items = () => ta.value.split('\n').map(s => s.trim()).filter(Boolean);
    const pick = () => {
      const list = items(); if (!list.length) return H.toast('Add some names or items first', 'err');
      const k = Math.max(1, Math.min(list.length, Math.round(+n.value || 1)));
      const winners = shuffle(list).slice(0, k);
      clearInterval(spinning); let t = 0; out.innerHTML = '';
      spinning = setInterval(() => {
        show.textContent = pickOne(list); t++;
        if (t > 16) {
          clearInterval(spinning); spinning = 0; show.textContent = k === 1 ? '🎉 ' + winners[0] : '🎉 ' + winners.length + ' picked';
          show.classList.remove('ut-roll'); void show.offsetWidth; show.classList.add('ut-roll');
          if (k > 1) out.append(el('ol', { style: 'font:600 18px var(--display)' }, winners.map(w => el('li', null, w))));
          out.append(btns(H.copyBtn(winners.join('\n'), 'Copy result')));
          if (remove.input.checked) { const left = list.slice(); winners.forEach(w => left.splice(left.indexOf(w), 1)); ta.value = left.join('\n'); store.set('picker', ta.value); }
        }
      }, 60 + t * 3);
    };
    const shuf = () => { const s = shuffle(items()); out.innerHTML = ''; out.append(sec('Shuffled order', el('ol', { style: 'font:600 17px var(--display);margin:0' }, s.map(w => el('li', null, w))), btns(H.copyBtn(s.join('\n'), 'Copy list'), H.btn('Put shuffled order in the box', () => { ta.value = s.join('\n'); }, 'small')))); };
    const teams = () => { const s = shuffle(items()), k = Math.max(2, Math.round(+n.value || 2)); const T = Array.from({ length: k }, () => []); s.forEach((x, i) => T[i % k].push(x)); out.innerHTML = ''; out.append(el('div', { class: 'mm-grid2', style: 'grid-template-columns:repeat(auto-fill,minmax(180px,1fr))' }, T.map((t, i) => sec('Team ' + (i + 1), el('ul', { style: 'margin:0' }, t.map(x => el('li', null, x)))))), btns(H.copyBtn(T.map((t, i) => `Team ${i + 1}: ${t.join(', ')}`).join('\n'), 'Copy teams'))); };
    ta.addEventListener('input', H.debounce(() => store.set('picker', ta.value), 300));
    root.append(H.grid(card(H.field('One name or item per line', ta), H.row(H.field('How many to pick (or teams)', n), remove)), card(show, btns(H.btn('🎯 Pick', pick, 'primary'), H.btn('🔀 Shuffle all', shuf, 'teal'), H.btn('👥 Make teams', teams)), out)));
    return () => clearInterval(spinning);
  });

  /* ---- dice ---- */
  const DIE_COLORS = { 4: '#fb695f', 6: '#fffdf6', 8: '#02bbb0', 10: '#7a3fd6', 12: '#e0a800', 20: '#c2185b', 100: '#1565c0' };
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dieEl(sides, val) {
    if (sides === 6) { const d = el('div', { class: 'ut-die ut-d6 ut-roll', title: 'd6: ' + val }); for (let i = 0; i < 9; i++) d.append(el('i', { class: PIPS[val].includes(i) ? 'on' : '' })); return d; }
    const shapes = { 4: '38,4 72,68 4,68', 8: '38,2 74,38 38,74 2,38', 10: '38,2 74,30 38,74 2,30', 12: '38,2 72,26 60,70 16,70 4,26', 20: '38,2 72,20 72,56 38,74 4,56 4,20', 100: '38,2 72,20 72,56 38,74 4,56 4,20' };
    const col = DIE_COLORS[sides] || '#7a3fd6', ty = sides === 4 ? 56 : 46;
    const svg = `<svg viewBox="0 0 76 76"><polygon points="${shapes[sides] || shapes[20]}" fill="${col}" stroke="#1f0341" stroke-width="3" stroke-linejoin="round"/>${sides === 20 ? '<polygon points="38,14 60,50 16,50" fill="none" stroke="#1f0341" stroke-opacity=".35" stroke-width="2"/>' : ''}<text x="38" y="${ty}" text-anchor="middle" font-family="Fredoka,system-ui,sans-serif" font-weight="700" font-size="${String(val).length > 2 ? 18 : 24}" fill="#fff" stroke="#1f0341" stroke-width="1">${val}</text></svg>`;
    return el('div', { class: 'ut-die ut-roll', title: `d${sides}: ${val}`, html: svg });
  }
  MM.tool('dice-roller', root => {
    const sides = H.select([['4', 'd4'], ['6', 'd6'], ['8', 'd8'], ['10', 'd10'], ['12', 'd12'], ['20', 'd20'], ['100', 'd100 (percentile)']], '6');
    const count = H.num({ value: 2, min: 1, max: 30, step: 1 }), modi = H.num({ value: 0, step: 1 }), notation = H.input({ placeholder: 'or type dice like 3d6+2, 1d20, 4d6' });
    const tray = el('div', { class: 'ut-dice' }), total = el('div', { class: 'ut-hero' }), hist = el('div', { class: 'mm-muted', style: 'font-size:14px' });
    const log = [];
    const roll = () => {
      let groups = [], mod = 0;
      const nt = notation.value.trim().toLowerCase().replace(/\s/g, '');
      if (nt) {
        const re = /([+-])?(\d*)d(\d+|%)|([+-])(\d+)/g; let m, ok = false, rest = nt;
        while ((m = re.exec(nt))) { ok = true; if (m[3]) { const c = Math.min(50, +(m[2] || 1)), s = m[3] === '%' ? 100 : +m[3]; if (s < 2 || s > 1000) return H.toast('Dice need 2 to 1000 sides', 'err'); groups.push({ c, s, neg: m[1] === '-' }); } else mod += (m[4] === '-' ? -1 : 1) * +m[5]; }
        rest = nt.replace(re, '');
        if (!ok || rest) return H.toast('Write dice like 2d6+3 or 1d20', 'err');
      } else groups = [{ c: Math.max(1, Math.min(30, Math.round(+count.value || 1))), s: +sides.value }], mod = Math.round(+modi.value || 0);
      tray.innerHTML = ''; let sum = mod; const parts = [];
      groups.forEach(g => { const vals = Array.from({ length: g.c }, () => 1 + rnd(g.s)); vals.forEach(v => tray.append(dieEl(g.s, v))); const s = vals.reduce((a, b) => a + b, 0); sum += g.neg ? -s : s; parts.push(`${g.neg ? '−' : ''}${g.c}d${g.s} [${vals.join(', ')}]`); });
      const desc = parts.join(' ') + (mod ? ` ${mod > 0 ? '+' : '−'} ${Math.abs(mod)}` : '');
      total.innerHTML = ''; total.append(String(sum), el('small', null, desc));
      log.unshift(`${sum}  ←  ${desc}`); hist.textContent = log.slice(0, 8).join('\n'); hist.style.whiteSpace = 'pre-line';
    };
    const coin = el('div', { class: 'ut-coin' }, el('div', null, 'HEADS'), el('div', { class: 't' }, 'TAILS'));
    const coinRes = el('div', { class: 'ut-hero', style: 'font-size:26px' }, 'Flip me!'); let rot = 0, heads = 0, tails = 0;
    let flipping = false;
    const flip = () => {
      if (flipping) return; flipping = true;
      const h = rnd(2) === 0, showingHeads = (rot / 180) % 2 === 0;
      rot += 1800 + (showingHeads !== h ? 180 : 0); coin.style.transform = `rotateY(${rot}deg)`; coinRes.textContent = '…';
      setTimeout(() => { flipping = false; if (h) heads++; else tails++; coinRes.innerHTML = ''; coinRes.append(h ? '🙂 Heads' : '🦅 Tails', el('small', null, `Heads ${heads} · Tails ${tails}`)); }, 1250);
    };
    root.append(H.grid(
      card(el('h3', { class: 'mm-h3', style: 'margin:0' }, '🎲 Dice'), H.row(H.field('Dice', sides), H.field('How many', count), H.field('Add / subtract', modi)), H.field('Dice notation (optional)', notation), btns(H.btn('Roll!', roll, 'primary')), tray, total, hist),
      card(el('h3', { class: 'mm-h3', style: 'margin:0' }, '🪙 Coin flip'), el('div', { class: 'ut-wrap' }, coin), coinRes, btns(H.btn('Flip the coin', flip, 'teal')))));
    notation.addEventListener('keydown', e => { if (e.key === 'Enter') roll(); });
    roll();
  });

  /* ================= NUMBERS: bases, Roman numerals, words ================= */
  const DIG = '0123456789abcdefghijklmnopqrstuvwxyz';
  function parseBase(s, b) {
    s = s.trim().toLowerCase().replace(/[\s_,]/g, ''); let neg = false;
    if (s.startsWith('-')) { neg = true; s = s.slice(1); }
    if (b === 16) s = s.replace(/^0x/, ''); if (b === 2) s = s.replace(/^0b/, ''); if (b === 8) s = s.replace(/^0o/, '');
    if (!s) return null;
    let v = 0n; const B = BigInt(b);
    for (const ch of s) { const d = DIG.indexOf(ch); if (d < 0 || d >= b) throw new Error(`"${ch}" is not a digit in base ${b}`); v = v * B + BigInt(d); }
    return neg ? -v : v;
  }
  const groupStr = (s, n, sep = ' ') => { const neg = s.startsWith('-'); if (neg) s = s.slice(1); const r = s.replace(new RegExp(`\\B(?=(.{${n}})+(?!.))`, 'g'), sep); return (neg ? '-' : '') + r; };
  MM.tool('number-base-converter', root => form(root, {
    fields: [{ k: 'x', label: 'Number', type: 'text', v: '255', wide: true }, '|', { k: 'b', label: 'It is written in', type: 'select', opts: [['10', 'Decimal (base 10)'], ['2', 'Binary (base 2)'], ['8', 'Octal (base 8)'], ['16', 'Hexadecimal (base 16)'], ['c', 'Other base…']], v: '10' },
      { k: 'cb', label: 'Its base (2–36)', v: 36, min: 2, max: 36, step: 1, show: v => v.b === 'c' }, { k: 'to', label: 'Also show base', v: 5, min: 2, max: 36, step: 1 }, { k: 'grp', label: 'Group digits', type: 'check', v: true }, { k: 'up', label: 'Uppercase letters', type: 'check', v: true }],
    compute: v => {
      const b = v.b === 'c' ? Math.round(v.cb) : +v.b; need(b >= 2 && b <= 36, 'Bases go from 2 to 36.');
      const n = parseBase(v.x, b); need(n != null, 'Type a number.');
      const cvt = (bb, g) => { let s = n.toString(bb); if (v.up) s = s.toUpperCase(); return v.grp && g ? groupStr(s, g) : s; };
      const to = Math.max(2, Math.min(36, Math.round(v.to || 5)));
      const bits = n < 0n ? (-n).toString(2).length : n.toString(2).length;
      return [kv([['Decimal (10)', v.grp ? groupStr(n.toString(10), 3, ',') : n.toString(10)], ['Binary (2)', cvt(2, 4)], ['Octal (8)', cvt(8, 3)], ['Hexadecimal (16)', cvt(16, 2)], ['Base 32', cvt(32)], ['Base 36', cvt(36)], [`Base ${to}`, cvt(to)]]),
        stats([['Bits needed', n === 0n ? 1 : bits], ['Bytes', Math.ceil((n === 0n ? 1 : bits) / 8)], ['Decimal digits', n.toString().replace('-', '').length]]),
        n >= 0n && n < 2n ** 64n ? el('p', { class: 'mm-muted' }, `As 0x${n.toString(16).toUpperCase()} in code, or 0b${n.toString(2)}.`) : null];
    },
  }));

  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const toRoman = n => { let s = '', parts = []; for (const [v, r] of ROM) while (n >= v) { s += r; n -= v; parts.push([r, v]); } return { s, parts }; };
  const fromRoman = s => { s = s.toUpperCase().trim(); if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s) || !s) return null; let n = 0, i = 0; for (const [v, r] of ROM) while (s.startsWith(r, i)) { n += v; i += r.length; } return n; };
  MM.tool('roman-numerals', root => {
    const num = H.input({ value: new Date().getFullYear(), inputmode: 'numeric', class: 'mm-input ut-display', style: 'text-align:center' });
    const rom = H.input({ class: 'mm-input ut-display', style: 'text-align:center;text-transform:uppercase' });
    const out = el('div', { class: 'ut-res' });
    const show = (n, r, parts) => { out.innerHTML = ''; out.append(sec('How it is built', el('div', { class: 'ut-btns' }, parts.map(([a, b]) => el('span', { class: 'ut-pill', style: 'font-size:16px' }, `${a} = ${b}`))), btns(H.copyBtn(r, 'Copy numeral'), H.copyBtn(String(n), 'Copy number')))); };
    const fromNum = () => { const n = pnum(num.value); out.innerHTML = ''; if (!Number.isInteger(n) || n < 1 || n > 3999) { rom.value = ''; out.append(H.note('Roman numerals here go from 1 to 3999 (there is no zero).', 'warn')); return; } const { s, parts } = toRoman(n); rom.value = s; show(n, s, parts); };
    const fromRom = () => { const n = fromRoman(rom.value); out.innerHTML = ''; if (n == null) { num.value = ''; if (rom.value.trim()) out.append(H.note('That is not a valid Roman numeral. Letters are M D C L X V I, largest first, e.g. MCMXCIV.', 'warn')); return; } num.value = n; show(n, rom.value.toUpperCase(), toRoman(n).parts); };
    num.addEventListener('input', fromNum); rom.addEventListener('input', fromRom);
    root.append(card(H.grid(H.field('Number (1–3999)', num), H.field('Roman numeral', rom)), el('p', { class: 'mm-muted', style: 'margin:0' }, 'Type in either box; the other one updates.')), out,
      sec('Cheat sheet', H.table(['Symbol', 'Value'], [['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000], ['IV, IX', '4, 9 (one less)'], ['XL, XC', '40, 90'], ['CD, CM', '400, 900']])));
    fromNum();
  });

  /* ---- number to words ---- */
  const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion', 'vigintillion'];
  function w100(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w1000(n, and) { const hh = Math.floor(n / 100), r = n % 100; const p = []; if (hh) p.push(ONES[hh] + ' hundred'); if (r) p.push((hh && and ? 'and ' : '') + w100(r)); return p.join(' '); }
  /** integer (BigInt >= 0) to words */
  function intWords(n, style = 'intl', and = false) {
    if (n === 0n) return 'zero';
    if (style === 'indian') {
      const parts = [];
      const crore = n / 10000000n, rest = n % 10000000n;
      if (crore) parts.push(intWords(crore, 'indian', and) + ' crore');
      const lakh = rest / 100000n, th = rest % 100000n / 1000n, low = Number(rest % 1000n);
      if (lakh) parts.push(w100(Number(lakh)) + ' lakh');
      if (th) parts.push(w100(Number(th)) + ' thousand');
      if (low) parts.push((and && parts.length && low < 100 ? 'and ' : '') + w1000(low, and));
      return parts.join(' ');
    }
    const groups = []; let x = n; while (x > 0n) { groups.push(Number(x % 1000n)); x /= 1000n; }
    if (groups.length > SCALES.length) throw new Error('That number is too large to name (over 66 digits).');
    const parts = [];
    for (let i = groups.length - 1; i >= 0; i--) { const g = groups[i]; if (!g) continue; parts.push((and && i === 0 && g < 100 && parts.length ? 'and ' : '') + w1000(g, and) + (SCALES[i] ? ' ' + SCALES[i] : '')); }
    return parts.join(' ');
  }
  const ordinalize = w => w.replace(/(\w+)$/, m => ({ one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' }[m] || (m.endsWith('y') ? m.slice(0, -1) + 'ieth' : m + 'th')));
  const applyCase = (s, c) => c === 'upper' ? s.toUpperCase() : c === 'title' ? s.replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(And|Only)\b/g, x => c === 'title' && x === 'And' ? 'and' : x) : c === 'sentence' ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const groupIndian = s => { const [i, d] = s.split('.'); const last = i.slice(-3), rest = i.slice(0, -3); return (rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' : '') + last + (d !== undefined ? '.' + d : ''); };
  const groupIntl = s => { const [i, d] = s.split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d !== undefined ? '.' + d : ''); };
  function parseDecimalStr(raw) {
    const s = String(raw).trim().replace(/[,\s_]/g, '');
    const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(s); if (!m || (!m[2] && !m[3])) return null;
    return { neg: m[1] === '-', int: BigInt(m[2] || '0'), frac: m[3] || '' };
  }
  MM.tool('number-to-words', root => form(root, {
    fields: [{ k: 'x', label: 'Number', type: 'text', v: '1234567.89', wide: true }, '|', { k: 'style', label: 'Number system', type: 'select', opts: [['intl', 'International (thousand, million, billion)'], ['indian', 'Indian (thousand, lakh, crore)']], v: 'intl' },
      { k: 'and', label: 'Use "and" (one hundred and five)', type: 'check', v: false }, { k: 'ord', label: 'Ordinal (first, second…)', type: 'check', v: false }, { k: 'case', label: 'Letters', type: 'select', opts: [['lower', 'lowercase'], ['sentence', 'Sentence case'], ['title', 'Title Case'], ['upper', 'UPPERCASE']], v: 'sentence' }],
    compute: v => {
      const p = parseDecimalStr(v.x); need(p, 'Type a number like 42 or 1,250.75.');
      need(p.int.toString().length <= 66, 'Numbers up to 66 digits are supported.');
      let w = intWords(p.int, v.style, v.and);
      if (v.ord) { need(!p.frac || /^0*$/.test(p.frac), 'Ordinals only work for whole numbers.'); w = ordinalize(w); }
      else if (p.frac && !/^0*$/.test(p.frac)) w += ' point ' + [...p.frac.replace(/0+$/, '')].map(d => ONES[+d]).join(' ');
      if (p.neg && (p.int || /[1-9]/.test(p.frac))) w = 'minus ' + w;
      w = applyCase(w, v.case);
      const digits = (p.neg ? '-' : '') + (v.style === 'indian' ? groupIndian : groupIntl)(p.int.toString() + (p.frac ? '.' + p.frac : ''));
      return [el('div', { class: 'ut-words' }, w), btns(H.copyBtn(w)), stats([['Written with digits', digits], ['Words', w.split(/[\s-]+/).length]])];
    },
  }));

  const CUR_WORDS = {
    USD: ['dollar', 'dollars', 'cent', 'cents', 100], EUR: ['euro', 'euros', 'cent', 'cents', 100], GBP: ['pound', 'pounds', 'penny', 'pence', 100], INR: ['rupee', 'rupees', 'paisa', 'paise', 100],
    CAD: ['Canadian dollar', 'Canadian dollars', 'cent', 'cents', 100], AUD: ['Australian dollar', 'Australian dollars', 'cent', 'cents', 100], NZD: ['New Zealand dollar', 'New Zealand dollars', 'cent', 'cents', 100],
    SGD: ['Singapore dollar', 'Singapore dollars', 'cent', 'cents', 100], ZAR: ['rand', 'rand', 'cent', 'cents', 100], NGN: ['naira', 'naira', 'kobo', 'kobo', 100], PHP: ['peso', 'pesos', 'centavo', 'centavos', 100],
    MXN: ['peso', 'pesos', 'centavo', 'centavos', 100], AED: ['dirham', 'dirhams', 'fils', 'fils', 100], CHF: ['franc', 'francs', 'centime', 'centimes', 100], JPY: ['yen', 'yen', '', '', 1], CNY: ['yuan', 'yuan', 'fen', 'fen', 100], BRL: ['real', 'reais', 'centavo', 'centavos', 100],
  };
  MM.tool('amount-in-words', root => form(root, {
    fields: [{ k: 'x', label: 'Amount', type: 'text', v: '12500.75' }, { k: 'cur', label: 'Currency', type: 'select', opts: Object.keys(CUR_WORDS).map(k => [k, `${k} · ${CUR_WORDS[k][1]}`]), v: 'USD' },
      { k: 'style', label: 'Number system', type: 'select', opts: [['auto', 'Automatic (Indian for rupees)'], ['intl', 'International (million)'], ['indian', 'Indian (lakh, crore)']], v: 'auto' }, '|',
      { k: 'fmt', label: 'Cents written as', type: 'select', opts: [['words', 'Words (and forty-five cents)'], ['frac', 'Cheque style (and 45/100)']], v: 'words' }, { k: 'only', label: 'End with "only"', type: 'check', v: true }, { k: 'case', label: 'Letters', type: 'select', opts: [['title', 'Title Case'], ['sentence', 'Sentence case'], ['upper', 'UPPERCASE'], ['lower', 'lowercase']], v: 'title' },
      { k: 'payee', label: 'Pay to (for the preview)', type: 'text', v: 'Lincoln High School PTA' }],
    compute: v => {
      const p = parseDecimalStr(v.x); need(p, 'Type an amount like 1250.50.'); need(!p.neg, 'Cheque amounts cannot be negative.');
      need(p.int.toString().length <= 40, 'That amount is too large.');
      const [one, many, cOne, cMany, minor] = CUR_WORDS[v.cur];
      const style = v.style === 'auto' ? (v.cur === 'INR' ? 'indian' : 'intl') : v.style;
      let major = p.int, cents = 0;
      if (minor > 1) { const f = (p.frac + '000').slice(0, 3); cents = Math.round(+f / 10); if (cents === 100) { major += 1n; cents = 0; } }
      else if (p.frac && +('0.' + p.frac) >= 0.5) major += 1n;
      let w;
      if (v.fmt === 'frac') w = `${intWords(major, style)} and ${pad(cents)}/100 ${many}`;
      else { w = `${intWords(major, style)} ${major === 1n ? one : many}`; if (cents) w += ` and ${intWords(BigInt(cents), style)} ${cents === 1 ? cOne : cMany}`; }
      if (v.only) w += ' only';
      w = applyCase(w, v.case);
      const numStr = (style === 'indian' ? groupIndian : groupIntl)(major.toString()) + (minor > 1 ? '.' + pad(cents) : '');
      const sym = (moneyFmt(v.cur)(0).match(/^[^\d\s]+/) || [''])[0];
      const cheque = el('div', { class: 'ut-cheque' },
        el('div', { style: 'display:flex;justify-content:space-between;gap:10px;font-weight:700;margin-bottom:10px' }, el('span', null, '🏦 Practice cheque'), el('span', null, 'Date: ' + new Date().toLocaleDateString())),
        el('div', { style: 'display:flex;gap:10px;align-items:flex-end;margin-bottom:8px' }, el('span', { style: 'white-space:nowrap' }, 'Pay to'), el('div', { class: 'ln', style: 'flex:1' }, v.payee), el('span', { class: 'amt' }, sym + ' ' + numStr)),
        el('div', { style: 'display:flex;gap:10px;align-items:flex-end' }, el('span', { style: 'white-space:nowrap' }, 'The sum of'), el('div', { class: 'ln', style: 'flex:1' }, w)),
        el('div', { style: 'text-align:right;margin-top:22px;font-style:italic;opacity:.7' }, '________________  Signature'));
      return [el('div', { class: 'ut-words' }, w), btns(H.copyBtn(w), H.copyBtn(numStr, 'Copy figure')), cheque,
        minor === 1 && p.frac ? H.note('This currency has no smaller unit, so the amount was rounded to a whole number.') : null,
        p.frac.length > 2 && minor > 1 ? H.note('Rounded to two decimal places.') : null];
    },
  }));

  /* ================= TIMERS ================= */
  const clockTxt = (ms, cs = true) => {
    const t = Math.max(0, ms), hh = Math.floor(t / 3600000), mm = Math.floor(t % 3600000 / 60000), ss = Math.floor(t % 60000 / 1000), c = Math.floor(t % 1000 / 10);
    return (hh ? hh + ':' + pad(mm) : pad(mm)) + ':' + pad(ss) + (cs ? '.' + pad(c) : '');
  };
  const isTyping = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
  function ring(frac, label, sub, color = 'var(--teal)') {
    const r = 120, C = 2 * Math.PI * r;
    return `<svg class="ut-ring" viewBox="0 0 280 280"><circle cx="140" cy="140" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="18"/><circle cx="140" cy="140" r="${r}" fill="none" stroke="${color}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - Math.max(0, Math.min(1, frac)))}" transform="rotate(-90 140 140)"/><text x="140" y="${sub ? 146 : 156}" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="${label.length > 7 ? 44 : 52}" fill="currentColor">${label}</text>${sub ? `<text x="140" y="186" text-anchor="middle" font-family="Fredoka,system-ui,sans-serif" font-size="18" fill="currentColor" opacity=".7">${H.esc(sub)}</text>` : ''}</svg>`;
  }

  MM.tool('stopwatch', root => {
    let start = 0, acc = 0, running = false, raf = 0, laps = [], alerted = false;
    const oldTitle = document.title, bp = beeper(), notify = notifier('stopwatch');
    // optional target: beep + notification when the stopwatch reaches it
    const target = H.input({ placeholder: 'e.g. 5:00 or 90 (seconds)', value: store.get('sw-target', ''), style: 'max-width:190px' });
    const targetMs = () => { const v = target.value.trim(); if (!v) return 0; const p = v.split(':').map(Number); if (p.some(x => !isFinite(x) || x < 0)) return 0; return (p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0]) * 1000; };
    const checkTarget = () => {
      const t = targetMs(); if (!t || alerted || !running || elapsed() < t) return;
      alerted = true; bp.alarm(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
      notify.fire('⏱ Stopwatch reached ' + clockTxt(t, false), 'Your target time is up.');
      H.toast('⏱ Target reached: ' + clockTxt(t, false));
    };
    const bg = bgClock(() => { if (running && document.hidden) { document.title = '⏱ ' + clockTxt(elapsed(), false); checkTarget(); } }, checkTarget);
    const armBg = () => { const t = targetMs(); if (running) { bg.every(1000); if (t && !alerted) bg.at(Date.now() + Math.max(0, t - elapsed())); } else bg.stop(); };
    target.addEventListener('input', () => { store.set('sw-target', target.value); alerted = alerted && targetMs() > 0 && targetMs() <= elapsed(); armBg(); });
    const big = el('div', { class: 'ut-big', style: 'font-size:clamp(44px,12vw,96px)' }, '00:00.00');
    const lapBox = el('div');
    const elapsed = () => acc + (running ? performance.now() - start : 0);
    const frame = () => { const e = elapsed(); big.textContent = clockTxt(e); if (running) { document.title = '⏱ ' + clockTxt(e, false); checkTarget(); raf = requestAnimationFrame(frame); } };
    const startStop = () => { bp.unlock(); if (running) { acc += performance.now() - start; running = false; cancelAnimationFrame(raf); frame(); document.title = '⏸ ' + clockTxt(acc, false); } else { start = performance.now(); running = true; frame(); } armBg(); paint(); };
    const lap = () => { if (!running && !acc) return; const e = elapsed(), prev = laps.length ? laps[laps.length - 1].total : 0; laps.push({ total: e, lap: e - prev }); drawLaps(); };
    const reset = () => { running = false; alerted = false; bg.stop(); cancelAnimationFrame(raf); acc = 0; laps = []; big.textContent = clockTxt(0); document.title = oldTitle; drawLaps(); paint(); };
    const drawLaps = () => {
      lapBox.innerHTML = ''; if (!laps.length) return;
      const ls = laps.map(l => l.lap), best = Math.min(...ls), worst = Math.max(...ls);
      const t = H.table(['Lap', 'Lap time', 'Total'], laps.map((l, i) => [i + 1, clockTxt(l.lap), clockTxt(l.total)]).reverse());
      t.querySelector('table').classList.add('ut-laps');
      if (laps.length > 1) t.querySelectorAll('tbody tr').forEach((tr, i) => { const L = laps[laps.length - 1 - i].lap; if (L === best) tr.classList.add('best'); else if (L === worst) tr.classList.add('worst'); });
      lapBox.append(sec(`Laps (${laps.length})`, btns(H.copyBtn(() => laps.map((l, i) => `Lap ${i + 1}\t${clockTxt(l.lap)}\t${clockTxt(l.total)}`).join('\n'), 'Copy laps'), H.downloadBtn(() => toCSV(['Lap', 'Lap time', 'Total'], laps.map((l, i) => [i + 1, clockTxt(l.lap), clockTxt(l.total)])), 'stopwatch-laps.csv', 'Download CSV', 'text/csv')), t));
    };
    const bStart = H.btn('Start', startStop, 'primary'), bLap = H.btn('Lap', lap, 'teal'), bReset = H.btn('Reset', reset, 'danger');
    const paint = () => { bStart.textContent = running ? 'Stop' : acc ? 'Resume' : 'Start'; bLap.disabled = !running; };
    [bStart, bLap, bReset].forEach(b => (b.style.cssText = 'min-width:110px;font-size:18px;padding:12px 18px'));
    const onKey = e => { if (isTyping(e) || e.ctrlKey || e.metaKey) return; if (e.code === 'Space') { e.preventDefault(); startStop(); } else if (e.key === 'l' || e.key === 'L') lap(); else if (e.key === 'r' || e.key === 'R') reset(); };
    document.addEventListener('keydown', onKey);
    root.append(card(big, el('div', { class: 'ut-btns', style: 'justify-content:center' }, bStart, bLap, bReset), el('p', { class: 'mm-muted', style: 'text-align:center;margin:0' }, 'Keys: Space = start/stop · L = lap · R = reset. Keeps time even if you switch tabs.')),
      card(H.row(H.field('Alert me at (optional)', target, 'Beeps once the stopwatch reaches this time.')), notify.el), lapBox);
    paint();
    return () => { cancelAnimationFrame(raf); bg.close(); bp.close(); document.removeEventListener('keydown', onKey); document.title = oldTitle; };
  });

  MM.tool('timer', root => {
    const bp = beeper(), oldTitle = document.title, notify = notifier('timer');
    const bg = bgClock(() => { if (running && document.hidden) tick(); }, () => { if (running) tick(); });
    let total = store.get('timer-last', 5 * 60e3), endAt = 0, left = total, running = false, iv = 0, ringing = 0;
    const hIn = H.num({ value: Math.floor(total / 3600e3), min: 0, max: 99, step: 1 }), mIn = H.num({ value: Math.floor(total % 3600e3 / 60e3), min: 0, max: 59, step: 1 }), sIn = H.num({ value: Math.floor(total % 60e3 / 1e3), min: 0, max: 59, step: 1 });
    const label = H.input({ placeholder: 'What is this timer for? (optional)', value: store.get('timer-label', '') });
    const face = el('div', { style: 'color:var(--ink)' }), status = el('div', { class: 'mm-muted', style: 'text-align:center;font-weight:700;min-height:22px' });
    const sound = H.check('Sound', true);
    const readInputs = () => Math.max(0, ((+hIn.value || 0) * 3600 + (+mIn.value || 0) * 60 + (+sIn.value || 0)) * 1000);
    const draw = () => { face.innerHTML = ring(total ? left / total : 0, clockTxt(Math.ceil(left / 1000) * 1000, false), label.value || (running ? 'running' : left === total ? 'ready' : 'paused'), left <= 10000 && running ? 'var(--coral)' : 'var(--teal)'); };
    const tick = () => {
      left = Math.max(0, endAt - Date.now()); draw();
      document.title = (left ? '⏳ ' : '🔔 ') + clockTxt(Math.ceil(left / 1000) * 1000, false) + (label.value ? ' · ' + label.value : '');
      if (!left) { clearInterval(iv); iv = 0; running = false; bg.stop(); status.textContent = '🔔 Time is up!'; paint(); alarm(); notify.fire('⏰ Time is up!', (label.value ? label.value + ' · ' : '') + clockTxt(total, false) + ' timer finished'); }
    };
    const alarm = () => { let n = 0; const go = () => { if (sound.input.checked) bp.alarm(); if (++n >= 6) stopAlarm(); }; go(); ringing = setInterval(go, 1500); stopBtn.hidden = false; if (navigator.vibrate) navigator.vibrate([300, 150, 300]); };
    const stopAlarm = () => { clearInterval(ringing); ringing = 0; stopBtn.hidden = true; };
    const startPause = () => {
      bp.unlock(); stopAlarm();
      if (running) { clearInterval(iv); iv = 0; running = false; bg.stop(); left = Math.max(0, endAt - Date.now()); status.textContent = 'Paused'; document.title = '⏸ ' + clockTxt(left, false); }
      else {
        if (!left || left === total) { total = readInputs(); left = total; if (!total) return H.toast('Set a time first', 'err'); store.set('timer-last', total); }
        endAt = Date.now() + left; running = true; status.textContent = ''; iv = setInterval(tick, 200); bg.at(endAt); bg.every(1000); tick();
      }
      paint(); draw();
    };
    const reset = () => { clearInterval(iv); iv = 0; running = false; bg.stop(); stopAlarm(); total = readInputs(); left = total; status.textContent = ''; document.title = oldTitle; paint(); draw(); };
    const preset = m => { hIn.value = Math.floor(m / 60); mIn.value = m % 60; sIn.value = 0; reset(); };
    const bStart = H.btn('Start', startPause, 'primary'), bReset = H.btn('Reset', reset, 'danger'), stopBtn = H.btn('🔕 Stop alarm', stopAlarm, 'teal'); stopBtn.hidden = true;
    const add = H.btn('+1 min', () => { if (running) { endAt += 60e3; total += 60e3; bg.at(endAt); tick(); } else if (left && left !== total) { left += 60e3; total += 60e3; draw(); } else { const t = readInputs() + 60e3; hIn.value = Math.floor(t / 3600e3); mIn.value = Math.floor(t % 3600e3 / 60e3); sIn.value = Math.floor(t % 60e3 / 1e3); reset(); } }, 'small');
    const paint = () => { bStart.textContent = running ? 'Pause' : left && left !== total ? 'Resume' : 'Start'; [hIn, mIn, sIn].forEach(i => (i.disabled = running)); };
    [hIn, mIn, sIn].forEach(i => i.addEventListener('input', () => { if (!running) { total = readInputs(); left = total; draw(); } }));
    label.addEventListener('input', () => { store.set('timer-label', label.value); draw(); });
    [bStart, bReset, stopBtn].forEach(b => (b.style.cssText += ';min-width:110px;font-size:18px;padding:12px 18px'));
    const onKey = e => { if (isTyping(e) || e.ctrlKey || e.metaKey) return; if (e.code === 'Space') { e.preventDefault(); startPause(); } else if (e.key === 'r' || e.key === 'R') reset(); };
    document.addEventListener('keydown', onKey);
    root.append(H.grid(card(face, status, el('div', { class: 'ut-btns', style: 'justify-content:center' }, bStart, bReset, stopBtn, add)),
      card(H.row(H.field('Hours', hIn), H.field('Minutes', mIn), H.field('Seconds', sIn)), H.field('Label', label), el('div', { class: 'ut-btns' }, el('span', { class: 'mm-muted' }, 'Quick:'), [1, 2, 3, 5, 10, 15, 20, 30, 45, 60].map(m => H.btn(m < 60 ? m + ' min' : '1 hour', () => preset(m), 'small'))), sound, notify.el,
        el('p', { class: 'mm-muted', style: 'margin:0' }, 'Space = start/pause, R = reset. The tab title shows the time left, and the alarm beeps when it ends. Keep this tab open.'))));
    reset();
    return () => { clearInterval(iv); bg.close(); stopAlarm(); bp.close(); document.removeEventListener('keydown', onKey); document.title = oldTitle; };
  });

  MM.tool('pomodoro-timer', root => {
    const bp = beeper(), oldTitle = document.title, notify = notifier('pomodoro');
    const bg = bgClock(() => { if (running && document.hidden) tick(); }, () => { if (running) tick(); });
    const cfg = store.get('pomo', { focus: 25, short: 5, long: 15, every: 4, auto: false, sound: true });
    const MODES = { focus: ['🍅 Focus', 'var(--coral)'], short: ['☕ Short break', 'var(--teal)'], long: ['🌴 Long break', 'var(--purple-l)'] };
    let mode = 'focus', left = cfg.focus * 60e3, endAt = 0, running = false, iv = 0, done = store.get('pomo-done-' + today(), 0), round = 0;
    const face = el('div', { style: 'color:var(--ink)' }), info = el('div', { class: 'mm-muted', style: 'text-align:center;font-weight:700' });
    const task = H.input({ placeholder: 'What are you working on?', value: store.get('pomo-task', '') });
    const dur = () => cfg[mode] * 60e3;
    const tabs = el('div', { class: 'ut-tabs', style: 'justify-content:center' });
    const draw = () => {
      face.innerHTML = ring(left / dur(), clockTxt(Math.ceil(left / 1000) * 1000, false), MODES[mode][0], MODES[mode][1]);
      info.textContent = `Round ${round % cfg.every + 1} of ${cfg.every} · ${done} focus session${done === 1 ? '' : 's'} done today` + (task.value ? ` · ${task.value}` : '');
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
      bStart.textContent = running ? 'Pause' : left < dur() ? 'Resume' : 'Start';
    };
    const setMode = (m, autostart) => { clearInterval(iv); iv = 0; running = false; bg.stop(); mode = m; left = dur(); if (autostart) start(); else { document.title = oldTitle; draw(); } };
    const finish = () => {
      clearInterval(iv); iv = 0; running = false; bg.stop();
      if (cfg.sound) bp.chime();
      notify.fire(mode === 'focus' ? '🍅 Focus round done!' : '☕ Break is over', mode === 'focus' ? 'Time for a break' + (task.value ? ' from: ' + task.value : '') + '.' : 'Ready to focus again?' + (cfg.auto ? ' The next round has started.' : ''));
      if (mode === 'focus') { done++; round++; store.set('pomo-done-' + today(), done); H.toast('🍅 Focus round done! Time for a break.'); setMode(round % cfg.every === 0 ? 'long' : 'short', cfg.auto); }
      else { H.toast('Break over. Ready to focus?'); setMode('focus', cfg.auto); }
    };
    const tick = () => { left = Math.max(0, endAt - Date.now()); document.title = `${clockTxt(Math.ceil(left / 1000) * 1000, false)} ${mode === 'focus' ? '🍅' : '☕'} ${MODES[mode][0].slice(2)}`; draw(); if (!left) finish(); };
    const start = () => { bp.unlock(); endAt = Date.now() + left; running = true; iv = setInterval(tick, 250); bg.at(endAt); bg.every(1000); tick(); };
    const toggle = () => { if (running) { clearInterval(iv); iv = 0; running = false; bg.stop(); left = Math.max(0, endAt - Date.now()); document.title = '⏸ ' + clockTxt(left, false); draw(); } else start(); };
    const bStart = H.btn('Start', toggle, 'primary'), bSkip = H.btn('Skip ⏭', () => { left = 0; endAt = Date.now(); if (!running) { running = true; } tick(); }), bReset = H.btn('Reset', () => setMode(mode), 'danger');
    [bStart, bSkip, bReset].forEach(b => (b.style.cssText = 'min-width:100px;font-size:18px;padding:12px 18px'));
    Object.entries(MODES).forEach(([m, [l]]) => { const b = H.btn(l, () => setMode(m), 'small'); b.dataset.m = m; tabs.append(b); });
    const num = (k, lab, max) => { const i = H.num({ value: cfg[k], min: 1, max, step: 1 }); i.addEventListener('change', () => { const v = Math.round(+i.value); if (v >= 1 && v <= max) { cfg[k] = v; store.set('pomo', cfg); if (!running && k === mode) { left = dur(); } draw(); } else i.value = cfg[k]; }); return H.field(lab, i); };
    const auto = H.check('Start the next round automatically', cfg.auto), snd = H.check('Play a chime', cfg.sound);
    auto.input.onchange = () => { cfg.auto = auto.input.checked; store.set('pomo', cfg); };
    snd.input.onchange = () => { cfg.sound = snd.input.checked; store.set('pomo', cfg); };
    task.addEventListener('input', () => { store.set('pomo-task', task.value); draw(); });
    const onKey = e => { if (isTyping(e) || e.ctrlKey || e.metaKey) return; if (e.code === 'Space') { e.preventDefault(); toggle(); } };
    document.addEventListener('keydown', onKey);
    root.append(H.grid(card(tabs, face, info, el('div', { class: 'ut-btns', style: 'justify-content:center' }, bStart, bSkip, bReset)),
      card(H.field('Task', task), H.row(num('focus', 'Focus (min)', 180), num('short', 'Short break (min)', 60), num('long', 'Long break (min)', 120), num('every', 'Long break after', 12)), auto, snd, notify.el, btns(H.btn('Test sound', () => bp.chime(), 'small'), H.btn('Reset today\'s count', () => { done = 0; round = 0; store.set('pomo-done-' + today(), 0); draw(); }, 'small')),
        el('p', { class: 'mm-muted', style: 'margin:0' }, 'Work in short focused rounds with breaks in between. Space = start/pause. Keep this tab open; the title shows the time left.'))));
    draw();
    return () => { clearInterval(iv); bg.close(); bp.close(); document.removeEventListener('keydown', onKey); document.title = oldTitle; };
  });

})();
