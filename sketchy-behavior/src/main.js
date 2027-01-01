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
/* our own relay (see relay/), for phones that can't reach the TV directly. ?relay=ws://host:port uses another one, ?via=relay skips the direct way */
const RELAY = Q.get('relay') || (Q.get('server') ? '' : 'wss://sketchy-behavior-relay.macknmorris.workers.dev');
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
  return fill(e, ...kids);
}
function fill(e, ...kids) { e.append(...kids.flat().filter(x => x != null && x !== false)); return e; }   // plain append() would write out "undefined"
/* pictures: build.js lists what is in art/, and anything missing falls back to colours and drawings */
const pic = (n, cls = '') => HAVE.has(n) && h('img' + cls, { src: 'art/' + n + '.webp', alt: '', draggable: false });
const title = size => HAVE.has('logo') ? h('img.logo', { src: 'art/logo.webp', alt: 'Sketchy Behavior', draggable: false }) : h('div', { style: { fontSize: size, textAlign: 'center' } }, magnets('Sketchy Behavior'));
const svg = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstChild; };
const ART = {
  tomato: '<svg viewBox="0 0 40 40"><circle cx="20" cy="23" r="15" fill="#f2412e"/><ellipse cx="14" cy="17" rx="4" ry="2.5" fill="#fff" opacity=".5"/><path d="M20 12l-9-3 6 6-3 4 6-4 6 4-3-4 6-6z" fill="#3b8f1d"/></svg>',
  splat: '<svg viewBox="0 0 100 100"><g fill="#e0301e"><path d="M50 14c8 0 9 13 17 15s17-8 21-1-9 13-8 22 14 11 10 19-15 0-22 5-5 16-14 16-9-12-17-14-17 8-22 1 7-14 5-22-14-13-9-20 14 2 21-3 9-18 18-18z"/><path d="M36 70h7v18a3.500 3.500 0 0 1-7 0zM58 72h6v26a3 3 0 0 1-6 0z"/></g><g fill="#ffb59a"><circle cx="42" cy="42" r="4"/><circle cx="60" cy="48" r="3"/><circle cx="50" cy="60" r="4"/></g></svg>',
  heart: '<svg viewBox="0 0 40 40"><path d="M20 35C4 24 4 8 13 8c4 0 7 4 7 6 0-2 3-6 7-6 9 0 9 16-7 27z" fill="#ff5c93" stroke="#fff" stroke-width="2"/></svg>',
  egg: '<svg viewBox="0 0 40 40"><path d="M20 3c8 0 14 13 14 21a14 13 0 0 1-28 0C6 16 12 3 20 3z" fill="#fffdf7" stroke="#1d1a2b" stroke-width="2"/><ellipse cx="14" cy="16" rx="3" ry="5" fill="#e9e2d0" transform="rotate(20 14 16)"/></svg>',
  pie: '<svg viewBox="0 0 40 40"><path d="M3 23h34l-5 12H8z" fill="#d98a3a" stroke="#1d1a2b" stroke-width="2" stroke-linejoin="round"/><path d="M3 23c-1-6 4-8 7-7 0-6 7-8 10-5 4-4 10 0 10 5 4-1 8 2 7 7z" fill="#fffdf7" stroke="#1d1a2b" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="8" r="4" fill="#f2412e" stroke="#1d1a2b" stroke-width="2"/></svg>',
  rose: '<svg viewBox="0 0 40 40"><path d="M20 20v18" stroke="#3b8f1d" stroke-width="3"/><path d="M20 31c2-6 7-7 11-6-1 5-6 8-11 6zM20 35c-2-5-6-6-10-5 1 4 6 7 10 5z" fill="#58b531" stroke="#1d1a2b" stroke-width="1.5"/><path d="M9 7c3 1 4 0 6-4 2 3 4 3 5 0 1 3 3 3 5 0 2 4 3 5 6 4 1 9-3 16-11 16S8 16 9 7z" fill="#e0301e" stroke="#1d1a2b" stroke-width="2" stroke-linejoin="round"/><path d="M15 11c2 4 8 4 10 0M17 17c2 1 4 1 6 0" fill="none" stroke="#8e1414" stroke-width="2" stroke-linecap="round"/></svg>',
  money: '<svg viewBox="0 0 40 40"><rect x="2" y="10" width="36" height="21" rx="2" fill="#58b531" stroke="#1d1a2b" stroke-width="2"/><rect x="6" y="14" width="28" height="13" fill="none" stroke="#dff5cf" stroke-width="1.500"/><circle cx="20" cy="20.500" r="6.500" fill="#dff5cf"/><path d="M23 17.500c-2-2-6-1-5.500 1 .5 2 5 1 5 3.200 0 2-4 2.500-5.800.5M20 15v11" fill="none" stroke="#23651b" stroke-width="1.600" stroke-linecap="round"/></svg>'
};
/* things to throw. w is a word, mag is one of the magnet pictures, goo is the colors of the mess it makes */
const AMMO = { tomato: { goo: ['#e0301e', '#ffb59a'] }, heart: {}, egg: { goo: ['#ffc21f', '#fffdf7'] }, pie: { goo: ['#fffdf7', '#ff8fb8'] }, rose: {}, money: {}, pizza: { mag: 0 }, goose: { mag: 5 }, taco: { mag: 4 }, donut: { mag: 7 }, banana: { mag: 1 }, star: { mag: 6 }, tooth: { mag: 3 }, bug: { mag: 2 }, ha: { w: 'HA' }, boo: { w: 'BOO' }, wow: { w: 'WOW' }, zzz: { w: 'ZZZ' } };
const INKS = ['#1d1a2b', '#f2412e', '#ff9a1f', '#ffd02f', '#58b531', '#2c5fe0', '#ff8fb8', '#9a5b2e'];
const TINTS = ['#f2412e', '#2c5fe0', '#e08a00', '#c93a86', '#4a9a26', '#7a4a2a', '#1d1a2b', '#0b7fb0', '#d1561c', '#5c6470', '#7a3fc0', '#a01e3c', '#3b6b12', '#b0660a', '#23407a', '#c2410c', '#94408f', '#4b5a1e', '#6b2b1a', '#375a8a'];
const MAX = 20;                                  // players in one room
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
    if (g.cut) g.globalCompositeOperation = s.c === '#fffdf7' ? 'destination-out' : 'source-over';      // see-through drawings: the eraser really erases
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

/* the picture of a character (size with its unit, like '44px' or '5rem') */
const mugshot = (id, size) => h('img.av', { src: charOf(id).src, alt: charOf(id).name, draggable: false, style: { width: size, height: size } });

/* ================= front door ================= */
function door() {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const tv = h('button.btn' + (small ? '.plain' : ''), { onclick: hostStart }, 'This is the TV'), ph = h('button.btn' + (small ? '' : '.plain'), { onclick: () => joinForm() }, 'This is my phone');
  app.replaceChildren(h('div', { id: 'door' }, title('clamp(50px,14vw,128px)'), h('p', null, 'Twenty party games for up to 20 questionable artists. Put this page on the big screen, then everyone joins on their own phone.'), h('div.pick', null, small ? [ph, tv] : [tv, ph])));
}

