// The showcase: prompts (with a number and a category), the student apps the teacher adds to
// each, and testers' votes. Plus messages from the teacher to one student.
import { HttpError, json, id, body, getSettings, saveSettings, makeJoinCode } from './lib.js';

const clean = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);

async function galleryCode(env) {
  const s = await getSettings(env);
  if (s.gallery_code) return s.gallery_code;
  const code = makeJoinCode();
  await saveSettings(env, { ...s, gallery_code: code });
  return code;
}

async function entriesFor(env, cid) {
  return (await env.DB.prepare(
    `SELECT e.id, e.project_id, e.version_id, e.email, e.created_at, p.title, u.name,
       (SELECT COUNT(*) FROM votes v WHERE v.entry_id = e.id) AS votes,
       (SELECT v2.id FROM versions v2 WHERE v2.project_id = e.project_id ORDER BY v2.created_at DESC LIMIT 1) AS latest_id
     FROM entries e LEFT JOIN projects p ON p.id = e.project_id LEFT JOIN users u ON u.email = e.email
     WHERE e.challenge_id = ? ORDER BY e.created_at`).bind(cid).all()).results;
}

// ---------- teacher ----------
export async function showcaseAdmin(p, m, req, url, env) {
  let mt;
  if (p === '/api/admin/showcase' && m === 'GET') {
    const challenges = (await env.DB.prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM entries e WHERE e.challenge_id = c.id) AS apps,
         (SELECT COUNT(*) FROM votes v WHERE v.challenge_id = c.id) AS votes
       FROM challenges c ORDER BY c.number, c.created_at`).all()).results;
    return json({ challenges, gallery_code: await galleryCode(env) });
  }
  if (p === '/api/admin/showcase/new-code' && m === 'POST') {
    const s = await getSettings(env);
    const code = makeJoinCode();
    await saveSettings(env, { ...s, gallery_code: code });
    return json({ gallery_code: code });
  }
  if (p === '/api/admin/challenges' && m === 'POST') {
    const b = await body(req);
    const prompt = String(b.prompt || '').trim().slice(0, 2000);
    if (prompt.length < 3) throw new HttpError(400, 'Type the prompt.');
    const cid = id('c');
    await env.DB.prepare('INSERT INTO challenges (id, number, category, prompt, status, anonymous, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(cid, Math.max(0, Number(b.number) || 0), clean(b.category, 60), prompt, 'draft', b.anonymous === false ? 0 : 1, Date.now()).run();
    return json({ id: cid });
  }
  if ((mt = p.match(/^\/api\/admin\/challenges\/([\w-]+)$/))) {
    const c = await env.DB.prepare('SELECT * FROM challenges WHERE id = ?').bind(mt[1]).first();
    if (!c) throw new HttpError(404, 'That prompt was not found.');
    if (m === 'GET') {
      const voters = (await env.DB.prepare('SELECT judge_name, entry_id, created_at FROM votes WHERE challenge_id = ? ORDER BY created_at').bind(c.id).all()).results;
      return json({ challenge: c, entries: await entriesFor(env, c.id), voters });
    }
    if (m === 'PATCH') {
      const b = await body(req);
      const next = {
        number: 'number' in b ? Math.max(0, Number(b.number) || 0) : c.number,
        category: 'category' in b ? clean(b.category, 60) : c.category,
        prompt: 'prompt' in b ? String(b.prompt || '').trim().slice(0, 2000) || c.prompt : c.prompt,
        status: ['draft', 'voting', 'closed'].includes(b.status) ? b.status : c.status,
        anonymous: 'anonymous' in b ? (b.anonymous ? 1 : 0) : c.anonymous,
        winner: 'winner_entry_id' in b ? (b.winner_entry_id || null) : c.winner_entry_id,
      };
      await env.DB.prepare('UPDATE challenges SET number = ?, category = ?, prompt = ?, status = ?, anonymous = ?, winner_entry_id = ? WHERE id = ?')
        .bind(next.number, next.category, next.prompt, next.status, next.anonymous, next.winner, c.id).run();
      return json({ ok: true });
    }
    if (m === 'DELETE') {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM votes WHERE challenge_id = ?').bind(c.id),
        env.DB.prepare('DELETE FROM entries WHERE challenge_id = ?').bind(c.id),
        env.DB.prepare('DELETE FROM challenges WHERE id = ?').bind(c.id),
      ]);
      return json({ ok: true });
    }
  }
  // Add apps to a prompt (each at its latest version), or move an app to its latest version.
  if ((mt = p.match(/^\/api\/admin\/challenges\/([\w-]+)\/apps$/)) && m === 'POST') {
    const c = await env.DB.prepare('SELECT id FROM challenges WHERE id = ?').bind(mt[1]).first();
    if (!c) throw new HttpError(404, 'That prompt was not found.');
    const b = await body(req);
    const ids = (Array.isArray(b.project_ids) ? b.project_ids : []).slice(0, 200);
    let added = 0;
    for (const pid of ids) {
      const v = await env.DB.prepare('SELECT v.id, p.email FROM versions v JOIN projects p ON p.id = v.project_id WHERE v.project_id = ? ORDER BY v.created_at DESC LIMIT 1').bind(pid).first();
      if (!v) continue;
      await env.DB.prepare(`INSERT INTO entries (id, challenge_id, project_id, version_id, email, created_at) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(challenge_id, project_id) DO UPDATE SET version_id = excluded.version_id`)
        .bind(id('e'), c.id, pid, v.id, v.email, Date.now()).run();
      added++;
    }
    return json({ added });
  }
  if ((mt = p.match(/^\/api\/admin\/entries\/([\w-]+)$/)) && m === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM votes WHERE entry_id = ?').bind(mt[1]),
      env.DB.prepare('DELETE FROM entries WHERE id = ?').bind(mt[1]),
    ]);
    return json({ ok: true });
  }
  // Messages to one student
  if (p === '/api/admin/messages' && m === 'POST') {
    const b = await body(req);
    const text = String(b.text || '').trim().slice(0, 1000);
    if (!text) throw new HttpError(400, 'Type a message.');
    const u = await env.DB.prepare("SELECT email FROM users WHERE email = ? AND role = 'student'").bind(String(b.email || '')).first();
    if (!u) throw new HttpError(404, 'That student was not found.');
    await env.DB.prepare('INSERT INTO messages (id, email, text, created_at) VALUES (?, ?, ?, ?)').bind(id('m'), u.email, text, Date.now()).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/messages' && m === 'GET') {
    const rows = (await env.DB.prepare('SELECT id, text, created_at, read_at FROM messages WHERE email = ? ORDER BY created_at DESC LIMIT 50')
      .bind(url.searchParams.get('email') || '').all()).results;
    return json({ messages: rows });
  }
  return null;
}

// ---------- student: their unread messages ----------
export async function studentMessages(p, m, env, me) {
  let mt;
  if (p === '/api/messages' && m === 'GET') {
    const rows = (await env.DB.prepare('SELECT id, text, created_at FROM messages WHERE email = ? AND read_at IS NULL ORDER BY created_at').bind(me.email).all()).results;
    return json({ messages: rows });
  }
  if ((mt = p.match(/^\/api\/messages\/([\w-]+)\/read$/)) && m === 'POST') {
    await env.DB.prepare('UPDATE messages SET read_at = ? WHERE id = ? AND email = ?').bind(Date.now(), mt[1], me.email).run();
    return json({ ok: true });
  }
  return null;
}

// ---------- testers (no account; the gallery code) ----------
export async function gallery(p, m, req, url, env, inlineAssets, netFor) {
  const code = String(url.searchParams.get('code') || (m === 'POST' ? '' : '')).trim().toUpperCase();
  const real = await galleryCode(env);
  const check = c => { if (String(c || '').trim().toUpperCase() !== real.toUpperCase()) throw new HttpError(403, 'That gallery code is not right.'); };
  let mt;
  if (p === '/api/gallery' && m === 'GET') {
    check(code);
    const list = (await env.DB.prepare(
      `SELECT c.id, c.number, c.category, c.prompt, c.status, c.anonymous, c.winner_entry_id,
         (SELECT COUNT(*) FROM entries e WHERE e.challenge_id = c.id) AS apps
       FROM challenges c WHERE c.status != 'draft' ORDER BY c.number, c.created_at`).all()).results;
    return json({ challenges: list });
  }
  if ((mt = p.match(/^\/api\/gallery\/([\w-]+)$/)) && m === 'GET') {
    check(code);
    const c = await env.DB.prepare("SELECT * FROM challenges WHERE id = ? AND status != 'draft'").bind(mt[1]).first();
    if (!c) throw new HttpError(404, 'That prompt is not in the gallery.');
    const judge = String(url.searchParams.get('judge') || '');
    const mine = judge ? await env.DB.prepare('SELECT entry_id FROM votes WHERE challenge_id = ? AND judge_key = ?').bind(c.id, judge).first() : null;
    const rows = await entriesFor(env, c.id);
    const apps = [];
    for (const [i, e] of rows.entries()) {
      const v = await env.DB.prepare('SELECT html FROM versions WHERE id = ?').bind(e.version_id).first();
      apps.push({
        id: e.id,
        label: c.anonymous ? `App ${i + 1}` : `${e.name || 'Student'}: ${e.title}`,
        html: v ? await inlineAssets(env, e.project_id, v.html) : '',
        net: await netFor(env, await getSettings(env), e.project_id),
        winner: c.status === 'closed' && c.winner_entry_id === e.id,
        votes: c.status === 'closed' ? e.votes : undefined,
      });
    }
    return json({ challenge: { id: c.id, number: c.number, category: c.category, prompt: c.prompt, status: c.status }, apps, my_vote: mine ? mine.entry_id : null });
  }
  if ((mt = p.match(/^\/api\/gallery\/([\w-]+)\/vote$/)) && m === 'POST') {
    const b = await body(req);
    check(b.code);
    const c = await env.DB.prepare('SELECT * FROM challenges WHERE id = ?').bind(mt[1]).first();
    if (!c || c.status !== 'voting') throw new HttpError(409, 'Voting is not open for this prompt.');
    const judge = String(b.judge || '');
    if (!/^[\w-]{16,64}$/.test(judge)) throw new HttpError(400, 'Reload the page and try again.');
    const name = clean(b.name, 40);
    if (name.length < 2) throw new HttpError(400, 'Type your name before voting.');
    const e = await env.DB.prepare('SELECT id FROM entries WHERE id = ? AND challenge_id = ?').bind(b.entry_id, c.id).first();
    if (!e) throw new HttpError(404, 'That app is not in this prompt.');
    await env.DB.prepare(`INSERT INTO votes (id, challenge_id, entry_id, judge_key, judge_name, created_at) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(challenge_id, judge_key) DO UPDATE SET entry_id = excluded.entry_id, judge_name = excluded.judge_name, created_at = excluded.created_at`)
      .bind(id('o'), c.id, e.id, judge, name, Date.now()).run();
    return json({ ok: true, my_vote: e.id });
  }
  throw new HttpError(404, 'Not found.');
}
