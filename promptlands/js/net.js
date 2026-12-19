/* Promptlands: building together. Room codes over PeerJS (peer-to-peer), the same way Animal Tag does it.
   The player who opens the room is the host: their browser holds the world and passes every change along.
   Add ?fakenet to the address to test with two tabs of one browser and no internet (uses BroadcastChannel). */
(function () {
  'use strict';
  const PL = window.PL, FAKE = /[?&]fakenet/.test(location.search), PREFIX = 'promptlands-v1-';
  const Net = PL.Net = {
    peer: null, online: false, isHost: false, code: null, myId: null,
    conns: {}, hostConn: null, onMessage: null, onJoin: null, onLeave: null, onStatus: null, MAX: 8
  };
  const status = (s, msg) => { if (Net.onStatus) Net.onStatus(s, msg); };
  const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
  function nice(e, code) {
    const t = e && e.type;
    if (t === 'peer-unavailable') return 'No world found with the code ' + (code || '') + '. Check the code, and that your friend still has their world open.';
    if (t === 'network' || t === 'server-error' || t === 'socket-error') return 'Could not reach the online play server. Your network may block it. You can still build on your own.';
    if (t === 'unavailable-id') return 'That code is already being used. Try again.';
    if (t === 'browser-incompatible') return 'This browser cannot do online play.';
    return 'Online play had a problem: ' + (e && (e.message || t) || 'unknown');
  }

  /* ---- a stand-in for the internet, for testing ---- */
  function fakeHost(done) {
    const code = 'TEST1', ch = new BroadcastChannel(PREFIX + code); Net.peer = { destroy() { ch.close(); } };
    const mk = id => ({ open: true, peer: id, send(d) { ch.postMessage({ to: id, from: 'host', d }); }, close() { ch.postMessage({ to: id, from: 'host', bye: 1 }); } });
    ch.onmessage = ev => {
      const m = ev.data; if (m.to !== 'host') return;
      if (m.hello) { if (Object.keys(Net.conns).length >= Net.MAX) return; Net.conns[m.from] = mk(m.from); ch.postMessage({ to: m.from, from: 'host', welcome: 1 }); Net.onJoin && Net.onJoin(m.from); }
      else if (m.bye) { delete Net.conns[m.from]; Net.onLeave && Net.onLeave(m.from); }
      else if (Net.conns[m.from]) Net.onMessage && Net.onMessage(m.from, m.d);
    };
    Net.online = true; Net.isHost = true; Net.code = code; Net.myId = 'host'; status('hosting'); done(code);
  }
  function fakeJoin(code, done) {
    const ch = new BroadcastChannel(PREFIX + code), id = 'g' + Math.random().toString(36).slice(2, 8); Net.peer = { destroy() { ch.postMessage({ to: 'host', from: id, bye: 1 }); ch.close(); } };
    const timer = setTimeout(() => { if (!Net.online) { status('error', nice({ type: 'peer-unavailable' }, code)); Net.leave(true); } }, 3000);
    ch.onmessage = ev => {
      const m = ev.data; if (m.to !== id) return;
      if (m.welcome) { clearTimeout(timer); Net.hostConn = { open: true, send(d) { ch.postMessage({ to: 'host', from: id, d }); } }; Net.online = true; Net.code = code; Net.myId = id; status('joined'); done(); }
      else if (m.bye) { status('closed', 'Your friend closed their world.'); }
      else Net.onMessage && Net.onMessage('host', m.d);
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
      conn.on('data', d => { if (Net.conns[conn.peer]) Net.onMessage && Net.onMessage(conn.peer, d); });
      const gone = () => { if (Net.conns[conn.peer]) { delete Net.conns[conn.peer]; Net.onLeave && Net.onLeave(conn.peer); } };
      conn.on('close', gone); conn.on('error', gone);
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
      conn.on('data', d => Net.onMessage && Net.onMessage('host', d));
      conn.on('close', () => { if (Net.online) status('closed', 'Your friend closed their world.'); });
    });
    peer.on('error', e => { status('error', nice(e, code)); if (!Net.online) Net.leave(true); });
  };
  Net.send = function (msg) { const c = Net.hostConn; if (c && c.open) { try { c.send(msg); } catch (e) { } } };
  Net.sendTo = function (id, msg) { const c = Net.conns[id]; if (c && c.open) { try { c.send(msg); } catch (e) { } } };
  Net.broadcast = function (msg, except) { for (const id in Net.conns) if (id !== except) Net.sendTo(id, msg); };
  Net.count = () => Object.keys(Net.conns).length;
  /* voice chat: players call each other directly. The host's address is the room code; a guest's address is their id. */
  Net.onCall = null;
  Net.peerId = id => id === 'host' ? PREFIX + Net.code : id;
  Net.fromPeer = pid => pid === PREFIX + Net.code ? 'host' : pid;
  Net.canVoice = () => !FAKE && !!(Net.peer && Net.peer.call && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  Net.call = function (id, stream) { try { return Net.peer && Net.peer.call ? Net.peer.call(Net.peerId(id), stream) : null; } catch (e) { return null; } };
  Net.leave = function (quiet) {
    if (Net.peer) { try { Net.peer.destroy(); } catch (e) { } }
    Net.peer = null; Net.online = false; Net.isHost = false; Net.conns = {}; Net.hostConn = null; Net.code = null;
    if (!quiet) status('offline');
  };
})();