/* ================= PHONE ================= */
const C = { on: false, conn: null, peer: null, view: null, me: {}, pending: null, grab: null, left: 0, ammo: 'tomato' };
function joinForm(err) {
  C.on = false; clearInterval(C.beat); theme(null);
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
  app.replaceChildren(h('div', { id: 'phone' }, h('main.mid', null, title('46px'), form)));
  if (err) joinErr(err);
  else { let was; try { was = sessionStorage.getItem('sketchy.in'); sessionStorage.removeItem('sketchy.in'); } catch {} if (was && was === code.value && name.value) form.requestSubmit(); }
}
function joinErr(t) { const e = $('#jerr'); if (e) e.replaceChildren(h('div.err', null, t)); const b = $('#joinbtn'); if (b) { b.disabled = false; b.textContent = 'Get in here'; } }
function connect() {
  const b = $('#joinbtn'); if (b) { b.disabled = true; b.textContent = 'Knocking…'; }
  unplug(); const run = C.run = {}, mine = () => C.run === run && C.on, why = {};
  let won = false, wait;
  const again = msg => {
    if (!mine()) return;
    clearTimeout(slow); clearTimeout(wait);
    if (C.first) { C.on = false; unplug(); return joinErr(msg); }
    netBadge(true); clearTimeout(C.retry); C.retry = setTimeout(() => mine() && connect(), 2000);
  };
  const slow = setTimeout(() => again('Couldn\'t reach the TV. Check the code and your internet, then try again.'), 16000);
  const win = (conn, via) => {                    // the first way in gets used, the other one is dropped
    if (!mine() || won) return false;
    won = true; clearTimeout(slow); clearTimeout(wait); C.conn = conn; C.via = via; C.heard = Date.now();
    if (via === 'relay') { try { C.peer?.destroy(); } catch {} C.peer = null; } else { const w = C.ws; C.ws = null; try { w?.close(); } catch {} }
    tell({ t: 'join', id: C.id, name: C.name, av: store.get('face'), ch: store.get('ch') });
    C.beat = setInterval(() => { tell({ t: 'ping' }); if (Date.now() - C.heard > 11000) again(''); }, 3000); return true;
  };
  const got = m => { C.heard = Date.now(); if (mine()) try { heard(JSON.parse(m)); } catch (e) { console.error(e); } };
  const fail = (way, msg) => { if (!mine() || won) return; why[way] = msg; if (way === 'direct') relay(); if (why.direct && why.relay) again(why.relay === 'none' ? why.direct : why.relay); };
  const relay = () => {
    if (!mine() || won || C.ws || why.relay) return; if (!RELAY) return fail('relay', 'none');
    let ws; try { ws = C.ws = new WebSocket(RELAY + '/room/' + C.code); } catch { return fail('relay', 'none'); }
    const conn = { get open() { return ws.readyState === 1; }, send: m => ws.send(m) }; let on = false, no = '';
    ws.onmessage = e => { if (!on && /^no\d+$/.test(e.data)) { no = e.data.slice(2); ws.close(); } else if (e.data === 'ok') { on = win(conn, 'relay'); if (!on) ws.close(); } else if (on) got(e.data); };
    ws.onclose = () => { if (on) { if (C.conn === conn) again('The TV hung up.'); } else fail('relay', no === '4004' ? 'No TV found with that code.' : no === '4002' ? 'That room is full.' : 'none'); };
  };
  if (C.via === 'relay' || Q.get('via') === 'relay') { why.direct = 'Couldn\'t reach the TV. Check your internet, then try again.'; C.via = null; return relay(); }
  wait = setTimeout(relay, 4000);
  const peer = C.peer = new Peer(PEER_OPTS);
  peer.on('open', () => {
    const conn = peer.connect(PREFIX + C.code, { reliable: true }); let on = false;
    conn.on('open', () => { on = win(conn, 'direct'); });
    conn.on('data', m => { if (on) got(m); });
    conn.on('close', () => { if (on) { if (C.conn === conn) again('The TV hung up.'); } else fail('direct', 'Couldn\'t reach the TV. Check your internet, then try again.'); });
  });
  peer.on('error', e => {
    if (C.peer !== peer) return;
    if (won) { if (e.type !== 'network' && e.type !== 'server-error' && e.type !== 'socket-error' && e.type !== 'socket-closed') again(''); return; }   // already talking to the TV, so the matching service doesn't matter
    fail('direct', e.type === 'peer-unavailable' ? 'No TV found with that code.' : 'Connection problem (' + e.type + '). Try again.');
  });
}
function unplug() {
  C.run = null; clearTimeout(C.retry); clearInterval(C.beat); const p = C.peer, w = C.ws; C.conn = C.peer = C.ws = null;
  try { p?.destroy(); } catch {} try { w?.close(); } catch {}
}
function tell(m) { try { if (C.conn?.open) { C.conn.send(JSON.stringify(m)); return true; } } catch {} return false; }
function netBadge(on) { let b = $('#net'); if (on && !b) document.body.append(h('div.err', { id: 'net', style: { position: 'fixed', top: '8px', left: '50%', transform: 'translateX(-50%)', zIndex: 20 } }, 'Reconnecting to the TV…')); if (!on && b) b.remove(); }
function heard(m) {
  if (m.t === 'full') { C.on = false; unplug(); return joinForm('That room is full (20 players).'); }
  if (m.t === 'bye') { C.on = false; unplug(); return joinForm('You were removed from the room. Awkward.'); }
  if (m.t === 'grab') { if (C.view?.id === m.id && C.grab) submit(C.grab(), true); return; }
  if (m.t === 'time') { C.left = m.left; C.hold = m.hold; return; }
  if (m.t === 'bad') { C.pending = null; if (C.view?.id === m.id) { const e = $('#jerr'); e?.replaceChildren(h('div.err', null, m.msg)); document.querySelectorAll('#phone .btn').forEach(b => b.disabled = false); } return; }
  if (m.t === 'floor') { const a = $('#fmore'), b = $('#fskip'); if (!a || C.view?.floor?.n !== m.n) return; a.textContent = m.full ? 'No more time' : 'More time! ' + m.m + '/' + m.needM; a.disabled = m.full; b.textContent = 'Move on ' + m.s + '/' + m.needS; a.classList.toggle('voted', m.mine === 'more'); b.classList.toggle('voted', m.mine === 'skip'); return; }
  if (m.t === 'keep') return keep(safeDraw(m.d, m.d.h), m.title, m.by);
  if (m.t !== 'view') return;
  netBadge(false); C.me = m.me; C.taken = m.taken || {}; theme(m.me.ch); if (C.editing === 'cast') C.recast?.(); C.left = m.left; C.hold = m.hold;
  const same = C.view && m.v.id && C.view.id === m.v.id;
  if (same && C.pending) { tell({ t: 'in', id: C.view.id, a: C.pending.a }); return; }
  if (same) return;                              // keep whatever they were drawing or typing
  const changed = JSON.stringify([C.view, C.shown]) !== JSON.stringify([m.v, m.me]);
  C.view = m.v; C.shown = m.me; C.pending = null;
  if (C.first) { C.first = false; if (!m.me.ch && !(store.get('face') && store.get('own'))) return castList(); }
  if (!C.editing && changed) show();
}
function submit(a, auto) { if (C.pending || (a == null && !auto)) return; C.pending = { a }; if (C.view.k === 'draw' && a?.s?.length) keep(C.view.base ? { h: a.h, s: [...a.s, ...C.view.base.s] } : a, C.view.title.replace(/^(Draw:?|The problem:) /, '')); tell({ t: 'in', id: C.view.id, a }); document.querySelectorAll('#phone .btn').forEach(b => b.disabled = true); }
setInterval(() => { if (C.hold) return; C.left = Math.max(0, C.left - .25 * SPEED); const c = $('#pclock'); if (c) { c.textContent = Math.ceil(C.left); c.classList.toggle('hot', C.left < 11); } }, 250);

