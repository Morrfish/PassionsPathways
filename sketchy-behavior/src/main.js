'use strict';
/* ================= shared helpers ================= */
const $ = s => document.querySelector(s), app = $('#app');
const Q = new URLSearchParams(location.search);
const SPEED = +Q.get('speed') || 1;            // ?speed=5 fast-forwards the timers (testing)
const PEER_OPTS = (() => {                      // ?server=host:port uses your own PeerJS server
  const s = Q.get('server'); if (!s) return {};
  const [host, port] = s.split(':'); return { host, port: +port || 443, path: '/', secure: !/^(localhost|127\.)/.test(host) };
})();
const PREFIX = 'sketchy-behavior-v1-';
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = rnd(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/^(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '');
const clean = (s, n = 60) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n).replace(BLEEP, () => pick(BLEEPED));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('sketchy.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('sketchy.' + k, JSON.stringify(v)); } catch {} } };
function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const k in props || {}) {
    const v = props[k];
    if (k === 'style') for (const s in v) s[0] === '-' ? e.style.setProperty(s, v[s]) : e.style[s] = v[s];
    else if (k in e) e[k] = v; else if (v != null) e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(x => x != null && x !== false));
  return e;
}
const svg = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstChild; };
const ART = {
  tomato: '<svg viewBox="0 0 40 40"><circle cx="20" cy="23" r="15" fill="#f2412e"/><ellipse cx="14" cy="17" rx="4" ry="2.5" fill="#fff" opacity=".5"/><path d="M20 12l-9-3 6 6-3 4 6-4 6 4-3-4 6-6z" fill="#3b8f1d"/></svg>',
  splat: '<svg viewBox="0 0 100 100"><g fill="#e0301e"><path d="M50 14c8 0 9 13 17 15s17-8 21-1-9 13-8 22 14 11 10 19-15 0-22 5-5 16-14 16-9-12-17-14-17 8-22 1 7-14 5-22-14-13-9-20 14 2 21-3 9-18 18-18z"/><path d="M36 70h7v18a3.500 3.500 0 0 1-7 0zM58 72h6v26a3 3 0 0 1-6 0z"/></g><g fill="#ffb59a"><circle cx="42" cy="42" r="4"/><circle cx="60" cy="48" r="3"/><circle cx="50" cy="60" r="4"/></g></svg>',
  heart: '<svg viewBox="0 0 40 40"><path d="M20 35C4 24 4 8 13 8c4 0 7 4 7 6 0-2 3-6 7-6 9 0 9 16-7 27z" fill="#ff5c93" stroke="#fff" stroke-width="2"/></svg>'
};
const INKS = ['#1d1a2b', '#f2412e', '#ff9a1f', '#ffd02f', '#58b531', '#2c5fe0', '#ff8fb8', '#9a5b2e'];
const TINTS = ['#f2412e', '#2c5fe0', '#e08a00', '#c93a86', '#4a9a26', '#7a4a2a', '#1d1a2b', '#0b7fb0', '#d1561c', '#5c6470'];
function magnets(text) {
  const c = ['#f2412e', '#ffd02f', '#2c5fe0', '#fff', '#58d02a', '#ff8fb8'];
  let i = 0; const m = h('h1.mag', { ariaLabel: text });
  for (const word of text.split(' ')) { const box = h('b'); m.append(box); for (const ch of word) box.append(h('span', { style: { color: c[i % 6], rotate: ((i * 47) % 19 - 9) + 'deg', translate: '0 ' + ((i++ * 31) % 11 - 5) / 60 + 'em' } }, ch)); }
  return m;
}
/* A drawing is {h:height, s:[{c:colour, w:width, p:[x,y,x,y...]}]} on a 1000-wide sheet. */
function paint(g, strokes, k, y0 = 0, frac = 1) {
  g.setTransform(k, 0, 0, k, 0, -y0 * k); g.lineCap = g.lineJoin = 'round';
  let left = frac >= 1 ? Infinity : frac * strokes.reduce((n, s) => n + s.p.length, 0);
  for (const s of strokes) {
    if (left <= 0) break;
    const p = s.p, n = Math.min(p.length, Math.ceil(left / 2) * 2); left -= p.length;
    g.strokeStyle = g.fillStyle = s.c; g.lineWidth = s.w; g.beginPath();
    if (n < 5) { g.moveTo(p[0], p[1]); g.lineTo(p[n - 2] + .1, p[n - 1]); }
    else { g.moveTo(p[0], p[1]); for (let i = 2; i < n - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); g.lineTo(p[n - 2], p[n - 1]); }
    g.stroke();
  }
}
/* rebuilds a drawing from what a phone sent, dropping anything malformed */
function safeDraw(d, hgt = 1000) {
  const out = { h: hgt, s: [] }; let n = 0;
  if (d && Array.isArray(d.s)) for (const s of d.s.slice(0, 1500)) {
    if (!s || !Array.isArray(s.p) || s.p.length < 2) continue;
    const p = s.p.slice(0, 12000).map(v => Math.max(-200, Math.min(2000, Math.round(+v) || 0))); if (p.length % 2) p.pop();
    if ((n += p.length) > 40000) break;
    out.s.push({ c: /^#[0-9a-f]{3,6}$/i.test(s.c) ? s.c : '#1d1a2b', w: Math.max(2, Math.min(120, +s.w || 12)), p });
  }
  return out;
}
function sheet(d, wpx, animSecs) {               // canvas showing a drawing; wpx is a number or a function
  const cv = h('canvas'); let frac = animSecs && !still ? 0 : 1;
  cv._draw = () => { const w = typeof wpx === 'function' ? wpx() : wpx, r = Math.min(devicePixelRatio || 1, 2), hh = (d?.h || 1000) / 1000; cv.width = w * r; cv.height = w * hh * r; cv.style.width = w + 'px'; cv.style.height = w * hh + 'px'; if (d) paint(cv.getContext('2d'), d.s, w * r / 1000, 0, frac); };
  cv._draw();
  if (!frac) { const t0 = performance.now(), go = t => { frac = Math.min(1, Math.max(0, (t - t0) / 1000 / animSecs * SPEED)); cv._draw(); if (frac < 1 && (cv.isConnected || t - t0 < 500)) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  return cv;
}
addEventListener('resize', () => { fitTV(); document.querySelectorAll('canvas').forEach(c => c._draw && c._draw()); });
let onTV = false;
function fitTV() { if (onTV) document.documentElement.style.fontSize = Math.min(innerWidth / 100, innerHeight / 56.25) + 'px'; }
const rem = n => () => n * Math.min(innerWidth / 100, innerHeight / 56.25);
async function stayAwake() { try { await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && (onTV || C.on)) stayAwake(); });

/* ================= front door ================= */
function door() {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const tv = h('button.btn' + (small ? '.plain' : ''), { onclick: hostStart }, 'This is the TV'), ph = h('button.btn' + (small ? '' : '.plain'), { onclick: () => joinForm() }, 'This is my phone');
  app.replaceChildren(h('div', { id: 'door' }, magnets('Sketchy Behavior'), h('p', null, 'Four drawing games for people who can\'t draw. Put this page on the big screen, then everyone joins on their own phone.'), h('div.pick', null, small ? [ph, tv] : [tv, ph])));
}

/* ================= PHONE ================= */
const C = { on: false, conn: null, peer: null, view: null, me: {}, pending: null, grab: null, left: 0, ammo: 'tomato' };
function joinForm(err) {
  C.on = false; clearInterval(C.beat);
  const code = h('input.fld.code', { id: 'code', maxLength: 4, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, value: (location.hash.slice(1).match(/^[a-z]{4}$/i) || [''])[0].toUpperCase() });
  const name = h('input.fld', { id: 'name', maxLength: 12, autocomplete: 'off', value: store.get('name') || '' });
  const form = h('form', { style: { display: 'grid', gap: '14px' }, onsubmit(e) {
    e.preventDefault();
    const c = code.value.toUpperCase().replace(/[^A-Z]/g, ''), n = name.value.trim();
    if (c.length !== 4) return joinErr('The code is the 4 letters on the TV.');
    if (!n) return joinErr('You need a name. Any name.');
    store.set('name', n); C.code = c; C.name = n; C.on = true; C.first = true; try { sessionStorage.setItem('sketchy.in', c); } catch {}
    let ids = store.get('ids') || {}; C.id = ids[c] || (ids = { [c]: Math.random().toString(36).slice(2, 12) })[c]; store.set('ids', ids);
    connect(); stayAwake();
  } }, h('label.lab', null, 'Room code', code), h('label.lab', null, 'Your name', name), h('div', { id: 'jerr' }), h('button.btn', { id: 'joinbtn' }, 'Get in here'));
  app.replaceChildren(h('div', { id: 'phone' }, h('main.mid', null, h('div', { style: { fontSize: '46px', textAlign: 'center' } }, magnets('Sketchy Behavior')), form)));
  if (err) joinErr(err);
  else { let was; try { was = sessionStorage.getItem('sketchy.in'); sessionStorage.removeItem('sketchy.in'); } catch {} if (was && was === code.value && name.value) form.requestSubmit(); }
}
function joinErr(t) { const e = $('#jerr'); if (e) e.replaceChildren(h('div.err', null, t)); const b = $('#joinbtn'); if (b) { b.disabled = false; b.textContent = 'Get in here'; } }
function connect() {
  const b = $('#joinbtn'); if (b) { b.disabled = true; b.textContent = 'Knocking…'; }
  try { C.peer?.destroy(); } catch {}
  C.conn = null; clearTimeout(C.retry); clearInterval(C.beat);
  const peer = C.peer = new Peer(PEER_OPTS), mine = () => C.peer === peer && C.on;
  const again = why => {
    if (!mine()) return;
    if (C.first) { C.on = false; peer.destroy(); return joinErr(why); }
    netBadge(true); clearTimeout(C.retry); C.retry = setTimeout(() => mine() && connect(), 2000);
  };
  const slow = setTimeout(() => again('Couldn\'t reach the TV. Check the code, and try the same Wi-Fi as the TV.'), 14000);
  peer.on('open', () => {
    const conn = peer.connect(PREFIX + C.code, { reliable: true }); C.conn = conn;
    conn.on('open', () => { clearTimeout(slow); C.heard = Date.now(); tell({ t: 'join', id: C.id, name: C.name, av: store.get('face') });
      C.beat = setInterval(() => { tell({ t: 'ping' }); if (Date.now() - C.heard > 11000) again(''); }, 3000); });
    conn.on('data', m => { C.heard = Date.now(); if (mine()) try { heard(JSON.parse(m)); } catch (e) { console.error(e); } });
    conn.on('close', () => again('The TV hung up.'));
  });
  peer.on('error', e => { clearTimeout(slow); again(e.type === 'peer-unavailable' ? 'No TV found with that code.' : 'Connection problem (' + e.type + '). Try again.'); });
}
function tell(m) { try { if (C.conn?.open) { C.conn.send(JSON.stringify(m)); return true; } } catch {} return false; }
function netBadge(on) { let b = $('#net'); if (on && !b) document.body.append(h('div.err', { id: 'net', style: { position: 'fixed', top: '8px', left: '50%', transform: 'translateX(-50%)', zIndex: 20 } }, 'Reconnecting to the TV…')); if (!on && b) b.remove(); }
function heard(m) {
  if (m.t === 'full') { C.on = false; C.peer.destroy(); return joinForm('That room is full (10 players).'); }
  if (m.t === 'bye') { C.on = false; C.peer.destroy(); return joinForm('You were removed from the room. Awkward.'); }
  if (m.t === 'grab') { if (C.view?.id === m.id && C.grab) submit(C.grab(), true); return; }
  if (m.t === 'time') { C.left = m.left; C.hold = m.hold; return; }
  if (m.t === 'bad') { C.pending = null; if (C.view?.id === m.id) { const e = $('#jerr'); e?.replaceChildren(h('div.err', null, m.msg)); document.querySelectorAll('#phone .btn').forEach(b => b.disabled = false); } return; }
  if (m.t !== 'view') return;
  netBadge(false); C.me = m.me; C.left = m.left; C.hold = m.hold;
  const same = C.view && m.v.id && C.view.id === m.v.id;
  if (same && C.pending) { tell({ t: 'in', id: C.view.id, a: C.pending.a }); return; }
  if (same) return;                              // keep whatever they were drawing or typing
  const changed = JSON.stringify([C.view, C.shown]) !== JSON.stringify([m.v, m.me]);
  C.view = m.v; C.shown = m.me; C.pending = null;
  if (C.first) { C.first = false; if (!store.get('face')) return faceEditor(); }
  if (!C.editing && changed) show();
}
function submit(a, auto) { if (C.pending || (a == null && !auto)) return; C.pending = { a }; tell({ t: 'in', id: C.view.id, a }); document.querySelectorAll('#phone .btn').forEach(b => b.disabled = true); }
setInterval(() => { if (C.hold) return; C.left = Math.max(0, C.left - .25 * SPEED); const c = $('#pclock'); if (c) { c.textContent = Math.ceil(C.left); c.classList.toggle('hot', C.left < 11); } }, 250);

function show() {
  const v = C.view, me = C.me; C.grab = null; document.querySelector('.sheet')?.remove();
  const main = h('main'), top = h('div.top', null, sheet(store.get('face'), 38), h('b', null, me.name || C.name), v.id && h('span.clock', { id: 'pclock' }, Math.ceil(C.left)), me.play && h('span', null, me.score + ' pts'), me.vip && me.play && h('button.tb', { style: { flex: 'none', padding: '0 12px' }, onclick: vipSheet }, 'Boss'));
  app.replaceChildren(h('div', { id: 'phone' }, top, main));
  ({ lobby: vLobby, wait: vWait, draw: vDraw, text: vText, pick: vPick })[v.k](main, v, me);
}
function vipSheet() {
  const close = () => s.remove(), go = a => () => { tell({ t: 'boss', a }); close(); };
  const s = h('div.sheet', { onclick: e => e.target === s && close() }, h('div', null, h('p.ask', null, 'You\'re the boss of this room'), h('button.btn.sun', { onclick: go('skip') }, 'Skip ahead'), h('button.btn.plain', { onclick: go('pause') }, C.hold ? 'Unpause' : 'Pause'), h('button.btn', { onclick: go('end') }, 'End this game'), h('button.link', { onclick: close }, 'Never mind')));
  document.body.append(s);
}
function vLobby(main, v, me) {
  if (me.vip) {
    main.append(h('p.ask', null, 'You\'re the boss. Pick a game.'), h('div.opts', null, v.games.map((g, i) => h('button.opt.g' + (i === v.sel ? '.on' : ''), { onclick: () => tell({ t: 'boss', a: 'sel', i }) }, h('b', null, g.name), g.tag))),
      h('div.row', null, h('button.btn.plain', { onclick: () => tell({ t: 'boss', a: 'bot' }) }, 'Add a bot'), h('button.btn.plain', { onclick: () => tell({ t: 'boss', a: 'nobot' }) }, 'No bots')),
    ); main.after(h('button.btn', { id: 'start', disabled: v.n < 3, onclick: () => tell({ t: 'boss', a: 'start' }) }, v.n < 3 ? 'Need ' + (3 - v.n) + ' more (people or bots)' : 'Everybody\'s in, start!'));
  } else main.append(h('div.card.big', { style: { fontSize: '26px', textAlign: 'center' } }, 'You\'re in! Look at the TV.'), h('p.ask', { style: { textAlign: 'center' } }, v.boss ? v.boss + ' picks the game.' : ''));
  main.append(h('div.row', null, h('button.btn.sun', { onclick: () => tell({ t: 'hop' }) }, 'Make me jump'), h('button.btn.plain', { onclick: faceEditor }, 'Redraw my face')));
  if (!me.vip) aimer(main);
}
function faceEditor() {
  C.editing = true;
  const p = makePad({ color: INKS[0] });
  app.replaceChildren(h('div', { id: 'phone' }, h('p.ask', null, 'Draw your face', h('small', null, 'It follows you around all night, so commit.')), h('main', null, p.box, p.tools), h('button.btn', { onclick() { const d = p.get(); if (d.s.length) { store.set('face', d); tell({ t: 'av', d }); } C.editing = false; show(); } }, 'That\'s me')));
  p.fit();
}
function vWait(main, v) {
  main.append(h('div.card', { style: { textAlign: 'center', fontSize: '21px', fontWeight: 700 } }, v.msg)); aimer(main);
}
function aimer(main) {
  const ammo = { tomato: svg(ART.tomato), heart: svg(ART.heart), ha: 'HA', boo: 'BOO' };
  const pad = h('div.aim', { onpointerdown(e) {
    const now = Date.now(); if (now - (C.shot || 0) < 350) return; C.shot = now;
    const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    tell({ t: 'throw', k: C.ammo, x: +x.toFixed(3), y: +y.toFixed(3) });
    const s = h('s', { style: { left: x * 100 + '%', top: y * 100 + '%' } }); pad.append(s); setTimeout(() => s.remove(), 500); navigator.vibrate?.(15);
  } }, h('span', { style: { pointerEvents: 'none' } }, 'This box is the TV.', h('br'), 'Tap it to throw things.'));
  const row = h('div.ammo', null, Object.entries(ammo).map(([k, x]) => h('button' + (k === C.ammo ? '.on' : ''), { ariaLabel: 'Throw ' + k, onclick(e) { C.ammo = k; row.querySelector('.on')?.classList.remove('on'); e.currentTarget.classList.add('on'); } }, x)));
  main.append(pad, row);
}
function makePad(o) {
  const H1 = o.h || 1000, y0 = o.y0 || 0, st = [], base = o.base?.s || [], peek = o.peek?.s;
  let color = o.color || INKS[0], size = 14, cur = null, pid = null, queued = false;
  const cv = h('canvas'), box = h('div.padbox', null, cv);
  const draw = () => { queued = false; const g = cv.getContext('2d'), k = cv.width / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    if (peek) { g.fillStyle = '#d9efec'; g.fillRect(0, 0, cv.width, -y0 * k); g.save(); g.beginPath(); g.rect(0, 0, cv.width, -y0 * k); g.clip(); paint(g, peek, k, y0 + H1); g.restore(); }
    paint(g, st, k, y0); paint(g, base, k, y0);
    if (o.neck) { g.setTransform(k, 0, 0, k, 0, -y0 * k); g.strokeStyle = '#1fa39c'; g.lineWidth = 6; g.setLineDash([14, 12]); g.beginPath(); for (const x of [390, 610]) { g.moveTo(x, H1 - 60); g.lineTo(x, H1); } g.stroke(); g.setLineDash([]); } };
  const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  cv._draw = () => { const b = box.getBoundingClientRect(), ratio = (H1 - y0) / 1000, w = Math.max(80, Math.min(b.width, (b.height - 6) / ratio)), r = Math.min(devicePixelRatio || 1, 2); cv.width = w * r; cv.height = w * ratio * r; cv.style.width = w + 'px'; cv.style.height = w * ratio + 'px'; draw(); };
  const add = e => { const r = cv.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * 1000), y = Math.round((e.clientY - r.top) / r.width * 1000 + y0), p = cur.p, n = p.length; if (n && Math.hypot(x - p[n - 2], y - p[n - 1]) < 5) return; p.push(Math.max(0, Math.min(1000, x)), Math.max(y0, Math.min(H1, y))); };
  cv.onpointerdown = e => { if (pid !== null) return; e.preventDefault(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} cur = { c: color, w: color === '#fffdf7' ? size * 2.5 : size, p: [] }; add(e); st.push(cur); redraw(); };
  cv.onpointermove = e => { if (e.pointerId !== pid || !cur) return; const ev = e.getCoalescedEvents?.() || []; (ev.length ? ev : [e]).forEach(add); redraw(); };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === pid) { pid = null; cur = null; } };
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  const sws = [...INKS, '#fffdf7'].map((c, i) => h('button.sw', { ariaLabel: i === 8 ? 'Eraser' : 'Colour ' + (i + 1), style: { background: i === 8 ? 'repeating-linear-gradient(45deg,#fff 0 6px,#ffc2d6 6px 12px)' : c }, onclick() { color = c; mark(); } }));
  const szs = [8, 14, 34].map(s => h('button.tb', { ariaLabel: 'Brush ' + s, onclick() { size = s; mark(); } }, h('span.dot', { style: { width: 6 + s / 2.2 + 'px', height: 6 + s / 2.2 + 'px' } })));
  const mark = () => { sws.forEach((b, i) => b.classList.toggle('on', [...INKS, '#fffdf7'][i] === color)); szs.forEach((b, i) => b.classList.toggle('on', [8, 14, 34][i] === size)); }; mark();
  const tools = h('div', { style: { display: 'grid', gap: '10px', flex: 'none', paddingTop: '4px' } }, h('div.tools', null, sws), h('div.tools', null, szs, h('button.tb', { onclick() { st.pop(); redraw(); } }, 'Undo'), h('button.tb', { onclick() { st.length = 0; redraw(); } }, 'Clear')));
  return { box, tools, fit: () => requestAnimationFrame(cv._draw), get: () => ({ h: H1, s: st.filter(s => s.p.length) }) };
}
function vDraw(main, v) {
  const p = makePad(v); C.grab = () => p.get();
  main.append(h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), p.box, p.tools, h('div', { id: 'jerr' }), h('button.btn', { onclick() { const d = p.get(); if (!d.s.length) return $('#jerr').replaceChildren(h('div.err', null, 'That\'s a blank page. Nice try.')); submit(d); } }, 'Hang it up'));
  p.fit();
}
function vText(main, v) {
  const f = v.fields.map((x, i) => h('input.fld', { id: 'f' + i, maxLength: x.max || 45, autocomplete: 'off', ariaLabel: x.label, enterKeyHint: 'done' }));
  C.grab = () => f.some(i => i.value.trim()) ? f.map(i => i.value) : null;
  main.append(h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), v.d && h('div', { style: { alignSelf: 'center', background: 'var(--paper)' } }, sheet(v.d, Math.min(innerWidth * .5, innerHeight * .3 / (v.d.h / 1000)))),
    h('form', { style: { display: 'grid', gap: '12px' }, onsubmit(e) { e.preventDefault(); if (f.some(i => !i.value.trim())) return $('#jerr').replaceChildren(h('div.err', null, 'Write something. Anything.')); f.forEach(i => i.blur()); submit(f.map(i => i.value)); } }, f.map((i, n) => h('label.lab', null, v.fields[n].label, i)), h('div', { id: 'jerr' }), h('button.btn', null, v.btn || 'Send it')));
}
function vPick(main, v) {
  main.append(h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), h('div.opts' + (v.opts[0]?.d ? '.pics' : ''), null, v.opts.map(o => h('button.opt', { onclick(e) { e.currentTarget.style.background = 'var(--sun)'; submit(o.i); } }, o.d && sheet(o.d, Math.min(140, innerWidth * .33) * Math.min(1, 1100 / o.d.h)), o.label))));
}

