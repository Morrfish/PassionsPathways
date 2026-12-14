// Everything that talks to Claude: models, prices, instructions, and a mock for testing.
import Anthropic from '@anthropic-ai/sdk';

// Students pick by nickname; the server maps to the real model.
export const MODELS = {
// effort: how much Claude plans before writing. Planning uses output tokens, so too much can
// leave no room for the app itself. 'low' keeps most of each build for the code.
  haiku: { id: 'claude-haiku-5-5', label: 'Haiku (fast, cheapest)', fallback: false, effort: 'low' },
  sonnet: { id: 'claude-sonnet-5-5', label: 'Sonnet (better apps)', fallback: true, effort: 'low' },
  opus: { id: 'claude-opus-5-5', label: 'Opus (best, most credits)', fallback: true, effort: 'low' },
};

// US dollars per million tokens [input, output]. Unknown models are charged at the highest rate.
const PRICES = {
  'claude-haiku-5-5': [0.10, 0.50],
  'claude-sonnet-5-5': [2, 10],
  'claude-sonnet-5': [2, 10],
  'claude-opus-5-5': [4, 20],
  'claude-opus-5': [5, 25],
  'claude-opus-4-8': [5, 25],
};

// 1 credit = $0.01
// About how many tokens Claude uses to read a picture: width x height / 750
// (pictures are shrunk to at most 1024 px in the browser). Reads the size from the JPEG/PNG header.
export function imageTokens(im) {
  try {
    const b = Uint8Array.from(atob(im.data.slice(0, 40000)), c => c.charCodeAt(0));
    let w = 0, h = 0;
    if (b[0] === 0x89 && b[1] === 0x50) { // PNG
      w = (b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0; h = (b[20] << 24 | b[21] << 16 | b[22] << 8 | b[23]) >>> 0;
    } else if (b[0] === 0xFF && b[1] === 0xD8) { // JPEG: find the frame header
      for (let i = 2; i + 9 < b.length;) {
        if (b[i] !== 0xFF) { i++; continue; }
        const m = b[i + 1], len = b[i + 2] << 8 | b[i + 3];
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { h = b[i + 5] << 8 | b[i + 6]; w = b[i + 7] << 8 | b[i + 8]; break; }
        i += 2 + len;
      }
    }
    if (w && h) {
      const scale = Math.min(1, 1568 / Math.max(w, h)); // the API shrinks very large pictures
      return Math.ceil((w * scale) * (h * scale) / 750);
    }
  } catch { /* fall through */ }
  return 1600; // the most a picture can use
}

// Credits for reading the pictures; the teacher covers this part of a build.
export function imageCredits(model, images) {
  if (!images || !images.length) return 0;
  const [pin] = PRICES[model] || [5, 25];
  const tokens = images.reduce((n, im) => n + imageTokens(im), 0);
  return Math.round(tokens * pin / 1e6 * 100 * 1000) / 1000;
}

export function creditsFor(model, usage) {
  const [pin, pout] = PRICES[model] || [5, 25];
  const input = (usage.input_tokens || 0) + (usage.cache_creation_input_tokens || 0) * 1.25 + (usage.cache_read_input_tokens || 0) * 0.1;
  const dollars = (input * pin + (usage.output_tokens || 0) * pout) / 1e6;
  return Math.round(dollars * 100 * 1000) / 1000;
}

const BUILD_RULES = `You build small web apps for high school students in a Foundations of Artificial Intelligence course. A student describes an app; you write it.

{{FORMAT}}

Rules for the app:
- Everything goes in that one file: inline <style> and <script>. No external files, CDNs, fonts, images by URL, fetch, XHR or WebSockets. The app runs in a locked-down preview with no network. The only exceptions: the student's own pictures, written as asset:NAME (explained in the request when there are any; keep every asset: source exactly as it is), and the online services listed under "Online services" below, if there is such a section.
- Draw graphics with SVG, canvas or CSS. Emoji are fine.
- Make the art look good. When the app has characters, creatures, objects or scenery, draw them as detailed inline SVG: layered shapes, gradients, soft shading and highlights, outlines, faces with expression, and a few details that match the request (clothing, accessories, texture). Avoid plain circles and boxes standing in for things. Reuse drawings with <symbol>/<use> or small JavaScript drawing functions so the file stays a reasonable size.
- Do not use localStorage, sessionStorage, cookies or IndexedDB (they are blocked in the preview). Keep data in JavaScript variables.
- Make it work with a mouse, a keyboard and a touch screen, and fit a Chromebook screen (1366x768) and a phone.
- Add short comments in the code that explain the important parts, so a student can learn from it.
- Make it look finished: clear layout, readable colors, labeled buttons, sample content so nothing starts empty.

Content rules (this is a school):
- Keep everything appropriate for high school. No sexual content, graphic violence, hate, drugs, gambling with money, or self-harm content.
- Do not build tools for cheating on schoolwork, collecting personal information or passwords, tracking people, pretending to be a real person, school or company, or getting around school filters.
- If a request breaks these rules, still answer in the same format: build a small page that politely explains why you can't build that and suggests a school-friendly idea instead.`;

const FULL_FORMAT = `How to answer:
1. First write one or two plain sentences saying what you built or changed.
2. Then write the complete app as ONE html document inside a single \`\`\`html code block. Always send the whole file.`;

// Changes are sent as small find-and-replace edits, so Claude doesn't rewrite (and the
// student doesn't pay for) the whole app every time. The server applies them.
const EDIT_FORMAT = `How to answer (you are changing an app that already exists):
1. First write one or two plain sentences saying what you changed.
2. Then write only the changes, as edit blocks in exactly this form:
<<<<<<< FIND
lines copied exactly from the current app
=======
the new lines that replace them
>>>>>>> REPLACE

Edit block rules:
- Copy the FIND lines exactly from the current app, with the same spaces and indentation. Each FIND must appear only once in the app, so include enough lines to be unique, but keep blocks short.
- To add something new, FIND a nearby line and REPLACE it with that same line plus the new lines.
- Use as many blocks as you need, in the order they appear in the file.
- Only if the change rewrites most of the app, skip the edit blocks and send the complete new app in one \`\`\`html code block instead.`;

// Maps the preview allows when the teacher has maps turned on (see MAP_SOURCES in js/preview.js).
const MAPS_RULES = `- Maps are allowed. For a map of a place or directions, embed Google Maps without a key:
  <iframe src="https://maps.google.com/maps?q=PLACE&z=14&output=embed" style="border:0;width:100%;height:400px" loading="lazy"></iframe>
  (q= is the place or address, URL-encoded; for directions use saddr=FROM&daddr=TO&output=embed), and always add a link that opens it in Google Maps: <a href="https://www.google.com/maps/search/?api=1&query=PLACE" target="_blank" rel="noopener">Open in Google Maps</a>.
- For an interactive map with your own markers, pins, routes or click events, use Leaflet 1.9.4 with OpenStreetMap:
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"> and <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>, tiles from https://tile.openstreetmap.org/{z}/{x}/{y}.png with the attribution "© OpenStreetMap contributors" (the studio routes these tiles so they load).
- Use only those exact sources for maps. No Google Maps JavaScript API (it needs a key).`;

// A build that was cut off (out of room, or stopped by the server) is finished with a second call.
// These models don't take a prefilled answer, so Claude gets what it wrote and is asked for the rest.
const CONTINUE_FORMAT = `How to answer: you are finishing an answer of yours that was cut off. Write only the rest of it, starting by repeating its last line exactly as the message asks. No introduction, no summary, no starting over.`;

// net: { maps: true/false, hosts: [approved hostnames for this app] }
export function buildSystem(settings, mode = 'full', net = {}) {
  let base = BUILD_RULES.replace('{{FORMAT}}', mode === 'edit' ? EDIT_FORMAT : mode === 'continue' ? CONTINUE_FORMAT : FULL_FORMAT);
  const online = [];
  if (net.maps) online.push(MAPS_RULES);
  if (net.hosts && net.hosts.length) {
    online.push(`- The teacher approved this app to connect to: ${net.hosts.map(h => 'https://' + h).join(', ')}. You may load data, scripts, pictures or pages from those addresses (fetch, <script>, <img>, <iframe>), only for what the student asks for. Show a friendly message if the service doesn't answer. Nothing else online.`);
  }
  if (online.length) base += `\n\nOnline services (the only things this app may load from the internet):\n${online.join('\n')}`;
  const extra = String(settings.extra_rules || '').trim();
  return extra ? `${base}\n\nExtra rules from the teacher:\n${extra}` : base;
}

// images: the pictures sent with this request, in order, each { use, asset } (asset = name when it goes in the app).
// assets: names of every picture this app can use (including new ones).
export function buildUserMessage(prompt, currentHtml, images = [], assets = []) {
  let pics = '';
  if (images.length) {
    const lines = images.map((im, i) => im.use
      ? `- Picture ${i + 1}: put it IN the app, using the source asset:${im.asset}. Use it however the student describes: as a button, icon, character, sprite, logo, frame or background.`
      : `- Picture ${i + 1}: a guide only. Recreate what it shows (layout, colors, style, or things like buttons and icons drawn the same way) with HTML, CSS, SVG or canvas.`);
    pics = `\n\nThe student attached ${images.length === 1 ? 'a picture' : images.length + ' pictures'} above:\n${lines.join('\n')}`;
  }
  if (assets.length) {
    pics += `\n\nThe student's own pictures this app can show: ${assets.map(a => 'asset:' + a).join(', ')}. Use them only through those exact sources, for example <img src="asset:${assets[0]}" alt="..."> or background-image: url('asset:${assets[0]}'), or new Image() with that src for canvas. The studio swaps in the real picture. Don't redraw them or invent other asset names. Size them to fit the design (object-fit: cover or contain). To use a picture as a button, put it inside the <button> (or as its background-image) and keep the button's click handling and a text label for screen readers. If a picture holds several buttons, icons or sprites side by side, show one part at a time with background-image plus background-size and background-position, or canvas drawImage with a source rectangle.`;
  }
  if (!currentHtml) return `Build this app:\n${prompt}${pics}`;
  return `Here is the student's current app:\n\`\`\`html\n${currentHtml}\n\`\`\`\n\nChange it like this:\n${prompt}${pics}`;
}

// The last line of a cut-off answer (two lines if the last one is very short). Claude repeats it so the
// two parts can be joined at the right place.
export function anchorOf(prior) {
  const lines = String(prior).split('\n');
  let a = lines.pop();
  while (a.trim().length < 12 && lines.length) a = lines.pop() + '\n' + a;
  return a;
}

// The message for finishing a cut-off build.
export function continueMessage(prompt, prior, assets = [], currentHtml = null) {
  return `${buildUserMessage(prompt, currentHtml, [], assets)}

---
You already started answering this, but your answer was cut off. Here is everything you wrote so far:
<previous_answer>
${prior}
</previous_answer>

Continue that answer from exactly where it stops. Begin by writing again its last line (it may be unfinished, so finish it):
<last_line>
${anchorOf(prior)}
</last_line>
Then keep going. Don't start over, don't repeat anything earlier, and don't write anything before that line. Finish the html document and close the \`\`\`html code block.`;
}

// Joins a cut-off answer and its continuation. Claude was asked to begin by repeating the last line;
// if it did, splice there. Otherwise drop any overlap, then just append.
export function joinContinued(prior, cont) {
  let c = String(cont).replace(/^\s*```html[^\n]*\n/i, '');
  const anchor = anchorOf(prior);
  const keyLen = Math.min(anchor.trim().length, 80);
  const key = anchor.trim().slice(0, keyLen);
  const at = key ? c.slice(0, 4000).indexOf(key) : -1;
  if (at >= 0) {
    const base = prior.slice(0, prior.length - anchor.length);
    const lead = anchor.slice(0, anchor.length - anchor.trimStart().length); // keep the line's indent
    return base + lead + c.slice(at);
  }
  for (let k = Math.min(600, prior.length, c.length); k >= 12; k--) {
    if (prior.endsWith(c.slice(0, k))) return prior + c.slice(k);
  }
  return prior + c;
}

// Reference pictures go before the text, as the API recommends.
export function userContent(text, images) {
  if (!images || !images.length) return text;
  return [
    ...images.map(im => ({ type: 'image', source: { type: 'base64', media_type: im.media_type, data: im.data } })),
    { type: 'text', text },
  ];
}

// Applies Claude's edit blocks to the current app. Returns { ok, html, note, count, failed }.
// A FIND that doesn't match exactly is retried ignoring spaces at the ends of lines.
export function applyEdits(current, text) {
  const re = /<{7} FIND\r?\n([\s\S]*?)\r?\n={7}\r?\n([\s\S]*?)\r?\n?>{7} REPLACE/g;
  const blocks = [...text.matchAll(re)];
  if (!blocks.length) return { ok: false, count: 0 };
  const note = text.slice(0, blocks[0].index).replace(/\s+/g, ' ').trim().slice(0, 600);
  let html = current;
  let failed = 0;
  for (const [, find, repl] of blocks) {
    if (!find.trim()) { failed++; continue; }
    const first = html.indexOf(find);
    if (first >= 0 && html.indexOf(find, first + 1) < 0) { html = html.slice(0, first) + repl + html.slice(first + find.length); continue; }
    // Loose match: compare line by line, ignoring leading and trailing spaces.
    const lines = html.split('\n');
    const want = find.split('\n').map(l => l.trim());
    const hits = [];
    for (let i = 0; i + want.length <= lines.length; i++) {
      let same = true;
      for (let j = 0; j < want.length && same; j++) same = lines[i + j].trim() === want[j];
      if (same) hits.push(i);
    }
    if (hits.length !== 1) { failed++; continue; }
    lines.splice(hits[0], want.length, ...repl.split('\n'));
    html = lines.join('\n');
  }
  return { ok: failed === 0, html, note, count: blocks.length, failed };
}

// Pull the html file out of Claude's reply. Returns { note, html }.
export function splitReply(text) {
  const fence = text.match(/```html\s*\n([\s\S]*?)(```|$)/i);
  let html = fence ? fence[1] : '';
  if (!html) {
    const i = text.search(/<!doctype html|<html[\s>]/i);
    if (i >= 0) html = text.slice(i);
  }
  const noteEnd = fence ? fence.index : text.search(/<!doctype html|<html[\s>]/i);
  const note = (noteEnd > 0 ? text.slice(0, noteEnd) : '').replace(/\s+/g, ' ').trim().slice(0, 600);
  return { note, html: html.trim() };
}

function client(env) {
  if (!env.ANTHROPIC_API_KEY) throw new Error('The server is missing ANTHROPIC_API_KEY. See the setup guide.');
  return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
}

export function useMock(env) {
  return env.MOCK_AI === 'true';
}

function params(env, nick, system, userText, maxTokens) {
  const m = MODELS[nick];
  const p = {
    model: m.id,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: userText }],
    metadata: { user_id: 'student' }, // never send names or emails to the API
    output_config: { effort: m.effort },
  };
  if (m.fallback) {
    // If a safety check declines on this model, the API retries on a fallback model in the same call.
    p.betas = ['server-side-fallback-2026-07-01'];
    p.fallbacks = 'default';
  }
  return p;
}

// Streams a build. onText(delta) is called as text arrives; onThinking() once if Claude thinks first.
// Resolves to { text, model, usage, stop_reason }.
export async function streamBuild(env, nick, system, userText, maxTokens, anonId, onText, onThinking, images) {
  if (useMock(env)) return mockBuild(userText, onText, onThinking, images, system);
  const p = params(env, nick, system, userContent(userText, images), maxTokens);
  p.metadata.user_id = anonId;
  const api = client(env);
  const stream = p.betas ? api.beta.messages.stream(p) : api.messages.stream(p);
  let thought = false;
  for await (const event of stream) {
    if (event.type === 'content_block_start' && event.content_block.type === 'thinking' && !thought) { thought = true; onThinking(); }
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') onText(event.delta.text);
  }
  const msg = await stream.finalMessage();
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return { text, model: msg.model, usage: msg.usage, stop_reason: msg.stop_reason };
}

// Short, non-streaming calls (prompt coach, explain my code). Always Haiku.
export async function quickAsk(env, system, userText, maxTokens, anonId) {
  if (useMock(env)) {
    return { text: mockQuick(system), model: MODELS.haiku.id, usage: { input_tokens: 400, output_tokens: 250 }, stop_reason: 'end_turn' };
  }
  const p = params(env, 'haiku', system, userText, maxTokens);
  p.metadata.user_id = anonId;
  p.output_config = { effort: 'low' };
  const msg = await client(env).messages.create(p);
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return { text, model: msg.model, usage: msg.usage, stop_reason: msg.stop_reason };
}

export const COACH_SYSTEM = `You coach high school students on writing prompts that ask an AI to build a small web app. Reply in under 120 words, in plain language, using this format:
Strong points: one sentence.
Make it clearer: two or three short bullet points (what is missing: who it's for, what the screens are, what the buttons do, how it should look, example content).
Try this version: a rewritten prompt of at most 3 sentences.
Do not build the app.`;

export const EXPLAIN_SYSTEM = `You explain code to a high school student who is new to programming. Reply in under 250 words. Use these headings: "What this app does", "How it's built" (3 to 5 bullets naming the main parts of the code and what each does), "One thing to try" (a small change they could make by hand to learn). Plain language; define any term you use.`;

// ---------- mock mode: no API key needed, costs nothing ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function mockBuild(userText, onText, onThinking, images, system = '') {
  const ask = (userText.match(/(?:Build this app:|Change it like this:)\n([\s\S]*?)(\n\nSend back|$)/) || [, 'an app'])[1].trim();
  const safe = ask.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  onThinking();
  await sleep(150);
  if (system.includes('edit blocks in exactly this form')) {
    // Test mode change: a small edit, or a broken one if the request says MOCKFAIL.
    const find = ask.includes('MOCKFAIL') ? 'this text is not in the app' : 'background: #1e2761; color: #fff;';
    const pic = (userText.match(/put it IN the app, using the source asset:(photo\d+)/) || [])[1];
    const t = `Changed the button color (test mode).\n\n<<<<<<< FIND\n${find}\n=======\nbackground: #6b3fa0; color: #fff;\n>>>>>>> REPLACE`
      + (pic && !ask.includes('MOCKFAIL') ? `\n\n<<<<<<< FIND\n<h1 id="count">0</h1>\n=======\n<img id="pic" src="asset:${pic}" alt="Your picture" style="width:120px;height:120px;object-fit:cover">\n<h1 id="count">0</h1>\n>>>>>>> REPLACE` : '');
    for (let i = 0; i < t.length; i += 40) { onText(t.slice(i, i + 40)); await sleep(10); }
    return { text: t, model: 'mock', usage: { input_tokens: 1800, output_tokens: 120 }, stop_reason: 'end_turn' };
  }
  if (system.includes('finishing an answer of yours that was cut off')) {
    // Test mode continue: repeat the last line, then finish the app.
    const prior = (userText.match(/<previous_answer>\n([\s\S]*)\n<\/previous_answer>/) || [, ''])[1];
    const orig = (userText.match(/Build this app:\n([\s\S]*?)\n\n(?:The student|---)/) || [, 'an app'])[1].trim();
    const full = mockApp(orig.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), (userText.match(/asset:(photo\d+)/) || [])[1]);
    const anchor = anchorOf(prior);
    const i = full.indexOf(anchor.trim());
    const t = i >= 0 ? full.slice(i) : full;
    for (let j = 0; j < t.length; j += 60) { onText(t.slice(j, j + 60)); await sleep(15); }
    return { text: t, model: 'mock', usage: { input_tokens: 2000, output_tokens: 600 }, stop_reason: 'end_turn' };
  }
  const assetName = (userText.match(/asset:(photo\d+)/) || [])[1];
  if (ask.includes('MOCKCUT')) {
    // Test mode: an answer that runs out of room halfway through.
    const full = mockApp(safe, assetName);
    const t = full.slice(0, Math.floor(full.length * 0.55));
    for (let j = 0; j < t.length; j += 60) { onText(t.slice(j, j + 60)); await sleep(15); }
    return { text: t, model: 'mock', usage: { input_tokens: 900, output_tokens: 32000 }, stop_reason: 'max_tokens' };
  }
  const text = mockApp(safe, assetName);
  for (let i = 0; i < text.length; i += 60) { onText(text.slice(i, i + 60)); await sleep(15); }
  return { text, model: 'mock', usage: { input_tokens: 900 + (images ? images.length * 1500 : 0), output_tokens: 1200 }, stop_reason: 'end_turn' };
}

function mockApp(safe, assetName) {
  return `This is a practice build from test mode (no real AI, no real cost; the credits shown are simulated). It shows a counter app with your request at the top.\n\n` +
    '```html\n<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Mock app</title>\n<style>\n  /* Page colors and layout */\n' +
    '  body { font-family: system-ui, sans-serif; background: #eef4ff; color: #1b2140; display: grid; place-items: center; min-height: 100vh; margin: 0; }\n' +
    '  .card { background: #fff; padding: 24px 32px; border-radius: 14px; box-shadow: 0 6px 20px #0002; text-align: center; max-width: 420px; }\n' +
    '  button { font: inherit; font-size: 1.2rem; padding: 10px 22px; border-radius: 999px; border: 0; background: #1e2761; color: #fff; cursor: pointer; }\n' +
    '</style>\n</head>\n<body>\n<div class="card">\n' + (assetName ? '  <img id="pic" src="asset:' + assetName + '" alt="Your picture" style="width:120px;height:120px;object-fit:cover;border-radius:12px">\n' : '') + '  <p><b>You asked for:</b> ' + safe + '</p>\n  <h1 id="count">0</h1>\n  <button id="add">Add one</button>\n</div>\n<script>\n' +
    '  // Keep the count in a variable and show it on the page\n  let count = 0;\n  document.getElementById("add").addEventListener("click", () => {\n    count += 1;\n    document.getElementById("count").textContent = count;\n  });\n</script>\n</body>\n</html>\n```';
}

function mockQuick(system) {
  if (system === COACH_SYSTEM) {
    return 'Strong points: you named the topic.\nMake it clearer:\n- Say who will use it.\n- Describe what each screen shows.\n- Give an example of the content.\nTry this version: (mock mode) Build a quiz for 9th graders with 8 questions, one per screen, and a results page.';
  }
  return 'What this app does\nIt counts clicks. (Mock mode: this explanation is a sample.)\n\nHow it\'s built\n- The <style> section sets colors and layout.\n- The <script> keeps a number in a variable.\n- A click listener adds one and updates the page.\n\nOne thing to try\nChange `count += 1` to `count += 5` and save your edit.';
}