function show() {
  const v = C.view, me = C.me; C.grab = null; document.querySelectorAll('.sheet').forEach(s => { if (v.id || !s.classList.contains('stay')) s.remove(); });   // looking at your drawings only stops when it's your turn
  const old = $('#phone main'), y = v.k === 'lobby' && C.was === 'lobby' && old ? old.scrollTop : 0; C.was = v.k;
  const main = h('main'), top = h('div.top', null, me.ch ? mugshot(me.ch, '46px') : sheet(store.get('face'), 38), h('b', null, me.name || C.name, me.team && h('small', { style: { background: me.team.color } }, me.team.name)), v.id && h('span.clock', { id: 'pclock' }, Math.ceil(C.left)), me.play && h('span', null, me.score + ' pts'), me.vip && me.play && h('button.tb', { style: { flex: 'none', padding: '0 12px' }, onclick: vipSheet }, 'Boss'));
  app.replaceChildren(h('div', { id: 'phone' }, top, main));
  ({ lobby: vLobby, wait: vWait, draw: vDraw, text: vText, pick: vPick, num: vNum, order: vOrder })[v.k](main, v, me); main.scrollTop = y;
}
function vipSheet() {
  const close = () => s.remove(), go = a => () => { tell({ t: 'boss', a }); close(); };
  const s = h('div.sheet', { onclick(e) { if (e.target === s) close(); } }, h('div', null, h('p.ask', null, 'You\'re the boss of this room'), h('button.btn.sun', { onclick: go('skip') }, 'Skip ahead'), h('button.btn.plain', { onclick: go('pause') }, C.hold ? 'Unpause' : 'Pause'), h('button.btn', { onclick: go('end') }, 'End this game'), C.me.show && h('button.btn', { onclick: go('quit') }, 'End the whole Art Show'), h('button.link', { onclick: close }, 'Never mind')));
  document.body.append(s);
}
function vLobby(main, v, me) {
  const boss = (a, i) => () => tell({ t: 'boss', a, i });
  if (me.vip) {
    const show = v.mode === 'show', left = 5 - v.list.length;
    fill(main, h('p.ask', null, show ? 'You\'re the boss. Plan the Art Show.' : 'You\'re the boss. Pick a game.'),
      h('div.row', null, h('button.tb' + (show ? '' : '.on'), { onclick: boss('mode', 'one') }, 'One game'), h('button.tb' + (show ? '.on' : ''), { onclick: boss('mode', 'show') }, 'Art Show')),
      show && h('div.card', null, h('b', null, 'Teams play 5 to 10 games in a row, then Awards Night. '), v.list.length + ' picked.'),
      show && h('div.row', null, h('button.btn.plain', { onclick: boss('auto') }, 'Pick for me'), h('button.btn.plain', { onclick: boss('teams') }, v.teams + ' teams'), h('button.btn.plain', { onclick: boss('mix') }, 'Mix teams')),
      !show && h('button.btn.plain', { onclick: boss('auto') }, 'Surprise us'),
      h('div.opts', null, v.games.map((g, i) => { const at = v.list.indexOf(i), on = show ? at >= 0 : i === v.sel; return h('button.opt.g' + (on ? '.on' : ''), { onclick: boss('sel', i) }, pic('mini-' + GAME_ART[i], '.mini'), h('b', null, show && on ? at + 1 + '. ' + g.name : g.name), h('i.kind', null, g.kind), g.tag); })),
      h('div.row', null, h('button.btn.plain', { onclick: boss('bot') }, 'Add a bot'), h('button.btn.plain', { onclick: boss('nobot') }, 'No bots')));
    const why = v.n < 3 ? 'Need ' + (3 - v.n) + ' more (people or bots)' : show && left > 0 ? 'Pick ' + left + ' more game' + (left > 1 ? 's' : '') : '';
    main.after(h('button.btn', { id: 'start', disabled: !!why, onclick: boss('start') }, why || (show ? 'Open the Art Show!' : 'Everybody\'s in, start!')));
  } else fill(main, h('div.card.big', { style: { fontSize: '26px', textAlign: 'center' } }, 'You\'re in! Look at the TV.'), h('p.ask', { style: { textAlign: 'center' } }, v.boss ? v.boss + ' picks the game.' : ''));
  if (me.team) fill(main, h('button.btn.plain', { onclick: () => tell({ t: 'team' }) }, 'Switch teams'));
  fill(main, h('div.row', null, h('button.btn.sun', { onclick: () => tell({ t: 'hop' }) }, 'Make me jump'), h('button.btn.plain', { onclick: castList }, 'Change artist')), mineBtn());
  if (!me.vip) aimer(main);
}
/* ---- picking a character ---- */
function castList() {
  C.editing = C.was = 'cast'; const grid = h('div.cast'), who = id => C.taken?.[id] && C.me.ch !== id ? C.taken[id] : '';
  C.recast = () => { const y = $('#phone main')?.scrollTop || 0; grid.replaceChildren(...CHARS.map(c => { const t = who(c.id); return h('button' + (C.me.ch === c.id ? '.on' : t ? '.gone' : ''), { onclick: () => bio(c) }, mugshot(c.id, '100%'), h('span', null, t ? 'Taken by ' + t : c.name)); })); const m = $('#phone main'); if (m) m.scrollTop = y; };
  C.recast();
  const back = () => { C.editing = false; C.recast = null; document.querySelector('.sheet')?.remove(); show(); };
  C.castDone = back;
  app.replaceChildren(h('div', { id: 'phone' }, h('p.ask', null, 'Who are you tonight?', h('small', null, 'Tap an artist to read their story.')), h('main', null, grid, h('button.link', { onclick() { C.recast = null; faceEditor(); } }, 'None of these. I\'ll draw my own face.')), (C.me.ch || store.get('own')) && h('button.btn.plain', { onclick: back }, 'Never mind')));
}
function bio(c) {
  const t = C.taken?.[c.id], gone = t && C.me.ch !== c.id, close = () => s.remove();
  const s = h('div.sheet', { onclick(e) { if (e.target === s) close(); } }, h('div.bio', { style: { background: PADS[c.id][0] } }, mugshot(c.id, 'min(46vw,190px)'), h('h2', null, c.name), h('p', null, c.bio), h('p.real', null, h('b', null, 'Based on ' + c.real + '. '), c.fact),
    h('button.btn.sun', { disabled: gone, onclick() { store.set('ch', c.id); store.set('own', false); tell({ t: 'char', ch: c.id }); C.me.ch = c.id; theme(c.id); C.castDone(); } }, gone ? t + ' got here first' : 'That\'s me'), h('button.link', { onclick: close }, 'Keep looking')));
  document.querySelector('.sheet')?.remove(); document.body.append(s);
}
/* paints the whole phone in the colours, shapes and pattern of a character */
function theme(id) {
  const st = document.documentElement.style, p = PADS[id], set = (k, v) => v == null ? st.removeProperty(k) : st.setProperty(k, v); if (C.themed === id) return; C.themed = id;
  const tile = p && `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112"><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".17"><path d="${p[3]}"/><path transform="translate(58 58) rotate(14 24 24)" d="${p[3]}"/></g></svg>`)}")`;
  set('--door', p?.[0]); set('--door2', p && `color-mix(in srgb,${p[0]} 68%,#000)`); set('--red', p?.[1]); set('--red2', p && `color-mix(in srgb,${p[1]} 62%,#000)`);
  set('--on', p && (lum(p[1]) > .3 ? '#1d1a2b' : '#fff')); set('--rad', p?.[2]); set('--drop', p && `color-mix(in srgb,${p[0]} 45%,#000)`);
  document.documentElement.classList.toggle('art', !!p && HAVE.has('pad-' + id));
  document.documentElement.dataset.ch = id || '';
  document.documentElement.classList.toggle('pbtn', !!p && HAVE.has('btn-' + id));
  set('--tile', p && (HAVE.has('pad-' + id) ? `url(art/pad-${id}.webp)` : tile)); set('--tsize', p && HAVE.has('pad-' + id) ? 'cover' : null); set('--bimg', p && HAVE.has('btn-' + id) ? `url(art/btn-${id}.webp)` : null);
}
function faceEditor() {
  C.editing = true;
  const p = makePad({ color: INKS[0] });
  app.replaceChildren(h('div', { id: 'phone' }, h('p.ask', null, 'Draw your face', h('small', null, 'It follows you around all night, so commit.')), h('main', null, p.box, p.tools), h('button.btn', { onclick() { const d = p.get(); if (d.s.length) { store.set('face', d); store.set('own', true); store.set('ch', null); C.me.ch = null; theme(null); tell({ t: 'av', d }); } else if (!C.me.ch && !store.get('own')) return castList(); C.editing = false; show(); } }, 'That\'s me')));
  p.fit();
}
function vWait(main, v) {
  fill(main, h('div.card', { style: { textAlign: 'center', fontSize: '21px', fontWeight: 700 } }, v.msg));
  if (v.floor?.me) fill(main, h('button.btn.sun', { onclick(e) { e.currentTarget.disabled = true; tell({ t: 'floor', v: 'next' }); } }, v.floor.next));
  else if (v.floor) fill(main, h('div.row', null, h('button.btn.sun', { id: 'fmore', onclick: () => tell({ t: 'floor', v: 'more' }) }, 'More time!'), h('button.btn.plain', { id: 'fskip', onclick: () => tell({ t: 'floor', v: 'skip' }) }, 'Move on')));
  aimer(main); fill(main, mineBtn());
}
function aimer(main) {
  const face = k => AMMO[k].w || (AMMO[k].mag != null ? pic('mag-' + AMMO[k].mag) : svg(ART[k]));
  const pad = h('div.aim', { onpointerdown(e) {
    const now = Date.now(); if (now - (C.shot || 0) < 350) return; C.shot = now;
    const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const o = ownAmmo().find(x => x.id === C.ammo); if (!o && !AMMO[C.ammo]) C.ammo = 'tomato';
    if (o && C.sent !== C.conn) { C.sent = C.conn; C.gave = new Set(); } if (o && !C.gave.has(o.id)) { C.gave.add(o.id); tell({ t: 'ammo', ...o }); }      // the TV gets a homemade thing once, then just its name
    tell({ t: 'throw', k: C.ammo, x: +x.toFixed(3), y: +y.toFixed(3) });
    const s = h('s', { style: { left: x * 100 + '%', top: y * 100 + '%' } }); pad.append(s); setTimeout(() => s.remove(), 500); navigator.vibrate?.(15);
  } }, h('span', { style: { pointerEvents: 'none' } }, 'This box is the TV.', h('br'), 'Tap it to throw things.'));
  const row = h('div.ammo', { onscroll() { C.ammoX = row.scrollLeft; } }), one = (k, label, x) => h('button' + (k === C.ammo ? '.on' : ''), { ariaLabel: 'Throw ' + label, onclick(e) { C.ammo = k; row.querySelector('.on')?.classList.remove('on'); e.currentTarget.classList.add('on'); } }, x);
  C.reload = () => { row.replaceChildren(...[...ownAmmo()].reverse().map(o => one(o.id, o.w || 'your drawing', o.d ? h('span.mini-d', null, cutout(o.d, 42)) : h('span.word', null, o.w))), ...Object.keys(AMMO).filter(k => face(k)).map(k => one(k, k, face(k)))); row.scrollLeft = C.ammoX || 0; };
  C.reload();
  fill(main, pad, row, h('div.row', null, h('button.tb', { onclick: () => makeAmmo('draw') }, 'Draw your own'), h('button.tb', { onclick: () => makeAmmo('type') }, 'Type your own'))); row.scrollLeft = C.ammoX || 0;
}
/* homemade things to throw: the last 6 drawings or words stay on this phone */
const ownAmmo = () => C.own ||= (store.get('ammo') || []);
function cutout(d, size) { const c = sheet(blowUp(d, 1000), size); c.getContext('2d').cut = true; c._draw(); return c; }
function makeAmmo(kind) {
  const close = () => s.remove(), err = h('div'), bad = t => err.replaceChildren(h('div.err', null, t));
  const add = o => { o.id = 'own' + Math.random().toString(36).slice(2, 9); const l = ownAmmo(); l.push(o); if (l.length > 6) l.shift(); store.set('ammo', l); C.ammo = o.id; C.ammoX = 0; close(); C.reload?.(); };
  const p = kind === 'draw' && makePad({}), f = kind === 'type' && h('input.fld', { maxLength: 18, autocomplete: 'off', ariaLabel: 'What to throw', placeholder: 'NICE TRY', enterKeyHint: 'done' });
  if (p) p.box.style.height = 'min(46dvh,340px)';
  const go = () => { if (f) return f.value.trim() ? add({ w: f.value.trim() }) : bad('Type something first.'); const d = p.get(); if (!d.s.some(s => s.c !== '#fffdf7')) return bad('Draw something first.'); add({ d: lite(blowUp(d, 1000)) }); };
  const s = h('div.sheet.stay', { onclick(e) { if (e.target === s) close(); } }, h('form', { onsubmit(e) { e.preventDefault(); go(); } }, h('p.ask', null, p ? 'Draw something to throw' : 'Type something to throw'), p ? [p.box, p.tools] : f, err, h('button.btn.sun', { type: 'submit' }, 'Load it up'), h('button.link', { type: 'button', onclick: close }, 'Never mind')));
  s.querySelectorAll('.tools button').forEach(b => b.type = 'button'); document.querySelector('.sheet')?.remove(); document.body.append(s); p ? p.fit() : f.focus();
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
  let own = store.get('ink') || '#8e44e8';
  sws.push(h('button.sw.wheel', { ariaLabel: 'Pick any color', onclick: () => colorWheel(own, c => { color = own = c; store.set('ink', c); mark(); }) }));
  const mark = () => { const all = [...INKS, '#fffdf7']; sws.forEach((b, i) => b.classList.toggle('on', i > 8 ? !all.includes(color) : all[i] === color)); sws[9].style.setProperty('--own', own); szs.forEach((b, i) => b.classList.toggle('on', [8, 14, 34][i] === size)); }; mark();
  const tools = h('div', { style: { display: 'grid', gap: '10px', flex: 'none', paddingTop: '4px' } }, h('div.tools', null, sws), h('div.tools', null, szs, h('button.tb', { onclick() { st.pop(); redraw(); } }, 'Undo'), h('button.tb', { onclick() { st.length = 0; redraw(); } }, 'Clear')));
  return { box, tools, fit: () => requestAnimationFrame(cv._draw), get: () => ({ h: H1, s: st.filter(s => s.p.length) }) };
}
/* the color wheel: around is the color, toward the middle is paler, the slider makes it darker */
function hsv(a, s, v) { const f = n => { const k = (n + a / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }
const hex = c => '#' + c.map(x => x.toString(16).padStart(2, '0')).join('');
function colorWheel(start, done) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(start.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b);
  let hue = !d ? 0 : 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4), sat = hi ? d / hi : 0, val = hi;
  const N = 480, cv = h('canvas', { width: N, height: N }), dot = h('i'), wheel = h('div.wheelbox', null, cv, dot), now = () => hex(hsv(hue, sat, val));
  const paintWheel = () => { const g = cv.getContext('2d'), im = g.createImageData(N, N), R = N / 2; for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { const q = Math.hypot(x - R, y - R) / R; if (q > 1) continue; const c = hsv((Math.atan2(y - R, x - R) * 180 / Math.PI + 360) % 360, q, val); im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255 * Math.min(1, (1 - q) * R / 2); } g.putImageData(im, 0, 0); };
  const show = () => { const a = hue * Math.PI / 180; dot.style.left = 50 + Math.cos(a) * sat * 50 + '%'; dot.style.top = 50 + Math.sin(a) * sat * 50 + '%'; dot.style.background = now(); go.style.background = now(); go.style.color = lum(now()) > .3 ? '#1d1a2b' : '#fff'; };
  const grab = e => { const q = cv.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 2 - 1, y = (e.clientY - q.top) / q.height * 2 - 1; hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; sat = Math.min(1, Math.hypot(x, y)); if (val < .08) { val = 1; bar.value = 100; paintWheel(); } show(); };
  let held = false; wheel.onpointerdown = e => { e.preventDefault(); held = true; try { wheel.setPointerCapture(e.pointerId); } catch {} grab(e); }; wheel.onpointermove = e => held && grab(e); wheel.onpointerup = wheel.onpointercancel = () => held = false;
  const bar = h('input.slide', { type: 'range', min: 0, max: 100, value: Math.round(val * 100), ariaLabel: 'Darker or brighter', oninput() { val = bar.value / 100; paintWheel(); show(); } });
  const close = () => s.remove(), go = h('button.btn.usecol', { onclick() { close(); done(now()); } }, 'Use this color');
  const s = h('div.sheet' + (document.querySelector('.sheet.stay') ? '.stay' : ''), { onclick(e) { if (e.target === s) close(); } }, h('div', null, h('p.ask', null, 'Pick any color'), wheel, h('div.dark', null, h('span', null, 'Dark'), bar, h('span', null, 'Bright')), go, h('button.link', { onclick: close }, 'Never mind')));
  document.body.append(s); paintWheel(); show();
}
/* ---- keeping your drawings: the last 30 stay on this phone, and any of them can be saved as a picture ---- */
const mine = () => C.mine ||= (store.get('mine') || []);
function keep(d, title, by) {
  if (!d?.s?.length) return; const l = mine(); const t = String(title || 'Untitled').slice(0, 60); l.push({ d, t: t[0].toUpperCase() + t.slice(1), by: String(by || C.me.name || C.name || '').slice(0, 80) }); while (l.length > 30) l.shift();
  for (let k = 0; k < l.length; k++) try { localStorage.setItem('sketchy.mine', JSON.stringify(l.slice(k))); break; } catch {}     // when the phone's storage is full, only the newest are kept for next time
  const b = $('#mine'); if (b) b.replaceWith(mineBtn());
}
const mineBtn = () => mine().length ? h('button.btn.plain', { id: 'mine', onclick: gallery }, 'My drawings (' + mine().length + ')') : h('i', { id: 'mine', hidden: true });
function gallery() {
  const close = () => s.remove(), s = h('div.sheet.stay', { onclick(e) { if (e.target === s) close(); } }, h('div', null, h('p.ask', null, 'My drawings', h('small', null, 'Tap one to save it.')),
    h('div.mygrid', null, [...mine()].reverse().map(x => h('button', { onclick: () => { close(); keepsake(x); } }, h('span', null, sheet(x.d, Math.min(130, 150000 / x.d.h))), x.t))), h('button.link', { onclick: close }, 'Close')));
  document.querySelector('.sheet')?.remove(); document.body.append(s);
}
function photo(x) {                                // the drawing as a framed picture with its title
  const W = 1200, m = 60, H = Math.round(W * x.d.h / 1000), c = h('canvas', { width: W + m * 2, height: H + m + 190 }), g = c.getContext('2d'), art = h('canvas', { width: W, height: H });
  paint(art.getContext('2d'), x.d.s, W / 1000); g.fillStyle = '#fffdf7'; g.fillRect(0, 0, c.width, c.height); g.drawImage(art, m, m);
  g.fillStyle = '#1d1a2b'; g.textAlign = 'center'; let z = 62; do g.font = z + 'px "Titan One",sans-serif'; while (g.measureText(x.t).width > W && --z > 24); g.fillText(x.t, c.width / 2, H + m + 85);
  g.font = '700 32px sans-serif'; g.fillStyle = '#6b6676'; g.fillText((x.by ? 'by ' + x.by + '  |  ' : '') + 'Sketchy Behavior', c.width / 2, H + m + 145); return c.toDataURL('image/png');
}
function keepsake(x) {
  const url = photo(x), name = (x.t.replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-').toLowerCase() || 'drawing') + '.png', close = () => s.remove(), note = h('small');
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const load = () => { const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); note.textContent = 'Saved. Look in your photos or downloads.'; };
  const save = () => {
    if (ios) try { const f = new File([Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))], name, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { note.textContent = 'Choose “Save Image”.'; navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') load(); }); return; } } catch {}
    load();
  };
  const s = h('div.sheet.stay', { onclick(e) { if (e.target === s) close(); } }, h('div', null, h('img.keep', { src: url, alt: x.t }), h('p.ask', { style: { textAlign: 'center' } }, h('small', null, 'You can also press and hold the picture.'), note), h('button.btn.sun', { onclick: save }, 'Save to this device'), h('button.link', { onclick() { close(); gallery(); } }, 'Back to my drawings')));
  document.querySelector('.sheet')?.remove(); document.body.append(s);
}
function vDraw(main, v) {
  const p = makePad(v); C.grab = () => p.get();
  fill(main, h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), p.box, p.tools, h('div', { id: 'jerr' }), h('button.btn', { onclick() { const d = p.get(); if (!d.s.length) return $('#jerr').replaceChildren(h('div.err', null, 'That\'s a blank page. Nice try.')); submit(d); } }, 'Hang it up'));
  p.fit();
}
function vText(main, v) {
  const f = v.fields.map((x, i) => h('input.fld', { id: 'f' + i, maxLength: x.max || 45, autocomplete: 'off', ariaLabel: x.label, enterKeyHint: 'done' }));
  C.grab = () => f.some(i => i.value.trim()) ? f.map(i => i.value) : null;
  fill(main, h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), v.d && h('div', { style: { alignSelf: 'center', background: 'var(--paper)' } }, sheet(v.d, Math.min(innerWidth * .5, innerHeight * .3 / (v.d.h / 1000)))),
    h('form', { style: { display: 'grid', gap: '12px' }, onsubmit(e) { e.preventDefault(); if (f.some(i => !i.value.trim())) return $('#jerr').replaceChildren(h('div.err', null, 'Write something. Anything.')); f.forEach(i => i.blur()); submit(f.map(i => i.value)); } }, f.map((i, n) => h('label.lab', null, v.fields[n].label, i)), h('div', { id: 'jerr' }), h('button.btn', null, v.btn || 'Send it')));
}
function vNum(main, v) {
  const mid = Math.round((v.min + v.max) / 2), box = h('input.fld.code', { type: 'number', inputMode: 'numeric', min: v.min, max: v.max, value: mid, ariaLabel: v.title }), bar = h('input.slide', { type: 'range', min: v.min, max: v.max, value: mid, ariaLabel: 'Slide to pick' });
  const val = () => Math.max(v.min, Math.min(v.max, Math.round(+box.value))), put = n => { box.value = bar.value = Math.max(v.min, Math.min(v.max, n)); };
  bar.oninput = () => box.value = bar.value; box.oninput = () => { if (box.value) bar.value = box.value; }; C.grab = () => box.value === '' ? null : val();
  const st = v.max - v.min > 1000 ? 10 : 1;
  fill(main, h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), h('div.card', { style: { display: 'grid', gap: '14px' } }, box, bar, h('div.row', null, h('button.tb', { onclick: () => put(+box.value - st) }, '- ' + st), h('button.tb', { onclick: () => put(+box.value + st) }, '+ ' + st))), h('button.btn', { onclick: () => box.value !== '' && submit(val()) }, 'Lock it in'));
}
function vOrder(main, v) {
  const got = [], btns = v.items.map(o => h('button.opt.num', { onclick() { const at = got.indexOf(o.i); at < 0 ? got.push(o.i) : got.splice(at, 1); mark(); } }, h('b'), h('span', null, o.label)));
  const go = h('button.btn', { onclick: () => submit(got) }, 'Lock it in'), mark = () => { v.items.forEach((o, n) => { const at = got.indexOf(o.i); btns[n].firstChild.textContent = at < 0 ? '' : at + 1; btns[n].classList.toggle('on', at >= 0); }); go.disabled = got.length < v.items.length; };
  mark(); C.grab = () => [...got, ...v.items.map(o => o.i).filter(i => !got.includes(i))]; if (!v.items.length) return;
  fill(main, h('p.ask', null, v.title, h('small', null, 'Tap them in order. Tap again to take one back.')), h('div.opts', null, btns), go);
}
function vPick(main, v) {
  fill(main, h('p.ask', null, v.title, v.sub && h('small', null, v.sub)), h('div.opts' + (v.opts[0]?.d || v.opts[0]?.ch ? '.pics' : ''), null, v.opts.map(o => h('button.opt', { onclick(e) { e.currentTarget.style.background = 'var(--sun)'; submit(o.i); } }, o.ch && mugshot(o.ch, '76px'), o.d && sheet(o.d, Math.min(140, innerWidth * .33) * Math.min(1, 1100 / o.d.h)), o.label))));
}

