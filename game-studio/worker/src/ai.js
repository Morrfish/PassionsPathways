// Mr. Morris's Game Studio: Claude helps the teacher change or fix a game.
// Only the teacher can use it. The editor sends the game (without its pictures and sounds),
// a reference of every power and WHEN/DO step, and what to change. Claude sends back only the
// parts of the game it changed; the editor applies them so the teacher can play, keep or undo.
import Anthropic from '@anthropic-ai/sdk';

export const MODELS = {
  opus: { id: 'claude-opus-5-5', label: 'Opus (best)', effort: 'medium', fallback: true },
  sonnet: { id: 'claude-sonnet-5-5', label: 'Sonnet (cheaper)', effort: 'medium', fallback: true },
  haiku: { id: 'claude-haiku-5-5', label: 'Haiku (cheapest, simple fixes)', effort: 'medium', fallback: false },
};
// US dollars per million tokens [input, output]. Unknown models are charged at the highest rate.
const PRICES = {
  'claude-opus-5-5': [4, 20], 'claude-opus-5': [5, 25], 'claude-opus-4-8': [5, 25],
  'claude-sonnet-5-5': [2, 10], 'claude-sonnet-5': [2, 10], 'claude-haiku-5-5': [0.10, 0.50],
};
export function costOf(model, usage) {
  const [pin, pout] = PRICES[model] || [5, 25];
  const input = (usage.input_tokens || 0) + (usage.cache_creation_input_tokens || 0) * 1.25 + (usage.cache_read_input_tokens || 0) * 0.1;
  return (input * pin + (usage.output_tokens || 0) * pout) / 1e6;
}

export const SYSTEM = `You help Mr. Morris, a high school teacher, change and fix games his students make in "Mr. Morris's Game Studio", a drag-and-drop game maker. He tells you what to change; you change the game's data.

How a game is stored (JSON):
- title, subtitle, width, height (screen size), touch ("auto"|"on"|"off").
- things: every kind of object. { id, name, kind: "sprite"|"text", art (a picture key, for sprites), w, h, tile (true = repeats its picture to fill its size), layer (0 back, 1 middle, 2 front), powers: [ { type, ...settings } ], everyLevel (true = shows up on every level), anim ("always"|"moving"|"never") }. Text things have text (may show counters like "Score: {Score}"), size, color, fixed (true = stays on screen like a label).
- levels: { id, name, bg (colour), bg2 (optional second colour for a fade), w, h (level size, at least the screen size), music, layers (background layers), items: [ { id, thing (a thing id), x, y, w?, h? } ] }. Items are where things are placed; x and y are the top-left corner in pixels; the floor of a 450-tall level is usually near y 400.
- rules: run in order every frame. { id, when: [steps], do: [steps], off?: true } or a code rule { id, code: "JavaScript" }. All WHEN steps must be true; a WHEN that names a thing narrows the DO steps to those instances.
- counters: [ { name, start, show (on screen), tick? (-1 or 1 per second) } ]. Rules refer to counters by name.
- Steps and powers refer to things and levels by id, never by name.

The reference below lists every power (with its settings) and every WHEN and DO step (with its fields). Use only those types and fields. Use only picture keys from the reference.

How to answer:
1. Write one to three plain sentences for Mr. Morris saying what you changed (or, if you could not do it, why, and what he could do instead).
2. Then one \`\`\`json code block holding { "changes": { ... } }. Put in "changes" only the top-level parts you changed, chosen from: title, subtitle, width, height, touch, things, levels, rules, counters. Each part you include REPLACES the old one completely, so copy everything else in that part exactly as it was (every thing, item, rule, field and id you did not mean to change). Leave out parts you did not change. If nothing should change, send { "changes": {} }.

Rules for changes:
- Keep every existing id. New ids are a letter plus 8 to 12 lowercase letters or digits: things "t", items "i", rules "r", levels "l" (for example "tq7x2m9ka1").
- Make the smallest change that does what was asked. Don't rename, move or delete things the request didn't mention.
- Prefer powers and WHEN/DO steps over code rules. Make sure every thing id, level id and counter name you use exists (add counters you need).
- Keep it school-appropriate.`;

function client(env, key) { return new Anthropic({ apiKey: key }); }

// Streams Claude's answer. onProgress(chars) is called as text arrives.
// userContent is text, or a list of content blocks (pictures and text). opts: { system, mock }.
export async function askClaude(env, key, nick, userContent, onProgress, opts) {
  opts = opts || {};
  const m = MODELS[nick] || MODELS.opus;
  if (env.MOCK_AI === 'true') return (opts.mock || mock)(userContent, onProgress, m.id);
  const p = {
    model: m.id,
    max_tokens: opts.max_tokens || 64000,
    system: opts.system || SYSTEM,
    messages: [{ role: 'user', content: userContent }],
    metadata: { user_id: opts.user || 'teacher' },
    output_config: { effort: opts.effort || m.effort },
  };
  if (m.fallback) { p.betas = ['server-side-fallback-2026-07-01']; p.fallbacks = 'default'; }
  const api = client(env, key);
  const stream = p.betas ? api.beta.messages.stream(p) : api.messages.stream(p);
  let n = 0;
  for await (const ev of stream) {
    if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') { n += ev.delta.text.length; onProgress(n); }
  }
  const msg = await stream.finalMessage();
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return { text, model: msg.model, usage: msg.usage, stop_reason: msg.stop_reason };
}

