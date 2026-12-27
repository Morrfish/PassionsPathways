// Fisher Family Game Night: phone controller relay.
// One room per 4-letter code. The game screen joins as "host", each phone joins as "pad".
// The room only passes small button messages between them; it stores nothing and knows no names.
const ORIGINS = [/^https:\/\/morrfish\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const MAX_PADS = 8, MAX_MSG = 600;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = url.pathname.match(/^\/room\/([A-Z]{4})$/);
    if (!m) return new Response('Fisher Family Game Night controller relay', { status: url.pathname === '/' ? 200 : 404 });
    const origin = req.headers.get('Origin') || '';
    if (!ORIGINS.some(r => r.test(origin))) return new Response('not allowed', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};

export class Room {
  constructor(state) { this.state = state; }
  socks(tag) { return this.state.getWebSockets(tag); }
  tell(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) {} }
  async fetch(req) {
    const url = new URL(req.url), role = url.searchParams.get('role') === 'host' ? 'host' : 'pad';
    const pair = new WebSocketPair(), ws = pair[1];
    if (role === 'host') {
      this.socks('host').forEach(o => { try { o.close(4001, 'another screen took over'); } catch (e) {} });
      this.state.acceptWebSocket(ws, ['host']);
      // tell the new screen who is already holding a controller
      this.socks('pad').forEach(p => { const a = p.deserializeAttachment() || {}; if (!a.old) this.tell(ws, { t: 'join', id: a.id, n: a.n || '' }); });
      this.socks('pad').forEach(p => this.tell(p, { t: 'host', on: 1 }));
    } else {
      // a phone that is coming back (same key) takes its old seat instead of a new one
      const key = (url.searchParams.get('k') || '').replace(/[^a-z0-9]/gi, '').slice(0, 16); let back = 0;
      if (key) this.socks('pad').forEach(p => { const a = p.deserializeAttachment() || {}; if (a.k === key) { back = a.id; p.serializeAttachment({ id: a.id, n: a.n, k: '', old: 1 }); try { p.close(4003, 'replaced'); } catch (e) {} } });
      const used = this.socks('pad').filter(p => !(p.deserializeAttachment() || {}).old).map(p => (p.deserializeAttachment() || {}).id);
      if (used.length >= MAX_PADS) { this.state.acceptWebSocket(ws, ['full']); this.tell(ws, { t: 'full' }); ws.close(4002, 'room full'); return new Response(null, { status: 101, webSocket: pair[0] }); }
      let id = back || 1; while (!back && used.includes(id)) id++;
      const n = (url.searchParams.get('n') || '').replace(/[^\w .'-]/g, '').slice(0, 12);
      this.state.acceptWebSocket(ws, ['pad']); ws.serializeAttachment({ id, n, k: key });
      this.tell(ws, { t: 'you', id, host: this.socks('host').length ? 1 : 0 });
      this.socks('host').forEach(h => this.tell(h, { t: 'join', id, n }));
    }
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    if (msg === 'p') { try { ws.send('p'); } catch (e) {} return; }
    const tags = this.state.getTags(ws);
    if (tags.includes('pad')) { const a = ws.deserializeAttachment() || {}; if (!a.old) this.socks('host').forEach(h => { try { h.send(a.id + '|' + msg); } catch (e) {} }); }
    else if (tags.includes('host')) {
      // "3|text" goes to pad 3, "*|text" to every pad
      const k = msg.indexOf('|'); if (k < 1) return; const to = msg.slice(0, k), body = msg.slice(k + 1);
      this.socks('pad').forEach(p => { if (to === '*' || String((p.deserializeAttachment() || {}).id) === to) { try { p.send(body); } catch (e) {} } });
    }
  }
  gone(ws) {
    const tags = this.state.getTags(ws);
    if (tags.includes('pad')) { const a = ws.deserializeAttachment() || {}; if (!a.old) this.socks('host').forEach(h => this.tell(h, { t: 'leave', id: a.id })); }
    else if (tags.includes('host') && !this.socks('host').some(h => h !== ws)) this.socks('pad').forEach(p => this.tell(p, { t: 'host', on: 0 }));
  }
  webSocketClose(ws, code) { this.gone(ws); try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch (e) {} }
  webSocketError(ws) { this.gone(ws); }
}