/* ================= TV SOUND ================= */
const S = { ac: null, mute: false, tune: null };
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

/* ================= TV: connections ================= */
const H = { players: [], seq: 0, wait: null, sel: 0, game: null, paused: false, code: '', used: {}, mode: 'one', list: [], nteams: 2, show: null };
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
    h('div', { id: 'ctl' }, h('span', { id: 'gctl', className: 'hide', style: { display: 'flex', gap: '.6rem' } }, btn('Pause', togglePause), btn('Skip', skip), btn('End game', endGame), h('button', { id: 'quit', className: 'hide', onclick: endShow }, 'End show')), h('a', { id: 'arc', href: '../arcade/' }, 'Arcade'), btn('Sound on', b => { S.mute = !S.mute; b.textContent = S.mute ? 'Sound off' : 'Sound on'; }), btn('Full screen', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()))));
  let idle; const wake = () => { $('#tv').classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => $('#tv').classList.add('idle'), 4000); };
  addEventListener('pointermove', wake); addEventListener('keydown', wake); wake();
  openRoom(0); lobby(); setInterval(tick, 100);
  addEventListener('beforeunload', e => { if (H.game) { e.preventDefault(); e.returnValue = ''; } });
}
const newCode = () => { const a = 'BDHJKLMPRSTVWZ', v = 'AEO'; return pick(a) + pick(v) + pick(a) + pick(a); };
/* one phone's line to the TV, whichever way it came in */
function wire(c) {
  let p = null;
  return { data(raw) { let m; try { m = JSON.parse(raw); } catch { return; } if (m.t === 'join') p = joined(c, m) || null; else if (p && p.conn === c) fromPhone(p, m); }, gone() { if (p && p.conn === c) offline(p); } };
}
function openRelay() {
  clearTimeout(H.redial); clearInterval(H.hum); const was = H.ws; H.ws = null; try { was?.close(); } catch {}
  if (!RELAY) return; let key; try { key = sessionStorage.getItem('sketchy.key'); } catch {}
  if (!key) { key = H.key ||= Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('sketchy.key', key); } catch {} }
  let ws; try { ws = H.ws = new WebSocket(RELAY + '/room/' + H.code + '?role=host&k=' + key); } catch { return; }
  const lines = new Map(); let taken = false;
  ws.onopen = () => { if (H.ws === ws && H.net) { H.net = ''; if (!H.game) lobby(); } H.hum = setInterval(() => { try { ws.send('p'); } catch {} }, 25000); };
  ws.onmessage = e => {
    const s = e.data, id = s.slice(0, 8), k = s[8]; if (H.ws !== ws || s === 'p') return; if (s === 'no4009') { taken = true; return ws.close(); }
    if (k === '!') { lines.get(id)?.gone(); lines.delete(id); return; }
    if (k !== '|') return;
    if (!lines.has(id)) lines.set(id, wire({ send: m => ws.send(id + '|' + m), close: () => ws.send(id + '!') }));
    lines.get(id).data(s.slice(9));
  };
  ws.onclose = () => {
    if (H.ws !== ws) return; clearInterval(H.hum); lines.forEach(l => l.gone());
    if (taken && !H.game && !H.players.some(p => !p.bot)) { H.code = newCode(); const old = H.peer; H.peer = null; old?.destroy(); openRoom(0); lobby(); }   // another TV has this code
    else H.redial = setTimeout(() => H.ws === ws && openRelay(), taken ? 20000 : 3000);
  };
}
function openRoom(tries) {
  if (H.wsCode !== H.code) { H.wsCode = H.code; openRelay(); }
  try { sessionStorage.setItem('sketchy.room', H.code); } catch {}
  const peer = H.peer = new Peer(PREFIX + H.code, PEER_OPTS); H.net = H.ws?.readyState === 1 ? '' : 'Opening the room…';
  peer.on('open', () => { H.net = ''; if (!H.game) lobby(); });
  peer.on('connection', c => { const w = wire(c); c.on('data', w.data); c.on('close', w.gone); c.on('error', w.gone); });
  peer.on('disconnected', () => { if (H.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch {} }, 1500); });
  peer.on('error', e => {
    if (e.type === 'unavailable-id') { peer.destroy(); if (tries > 3) H.code = newCode(); setTimeout(() => H.peer === peer && openRoom(tries + 1), tries > 3 ? 0 : 1500); if (!H.game) lobby(); }
    else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { H.net = H.ws?.readyState === 1 ? '' : 'Can\'t reach the internet. Retrying…'; if (!H.game) lobby(); if (peer.destroyed || !peer.id || !peer.open) { peer.destroy(); setTimeout(() => H.peer === peer && openRoom(0), 4000); } }
    else if (e.type === 'browser-incompatible') { H.net = 'This TV\'s browser can\'t host. Plug in a laptop instead.'; lobby(); }
  });
}
function offline(p) { if (!p.on) return; p.on = false; p.off = now(); who(); if (!H.game) lobby(); }
function joined(c, m) {
  let p = H.players.find(x => x.id === m.id);
  if (!p) {
    if (H.players.length >= MAX) { const b = H.game ? null : H.players.findIndex(x => x.bot); if (b === null || b < 0) { c.send(JSON.stringify({ t: 'full' })); return; } H.players.splice(b, 1); }
    let name = clean(m.name, 12) || 'Mystery', n = 2; const base = name; while (H.players.some(x => x.name === name)) name = base.slice(0, 10) + ' ' + n++;
    p = { id: String(m.id), name, score: 0, stars: 0, color: tint() }; H.players.push(p); sfx.pop();
  }
  const old = p.conn; p.conn = c; p.on = true; p.seen = now(); if (old && old !== c) try { old.close(); } catch {}
  if (m.av) p.av = safeDraw(m.av); if (m.ch && !p.ch) takeChar(p, m.ch); teamUp(p);
  if (!H.game) lobby(); else { if (!p.view) p.view = waitView('A game is already going. You\'re in the next one. Until then, heckle.'); push(p); who(); }
  return p;
}
/* one player per character; a bot gives up its character when a person wants it */
function takeChar(p, id) {
  if (!charOf(id)) return; const o = H.players.find(x => x !== p && x.ch === id); if (o && !o.bot) return;
  p.ch = id; if (o) o.ch = freeChar();
}
const freeChar = () => { const f = CHARS.filter(c => !H.players.some(p => p.ch === c.id)); return f.length ? pick(f).id : null; };
const tint = () => TINTS.find(t => !H.players.some(p => p.color === t)) || pick(TINTS);
const send = (p, m) => { if (!p.bot && p.on) try { p.conn.send(JSON.stringify(m)); } catch {} };
function push(p) { send(p, { t: 'view', v: p.view, left: H.wait?.left || 0, hold: H.paused, me: { name: p.name, score: p.score, vip: p === boss(), play: !!H.game, ch: p.ch || null, show: !!H.show, team: teamOf(p) && { name: teamOf(p).name, color: teamOf(p).color } }, taken: Object.fromEntries(H.players.filter(x => x.ch && !x.bot).map(x => [x.ch, x.name])) }); }
/* pictures inside a list of choices are shown small, so send phones a lighter copy */
function lite(d) { let n = d.s.reduce((a, s) => a + s.p.length, 0) / 1200; if (n <= 1) return d; n = Math.ceil(n); return { h: d.h, s: d.s.map(s => ({ ...s, p: s.p.filter((v, i) => (i >> 1) % n === 0 || i >= s.p.length - 2) })) }; }
function setView(p, v) { if (v.k === 'pick') v = { ...v, opts: v.opts.map(o => o.d ? { ...o, d: lite(o.d) } : o) }; p.view = v; if (p.bot) botPlay(p, v); else push(p); }
const waitView = msg => ({ k: 'wait', msg });
const allWait = msg => H.players.forEach(p => setView(p, waitView(msg)));
function fromPhone(p, m) {
  p.seen = now(); if (!p.on) { p.on = true; who(); }
  if (m.t === 'ping') return send(p, { t: 'pong' });
  if (m.t === 'in') return answer(p, m);
  if (m.t === 'throw') return splat(p, m);
  if (m.t === 'ammo') return loadAmmo(p, m);
  if (m.t === 'floor') return floorTap(p, m.v);
  if (m.t === 'char') { takeChar(p, m.ch); sfx.pop(); if (H.game) { who(); push(p); } else lobby(); return; }
  if (m.t === 'team') { if (!H.game && H.mode === 'show') { p.team = (p.team + 1) % H.nteams; sfx.tick(); lobby(); } return; }
  if (m.t === 'av') { p.av = safeDraw(m.d); p.ch = null; if (H.game) who(); else lobby(); return; }
  if (m.t === 'hop') { if (H.game) return; const f = document.querySelector(`[data-p="${CSS.escape(p.id)}"]`); if (f) { f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); sfx.boing(); } return; }
  if (m.t === 'boss' && p === boss()) ({ sel: () => GAMES[m.i] && choose(m.i), mode: () => setMode(m.i), auto: autoPick, teams: moreTeams, mix: mixTeams, quit: endShow, start: startGame, bot: addBot, nobot: () => { if (!H.game) { H.players = H.players.filter(x => !x.bot); lobby(); } }, skip, pause: togglePause, end: endGame })[m.a]?.();
}
function answer(p, m) {
  const w = H.wait; if (!w?.ask || w.id !== m.id || !w.list.includes(p) || w.res.has(p)) return;
  const v = p.view; let a = m.a;
  if (v.k === 'draw') a = safeDraw(a, v.h || 1000);
  else if (v.k === 'text') a = Array.isArray(a) ? v.fields.map((f, i) => clean(a[i], f.max || 45)) : null;
  else if (v.k === 'num') { a = a == null ? NaN : Math.round(+a); if (!(a >= v.min && a <= v.max)) a = null; }
  else if (v.k === 'order') { if (!Array.isArray(a) || a.length !== v.items.length || !v.items.every(o => a.includes(o.i))) a = null; }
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
  } else { if (w.floor) { const s = Math.max(0, Math.ceil(w.left)), el = $('#timer'); if (s !== lastSec) { lastSec = s; el.textContent = s; el.classList.toggle('hot', s <= 5); } } if (w.left <= 0) w.ok(); }
}
function hold(w) { return new Promise((ok, no) => { if (H.stop) return no(STOP); H.wait = Object.assign(w, { ok: () => { H.wait = null; $('#timer').className = 'hide'; who(); ok(w.res); }, no: () => { H.wait = null; $('#timer').className = 'hide'; no(STOP); } }); }); }
const sleep = s => hold({ left: s });
function ask(list, mk, secs, opt = {}) {
  const id = 'q' + (++H.seq), w = { ask: true, id, list, res: new Map(), left: secs, opt }, pr = hold(w);
  if (!H.stop) { lastSec = -1; $('#timer').className = ''; $('#timer').textContent = Math.ceil(secs); H.players.forEach(p => setView(p, list.includes(p) ? { ...mk(p), id } : waitView(opt.idle || 'Nothing for you to do. Throw something.'))); who(); }
  return pr;
}
function skip() { if (H.wait && !H.paused) H.wait.left = 0; }
function togglePause() { if (!H.game) return; H.paused = !H.paused; $('.pause')?.remove(); if (H.paused) { $('#tv').append(h('div.pause', null, 'Snack break')); } H.players.forEach(p => send(p, { t: 'time', left: H.wait?.left || 0, hold: H.paused })); }
function endGame() { if (!H.game) return; if (H.paused) togglePause(); H.stop = true; H.wait?.no(); }
/* leaves the screen up long enough to read t, plus extra seconds */
async function readTime(t, extra = 1) { await sleep(1 + t.length * .065 + extra); }
async function startGame() {
  if (H.game || H.players.length < 3 || H.mode === 'show' && H.list.length < 5) return;
  H.players = H.players.filter(p => p.on || now() - p.off < 60000);
  if (H.players.length < 3) return lobby();
  H.stop = false; H.quit = false; $('#gctl').classList.remove('hide'); $('#arc').classList.add('hide'); $('#lob')?.remove(); music(false);
  try { if (H.mode === 'show') await artShow(H.list.map(i => GAMES[i])); else { await playGame(GAMES[H.sel]); await podium(); } } catch (e) { if (e !== STOP) console.error(e); }
  music(false); H.game = null; H.show = null; H.wait = null; H.stop = false; H.players.forEach(p => { p.play = false; p.view = null; }); $('#gctl').classList.add('hide'); $('#arc').classList.remove('hide'); $('#quit').classList.add('hide'); $('#timer').className = 'hide'; lobby();
}
async function playGame(g, label) {
  H.game = g; H.players.forEach(p => { p.score = 0; p.play = true; teamUp(p); });
  head(label || 'How to play'); allWait('Look at the TV for the rules.'); who(); sfx.win(); music(false);
  body(pic('game-' + GAME_ART[GAMES.indexOf(g)], '.gamepic'), h('div.say', null, h('h1', null, g.name), h('ol', null, g.rules.map(r => h('li', null, r))))); await sleep(13);
  await g.run(active());
}

