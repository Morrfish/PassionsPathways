/* Grimvale: playing together. Room codes over PeerJS (peer-to-peer), the same way Promptlands does it.
   The player who opens the room is the host: their browser runs the match and passes everything along.
   Add ?fakenet to the address to test with two tabs of one browser and no internet (uses BroadcastChannel). */
(function () {
  'use strict';
  const PL = window.GC, FAKE = /[?&]fakenet/.test(location.search), PREFIX = 'grimvale-v1-';
  const Net = PL.Net = {
    peer: null, online: false, isHost: false, code: null, myId: null,
    conns: {}, hostConn: null, onMessage: null, onJoin: null, onLeave: null, onStatus: null, MAX: 9
  };
  /* The online play library drops any message of 16,300 bytes or more without a word. So a big message (the whole world for a
     friend who joins, a large fill) is cut into small parts here and put back together on the other side. */
  const PART = 3000, LIMIT = 16000, parts = {}; let partId = 0;
  const bytes = x => new TextEncoder().encode(typeof x === 'string' ? x : JSON.stringify(x)).length;
  function pack(c, msg) {
    const str = JSON.stringify(msg); if (str === undefined) return;
    if (str.length < PART) { c.send(msg); return; }
    const id = ++partId, n = Math.ceil(str.length / PART); for (let i = 0; i < n; i++) c.send({ t: '_p', id, i, n, s: str.slice(i * PART, (i + 1) * PART) });
  }
  function unpack(from, d) {
    if (!d || d.t !== '_p') { if (Net.onMessage) Net.onMessage(from, d); return; }
    const k = from + ':' + d.id, n = d.n | 0, a = parts[k] = parts[k] || []; if (n < 1 || n > 4000 || typeof d.s !== 'string') { delete parts[k]; return; } a[d.i | 0] = d.s;
    for (let i = 0; i < n; i++) if (a[i] === undefined) return;
    delete parts[k]; let m; try { m = JSON.parse(a.slice(0, n).join('')); } catch (e) { return; } if (Net.onMessage) Net.onMessage(from, m);
  }
  const fakeWire = d => { if (bytes(d) >= LIMIT) { console.error('net: message too big, dropped (' + bytes(d) + ' bytes)'); return null; } return JSON.parse(JSON.stringify(d)); };
  const status = (s, msg) => { if (Net.onStatus) Net.onStatus(s, msg); };
  const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
  function nice(e, code) {
    const t = e && e.type;
    if (t === 'peer-unavailable') return 'No match found with the code ' + (code || '') + '. Check the code, and that your friend still has the match open.';
    if (t === 'network' || t === 'server-error' || t === 'socket-error') return 'Could not reach the online play server. Your network may block it. You can still practice on your own.';
    if (t === 'unavailable-id') return 'That code is already being used. Try again.';
    if (t === 'browser-incompatible') return 'This browser cannot do online play.';
    return 'Online play had a problem: ' + (e && (e.message || t) || 'unknown');
  }

  /* ---- a stand-in for the internet, for testing ---- */
  function fakeHost(done) {
    const code = 'TEST1', ch = new BroadcastChannel(PREFIX + code); Net.peer = { destroy() { ch.close(); } };
    const mk = id => ({ open: true, peer: id, send(d) { const w = fakeWire(d); if (w) ch.postMessage({ to: id, from: 'host', d: w }); }, close() { ch.postMessage({ to: id, from: 'host', bye: 1 }); } });
    ch.onmessage = ev => {
      const m = ev.data; if (m.to !== 'host') return;
      if (m.hello) { if (Object.keys(Net.conns).length >= Net.MAX) return; Net.conns[m.from] = mk(m.from); ch.postMessage({ to: m.from, from: 'host', welcome: 1 }); Net.onJoin && Net.onJoin(m.from); }
      else if (m.bye) { delete Net.conns[m.from]; Net.onLeave && Net.onLeave(m.from); }
      else if (Net.conns[m.from]) unpack(m.from, m.d);
    };
    Net.online = true; Net.isHost = true; Net.code = code; Net.myId = 'host'; status('hosting'); done(code);
  }
  function fakeJoin(code, done) {
    const ch = new BroadcastChannel(PREFIX + code), id = 'g' + Math.random().toString(36).slice(2, 8); Net.peer = { destroy() { ch.postMessage({ to: 'host', from: id, bye: 1 }); ch.close(); } };
    const timer = setTimeout(() => { if (!Net.online) { status('error', nice({ type: 'peer-unavailable' }, code)); Net.leave(true); } }, 3000);
    ch.onmessage = ev => {
      const m = ev.data; if (m.to !== id) return;
      if (m.welcome) { clearTimeout(timer); Net.hostConn = { open: true, send(d) { const w = fakeWire(d); if (w) ch.postMessage({ to: 'host', from: id, d: w }); } }; Net.online = true; Net.code = code; Net.myId = id; status('joined'); done(); }
      else if (m.bye) { status('closed', 'The host closed the match.'); }
      else unpack('host', m.d);
    };
    ch.postMessage({ to: 'host', from: id, hello: 1 });
  }

  Net.host = function (done) {
    Net.leave(true);
    if (FAKE) return fakeHost(done);
    const code = newCode(); let peer;
    try { peer = new Peer(PREFIX + code); } catch (e) { status('error', 'Online play could not start: ' + e.message); return; }
    Net.peer = peer; status('connecting'); peer.on('call', c => { if (Net.onCall) Net.onCall(c); });
    peer.on('open', () => { Net.online = true; Net.isHost = true; Net.code = code; Net.myId = 'host'; status('hosting'); done(code); });
    peer.on('connection', conn => {
      conn.on('open', () => { if (Object.keys(Net.conns).length >= Net.MAX) { conn.close(); return; } Net.conns[conn.peer] = conn; Net.onJoin && Net.onJoin(conn.peer); });
      conn.on('data', d => { if (Net.conns[conn.peer]) unpack(conn.peer, d); });
      const gone = () => { if (Net.conns[conn.peer]) { delete Net.conns[conn.peer]; Net.onLeave && Net.onLeave(conn.peer); } };
      conn.on('close', gone); conn.on('error', e => { if (e && e.type === 'message-too-big') return; gone(); });
    });
    peer.on('error', e => { status('error', nice(e)); if (!Net.online) Net.leave(true); });
    peer.on('disconnected', () => { if (Net.online && Net.peer === peer) { try { peer.reconnect(); } catch (e) { } } });
  };
  Net.join = function (code, done) {
    Net.leave(true); code = String(code || '').trim().toUpperCase();
    if (FAKE) return fakeJoin(code, done);
    let peer;
    try { peer = new Peer(); } catch (e) { status('error', 'Online play could not start: ' + e.message); return; }
    Net.peer = peer; status('connecting'); peer.on('call', c => { if (Net.onCall) Net.onCall(c); });
    peer.on('open', id => {
      const conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
      const timer = setTimeout(() => { if (!Net.online && Net.peer === peer) { status('error', nice({ type: 'peer-unavailable' }, code)); Net.leave(true); } }, 10000);
      conn.on('open', () => { clearTimeout(timer); Net.hostConn = conn; Net.online = true; Net.isHost = false; Net.code = code; Net.myId = id; status('joined'); done(); });
      conn.on('data', d => unpack('host', d));
      conn.on('close', () => { if (Net.online) status('closed', 'The host closed the match.'); });
    });
    peer.on('error', e => { status('error', nice(e, code)); if (!Net.online) Net.leave(true); });
  };
  Net.send = function (msg) { const c = Net.hostConn; if (c && c.open) { try { pack(c, msg); } catch (e) { } } };
  Net.sendTo = function (id, msg) { const c = Net.conns[id]; if (c && c.open) { try { pack(c, msg); } catch (e) { } } };
  Net.broadcast = function (msg, except) { for (const id in Net.conns) if (id !== except) Net.sendTo(id, msg); };
  Net.count = () => Object.keys(Net.conns).length;
  /* voice chat: players call each other directly. The host's address is the room code; a guest's address is their id. */
  Net.onCall = null;
  Net.peerId = id => id === 'host' ? PREFIX + Net.code : id;
  Net.fromPeer = pid => pid === PREFIX + Net.code ? 'host' : pid;
  Net.canVoice = () => !FAKE && !!(Net.peer && Net.peer.call && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  Net.call = function (id, stream) { try { return Net.peer && Net.peer.call ? Net.peer.call(Net.peerId(id), stream) : null; } catch (e) { return null; } };
  Net.leave = function (quiet) {
    if (Net.peer) { const p = Net.peer, end = () => { try { p.destroy(); } catch (e) { } }; if (Net.isHost && Net.online && !FAKE) setTimeout(end, 300); else end(); }
    Net.peer = null; Net.online = false; Net.isHost = false; Net.conns = {}; Net.hostConn = null; Net.code = null;
    if (!quiet) status('offline');
  };
})();