/* ================= TV SOUND ================= */
const S = { ac: null, mute: false, talk: true, tune: null };
function tone(f, t = 0, len = .15, type = 'square', vol = .12, to) {
  if (!S.ac || S.mute) return; const a = S.ac, o = a.createOscillator(), g = a.createGain(), at = a.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); o.connect(g).connect(a.destination); o.start(at); o.stop(at + len + .02);
}
const sfx = {
  pop: () => tone(300, 0, .12, 'sine', .25, 900), tick: () => tone(1100, 0, .04, 'square', .07), slap: () => tone(170, 0, .1, 'triangle', .4, 60),
  splat: () => { tone(420, 0, .18, 'sawtooth', .12, 50); tone(90, .05, .15, 'triangle', .3, 40); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .22)),
  bad: () => [311, 294, 277, 220].forEach((f, i) => tone(f, i * .28, i === 3 ? .9 : .26, 'sawtooth', .1, i === 3 ? 190 : f)), boing: () => tone(140, 0, .3, 'sine', .3, 520),
  roll: () => { for (let i = 0; i < 26; i++) tone(120 + i % 2 * 30, i * .045, .05, 'triangle', .1 + i * .006); }, win: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .3, 'square', .13))
};
function music(on) {
  clearInterval(S.tune); S.tune = null; if (!on) return;
  const bass = [98, 147, 98, 147, 131, 196, 110, 147], mel = [392, 0, 494, 440, 392, 0, 330, 0, 523, 494, 0, 392, 440, 0, 370, 0]; let i = 0;
  S.tune = setInterval(() => { if (H.paused || document.hidden) return; if (i % 2 === 0) tone(bass[(i / 2) % 8], 0, .2, 'triangle', .1); else tone(260, 0, .05, 'square', .015); const m = mel[(i + (i >> 4) * 5) % 16]; if (m) tone(m, 0, .11, 'square', .018); i++; }, 210);
}
function speak(t) { if (S.mute || !S.talk || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 1.02; u.pitch = .85; speechSynthesis.speak(u); } catch {} }