/* ================= TV: drawing the screen ================= */
function head(t, sub) { $('#head').replaceChildren(h('h2', null, t), sub ? h('p', null, sub) : ''); }
function body(...k) { $('#body').replaceChildren(); fill($('#body'), ...k); }
const MAGS = ['#f2412e', '#ffd02f', '#2c5fe0', '#58b531', '#ff7fae'];
function pap(d, w, o = {}) { const i = o.i ?? rnd(9); sfx.slap(); return h('div.pap' + (HAVE.has('mag-0') ? '.mg' : ''), { style: { '--mi': `url(art/mag-${i % 8}.webp)`, '--r': o.r ?? ((i * 37) % 7 - 3) * .8 + 'deg', '--m': MAGS[i % 5], animationDelay: (o.delay || 0) + 's', width: w + 1.4 + 'rem' } }, d instanceof Node ? d : sheet(d, rem(w), o.anim), o.title && h('p', null, o.title, o.by && h('small', null, o.by))); }
const portrait = (p, w) => p.ch ? mugshot(p.ch, w + 'rem') : sheet(p.av, rem(w));
const shade = p => teamOf(p)?.color || p.color;
function face(p, w) { return h('div.face' + (p.on ? '' : '.off'), { 'data-p': p.id, style: { '--c': shade(p) } }, portrait(p, w), h('span', null, p.name)); }
const crowd = n => { const w = Math.min(6.6, 92 / Math.max(1, n) - .5); $('#who').style.setProperty('--fw', w + 'rem'); $('#who').style.gap = n > 11 ? '.5rem' : '1rem'; return w; };
function who() {
  const el = $('#who'); if (!el) return; if (!H.game) return el.replaceChildren();
  const w = H.wait, fw = crowd(active().length); el.replaceChildren(...active().map(p => { const f = face(p, Math.min(4, fw - 1.2)); if (w?.ask && w.res.has(p)) f.classList.add('done'); if (w?.ask && !w.list.includes(p)) f.style.opacity = .5; return f; }));
}
function hang(items, o = {}) {                   // a wall of drawings: items = [{d,title,by}]
  const n = items.length, ratio = Math.max(...items.map(x => x.d.h)) / 1000, tall = ratio > 1.3, rows = n > (tall ? 10 : 5) ? 2 : 1, cols = Math.ceil(n / rows), txt = o.text ? (n > 12 ? 4 : 5.4) : 0, gap = tall || n > 12 ? 1 : 2;
  const w = Math.min(90 / cols - 1.4 - gap, (34 / rows - txt - 2.6) / ratio);
  const els = items.map((x, i) => pap(x.d, w, { ...x, i, delay: i * .12 }));
  body(h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '1.8rem ' + gap + 'rem', justifyContent: 'center', width: Math.min(92, cols * (w + 1.5 + gap)) + 'rem' } }, els));
  if (w < 10) els.forEach(e => e.classList.add(w < 7 ? 'xs' : 'sm')); return els;
}
async function scores(title = 'The damage so far') {
  allWait('Check the scores on the TV.'); head(title); const ps = [...active()].sort((a, b) => b.score - a.score), top = Math.max(1, ps[0].score), two = ps.length > 10, hgt = Math.min(5, 34 / Math.ceil(ps.length / (two ? 2 : 1)) - .6);
  const bars = ps.map(p => h('div.bar', { style: { height: hgt + 'rem', '--c': shade(p), '--w': '0%' } }, portrait(p, hgt), h('div', null, h('span', null, p.name), h('span', null, p.score))));
  body(h('div.board' + (two ? '.two' : ''), { style: two ? { gridTemplateRows: `repeat(${Math.ceil(ps.length / 2)},auto)` } : {} }, bars)); setTimeout(() => bars.forEach((b, i) => b.style.setProperty('--w', ps[i].score / top * 100 + '%')), 60); sfx.good(); await sleep(6);
}
const some = (l, n = 6) => l.length > n ? l.slice(0, n).join(', ') + ' and ' + (l.length - n) + ' more' : l.length > 2 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l.join(' and ');
async function podium() {
  const ps = [...active()].sort((a, b) => b.score - a.score), win = ps.filter(p => p.score === ps[0].score); win.forEach(p => p.stars++);
  head('And the winner is…'); body(pic('winner', '.cup')); allWait('Moment of truth. Look up.'); sfx.roll(); await sleep(2.4);
  const names = some(win.map(p => p.name), 3), last = ps[ps.length - 1];
  head(names + (win.length > 1 ? ' win!' : ' wins!'), 'With ' + ps[0].score + ' completely real points');
  body(win.slice(0, 3).map(p => { const w = win.length > 1 ? 20 : 26; return pap(p.ch ? mugshot(p.ch, w + 'rem') : p.av || { h: 1000, s: [] }, w, { title: p.name, by: p.ch && charOf(p.ch).name }); }), h('div.notes.one', { style: { flex: '0 1 34rem' } }, ps.filter(p => !win.includes(p)).slice(0, 4).map((p, i) => h('div.note', null, ['Red ribbon', 'White ribbon', 'Pink ribbon', 'Free sticker'][i] + ': ' + p.name, h('small', null, p.score + ' pts' + (p === last && ps.length > 2 ? ', ' + pick(LOSER_TITLES) : ''))))));
  fill($('#body .pap'), pic('winner', '.cup.small')); confetti();
  sfx.win(); allWait('Good game. Throw tomatoes at the winner.'); await readTime(names + (win.length > 1 ? ' win!' : ' wins!') + ' Everyone else, please be nicer to the winner than they will be to you.', 8);
}
function lobby() {
  if (H.game || !$('#stage')) return; const show = H.mode === 'show'; H.players.forEach(teamUp);
  $('#head').replaceChildren(h('div', { style: { fontSize: '6rem', whiteSpace: 'nowrap' } }, (() => { const m = magnets('Sketchy Behavior'); m.style.flexWrap = 'nowrap'; m.style.justifyContent = 'flex-start'; return m; })()));
  const local = /^file:/.test(location.protocol), url = location.origin + location.pathname + '#' + H.code, qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  const n = H.players.length, g = GAMES[H.sel], ready = n >= 3 && (!show || H.list.length >= 5), b1 = (t, f, on) => h('button.tab' + (on ? '.on' : ''), { onclick: f }, t);
  body(h('div', { style: { display: 'flex', gap: '2.4rem', alignItems: 'center', width: '100%' } },
    h('div.ticket', null, local ? h('p', { style: { color: 'var(--red)' } }, 'Phones can\'t open a file on this computer. Put this page on a website first, then open it from there.') : svg(qr.createSvgTag({ scalable: true, margin: 0 })), h('div.big', null, H.code), h('p', null, H.net || (local ? '' : 'Scan it, or go to ' + (location.host + location.pathname).replace(/\/(index\.html)?$/, '')))),
    h('div.menu', null,
      h('div.tabs', null, b1('One game', () => setMode('one'), !show), b1('Art Show', () => setMode('show'), show), h('span'), show && b1(H.nteams + ' teams', moreTeams), show && b1('Mix teams', mixTeams), b1(show ? 'Pick for us' : 'Surprise us', autoPick)),
      h('div.games', null, GAMES.map((x, i) => { const at = H.list.indexOf(i), on = show ? at >= 0 : i === H.sel; return h('button' + (on ? '.on' : ''), { onclick: () => choose(i) }, h('b', null, x.name), h('i', null, show && on ? 'Game ' + (at + 1) : x.kind)); })),
      h('div.blurb', null, show ? [h('b', null, 'Art Show: '), 'teams play 5 to 10 games in a row, then Awards Night. ' + H.list.length + ' picked' + (H.list.length < 5 ? ', pick ' + (5 - H.list.length) + ' more.' : '.')] : [pic('mini-' + GAME_ART[H.sel], '.mini'), h('b', null, g.name + ': '), g.tag]))));
  const w = crowd(n);
  $('#who').replaceChildren(...n ? H.players.map(p => { const f = face(p, Math.min(4.8, w - 1)); f.title = 'Click to remove'; f.style.cursor = 'pointer'; f.onclick = () => { send(p, { t: 'bye' }); H.players = H.players.filter(x => x !== p); lobby(); }; if (p.stars) f.append(h('b.star', null, p.stars + (p.stars > 1 ? ' wins' : ' win'))); return f; }) : [h('p', { style: { color: '#fff', fontWeight: 900, fontSize: '2.2rem' } }, 'Nobody\'s here yet. 3 to ' + MAX + ' players.')]);
  $('#lob')?.remove(); $('#stage').append(h('div', { id: 'lob', style: { position: 'absolute', right: '3rem', top: '2.6rem', display: 'flex', gap: '1.4rem' } }, h('button.go.b', { onclick: addBot }, 'Add bot'), h('button.go', { onclick: startGame, disabled: !ready, style: { opacity: ready ? 1 : .5 } }, 'Start')));
  const b = boss(); H.players.forEach(p => { p.view = { k: 'lobby', n, sel: H.sel, mode: H.mode, list: H.list, teams: H.nteams, boss: b?.name, games: p === b ? GAMES.map(g => ({ name: g.name, tag: g.tag, kind: g.kind })) : [] }; push(p); });
  if (!S.tune) music(true);
}
function choose(i) { if (H.game) return; if (H.mode === 'show') { const at = H.list.indexOf(i); if (at >= 0) H.list.splice(at, 1); else if (H.list.length < 10) H.list.push(i); } H.sel = i; sfx.tick(); lobby(); }
function setMode(m) { if (H.game) return; H.mode = m === 'show' ? 'show' : 'one'; sfx.tick(); lobby(); }
function autoPick() { if (H.game) return; if (H.mode === 'show') H.list = shuffle(GAMES.map((g, i) => i)).slice(0, 6); else H.sel = rnd(GAMES.length); sfx.pop(); lobby(); }

