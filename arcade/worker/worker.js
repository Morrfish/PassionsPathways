/* Morrfish Arcade play counter.
   GET  /counts        -> { "<game id>": plays, ... }
   POST /play/<id>     -> adds one play to that game (the arcade sends this when a cabinet's Play is pressed)
   Counts live in the D1 database "arcade-plays" (table plays: id, n). */
const ORIGINS = /^https:\/\/morrfish\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX_GAMES = 300;

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);

    if (req.method === 'GET' && url.pathname === '/counts') {
      const { results } = await env.DB.prepare('SELECT id, n FROM plays').all();
      const out = {}; for (const r of results) out[r.id] = r.n;
      return json(out);
    }

    const m = url.pathname.match(/^\/play\/([a-z0-9-]{1,48})$/);
    if (req.method === 'POST' && m) {
      if (!ORIGINS.test(req.headers.get('Origin') || '')) return json({ error: 'not from the arcade' }, 403);
      const id = m[1];
      const known = await env.DB.prepare('SELECT 1 FROM plays WHERE id = ?').bind(id).first();
      if (!known) {
        const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM plays').first('c');
        if (c >= MAX_GAMES) return json({ error: 'too many games' }, 400);
      }
      const n = await env.DB.prepare('INSERT INTO plays (id, n) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET n = n + 1 RETURNING n').bind(id).first('n');
      return json({ id, n });
    }
    return json({ error: 'not found' }, 404);
  }
};
