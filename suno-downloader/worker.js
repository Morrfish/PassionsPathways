// Suno Downloader worker (Cloudflare Worker).
//
// The web page can't download straight from Suno (browsers block it), so it
// asks this worker. The worker finds the song on Suno and hands the file back
// as a download. No keys, no accounts, no download limit.
//
//   GET /info?url=<any Suno song, short or playlist link>
//       -> { songs: [ { id, title, artist, image, audio, video } ] }
//   GET /file?id=<song id>&type=mp3|mp4|jpg&name=<file name>
//       -> the file, as a download

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Expose-Headers': 'Content-Disposition, Content-Length',
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

function decode(s) {
  return (s || '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}

function meta(html, prop) {
  const re = new RegExp('<meta[^>]+(?:property|name)="' + prop + '"[^>]+content="([^"]*)"', 'i');
  const re2 = new RegExp('<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="' + prop + '"', 'i');
  const m = html.match(re) || html.match(re2);
  return m ? decode(m[1]) : '';
}

function fileUrls(id) {
  return {
    audio: `https://cdn1.suno.ai/${id}.mp3`,
    video: `https://cdn1.suno.ai/${id}.mp4`,
    image: `https://cdn2.suno.ai/image_large_${id}.jpeg`,
  };
}

async function songInfo(id) {
  const song = { id, title: '', artist: '', ...fileUrls(id) };
  try {
    const r = await fetch(`https://suno.com/song/${id}`, { headers: { 'User-Agent': UA } });
    if (r.ok) {
      const html = await r.text();
      let title = meta(html, 'og:title') || decode((html.match(/<title>([^<]*)<\/title>/i) || [])[1]);
      title = title.replace(/\s*[|\-–]\s*Suno\s*$/i, '');
      const by = title.match(/^(.*)\s+by\s+(.+)$/i);
      if (by) { song.title = by[1].trim(); song.artist = by[2].trim(); }
      else song.title = title;
      const img = meta(html, 'og:image');
      if (img && /^https:\/\/[a-z0-9.-]*suno\.ai\//i.test(img)) song.image = img;
      const aud = meta(html, 'og:audio');
      if (aud && /^https:\/\/[a-z0-9.-]*suno\.ai\//i.test(aud)) song.audio = aud;
    }
  } catch (e) { /* title is optional */ }
  if (!song.title) song.title = 'Suno song ' + id.slice(0, 8);
  return song;
}

async function playlistIds(id) {
  const ids = [];
  for (let page = 1; page <= 50; page++) {
    const r = await fetch(`https://studio-api.prod.suno.com/api/playlist/${id}/?page=${page}`, { headers: { 'User-Agent': UA } });
    if (!r.ok) break;
    const d = await r.json();
    const clips = (d.playlist_clips || []).map((c) => c.clip || c);
    if (!clips.length) break;
    for (const c of clips) if (c && c.id && !ids.includes(c.id)) ids.push(c.id);
    if (d.num_total_results && ids.length >= d.num_total_results) break;
  }
  return ids;
}

async function resolve(link) {
  link = (link || '').trim();
  if (!link) throw new Error('Paste a Suno link.');
  if (!/^https?:\/\//i.test(link) && !UUID.test(link)) link = 'https://' + link;

  // A song id written right in the link
  if (/\/playlist\//i.test(link)) {
    const m = link.match(UUID);
    if (!m) throw new Error("That playlist link doesn't look right.");
    const ids = await playlistIds(m[0]);
    if (!ids.length) throw new Error("Couldn't open that playlist. Make sure it's public.");
    return ids;
  }
  let m = link.match(UUID);
  if (m) return [m[0].toLowerCase()];

  // Short share link like suno.com/s/AbC123: follow it to the song page
  let u;
  try { u = new URL(link); } catch (e) { throw new Error("That doesn't look like a link."); }
  if (!/(^|\.)suno\.(com|ai)$/i.test(u.hostname)) throw new Error('That link is not from Suno.');
  const r = await fetch(u.toString(), { headers: { 'User-Agent': UA }, redirect: 'follow' });
  m = r.url.match(UUID);
  if (m) return [m[0].toLowerCase()];
  const html = await r.text();
  m = (meta(html, 'og:url') + ' ' + meta(html, 'og:audio') + ' ' + html).match(UUID);
  if (m) return [m[0].toLowerCase()];
  throw new Error("Couldn't find a song at that link.");
}

function safeName(name, fallback) {
  const n = (name || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  return n || fallback;
}

const HEADERS = {
  'User-Agent': UA,
  'Accept': '*/*',
  'Referer': 'https://suno.com/',
  'Origin': 'https://suno.com',
};

// Every place Suno might keep this song's file, most likely first.
async function candidates(id, type) {
  if (type === 'jpg') return [`https://cdn2.suno.ai/image_large_${id}.jpeg`, `https://cdn2.suno.ai/image_${id}.jpeg`, `https://cdn1.suno.ai/image_large_${id}.jpeg`];
  const ext = type === 'mp4' ? 'mp4' : 'mp3';
  const list = [`https://cdn1.suno.ai/${id}.${ext}`, `https://cdn2.suno.ai/${id}.${ext}`];
  const key = ext === 'mp4' ? 'video_url' : 'audio_url';
  // Ask Suno's own API where the file is
  try {
    const r = await fetch(`https://studio-api.prod.suno.com/api/clip/${id}`, { headers: HEADERS });
    if (r.ok) { const d = await r.json(); if (d && d[key]) list.push(d[key]); }
  } catch (e) {}
  // Look for the file address in the song's page
  try {
    const r = await fetch(`https://suno.com/song/${id}`, { headers: HEADERS });
    if (r.ok) {
      const html = (await r.text()).replace(/\\u002F/gi, '/').replace(/\\\//g, '/');
      const re = new RegExp('https://[a-z0-9.-]*suno\\.(?:ai|com)/[^"\'\\s<>\\\\]*' + id + '[^"\'\\s<>\\\\]*\\.' + ext, 'gi');
      for (const m of html.match(re) || []) list.push(m);
      const aud = meta(html, ext === 'mp4' ? 'og:video' : 'og:audio');
      if (aud) list.push(aud);
    }
  } catch (e) {}
  if (ext === 'mp3') list.push(`https://audiopipe.suno.ai/?item_id=${id}`);
  return [...new Set(list)].filter((u) => /^https:\/\/[a-z0-9.-]*suno\.(ai|com)\//i.test(u));
}

async function fetchFile(id, type, log) {
  for (const u of await candidates(id, type)) {
    try {
      const r = await fetch(u, { headers: HEADERS });
      const ct = r.headers.get('Content-Type') || '';
      if (log) log.push({ url: u, status: r.status, type: ct });
      if (r.ok && !/text\/html|application\/json|xml/i.test(ct)) return r;
      if (r.body) await r.body.cancel();
    } catch (e) {
      if (log) log.push({ url: u, error: String(e && e.message || e) });
    }
  }
  return null;
}

async function file(params) {
  const id = (params.get('id') || '').toLowerCase();
  if (!UUID.test(id) || id.length !== 36) return json({ error: 'Bad song id.' }, 400);
  const type = params.get('type') || 'mp3';
  if (!['mp3', 'mp4', 'jpg'].includes(type)) return json({ error: 'Bad file type.' }, 400);

  const log = [];
  const r = await fetchFile(id, type, log);
  if (!r) {
    console.log(JSON.stringify({ id, type, tried: log }));
    return json({ error: type === 'mp4' ? 'This song has no video.' : 'Suno did not send the file. Is the song public and finished?', tried: log }, 404);
  }

  const name = safeName(params.get('name'), 'suno-' + id.slice(0, 8)) + '.' + type;
  const ascii = name.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, "'");
  const h = new Headers(CORS);
  h.set('Content-Type', { mp3: 'audio/mpeg', mp4: 'video/mp4', jpg: 'image/jpeg' }[type]);
  h.set('Content-Disposition', `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`);
  const len = r.headers.get('Content-Length');
  if (len) h.set('Content-Length', len);
  return new Response(r.body, { status: 200, headers: h });
}

// Shows what Suno answered for each place the worker looked (for fixing problems).
async function check(params) {
  const id = (params.get('id') || '').toLowerCase();
  if (!UUID.test(id)) return json({ error: 'Add ?id=<song id>' }, 400);
  const log = [];
  for (const u of await candidates(id, 'mp3')) {
    try {
      const r = await fetch(u, { headers: HEADERS, method: 'GET' });
      log.push({ url: u, status: r.status, type: r.headers.get('Content-Type'), size: r.headers.get('Content-Length') });
      if (r.body) await r.body.cancel();
    } catch (e) { log.push({ url: u, error: String(e && e.message || e) }); }
  }
  return json({ id, tried: log });
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(request.url);
    try {
      if (url.pathname === '/info') {
        const ids = await resolve(url.searchParams.get('url'));
        const songs = [];
        for (let i = 0; i < ids.length; i += 6) {
          songs.push(...(await Promise.all(ids.slice(i, i + 6).map(songInfo))));
        }
        return json({ songs });
      }
      if (url.pathname === '/file') return await file(url.searchParams);
      if (url.pathname === '/check') return await check(url.searchParams);
      return json({ ok: true, service: 'Suno Downloader' });
    } catch (e) {
      return json({ error: e.message || 'Something went wrong.' }, 400);
    }
  },
};