/* ================= TV: connections ================= */
const H = { players: [], seq: 0, wait: null, sel: 0, game: null, paused: false, code: '', used: {} };
const STOP = { stop: true }, now = () => Date.now();
const boss = () => H.players.find(p => !p.bot && p.on);
const active = () => H.players.filter(p => p.play);
function hostStart() {
  onTV = true; fitTV(); stayAwake();
  try { S.ac = new (window.AudioContext || window.webkitAudioContext)(); S.ac.resume(); } catch {}
  document.documentElement.requestFullscreen?.().catch(() => {});
  let c; try { c = sessionStorage.getItem('sketchy.room'); } catch {}
  H.code = c || newCode();
  const btn = (t, f) => h('button', { onclick: e => f(e.currentTarget) }, t);
  app.replaceChildren(h('div', { id: 'tv' }, h('div', { id: 'stage' }, h('div', { id: 'head' }), h('div', { id: 'timer', className: 'hide' }), h('div', { id: 'body' }), h('div', { id: 'who' })), h('div', { id: 'fx' }),
    h('div', { id: 'ctl' }, h('span', { id: 'gctl', className: 'hide', style: { display: 'flex', gap: '.6rem' } }, btn('Pause', togglePause), btn('Skip', skip), btn('End game', endGame)), btn('Sound on', b => { S.mute = !S.mute; if (S.mute) window.speechSynthesis?.cancel(); b.textContent = S.mute ? 'Sound off' : 'Sound on'; }), btn('Voice on', b => { S.talk = !S.talk; if (!S.talk) window.speechSynthesis?.cancel(); b.textContent = S.talk ? 'Voice on' : 'Voice off'; }), btn('Full screen', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()))));
  let idle; const wake = () => { $('#tv').classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => $('#tv').classList.add('idle'), 4000); };
  addEventListener('pointermove', wake); addEventListener('keydown', wake); wake();
  openRoom(0); lobby(); setInterval(tick, 100);
  addEventListener('beforeunload', e => { if (H.game) { e.preventDefault(); e.returnValue = ''; } });
}
const newCode = () => { const a = 'BDHJKLMPRSTVWZ', v = 'AEO'; return pick(a) + pick(v) + pick(a) + pick(a); };
function openRoom(tries) {
  try { sessionStorage.setItem('sketchy.room', H.code); } catch {}
  const peer = H.peer = new Peer(PREFIX + H.code, PEER_OPTS); H.net = 'Opening the room…';
  peer.on('open', () => { H.net = ''; if (!H.game) lobby(); });
  peer.on('connection', c => { let p = null;
    c.on('data', raw => { let m; try { m = JSON.parse(raw); } catch { return; } if (m.t === 'join') p = joined(c, m) || null; else if (p && p.conn === c) fromPhone(p, m); });
    const gone = () => { if (p && p.conn === c) offline(p); }; c.on('close', gone); c.on('error', gone); });
  peer.on('disconnected', () => { if (H.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch {} }, 1500); });
  peer.on('error', e => {
    if (e.type === 'unavailable-id') { peer.destroy(); if (tries > 3) H.code = newCode(); setTimeout(() => openRoom(tries + 1), tries > 3 ? 0 : 1500); if (!H.game) lobby(); }
    else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { H.net = 'Can\'t reach the internet. Retrying…'; if (!H.game) lobby(); if (peer.destroyed || !peer.id || !peer.open) { peer.destroy(); setTimeout(() => H.peer === peer && openRoom(0), 4000); } }
    else if (e.type === 'browser-incompatible') { H.net = 'This TV\'s browser can\'t host. Plug in a laptop instead.'; lobby(); }
  });
}
function offline(p) { if (!p.on) return; p.on = false; p.off = now(); who(); if (!H.game) lobby(); }
function joined(c, m) {
  let p = H.players.find(x => x.id === m.id);
  if (!p) {
    if (H.players.length >= 10) { const b = H.game ? null : H.players.findIndex(x => x.bot); if (b === null || b < 0) { c.send(JSON.stringify({ t: 'full' })); return; } H.players.splice(b, 1); }
    let name = clean(m.name, 12) || 'Mystery', n = 2; const base = name; while (H.players.some(x => x.name === name)) name = base.slice(0, 10) + ' ' + n++;
    p = { id: String(m.id), name, score: 0, stars: 0, color: tint() }; H.players.push(p); sfx.pop();
  }
  const old = p.conn; p.conn = c; p.on = true; p.seen = now(); if (old && old !== c) try { old.close(); } catch {}
  if (m.av) p.av = safeDraw(m.av);
  if (!H.game) lobby(); else { if (!p.view) p.view = waitView('A game is already going. You\'re in the next one. Until then, heckle.'); push(p); who(); }
  return p;
}
const tint = () => TINTS.find(t => !H.players.some(p => p.color === t)) || pick(TINTS);
const send = (p, m) => { if (!p.bot && p.on) try { p.conn.send(JSON.stringify(m)); } catch {} };
function push(p) { send(p, { t: 'view', v: p.view, left: H.wait?.left || 0, hold: H.paused, me: { name: p.name, score: p.score, vip: p === boss(), play: !!H.game } }); }
function setView(p, v) { p.view = v; if (p.bot) botPlay(p, v); else push(p); }
const waitView = msg => ({ k: 'wait', msg });
const allWait = msg => H.players.forEach(p => setView(p, waitView(msg)));
function fromPhone(p, m) {
  p.seen = now(); if (!p.on) { p.on = true; who(); }
  if (m.t === 'ping') return send(p, { t: 'pong' });
  if (m.t === 'in') return answer(p, m);
  if (m.t === 'throw') return splat(p, m);
  if (m.t === 'av') { p.av = safeDraw(m.d); if (H.game) who(); else lobby(); return; }
  if (m.t === 'hop') { if (H.game) return; const f = document.querySelector(`[data-p="${CSS.escape(p.id)}"]`); if (f) { f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); sfx.boing(); } return; }
  if (m.t === 'boss' && p === boss()) ({ sel: () => { if (!H.game && GAMES[m.i]) { H.sel = m.i; sfx.tick(); lobby(); } }, start: startGame, bot: addBot, nobot: () => { if (!H.game) { H.players = H.players.filter(x => !x.bot); lobby(); } }, skip, pause: togglePause, end: endGame })[m.a]?.();
}
function answer(p, m) {
  const w = H.wait; if (!w?.ask || w.id !== m.id || !w.list.includes(p) || w.res.has(p)) return;
  const v = p.view; let a = m.a;
  if (v.k === 'draw') a = safeDraw(a, v.h || 1000);
  else if (v.k === 'text') a = Array.isArray(a) ? v.fields.map((f, i) => clean(a[i], f.max || 45)) : null;
  else if (v.k === 'pick' && !v.opts.some(o => o.i === a)) a = null;
  const bad = a != null && !w.grab && w.opt.check?.(p, a); if (bad) return send(p, { t: 'bad', id: m.id, msg: bad });
  if (w.grab && a != null && w.opt.check?.(p, a)) a = null;
  if (a != null) w.res.set(p, a); else w.res.set(p, null);
  setView(p, waitView(pick(QUIPS))); if (!p.bot) sfx.pop(); who();
}