/* things thrown at the TV */
function splat(p, m) {
  const own = p.ammo?.get(m.k), kind = own || (Object.hasOwn(AMMO, m.k) ? AMMO[m.k] : null); if (!kind) return;
  const fx = $('#fx'), x = Math.max(0, Math.min(1, +m.x || 0)) * 100, y = Math.max(0, Math.min(1, +m.y || 0)) * 56, t = now();
  if (fx.querySelectorAll('.fly,.txt').length > 13 || t - (p.shot || 0) < 250) return; p.shot = t; p.thrown = p.thrown || {}; const key = own ? 'own' : m.k; p.thrown[key] = (p.thrown[key] || 0) + 1;
  const sign = own && h('small', null, p.name);          // homemade things are signed
  if (kind.w) { const e = h('div.txt', { style: { left: x + 'rem', top: y + 'rem', '--c': p.color, fontSize: Math.min(5, 34 / kind.w.length + 1.4) + 'rem' } }, kind.w, sign); fx.append(e); setTimeout(() => e.remove(), own ? 2600 : 1600); if (own) e.style.animation = 'linger 2.6s forwards'; m.k === 'boo' ? tone(130, 0, .4, 'sawtooth', .08, 90) : (tone(500, 0, .08), tone(420, .12, .08)); return; }
  const e = h('div.fly' + (own ? '.own' : ''), null, own ? cutout(kind.d, rem(13)) : kind.mag != null ? pic('mag-' + kind.mag) : svg(ART[m.k]), sign); fx.append(e);
  const end = `translate(${x}rem,${y}rem)`, a = e.animate([{ transform: `translate(${rnd(100)}rem,62rem) scale(2.4)` }, { transform: end + ' scale(1) rotate(360deg)' }], { duration: still ? 1 : 420, easing: 'ease-in', fill: 'forwards' });
  a.onfinish = () => { if (kind.goo) { e.replaceChildren(svg(ART.splat.replace('#e0301e', kind.goo[0]).replace('#ffb59a', kind.goo[1]))); sfx.splat(); } else m.k === 'goose' ? (tone(320, 0, .12, 'sawtooth', .07, 240), tone(300, .16, .16, 'sawtooth', .07, 210)) : sfx.pop(); e.animate([{ transform: end + ' scale(1.25)', opacity: 1 }, { transform: end + ' scale(1.25)', opacity: 1, offset: .7 }, { transform: `translate(${x}rem,${y + (m.k === 'heart' || m.k === 'star' ? -9 : 4)}rem) scale(1.25)`, opacity: 0 }], { duration: own ? 2800 : 1900 }).onfinish = () => e.remove(); };
}
function loadAmmo(p, m) {
  if (!/^own[a-z0-9]{1,9}$/.test(m.id)) return; const o = m.d ? { d: lite(safeDraw(m.d)) } : { w: clean(m.w, 18) }; if (m.d ? !o.d.s.length : !o.w) return;
  p.ammo ||= new Map(); p.ammo.set(m.id, o); if (p.ammo.size > 8) p.ammo.delete(p.ammo.keys().next().value);
}

