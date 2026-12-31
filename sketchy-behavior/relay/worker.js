// Sketchy Behavior relay: carries messages between the TV and phones that can't reach it directly.
// One room per 4-letter code. The TV joins as "host", phones join as "pad". Nothing is stored or logged.
const ORIGINS = [/^https:\/\/morrfish\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const MAX_PADS = 30, MAX_MSG = 900000;           // spare seats, because a phone that reconnects can briefly hold two

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = url.pathname.match(/^\/room\/([A-Z]{4})$/);
    if (!m) return new Response('Sketchy Behavior relay', { status: url.pathname === '/' ? 200 : 404 });
    if (!ORIGINS.some(r => r.test(req.headers.get('Origin') || ''))) return new Response('not allowed', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};

const info = ws => ws.deserializeAttachment() || {};
const open = ws => ws.readyState === 1;
export class Room {
  constructor(state) { this.state = state; state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'p')); }
  host() { return this.state.getWebSockets('host').find(w => open(w) && !info(w).old); }
  pads() { return this.state.getWebSockets('pad').filter(open); }
  send(ws, s) { try { ws.send(s); } catch {} }
  refuse(ws, code) { this.state.acceptWebSocket(ws, ['no']); this.send(ws, 'no' + code); }   // the page hangs up when it reads this (closing here can get lost)
  async fetch(req) {
    const q = new URL(req.url).searchParams, pair = new WebSocketPair(), ws = pair[1], done = () => new Response(null, { status: 101, webSocket: pair[0] }), host = this.host();
    if (q.get('role') === 'host') {
      const k = (q.get('k') || '').slice(0, 40);
      if (!k || (host && info(host).k !== k)) { this.refuse(ws, 4009); return done(); }   // another TV can't take a room over
      if (host) { host.serializeAttachment({ k, old: 1 }); try { host.close(4001, 'replaced'); } catch {} }
      this.state.acceptWebSocket(ws, ['host']); ws.serializeAttachment({ k });
      this.pads().forEach(p => { try { p.close(4004, 'TV restarted'); } catch {} });                      // they come straight back and say hello again
    } else {
      if (!host) { this.refuse(ws, 4004); return done(); }
      if (this.pads().length >= MAX_PADS) { this.refuse(ws, 4002); return done(); }
      const id = crypto.randomUUID().slice(0, 8); this.state.acceptWebSocket(ws, ['pad', id]); ws.serializeAttachment({ id });
      this.send(ws, 'ok');
    }
    return done();
  }
  // phone -> TV: "id|text".  TV -> phone: "id|text", or "id!" to hang up on it.
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    const a = info(ws);
    if (a.id) { const h = this.host(); if (h) this.send(h, a.id + '|' + msg); return; }
    if (!a.k || a.old) return;
    const p = this.state.getWebSockets(msg.slice(0, 8))[0]; if (!p || !info(p).id) return;
    if (msg[8] === '|') this.send(p, msg.slice(9)); else if (msg[8] === '!') try { p.close(4000, 'bye'); } catch {}
  }
  gone(ws) {
    const a = info(ws);
    if (a.id) { const h = this.host(); if (h) this.send(h, a.id + '!'); }
    else if (a.k && !a.old && !this.state.getWebSockets('host').some(h => h !== ws && open(h) && !info(h).old)) this.pads().forEach(p => { try { p.close(4004, 'no TV'); } catch {} });
  }
  webSocketClose(ws) { this.gone(ws); try { ws.close(1000, 'bye'); } catch {} }
  webSocketError(ws) { this.gone(ws); }
}