/* ================= TV: clock and flow ================= */
let lastTick = now(), lastSec = -1;
function tick() {
  const t = now(), dt = Math.min(2, (t - lastTick) / 1000) * SPEED; lastTick = t;
  for (const p of H.players) if (!p.bot && p.on && t - p.seen > 13000) offline(p);
  const w = H.wait; if (!w || H.paused) return;
  w.left -= w.grab ? dt / SPEED : dt;
  if (w.ask) {
    if (w.list.every(p => w.res.has(p) || (!p.on && t - p.off > 20000))) return w.ok();
    if (w.left <= 0) { if (w.grab) return w.ok(); w.grab = true; w.left = 2.5; w.list.forEach(p => !w.res.has(p) && send(p, { t: 'grab', id: w.id })); }
    const s = w.grab ? 0 : Math.ceil(w.left), el = $('#timer'); if (s !== lastSec) { lastSec = s; el.textContent = s; el.classList.toggle('hot', s <= 10); if (s <= 10 && s > 0) sfx.tick(); }
  } else if (w.left <= 0) w.ok();
}
function hold(w) { return new Promise((ok, no) => { if (H.stop) return no(STOP); H.wait = Object.assign(w, { ok: () => { H.wait = null; $('#timer').className = 'hide'; who(); ok(w.res); }, no: () => { H.wait = null; $('#timer').className = 'hide'; no(STOP); } }); }); }
const sleep = s => hold({ left: s });
function ask(list, mk, secs, opt = {}) {
  const id = 'q' + (++H.seq), w = { ask: true, id, list, res: new Map(), left: secs, opt }, pr = hold(w);
  if (!H.stop) { lastSec = -1; $('#timer').className = ''; $('#timer').textContent = Math.ceil(secs); H.players.forEach(p => setView(p, list.includes(p) ? { ...mk(p), id } : waitView(opt.idle || 'Nothing for you to do. Throw something.'))); who(); }
  return pr;
}
function skip() { if (H.wait && !H.paused) H.wait.left = 0; }
function togglePause() { if (!H.game) return; H.paused = !H.paused; $('.pause')?.remove(); if (H.paused) { $('#tv').append(h('div.pause', null, 'Snack break')); window.speechSynthesis?.cancel(); } H.players.forEach(p => send(p, { t: 'time', left: H.wait?.left || 0, hold: H.paused })); }
function endGame() { if (!H.game) return; if (H.paused) togglePause(); H.stop = true; H.wait?.no(); }
async function say(t, extra = 1) { speak(t); await sleep(1 + t.length * .065 + extra); }
async function startGame() {
  if (H.game || H.players.length < 3) return;
  H.players = H.players.filter(p => p.on || now() - p.off < 60000);
  if (H.players.length < 3) return lobby();
  const g = H.game = GAMES[H.sel]; H.stop = false; H.players.forEach(p => { p.score = 0; p.play = true; }); $('#gctl').classList.remove('hide'); $('#lob')?.remove(); music(false);
  try {
    head(''); allWait('Look at the TV for the rules.'); who(); sfx.win(); music(false);
    body(h('div.say', null, h('h1', null, g.name), h('ol', null, g.rules.map(r => h('li', null, r)))));
    speak(g.name + '. ' + g.rules.join(' ')); await sleep(13);
    await g.run(active()); await podium();
  } catch (e) { if (e !== STOP) console.error(e); }
  window.speechSynthesis?.cancel(); music(false); H.game = null; H.wait = null; H.stop = false; H.players.forEach(p => { p.play = false; p.view = null; }); $('#gctl').classList.add('hide'); $('#timer').className = 'hide'; lobby();
}