/* ================= someone has the floor: the audience can vote for more time, or to move on ================= */
async function spotlight(p, secs, msg, next) {          // msg(player) is what their phone says. Gives 'skip' when the audience has heard enough
  const f = { n: ++H.seq, p, more: new Set(), skip: new Set(), ext: 0 }, w = { left: secs, floor: f };
  H.players.forEach(x => setView(x, { ...waitView(msg(x)), floor: { n: f.n, me: x === p, next } }));
  const pr = hold(w); if (!H.stop) { lastSec = -1; $('#timer').className = ''; $('#timer').textContent = Math.ceil(secs); floorVotes(w); }
  try { await pr; } finally { $('#votes')?.remove(); } return f.end;
}
function floorVotes(w, note) {
  const f = w.floor, crowd = H.players.filter(x => !x.bot && x.on && x !== f.p), n = crowd.length, got = s => crowd.filter(x => s.has(x)).length, needM = Math.max(1, Math.ceil(n / 2)), needS = Math.floor(n / 2) + 1;
  if (n && f.ext < 4 && got(f.more) >= needM) { f.ext++; f.more.clear(); w.left += 15; lastSec = -1; sfx.good(); note = '+15 seconds!'; }
  if (n && got(f.skip) >= needS) { f.end = 'skip'; w.left = 0; sfx.boing(); note = 'Moving on!'; }
  const m = got(f.more), s = got(f.skip); $('#votes')?.remove();
  if (n) $('#stage').append(h('div', { id: 'votes' }, note && h('b', null, note), f.ext < 4 ? h('span', null, 'More time ', h('i', null, m + '/' + needM)) : h('span', null, 'No more extra time'), h('span', null, 'Move on ', h('i', null, s + '/' + needS))));
  crowd.forEach(x => send(x, { t: 'floor', n: f.n, m, s, needM, needS, full: f.ext > 3, mine: f.more.has(x) ? 'more' : f.skip.has(x) ? 'skip' : '' }));
}
function floorTap(p, v) {
  const w = H.wait, f = w?.floor; if (!f || H.paused) return;
  if (p === f.p) { if (v === 'next') { f.end = 'next'; w.left = 0; } return; }
  if (v !== 'more' && v !== 'skip' || (v === 'more' && f.ext > 3)) return;
  const on = f[v].has(p); f.more.delete(p); f.skip.delete(p); if (!on) f[v].add(p); sfx.tick(); floorVotes(w);
}