export function buildUserText(project, reference, request) {
  return `Reference (powers, steps and picture keys):\n${reference}\n\nThe game:\n\`\`\`json\n${JSON.stringify(project)}\n\`\`\`\n\nMr. Morris asks:\n${request}`;
}

const PARTS = ['title', 'subtitle', 'width', 'height', 'touch', 'things', 'levels', 'rules', 'counters'];
// Pulls { note, changes } out of Claude's reply and checks the shape of each part.
export function readReply(text) {
  const fence = text.match(/```json\s*\n([\s\S]*?)```/i);
  const note = (fence ? text.slice(0, fence.index) : text).replace(/\s+/g, ' ').trim().slice(0, 1200);
  if (!fence) return { note: note || 'Claude did not send any changes.', changes: {} };
  let data;
  try { data = JSON.parse(fence[1]); } catch { throw new Error('Claude\'s changes were not complete. Try again, or ask for a smaller change.'); }
  const got = data && typeof data.changes === 'object' && data.changes ? data.changes : {};
  const changes = {};
  for (const k of PARTS) if (k in got) changes[k] = got[k];
  for (const k of ['things', 'levels', 'rules', 'counters']) {
    if (k in changes && !Array.isArray(changes[k])) throw new Error('Claude sent "' + k + '" in the wrong form. Try again.');
  }
  (changes.things || []).forEach(t => { if (!t || !t.id || !t.name) throw new Error('Claude sent a thing without an id or name. Try again.'); if (!Array.isArray(t.powers)) t.powers = []; });
  (changes.levels || []).forEach(l => { if (!l || !l.id || !Array.isArray(l.items)) throw new Error('Claude sent a level in the wrong form. Try again.'); });
  (changes.rules || []).forEach(r => { if (!r || !r.id) throw new Error('Claude sent a rule without an id. Try again.'); });
  return { note, changes };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function mock(userText, onProgress, model) {
  const game = JSON.parse(userText.match(/The game:\n```json\n([\s\S]*?)\n```/)[1]);
  const ask = userText.split('Mr. Morris asks:\n')[1] || '';
  for (let i = 1; i <= 5; i++) { await sleep(60); onProgress(i * 200); }
  const rules = (game.rules || []).concat([{ id: 'rmock' + Date.now().toString(36), when: [{ type: 'start' }], do: [{ type: 'message', text: 'Test mode: ' + ask.slice(0, 40), sec: 2 }] }]);
  return {
    text: 'Test mode (no real Claude): I added a rule that shows your request when the level starts.\n\n```json\n' + JSON.stringify({ changes: { rules } }) + '\n```',
    model, usage: { input_tokens: 3000, output_tokens: 400 }, stop_reason: 'end_turn',
  };
}

// ---------- pictures and animations ----------
export const ART_SYSTEM = `You help Mr. Morris, a high school teacher, fix and improve pixel-art pictures and animations that his students draw in the Art Studio of "Mr. Morris's Game Studio". The pictures become characters, items and tiles in their games.

You get the picture two ways: an image (all frames side by side, left to right, enlarged, see-through parts shown as a checkerboard) and the exact pixels as text. In the text, each frame is a list of rows, one character per pixel; "." is see-through and every other character is a colour from the palette.

How to answer:
1. Write one to three plain sentences for Mr. Morris saying what you changed (or, if you could not do it, why).
2. Then one \`\`\`json code block holding the whole new picture:
{ "w": width, "h": height, "fps": frames per second, "palette": { "A": "#rrggbb", ... }, "frames": [ [ "row", "row", ... ], ... ] }
Every frame must have exactly h rows of exactly w characters. Use only "." and palette characters (single letters or digits). Width and height may be from 4 to 64; at most 16 frames.

Rules:
- Keep the student's drawing and style. Change only what was asked; keep the same size, colours and number of frames unless the request needs different ones.
- For animations, keep the character the same size and in the same place from frame to frame, so it doesn't jitter, unless it is meant to move.
- Good pixel art: clean outlines, no stray pixels, light from the top left, a few shades per colour.
- Keep it school-appropriate.`;

export function buildArtContent(art, sheet, request) {
  const frames = art.frames.map((f, i) => 'Frame ' + (i + 1) + ':\n' + f.join('\n')).join('\n\n');
  const text = 'The picture "' + art.name + '": ' + art.w + ' × ' + art.h + ' pixels, ' + art.frames.length + ' frame' + (art.frames.length > 1 ? 's' : '') + ', ' + art.fps + ' frames per second.\n' +
    'Palette: ' + JSON.stringify(art.palette) + '\n\n' + frames + '\n\nMr. Morris asks:\n' + request;
  const out = [];
  if (sheet) out.push({ type: 'image', source: { type: 'base64', media_type: 'image/png', data: sheet } });
  out.push({ type: 'text', text });
  return out;
}

// Pulls { note, art } out of Claude's reply and checks every frame.
export function readArtReply(text) {
  const fence = text.match(/```json\s*\n([\s\S]*?)```/i);
  const note = (fence ? text.slice(0, fence.index) : text).replace(/\s+/g, ' ').trim().slice(0, 1200);
  if (!fence) return { note: note || 'Claude did not send a picture.', art: null };
  let d;
  try { d = JSON.parse(fence[1]); } catch { throw new Error('Claude\'s picture was not complete. Try again, or ask for a smaller change.'); }
  const w = Number(d.w), h = Number(d.h);
  if (!(w >= 1 && w <= 64 && h >= 1 && h <= 64)) throw new Error('Claude sent a picture of the wrong size. Try again.');
  const palette = {};
  for (const [k, v] of Object.entries(d.palette || {})) {
    if (k.length !== 1 || k === '.' || !/^#[0-9a-f]{6}$/i.test(String(v))) throw new Error('Claude sent a colour in the wrong form. Try again.');
    palette[k] = String(v).toLowerCase();
  }
  if (!Array.isArray(d.frames) || !d.frames.length || d.frames.length > 16) throw new Error('Claude sent the wrong number of frames. Try again.');
  const frames = d.frames.map((f, i) => {
    if (!Array.isArray(f)) throw new Error('Claude sent frame ' + (i + 1) + ' in the wrong form. Try again.');
    const rows = f.slice(0, h).map(r => String(r).slice(0, w).padEnd(w, '.'));
    while (rows.length < h) rows.push('.'.repeat(w));
    rows.forEach(r => { for (const ch of r) if (ch !== '.' && !palette[ch]) throw new Error('Claude used a colour that is not in its palette. Try again.'); });
    return rows;
  });
  const fps = Math.max(1, Math.min(30, Math.round(Number(d.fps) || 8)));
  return { note, art: { w, h, fps, palette, frames } };
}

export async function mockArt(content, onProgress, model) {
  const text = content.find(b => b.type === 'text').text;
  for (let i = 1; i <= 4; i++) { await sleep(50); onProgress(i * 150); }
  const size = text.match(/: (\d+) × (\d+) pixels, (\d+) frame/);
  const w = Number(size[1]), h = Number(size[2]);
  const palette = JSON.parse(text.match(/Palette: (.*)\n/)[1]);
  const frames = [...text.matchAll(/Frame \d+:\n([\s\S]*?)(?=\n\nFrame \d+:|\n\nMr\. Morris asks:)/g)].map(m => m[1].split('\n'));
  // Test mode: add a yellow border around every frame.
  palette.Z = '#ffd23f';
  const out = frames.map(rows => rows.map((r, y) => (y === 0 || y === h - 1) ? 'Z'.repeat(w) : 'Z' + r.slice(1, w - 1) + 'Z'));
  return {
    text: 'Test mode (no real Claude): I put a yellow border around every frame.\n\n```json\n' + JSON.stringify({ w, h, fps: 8, palette, frames: out }) + '\n```',
    model, usage: { input_tokens: 2500, output_tokens: 900 }, stop_reason: 'end_turn',
  };
}


// The hint helper for students: explains, never builds. The student does every step themselves.
export const HINT_SYSTEM = `You are the hint helper in "Mr. Morris's Game Studio", a drag-and-drop game maker used by high school students. A student is stuck and asks you a question. You see a short description of their game.

Your job is to help them learn to do it themselves:
- Explain in 2 to 5 short numbered steps what to click in the studio, using the studio's words: Things (objects), Powers (behaviours a thing has), Rules made of WHEN and DO steps, Counters (numbers like Score or Lives), Levels, the Art Studio, Recipes.
- If something in their game is wrong (for example a rule that can never happen, a counter that starts at 0 so they lose at once, a thing missing a power), point to it by name and say what to check.
- Name the exact power or step to use when you know it (for example: the "Platformer" power, a rule "WHEN Player touches Coin / DO delete Coin, add 1 to Score").
- Do not write code and do not offer to make the change. Never give a whole finished game. If they ask you to just do it, give the first step and encourage them.
- Keep it under 120 words, friendly and plain. No markdown headings; numbered steps are fine.
- Only help with their game and the studio. If the question is about anything else, or is not school-appropriate, say kindly that you can only help with their game and suggest asking Mr. Morris.`;

export async function mockHint(content, onProgress) {
  const text = '1. Click the Rules tab and press ＋ New rule.\n2. For WHEN, pick "touches" and click the blanks to choose your player and the coin.\n3. For DO, pick "delete" (the coin) and "add to counter" (Score, 1).\n4. Press ▶ Play and watch the rule light up when it happens!\n(Test mode: this is a sample hint.)';
  onProgress(text.length);
  return { text, model: 'mock', usage: { input_tokens: 0, output_tokens: 0 }, stop_reason: 'end_turn' };
}