/* ================= TV: drawing the screen ================= */
function head(t, sub) { $('#head').replaceChildren(h('h2', null, t), sub ? h('p', null, sub) : ''); }
function body(...k) { $('#body').replaceChildren(...k.flat()); }
const MAGS = ['#f2412e', '#ffd02f', '#2c5fe0', '#58b531', '#ff7fae'];
function pap(d, w, o = {}) { const i = o.i ?? rnd(9); sfx.slap(); return h('div.pap', { style: { '--r': o.r ?? ((i * 37) % 7 - 3) * .8 + 'deg', '--m': MAGS[i % 5], animationDelay: (o.delay || 0) + 's', width: w + 1.4 + 'rem' } }, sheet(d, rem(w), o.anim), o.title && h('p', null, o.title, o.by && h('small', null, o.by))); }
function face(p, w) { return h('div.face' + (p.on ? '' : '.off'), { 'data-p': p.id, style: { '--c': p.color } }, sheet(p.av, rem(w)), h('span', null, p.name)); }
function who() {
  const el = $('#who'); if (!el) return; if (!H.game) return el.replaceChildren();
  const w = H.wait; el.replaceChildren(...active().map(p => { const f = face(p, 4); if (w?.ask && w.res.has(p)) f.classList.add('done'); if (w?.ask && !w.list.includes(p)) f.style.opacity = .5; return f; }));
}
function hang(items, o = {}) {                   // a wall of drawings: items = [{d,title,by}]
  const n = items.length, ratio = items[0].d.h / 1000, tall = ratio > 1.3, rows = n > 5 && !tall ? 2 : 1, cols = Math.ceil(n / rows), txt = o.text ? 5.4 : 0, gap = tall ? 1.1 : 2;
  const w = Math.min(90 / cols - 1.4 - gap, (34 / rows - txt - 2.6) / ratio);
  const els = items.map((x, i) => pap(x.d, w, { ...x, i, delay: i * .12 }));
  body(h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '1.8rem ' + gap + 'rem', justifyContent: 'center', width: Math.min(92, cols * (w + 1.5 + gap)) + 'rem' } }, els));
  if (w < 10) els.forEach(e => e.lastChild.style.fontSize = '1.25rem'); return els;
}
async function scores(title = 'The damage so far') {
  allWait('Check the scores on the TV.'); head(title); const ps = [...active()].sort((a, b) => b.score - a.score), top = Math.max(1, ps[0].score), hgt = Math.min(5, 34 / ps.length - .6);
  const bars = ps.map(p => h('div.bar', { style: { height: hgt + 'rem', '--c': p.color, '--w': '0%' } }, sheet(p.av, rem(hgt)), h('div', null, h('span', null, p.name), h('span', null, p.score))));
  body(h('div.board', null, bars)); setTimeout(() => bars.forEach((b, i) => b.style.setProperty('--w', ps[i].score / top * 100 + '%')), 60); sfx.good(); await sleep(6);
}
async function podium() {
  const ps = [...active()].sort((a, b) => b.score - a.score), win = ps.filter(p => p.score === ps[0].score); win.forEach(p => p.stars++);
  head('And the winner is…'); body(); allWait('Moment of truth. Look up.'); sfx.roll(); await sleep(1.6);
  const names = win.map(p => p.name).join(' and '), last = ps[ps.length - 1];
  head(names + (win.length > 1 ? ' win!' : ' wins!'), 'With ' + ps[0].score + ' completely real points');
  body(win.slice(0, 3).map(p => pap(p.av || { h: 1000, s: [] }, win.length > 1 ? 20 : 26, { title: p.name })), h('div.notes.one', { style: { flex: '0 1 34rem' } }, ps.filter(p => !win.includes(p)).slice(0, 4).map((p, i) => h('div.note', null, (i + 2) + '. ' + p.name, h('small', null, p.score + ' pts' + (p === last && ps.length > 2 ? ', ' + pick(LOSER_TITLES) : ''))))));
  if (!still) for (let i = 0; i < 90; i++) $('#fx').append(h('div.conf', { onanimationend() { this.remove(); }, style: { left: rnd(100) + 'rem', background: pick(MAGS), '--t': 2.5 + Math.random() * 3 + 's', '--d': Math.random() * 2 + 's' } }));
  sfx.win(); allWait('Good game. Throw tomatoes at the winner.'); await say(names + (win.length > 1 ? ' win!' : ' wins!') + ' Everyone else, please be nicer to the winner than they will be to you.', 8);
}
function lobby() {
  if (H.game || !$('#stage')) return;
  $('#head').replaceChildren(h('div', { style: { fontSize: '6rem', whiteSpace: 'nowrap' } }, (() => { const m = magnets('Sketchy Behavior'); m.style.flexWrap = 'nowrap'; m.style.justifyContent = 'flex-start'; return m; })()));
  const local = /^file:/.test(location.protocol), url = location.origin + location.pathname + '#' + H.code, qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  const n = H.players.length, w = n > 8 ? 4 : 5;
  body(h('div', { style: { display: 'grid', gap: '1.6rem', width: '100%' } },
    h('div', { style: { display: 'flex', gap: '3rem', alignItems: 'center' } },
      h('div.ticket', null, local ? h('p', { style: { color: 'var(--red)' } }, 'Phones can\'t open a file on this computer. Put this page on a website first, then open it from there.') : svg(qr.createSvgTag({ scalable: true, margin: 0 })), h('div.big', null, H.code), h('p', null, H.net || (local ? '' : 'Scan it, or go to ' + (location.host + location.pathname).replace(/\/(index\.html)?$/, '')))),
      h('div.games', null, GAMES.map((g, i) => h('button' + (i === H.sel ? '.on' : ''), { onclick() { H.sel = i; lobby(); } }, h('h3', null, g.name), g.tag)))),
  ));
  $('#who').replaceChildren(h('div', { style: { display: 'flex', gap: '1.3rem', alignItems: 'center' } }, n ? H.players.map(p => { const f = face(p, w); f.title = 'Click to remove'; f.style.cursor = 'pointer'; f.onclick = () => { send(p, { t: 'bye' }); H.players = H.players.filter(x => x !== p); lobby(); }; if (p.stars) f.append(h('b', { style: { position: 'absolute', top: '-.6rem', right: 0, background: 'var(--sun)', color: 'var(--ink)', borderRadius: '1rem', padding: '.1rem .7rem' } }, p.stars + (p.stars > 1 ? ' wins' : ' win'))); return f; }) : h('p', { style: { color: '#fff', fontWeight: 900, fontSize: '2.2rem' } }, 'Nobody\'s here yet. 3 to 10 players.')));
  $('#lob')?.remove(); $('#stage').append(h('div', { id: 'lob', style: { position: 'absolute', right: '3rem', top: '2.6rem', display: 'flex', gap: '1.4rem' } }, h('button.go.b', { onclick: addBot }, 'Add bot'), h('button.go', { onclick: startGame, disabled: n < 3, style: { opacity: n < 3 ? .5 : 1 } }, 'Start')));
  const b = boss(); H.players.forEach(p => { p.view = { k: 'lobby', n, sel: H.sel, boss: b?.name, games: p === b ? GAMES.map(g => ({ name: g.name, tag: g.tag })) : [] }; push(p); });
  if (!S.tune) music(true);
}