/* ================= BOTS (they are terrible, on purpose) ================= */
const BOTS = ['Botticelli', 'Vincent Van Bot', 'Pablo Bytecasso', 'Mona Glitcha', 'Clawed Monet', 'Bob Reboot', 'Frida Kilobyte', 'Michelangel0', 'Toaster', 'Kevin.exe', 'Beep Boop', 'Ctrl Alt Dolly', 'Wi-Fi Steve', 'Dot Matrix', 'Printer Jam', 'Spam Folder', 'Unit 7', 'Gearald', 'Error 404', 'Chip'];
function addBot() {
  if (H.game || H.players.length >= MAX) return; const n = BOTS.find(b => !H.players.some(p => p.name === b)); if (!n) return;
  H.players.push({ id: 'bot' + (++H.seq), bot: true, on: true, name: n, score: 0, stars: 0, color: tint(), av: doodle(1000, 0), ch: freeChar() }); sfx.pop(); lobby();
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
/* a bot's head (0), body (1) or legs (2), lined up with the neck marks */
function limb(k) {
  const c = pick(INKS), s = [], j = n => rnd(n * 2) - n, add = (col, w, ...p) => s.push({ c: col, w, p });
  const oval = (x, y, rx, ry, col = c, w = 18) => { const p = []; for (let a = 0; a <= 6.6; a += .3) p.push(Math.round(x + Math.cos(a) * rx + j(5)), Math.round(y + Math.sin(a) * ry + j(5))); add(col, w, ...p); };
  if (k === 0) {
    const w = 190 + rnd(110), y = 310; oval(500, y, w, 190); add(c, 18, 440, y + 180, 420, 600); add(c, 18, 560, y + 180, 580, 600);
    const e = 1 + rnd(3); for (let i = 0; i < e; i++) { const x = 500 + (i - (e - 1) / 2) * 130; oval(x, y - 50, 40, 34 + rnd(20), INKS[0], 12); oval(x + j(12), y - 50, 7, 7, INKS[0], 14); }
    add(INKS[0], 14, 400, y + 80, 450, y + 80 + j(40), 540, y + 80 + j(40), 600, y + 80);
    if (rnd(2)) { add(c, 18, 500 - w * .6, y - 140, 500 - w * .8, 60, 500 - w * .3, y - 175); add(c, 18, 500 + w * .6, y - 140, 500 + w * .8, 60, 500 + w * .3, y - 175); } else for (let x = 420; x < 600; x += 40) add(c, 14, x, y - 180, x + j(40), 60);
  } else if (k === 1) {
    add(c, 18, 420, 0, 410, 90); add(c, 18, 580, 0, 590, 90); oval(500, 300, 170 + rnd(90), 220); add(c, 18, 420, 500, 410, 600); add(c, 18, 580, 500, 590, 600);
    for (const d of [-1, 1]) add(c, 18, 500 + d * 170, 220, 500 + d * 330, 260 + j(140), 500 + d * 420, 260 + j(200)); for (let y = 200; y < 420; y += 80) oval(500, y, 12, 12, INKS[0], 12);
  } else {
    add(c, 18, 410, 0, 380, 60, 620, 60, 590, 0); const n = 2 + rnd(2); for (let i = 0; i < n; i++) { const x = 500 + (i - (n - 1) / 2) * (200 / (n - 1)), f = i < n / 2 ? -1 : 1; add(c, 22, x, 60, x + j(50), 280, x, 500); oval(x + f * 45, 520, 75, 32, INKS[0], 16); }
  }
  return { h: 600, s };
}
/* joins a head, a body and legs into one creature: closes the empty space between them, lines them up and sews the seams */
function stitch(parts) {
  const out = [], edge = (d, low) => {                  // where a part ends (low) or starts, not counting the eraser
    let y = low ? -1e9 : 1e9; const each = f => d.s.forEach(s => { if (s.c !== '#fffdf7') for (let i = 0; i < s.p.length; i += 2) f(s.p[i], s.p[i + 1]); });
    each((_, v) => { y = low ? Math.max(y, v) : Math.min(y, v); }); let a = 1e9, b = -1e9; each((x, v) => { if (Math.abs(v - y) < 60) { a = Math.min(a, x); b = Math.max(b, x); } });
    return { y, x: (a + b) / 2, w: b - a };
  };
  let last = null, top = 0;
  for (const d of parts) {
    if (!d.s.some(s => s.c !== '#fffdf7')) continue;
    const t = edge(d, false), b = edge(d, true); let dx = 0, dy = top;
    if (!last) dy = 40 - t.y;
    else { const gap = t.y + top - last.y; if (gap > 0) { dy = top - gap; dx = Math.max(-450, Math.min(450, last.x - t.x)); } }
    if (last) { const w = Math.max(90, Math.min(260, Math.max(last.w, t.w))) / 2, y = last.y, sew = []; for (let x = last.x - w; x <= last.x + w; x += 45) sew.push({ c: '#1d1a2b', w: 9, p: [x - 8, y - 26, x + 8, y + 26].map(Math.round) }); out.push({ c: '#1d1a2b', w: 9, p: [last.x - w - 15, y, last.x + w + 15, y].map(Math.round) }, ...sew); }
    out.push(...d.s.map(s => ({ ...s, p: s.p.map((v, i) => Math.round(i % 2 ? v + dy : v + dx)) })));
    last = { y: b.y + dy, x: b.x + dx, w: b.w }; top = dy + 600;
  }
  return { h: Math.max(700, Math.min(1900, Math.round((last?.y || 0) + 50))), s: out };
}
function botPlay(p, v) {
  if (!v.id) return; const id = v.id;
  setTimeout(() => answer(p, { id, a: v.k === 'draw' ? (v.part == null ? doodle(v.h || 1000) : limb(v.part)) : v.k === 'text' ? v.fields.map(f => pick(f.pool || DECOYS)) : v.k === 'num' ? v.min + rnd(v.max - v.min + 1) : v.k === 'order' ? shuffle(v.items.map(o => o.i)) : pick(v.opts).i }), (1500 + rnd(6000)) / SPEED);
}

/* ================= THE GAMES ================= */
function deal(key, list, n) { let d = H.used[key] || []; if (d.length < n) d = shuffle(list); H.used[key] = d.slice(n); return d.slice(0, n); }
const GAMES = [
{ name: 'Museum of Lies', kind: 'Drawing', tag: 'Draw something ridiculous. Everyone else makes up a fake title. Find the real one.',
  rules: ['Your phone gives you a ridiculous thing to draw.', 'Everyone else invents a fake title for it.', 'Find the real title. Score when people fall for yours.'],
  async run(ps) {
    const rounds = ps.length < 5 ? 2 : 1;
    for (let r = 0; r < rounds; r++) {
      head('Draw it, you coward', 'Your prompt is on your phone. Keep it secret.'); body(h('div.say', null, 'No words. No numbers. No asking for help.')); music(true);
      const pr = deal('lies', LIES_PROMPTS, ps.length), art = await ask(ps, p => ({ k: 'draw', title: 'Draw: ' + pr[ps.indexOf(p)], sub: 'No words allowed in the picture.' }), 90); music(false);
      for (const a of shuffle(ps).slice(0, 8)) await this.show(a, art.get(a) || { h: 1000, s: [] }, pr[ps.indexOf(a)], ps);
      if (r < rounds - 1) await scores();
    }
  },
  async show(a, d, truth, ps) {
    const others = ps.filter(p => p !== a);
    head('What on earth is this?', 'A masterpiece by ' + a.name); body(pap(d, 31, { anim: 4 })); allWait('Look at the TV. Really look at it.'); await sleep(6.5);
    body(pap(d, 31), h('div.say', { style: { maxWidth: '40rem' } }, 'Everyone but ' + a.name + ': write a fake title that sounds real.')); music(true);
    await bluff({ ps: others, truth, author: a, pic: w => pap(d, w), d, title: 'Make up a title people will believe', label: 'This is a drawing of…', pool: DECOYS, fill: shuffle(DECOYS), what: 'title' });
  } },
{ name: 'Frankenfriends', kind: 'Drawing', tag: 'One person draws the head, another the body, another the legs. Nobody sees the rest.',
  rules: ['Draw a head. Pass it on. Draw a body for someone else\'s head. Then legs.', 'You only see a tiny sliver of what came before.', 'Name the monster, then vote for the best mistake.'],
  async run(ps) {
    const n = ps.length, parts = ['head', 'body', 'legs'], mon = ps.map(() => ({ parts: [], by: new Set() })), fit = d => Math.min(28, 31500 / d.h), bits = deal('mon', MONSTER_BITS, Math.min(n * 3, MONSTER_BITS.length)); music(true);
    for (let k = 0; k < 3; k++) {
      head(['Heads first', 'Now a body', 'Finally, legs'][k], ['Leave the neck between the dotted lines.', 'Connect it to the sliver at the top.', 'Connect it, then finish it off.'][k]); body(h('div.say', null, h('h1', null, 'Draw the ' + parts[k]), 'Your phone says what kind.'));
      const at = p => (ps.indexOf(p) + n - k % n) % n;
      const r = await ask(ps, p => ({ k: 'draw', h: 600, y0: k ? -90 : 0, peek: k ? mon[at(p)].parts[k - 1] : null, neck: k < 2, part: k, title: 'Draw the ' + parts[k] + ' of ' + bits[(ps.indexOf(p) + k * n) % bits.length], sub: k ? 'The blue strip is the last person\'s part. Connect to it.' : 'Just the head. End at the dotted lines.' }), 60);
      ps.forEach(p => { const m = mon[at(p)]; m.parts[k] = r.get(p) || { h: 600, s: [] }; m.by.add(p); });
    }
    mon.forEach(m => m.d = stitch(m.parts));
    head('It lives. Now name it.', 'Each phone has one finished monster.'); body(h('div.say', null, 'Every monster deserves a name and a useless power.'));
    const nm = await ask(ps, p => ({ k: 'text', title: 'Meet your monster', d: mon[(ps.indexOf(p) + n - 3 % n) % n].d, fields: [{ label: 'Its name', max: 26, pool: MONSTER_NAMES }, { label: 'Its special power', max: 50, pool: MONSTER_POWERS }], btn: 'It is alive' }), 60); music(false);
    ps.forEach(p => { const m = mon[(ps.indexOf(p) + n - 3 % n) % n], t = nm.get(p); m.name = t?.[0] || pick(MONSTER_NAMES); m.power = t?.[1] || pick(MONSTER_POWERS); m.by.add(p); });
    for (const m of mon) {
      allWait('A monster approaches. Arm yourself.'); head('Who goes there?'); body(pap(m.d, fit(m.d), { anim: 5 })); sfx.roll(); await sleep(5.6);
      m.by.forEach(p => send(p, { t: 'keep', d: m.d, title: m.name, by: names([...m.by]) })); head(m.name); body(pap(m.d, fit(m.d)), h('div.say', { style: { maxWidth: '50rem' } }, h('h1', { style: { fontSize: '4.4rem' } }, m.name), h('p', null, 'Special power: ' + m.power), h('p', { style: { fontSize: '1.9rem', marginTop: '1.4rem' } }, 'Blame ' + [...m.by].map(p => p.name).join(', ')))); sfx.win(); await readTime(m.name + '. Special power: ' + m.power, 3);
    }
    head('Which one gets to live on the fridge?', 'Vote on your phone'); const els = hang(mon.map(m => ({ d: m.d, title: m.name })), { text: true });
    const v = await ask(ps, () => ({ k: 'pick', title: 'Pick the best monster', opts: mon.map((m, i) => ({ i, d: m.d, label: m.name })) }), 30);
    await tally(els, mon.map((m, i) => ({ by: [...m.by], n: [...v.values()].filter(x => x === i).length, name: m.name })), 300);
  } },
{ name: 'Squiggle Rescue', kind: 'Drawing', tag: 'Everyone gets the same ugly squiggle. Turn it into something. Win an award you may not want.',
  rules: ['Everybody gets the same squiggle.', 'Turn it into something and give it a title.', 'Then we announce the awards. You won\'t know what they are until it\'s too late.'],
  async run(ps) {
    const rounds = ps.length > 9 ? 1 : 2;
    for (let r = 0; r < rounds; r++) {
      const sq = squiggle(); head('Round ' + (r + 1) + ': save this squiggle', 'Turn it into literally anything'); body(pap(sq, 31, { anim: 2 })); music(true);
      const art = await ask(ps, () => ({ k: 'draw', base: sq, color: INKS[5], title: 'Turn this squiggle into something', sub: 'It can be anything. It should be weird.' }), 75);
      const work = ps.map(p => ({ p, d: { h: 1000, s: [...(art.get(p)?.s || []), ...sq.s] } }));
      head('Now explain yourselves', 'Every piece needs a title'); body(h('div.say', null, 'A great title can save a terrible drawing.'));
      const ti = await ask(ps, p => ({ k: 'text', title: 'Title your masterpiece', d: work[ps.indexOf(p)].d, fields: [{ label: 'It is called…', max: 40, pool: SQUIGGLE_TITLES }], btn: 'Frame it' }), 35); music(false);
      work.forEach(w => w.t = ti.get(w.p)?.[0] || pick(SQUIGGLE_TITLES));
      for (const w of shuffle(work)) { allWait('Gallery time. Heckling is encouraged.'); head('“' + w.t + '”', 'by ' + w.p.name); body(pap(w.d, 32, { anim: 1.8 })); await sleep(1.2); await readTime(w.t, 2); }
      for (const aw of deal('aw', AWARDS, 2)) {
        head(aw, 'Vote on your phone for who wins this award'); const els = hang(work.map(w => ({ d: w.d, title: w.t })), { text: true });
        const v = await ask(ps, p => ({ k: 'pick', title: aw, sub: 'Who wins this award?', opts: work.map((w, i) => ({ i, d: w.d, label: w.t, p: w.p })).filter(o => o.p !== p).map(({ i, d, label }) => ({ i, d, label })) }), 30);
        await tally(els, work.map((w, i) => ({ by: [w.p], n: [...v.values()].filter(x => x === i).length, name: w.p.name })), 500);
      }
      if (r < rounds - 1) await scores();
    }
  } },
{ name: 'The Clueless One', kind: 'Drawing', tag: 'Everyone draws the same thing, except one person who has no idea what it is.',
  rules: ['Everyone gets the same thing to draw, except one clueless person.', 'The clueless one only knows the category, and has to fake it.', 'Argue about the drawings. Vote out the faker.'],
  async run(ps) {
    let order = shuffle(ps);
    for (let r = 0; r < 3; r++) {
      const cl = order[r % order.length], cat = deal('cat', Object.keys(CLUELESS), 1)[0], all = CLUELESS[cat], word = pick(all);
      head('Round ' + (r + 1) + ': ' + cat, 'Somebody here has no idea what they\'re drawing'); body(h('div.say', null, h('h1', null, 'Shhh.'), 'Read your phone. Tell no one. Hide your screen.')); music(true);
      const art = await ask(ps, p => p === cl ? { k: 'draw', title: 'You are the clueless one!', sub: 'The category is “' + cat + '”. Fake it. Look confident.' } : { k: 'draw', title: 'Draw: ' + word, sub: 'One person doesn\'t know this. Don\'t make it too obvious.' }, 60); music(false);
      allWait('Look at the TV. Accuse someone.'); head('One of these people is faking', 'Argue! Voting opens in a moment.'); const items = ps.map(p => ({ d: art.get(p) || { h: 1000, s: [] }, title: p.name })), els = hang(items, { text: true }); await sleep(22);
      head('Who is clueless?', 'Vote on your phone');
      const v = await ask(ps, p => ({ k: 'pick', title: 'Who is faking?', opts: ps.map((x, i) => ({ i, d: items[i].d, label: x.name })).filter(o => ps[o.i] !== p) }), 30);
      const n = ps.map((_, i) => [...v.values()].filter(x => x === i).length), ci = ps.indexOf(cl), most = Math.max(...n), caught = most > 0 && n[ci] === most;
      els.forEach((e, i) => n[i] && e.append(h('div.n', null, n[i]))); allWait('Drumroll…'); head('The clueless one was…'); sfx.roll(); await sleep(3.5);
      els[ci].classList.add('win'); head('It was ' + cl.name + '!', caught ? 'Caught. Completely caught.' : 'And they got away with it!'); caught ? sfx.good() : sfx.bad();
      for (const [p, i] of v) if (i === ci) p.score += 500; if (!caught) cl.score += 1000; await readTime(cl.name + ' was clueless' + (caught ? ', and everybody knew it.' : ', and got away with it.'), 2);
      head('Last chance, ' + cl.name, 'What was everyone else drawing?'); const ch = shuffle([word, ...shuffle(all.filter(x => x !== word)).slice(0, 4)]);
      const g = await ask([cl], () => ({ k: 'pick', title: 'What was everyone drawing?', sub: 'Get it right for 500 points.', opts: ch.map((label, i) => ({ i, label })) }), 20, { idle: cl.name + ' is guessing. Say nothing helpful.' }), ok = ch[g.get(cl)] === word;
      if (ok) cl.score += 500; head('It was: ' + word, ok ? cl.name + ' guessed it! +500' : cl.name + ' guessed “' + (ch[g.get(cl)] ?? 'nothing at all') + '”'); ok ? sfx.good() : sfx.bad(); allWait('Well, now you know.'); await readTime('It was ' + word, 3);
      if (r < 2) await scores();
    }
  } }
];
async function tally(els, rows, pts) {
  allWait('Counting votes. By hand. Slowly.'); sfx.roll(); await sleep(1.6); const top = Math.max(...rows.map(r => r.n)), w = [];
  rows.forEach((r, i) => { if (!r.n) return; els[i].append(h('div.n', null, r.n)); r.by.forEach(p => p.score += r.n * pts); if (r.n === top) { els[i].classList.add('win'); r.by.forEach(p => p.score += 500); w.push(r.name); } });
  if (w.length) { const t = some(w, 3); head(t + (w.length > 1 ? ' win it' : ' wins it'), 'Congratulations, or sorry'); sfx.good(); await readTime(t, 3); } else { head('Nobody voted', 'Tough crowd'); sfx.bad(); await sleep(3); }
}
function squiggle() {
  const p = []; let x = 250 + rnd(500), y = 250 + rnd(500), a = Math.random() * 6.3, turn = 0;
  for (let i = 0; i < 26; i++) { p.push(Math.round(x), Math.round(y)); if (i % 5 === 0) turn = (Math.random() - .5) * 1.7; a += turn; let nx = x + Math.cos(a) * 60, ny = y + Math.sin(a) * 60; if (nx < 150 || nx > 850 || ny < 150 || ny > 850) { a = Math.atan2(500 - y, 500 - x); nx = x + Math.cos(a) * 60; ny = y + Math.sin(a) * 60; } x = nx; y = ny; }
  return { h: 1000, s: [{ c: INKS[0], w: 22, p }] };
}