/* things thrown at the TV */
function splat(p, m) {
  const fx = $('#fx'), x = Math.max(0, Math.min(1, +m.x || 0)) * 100, y = Math.max(0, Math.min(1, +m.y || 0)) * 56, t = now();
  if (fx.querySelectorAll('.fly,.txt').length > 13 || t - (p.shot || 0) < 250) return; p.shot = t;
  if (m.k === 'ha' || m.k === 'boo') { const e = h('div.txt', { style: { left: x + 'rem', top: y + 'rem', '--c': p.color } }, m.k === 'ha' ? 'HA' : 'BOO'); fx.append(e); setTimeout(() => e.remove(), 1600); m.k === 'boo' ? tone(130, 0, .4, 'sawtooth', .08, 90) : (tone(500, 0, .08), tone(420, .12, .08)); return; }
  const tom = m.k === 'tomato', e = h('div.fly', null, svg(tom ? ART.tomato : ART.heart)); fx.append(e);
  const end = `translate(${x}rem,${y}rem)`, a = e.animate([{ transform: `translate(${rnd(100)}rem,62rem) scale(2.4)` }, { transform: end + ' scale(1) rotate(400deg)' }], { duration: still ? 1 : 420, easing: 'ease-in', fill: 'forwards' });
  a.onfinish = () => { if (tom) { e.replaceChildren(svg(ART.splat)); sfx.splat(); } else sfx.pop(); e.animate([{ transform: end + ' scale(1.25)', opacity: 1 }, { transform: end + ' scale(1.25)', opacity: 1, offset: .7 }, { transform: `translate(${x}rem,${y + (tom ? 4 : -9)}rem) scale(1.25)`, opacity: 0 }], { duration: 1900 }).onfinish = () => e.remove(); };
}

/* ================= BOTS (they are terrible, on purpose) ================= */
const BOTS = ['Botticelli', 'Vincent Van Bot', 'Pablo Bytecasso', 'Mona Glitcha', 'Clawed Monet', 'Bob Reboot', 'Frida Kilobyte', 'Michelangel0'];
function addBot() {
  if (H.game || H.players.length >= 10) return; const n = BOTS.find(b => !H.players.some(p => p.name === b)); if (!n) return;
  H.players.push({ id: 'bot' + (++H.seq), bot: true, on: true, name: n, score: 0, stars: 0, color: tint(), av: doodle(1000, 0) }); sfx.pop(); lobby();
}
function doodle(hh, kind = rnd(4)) {
  const s = [], j = () => rnd(50) - 25, c = () => pick(INKS), ring = (x, y, rx, ry, col, w = 16) => { const p = []; for (let a = 0; a <= 6.6; a += .35) p.push(Math.round(x + Math.cos(a) * rx + j() / 3), Math.round(y + Math.sin(a) * ry + j() / 3)); s.push({ c: col, w, p }); }, line = (...p) => s.push({ c: INKS[0], w: 16, p });
  const m = hh / 2, r = Math.min(hh, 1000) * .3;
  if (kind === 0) { ring(500, m, r * 1.1, r, c(), 26); ring(400, m - r * .3, 30, 40, INKS[0]); ring(600 + j(), m - r * .3, 45, 40, INKS[0]); line(360, m + r * .3, 430, m + r * .5 + j(), 520, m + r * .45, 640, m + r * .3 + j()); }
  else if (kind === 1) { ring(500, m - r, r * .4, r * .4, c()); line(500, m - r * .6, 500 + j(), m + r * .4); line(250, m - r * .3 + j(), 500, m - r * .3, 760, m - r * .5 + j()); line(330, m + r * 1.2, 500, m + r * .4, 690, m + r * 1.2); }
  else if (kind === 2) { const p = []; for (let a = 0; a < 26; a += .4) p.push(Math.round(500 + Math.cos(a) * a * r / 24), Math.round(m + Math.sin(a) * a * r / 24)); s.push({ c: c(), w: 20, p }); line(300, m + r, 320, hh - 30); line(680, m + r, 660, hh - 30); }
  else { ring(450, m, r * 1.2, r * .6, c(), 30); ring(760, m - r * .5, r * .4, r * .4, c()); [260, 380, 540, 640].forEach(x => line(x, m + r * .5, x + j(), m + r * 1.1)); ring(790, m - r * .55, 10, 10, INKS[0]); }
  return { h: hh, s };
}
function botPlay(p, v) {
  if (!v.id) return; const id = v.id;
  setTimeout(() => answer(p, { id, a: v.k === 'draw' ? doodle(v.h || 1000) : v.k === 'text' ? v.fields.map(f => pick(f.pool || DECOYS)) : pick(v.opts).i }), (1500 + rnd(6000)) / SPEED);
}

/* ================= THE GAMES ================= */
function deal(key, list, n) { let d = H.used[key] || []; if (d.length < n) d = shuffle(list); H.used[key] = d.slice(n); return d.slice(0, n); }
const GAMES = [
{ name: 'Museum of Lies', tag: 'Draw something ridiculous. Everyone else makes up a fake title. Find the real one.',
  rules: ['Your phone gives you a ridiculous thing to draw.', 'Everyone else invents a fake title for it.', 'Find the real title. Score when people fall for yours.'],
  async run(ps) {
    const rounds = ps.length < 5 ? 2 : 1;
    for (let r = 0; r < rounds; r++) {
      head('Draw it, you coward', 'Your prompt is on your phone. Keep it secret.'); body(h('div.say', null, 'No words. No numbers. No asking for help.')); music(true);
      const pr = deal('lies', LIES_PROMPTS, ps.length), art = await ask(ps, p => ({ k: 'draw', title: 'Draw: ' + pr[ps.indexOf(p)], sub: 'No words allowed in the picture.' }), 90); music(false);
      for (const a of shuffle(ps)) await this.show(a, art.get(a) || { h: 1000, s: [] }, pr[ps.indexOf(a)], ps);
      if (r < rounds - 1) await scores();
    }
  },
  async show(a, d, truth, ps) {
    const others = ps.filter(p => p !== a);
    head('What on earth is this?', 'A masterpiece by ' + a.name); body(pap(d, 31, { anim: 4 })); allWait('Look at the TV. Really look at it.'); await say(pick(['Behold. Art, by ' + a.name, 'Oh no. ' + a.name + ' made this on purpose.', 'Straight from the fridge of ' + a.name, a.name + ' would like you to know they tried.']), 3);
    body(pap(d, 31), h('div.say', { style: { maxWidth: '40rem' } }, 'Everyone but ' + a.name + ': write a fake title that sounds real.')); music(true);
    const lies = await ask(others, () => ({ k: 'text', title: 'Make up a title people will believe', d, fields: [{ label: 'This is a drawing of…', max: 45 }], btn: 'Lie to everyone' }), 50, { idle: 'That\'s your art up there. Keep a straight face.', check: (p, t) => norm(t[0]) === norm(truth) ? 'That\'s the REAL title! Think of a lie.' : !norm(t[0]) && 'Use some letters.' }); music(false);
    const opts = [{ t: truth, by: [], real: true }];
    for (const [p, t] of lies) if (t) { const o = opts.find(x => norm(x.t) === norm(t[0])); if (o) o.by.push(p); else opts.push({ t: t[0], by: [p] }); }
    for (const t of shuffle(DECOYS)) { if (opts.length >= 4) break; if (!opts.some(o => norm(o.t) === norm(t))) opts.push({ t, by: [], fridge: true }); }
    const mix = shuffle(opts).map((o, i) => ({ ...o, i, votes: [] })), notes = mix.map(o => h('div.note', null, o.t));
    head('Which one is the real title?'); body(pap(d, mix.length > 8 ? 24 : 28), h('div.notes' + (mix.length < 5 ? '.one' : ''), null, notes)); sfx.good();
    const v = await ask(others, p => ({ k: 'pick', title: 'Which title is real?', opts: mix.filter(o => !o.by.includes(p)).map(o => ({ i: o.i, label: o.t })) }), 30, { idle: 'They\'re voting on your art. Reveal nothing.' });
    for (const [p, i] of v) if (i != null) mix[i].votes.push(p);
    allWait('Time to find out who fell for what.'); head('Who fell for what?');
    for (const o of shuffle(mix.filter(o => o.votes.length && !o.real))) {
      const n = notes[o.i]; n.classList.add('up'); n.append(h('small', null, 'Picked by ' + o.votes.map(p => p.name).join(', '))); speak(o.t); sfx.roll(); await sleep(2.6);
      n.classList.add('lie'); n.classList.remove('up'); n.append(h('small', null, o.by.length ? 'A lie by ' + o.by.map(p => p.name).join(' and ') + ', +' + o.votes.length * 500 : 'The fridge made this one up')); o.by.forEach(p => p.score += o.votes.length * 500); sfx.bad(); await sleep(2.4);
    }
    const t = mix.find(o => o.real), n = notes[t.i]; n.classList.add('true'); n.append(h('small', null, 'The truth! ' + (t.votes.length ? 'Found by ' + t.votes.map(p => p.name).join(', ') : 'Nobody got it. Incredible work, ' + a.name + '.')));
    t.votes.forEach(p => { p.score += 1000; a.score += 500; }); t.votes.length ? sfx.good() : sfx.bad(); await say('It was: ' + t.t, 3);
  } },
{ name: 'Frankenfriends', tag: 'One person draws the head, another the body, another the legs. Nobody sees the rest.',
  rules: ['Draw a head. Pass it on. Draw a body for someone else\'s head. Then legs.', 'You only see a tiny sliver of what came before.', 'Name the monster, then vote for the best mistake.'],
  async run(ps) {
    const n = ps.length, parts = ['head', 'body', 'legs'], mon = ps.map(() => ({ parts: [], by: new Set() })), bits = deal('mon', MONSTER_BITS, Math.min(n * 3, MONSTER_BITS.length)); music(true);
    for (let k = 0; k < 3; k++) {
      head(['Heads first', 'Now a body', 'Finally, legs'][k], ['Leave the neck between the dotted lines.', 'Connect it to the sliver at the top.', 'Connect it, then finish it off.'][k]); body(h('div.say', null, h('h1', null, 'Draw the ' + parts[k]), 'Your phone says what kind.'));
      const at = p => (ps.indexOf(p) + n - k % n) % n;
      const r = await ask(ps, p => ({ k: 'draw', h: 600, y0: k ? -90 : 0, peek: k ? mon[at(p)].parts[k - 1] : null, neck: k < 2, title: 'Draw the ' + parts[k] + ' of ' + bits[(ps.indexOf(p) + k * n) % bits.length], sub: k ? 'The blue strip is the last person\'s part. Connect to it.' : 'Just the head. End at the dotted lines.' }), 60);
      ps.forEach(p => { const m = mon[at(p)]; m.parts[k] = r.get(p) || { h: 600, s: [] }; m.by.add(p); });
    }
    mon.forEach(m => m.d = { h: 1800, s: m.parts.flatMap((d, k) => d.s.map(s => ({ ...s, p: s.p.map((v, i) => i % 2 ? v + 600 * k : v) }))) });
    head('It lives. Now name it.', 'Each phone has one finished monster.'); body(h('div.say', null, 'Every monster deserves a name and a useless power.'));
    const nm = await ask(ps, p => ({ k: 'text', title: 'Meet your monster', d: mon[(ps.indexOf(p) + n - 3 % n) % n].d, fields: [{ label: 'Its name', max: 26, pool: MONSTER_NAMES }, { label: 'Its special power', max: 50, pool: MONSTER_POWERS }], btn: 'It is alive' }), 60); music(false);
    ps.forEach(p => { const m = mon[(ps.indexOf(p) + n - 3 % n) % n], t = nm.get(p); m.name = t?.[0] || pick(MONSTER_NAMES); m.power = t?.[1] || pick(MONSTER_POWERS); m.by.add(p); });
    for (const m of mon) {
      allWait('A monster approaches. Arm yourself.'); head('Who goes there?'); body(pap(m.d, 17.5, { anim: 5 })); sfx.roll(); await sleep(5.6);
      head(m.name); body(pap(m.d, 17.5), h('div.say', { style: { maxWidth: '50rem' } }, h('h1', { style: { fontSize: '4.4rem' } }, m.name), h('p', null, 'Special power: ' + m.power), h('p', { style: { fontSize: '1.9rem', marginTop: '1.4rem' } }, 'Blame ' + [...m.by].map(p => p.name).join(', ')))); sfx.win(); await say(m.name + '. Special power: ' + m.power, 3);
    }
    head('Which one gets to live on the fridge?', 'Vote on your phone'); const els = hang(mon.map(m => ({ d: m.d, title: m.name })), { text: true });
    const v = await ask(ps, () => ({ k: 'pick', title: 'Pick the best monster', opts: mon.map((m, i) => ({ i, d: m.d, label: m.name })) }), 30);
    await tally(els, mon.map((m, i) => ({ by: [...m.by], n: [...v.values()].filter(x => x === i).length, name: m.name })), 300);
  } },
{ name: 'Squiggle Rescue', tag: 'Everyone gets the same ugly squiggle. Turn it into something. Win an award you may not want.',
  rules: ['Everybody gets the same squiggle.', 'Turn it into something and give it a title.', 'Then we announce the awards. You won\'t know what they are until it\'s too late.'],
  async run(ps) {
    for (let r = 0; r < 2; r++) {
      const sq = squiggle(); head('Round ' + (r + 1) + ': save this squiggle', 'Turn it into literally anything'); body(pap(sq, 31, { anim: 2 })); music(true);
      const art = await ask(ps, () => ({ k: 'draw', base: sq, color: INKS[5], title: 'Turn this squiggle into something', sub: 'It can be anything. It should be weird.' }), 75);
      const work = ps.map(p => ({ p, d: { h: 1000, s: [...(art.get(p)?.s || []), ...sq.s] } }));
      head('Now explain yourselves', 'Every piece needs a title'); body(h('div.say', null, 'A great title can save a terrible drawing.'));
      const ti = await ask(ps, p => ({ k: 'text', title: 'Title your masterpiece', d: work[ps.indexOf(p)].d, fields: [{ label: 'It is called…', max: 40, pool: SQUIGGLE_TITLES }], btn: 'Frame it' }), 35); music(false);
      work.forEach(w => w.t = ti.get(w.p)?.[0] || pick(SQUIGGLE_TITLES));
      for (const w of shuffle(work)) { allWait('Gallery time. Heckling is encouraged.'); head('“' + w.t + '”', 'by ' + w.p.name); body(pap(w.d, 32, { anim: 1.8 })); await sleep(1.2); await say(w.t, 2); }
      for (const aw of deal('aw', AWARDS, 2)) {
        head(aw, 'Vote on your phone for who wins this award'); const els = hang(work.map(w => ({ d: w.d, title: w.t })), { text: true }); speak('The award for: ' + aw);
        const v = await ask(ps, p => ({ k: 'pick', title: aw, sub: 'Who wins this award?', opts: work.map((w, i) => ({ i, d: w.d, label: w.t, p: w.p })).filter(o => o.p !== p).map(({ i, d, label }) => ({ i, d, label })) }), 30);
        await tally(els, work.map((w, i) => ({ by: [w.p], n: [...v.values()].filter(x => x === i).length, name: w.p.name })), 500);
      }
      if (!r) await scores();
    }
  } },
{ name: 'The Clueless One', tag: 'Everyone draws the same thing, except one person who has no idea what it is.',
  rules: ['Everyone gets the same thing to draw, except one clueless person.', 'The clueless one only knows the category, and has to fake it.', 'Argue about the drawings. Vote out the faker.'],
  async run(ps) {
    let order = shuffle(ps);
    for (let r = 0; r < 3; r++) {
      const cl = order[r % order.length], cat = deal('cat', Object.keys(CLUELESS), 1)[0], all = CLUELESS[cat], word = pick(all);
      head('Round ' + (r + 1) + ': ' + cat, 'Somebody here has no idea what they\'re drawing'); body(h('div.say', null, h('h1', null, 'Shhh.'), 'Read your phone. Tell no one. Hide your screen.')); music(true);
      const art = await ask(ps, p => p === cl ? { k: 'draw', title: 'You are the clueless one!', sub: 'The category is “' + cat + '”. Fake it. Look confident.' } : { k: 'draw', title: 'Draw: ' + word, sub: 'One person doesn\'t know this. Don\'t make it too obvious.' }, 60); music(false);
      allWait('Look at the TV. Accuse someone.'); head('One of these people is faking', 'Argue! Voting opens in a moment.'); const items = ps.map(p => ({ d: art.get(p) || { h: 1000, s: [] }, title: p.name })), els = hang(items, { text: true }); speak('One of these people is faking. Point fingers now.'); await sleep(22);
      head('Who is clueless?', 'Vote on your phone');
      const v = await ask(ps, p => ({ k: 'pick', title: 'Who is faking?', opts: ps.map((x, i) => ({ i, d: items[i].d, label: x.name })).filter(o => ps[o.i] !== p) }), 30);
      const n = ps.map((_, i) => [...v.values()].filter(x => x === i).length), ci = ps.indexOf(cl), most = Math.max(...n), caught = most > 0 && n[ci] === most;
      els.forEach((e, i) => n[i] && e.append(h('div.n', null, n[i]))); allWait('Drumroll…'); head('The clueless one was…'); sfx.roll(); await sleep(3.5);
      els[ci].classList.add('win'); head('It was ' + cl.name + '!', caught ? 'Caught. Completely caught.' : 'And they got away with it!'); caught ? sfx.good() : sfx.bad();
      for (const [p, i] of v) if (i === ci) p.score += 500; if (!caught) cl.score += 1000; await say(cl.name + ' was clueless' + (caught ? ', and everybody knew it.' : ', and got away with it.'), 2);
      head('Last chance, ' + cl.name, 'What was everyone else drawing?'); const ch = shuffle([word, ...shuffle(all.filter(x => x !== word)).slice(0, 4)]);
      const g = await ask([cl], () => ({ k: 'pick', title: 'What was everyone drawing?', sub: 'Get it right for 500 points.', opts: ch.map((label, i) => ({ i, label })) }), 20, { idle: cl.name + ' is guessing. Say nothing helpful.' }), ok = ch[g.get(cl)] === word;
      if (ok) cl.score += 500; head('It was: ' + word, ok ? cl.name + ' guessed it! +500' : cl.name + ' guessed “' + (ch[g.get(cl)] ?? 'nothing at all') + '”'); ok ? sfx.good() : sfx.bad(); allWait('Well, now you know.'); await say('It was ' + word, 3);
      if (r < 2) await scores();
    }
  } }
];
async function tally(els, rows, pts) {
  allWait('Counting votes. By hand. Slowly.'); sfx.roll(); await sleep(1.6); const top = Math.max(...rows.map(r => r.n)), w = [];
  rows.forEach((r, i) => { if (!r.n) return; els[i].append(h('div.n', null, r.n)); r.by.forEach(p => p.score += r.n * pts); if (r.n === top) { els[i].classList.add('win'); r.by.forEach(p => p.score += 500); w.push(r.name); } });
  if (w.length) { const t = w.join(' and '); head(t + (w.length > 1 ? ' win it' : ' wins it'), 'Congratulations, or sorry'); sfx.good(); await say(t, 3); } else { head('Nobody voted', 'Tough crowd'); sfx.bad(); await sleep(3); }
}
function squiggle() {
  const p = []; let x = 250 + rnd(500), y = 250 + rnd(500), a = Math.random() * 6.3, turn = 0;
  for (let i = 0; i < 26; i++) { p.push(Math.round(x), Math.round(y)); if (i % 5 === 0) turn = (Math.random() - .5) * 1.7; a += turn; let nx = x + Math.cos(a) * 60, ny = y + Math.sin(a) * 60; if (nx < 150 || nx > 850 || ny < 150 || ny > 850) { a = Math.atan2(500 - y, 500 - x); nx = x + Math.cos(a) * 60; ny = y + Math.sin(a) * 60; } x = nx; y = ny; }
  return { h: 1000, s: [{ c: INKS[0], w: 22, p }] };
}

if (/^#[a-z]{4}$/i.test(location.hash)) joinForm(); else door();
