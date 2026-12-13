// Ink Dojo — turn a manga script into laid-out pages: panel borders, blue layout notes, blue pose sketches of
// the characters, speech balloons with the dialogue (in reading order), captions and sound effects, each on
// its own layer so everything can be moved, redrawn or hidden.
import {newDoc, newLayer, makeCanvas} from './engine.js';
import {drawPose, POSES, poseExtent} from './bodytips.js';
import {tipCanvas} from './brushes.js';
import {sceneFor, drawScene} from './scenes.js';
import {loadParts, partList, loadImage, castLook, moodPart, noseFor, headFor} from './parts.js';

// ---------------------------------------------------------------- the artist's parts in script pages
// Each character gets one eye design and one nose design per style (picked once, by name), and every
// close-up of them uses that same design; moods swap to the matching expression from the same sheet row group.
export const PART_STYLES = [['shonen', /shonen|shounen|action|battle/], ['shojo', /shoj|shouj|romance/], ['josei', /josei|slice[- ]of[- ]life|everyday/],
  ['seinen', /seinen|grit|noir|crime/], ['gekiga', /gekiga|classic|retro|realis/], ['horror', /horror|creepy|ito\b|scary/], ['fantasy', /fantasy|isekai|magic/],
  ['mecha', /mecha|sci[- ]?fi|robot|space|cyber/], ['sports', /sport/], ['gag', /gag|yonkoma|4[- ]koma|comedy/], ['chibi', /chibi|kodomo|cute/], ['webtoon', /webtoon|manhwa|scroll/]];
export const partStyleOf = s => (PART_STYLES.find(([, re]) => re.test(s || '')) || ['shonen'])[0];
const SHE = /\b(she|her|hers|girl|woman|lady|female|sister|mother|mom|daughter|aunt|queen|princess|wife|girlfriend|gal|miss|mrs|ms)\b/i;
const HE = /\b(he|him|his|boy|man|guy|male|brother|father|dad|son|uncle|king|prince|husband|boyfriend|mr)\b/i;
function genderOf(S, name){
  const c = S.cast.find(x => x.name.toLowerCase() === name.toLowerCase());
  if (c?.gender) return c.gender;
  const about = c?.about || '';
  if (SHE.test(about) && !HE.test(about)) return 'female';
  if (HE.test(about) && !SHE.test(about)) return 'male';
  // pronouns right after the name in the panel descriptions
  let f = 0, m = 0; const re = new RegExp('\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b([^.!?]{0,60})', 'gi');
  for (const pg of S.pages) for (const p of pg.panels) if (p.desc) for (const mm of p.desc.matchAll(re)){ if (SHE.test(mm[1])) f++; if (HE.test(mm[1])) m++; }
  return f > m ? 'female' : m > f ? 'male' : '';
}
// real art only (sample test parts never go on script pages)
const realOnly = it => it && !it.sample ? it : null;
async function prepareParts(S){
  if (S.useParts === false) return null;
  await loadParts();
  const style = partStyleOf(S.style);
  if (!partList(style, 'eyes').some(p => !p.sample)) return null;
  const looks = new Map(), imgs = new Map();
  const names = new Set([...S.cast.map(c => c.name), ...S.pages.flatMap(pg => pg.panels.flatMap(p => (p.lines || []).filter(l => l.who).map(l => titleCase(l.who))))]);
  for (const n of names){
    const look = castLook(style, n, genderOf(S, n));
    for (const k of ['eyes', 'noses', 'mouths', 'brows', 'heads', 'hair']) look[k] = realOnly(look[k]);
    looks.set(n.toLowerCase(), look);
  }
  // the parts any mood or angle of these looks can use
  const want = new Set();
  for (const look of looks.values()){
    for (const m of [''].concat(MOODS.map(x => x[0]))) for (const c of ['eyes', 'mouths']){ const e = realOnly(moodPart(look, c, m)); if (e) want.add(e); }
    const sh = realOnly(moodPart(look, 'mouths', '', ['shout'])); if (sh) want.add(sh);
    for (const f of [0, .4, 1]){ const n = realOnly(noseFor(look, f)); if (n) want.add(n); const hd = realOnly(headFor(look, f)); if (hd) want.add(hd); }
    if (look.brows) want.add(look.brows); if (look.hair) want.add(look.hair);
  }
  await Promise.all([...want].map(async it => { try { imgs.set(it.src, await loadImage(it.src)); } catch {} }));
  return {style, looks, imgs};
}
// the artist's part, recoloured as a blue pencil sketch (dark lines = strong blue, white glow = clear)
const blueCache = new Map();
function bluePart(img){
  if (blueCache.has(img)) return blueCache.get(img);
  const c = makeCanvas(img.naturalWidth || img.width, img.naturalHeight || img.height), g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4){ const L = (a[i]*.3 + a[i + 1]*.59 + a[i + 2]*.11)/255; a[i] = 61; a[i + 1] = 139; a[i + 2] = 242; a[i + 3] = a[i + 3]*Math.min(1, Math.max(0, (1 - L) - .08)*2.4); }
  g.putImageData(d, 0, 0); blueCache.set(img, c); return c;
}
// knock: first clear the sketch under the part's filled shape (hair hides the top of the head)
function drawPartImg(g, PP, it, cx, cy, w, flip = false, squash = 1, knock = false){
  const img = it && PP.imgs.get(it.src); if (!img) return false;
  const c = bluePart(img), h = w*c.height/c.width;
  g.save(); g.translate(cx, cy); g.scale((flip ? -1 : 1)*squash, 1);
  if (knock){ g.globalCompositeOperation = 'destination-out'; g.drawImage(img, -w/2, -h/2, w, h); g.globalCompositeOperation = 'source-over'; }
  g.drawImage(c, -w/2, -h/2, w, h); g.restore();
  return true;
}
// a whole head from the artist's parts: head, hair, brows, eyes, nose, mouth, all from the character's own look
function drawPartFace(g, PP, look, x, y, size, o){
  const turn = o.facing || 0, flip = turn < 0, q = Math.abs(turn) > .3;
  const hd = realOnly(headFor(look, turn)), himg = hd && PP.imgs.get(hd.src); if (!himg) return false;
  const S = size*1.1, top = y - S*.5, W = S*himg.width/himg.height, dx = (flip ? -1 : 1)*(q ? W*.06 : 0), fx = x + dx;
  drawPartImg(g, PP, hd, x, top + S/2, W, flip, 1, true);
  const hair = look.hair && PP.imgs.get(look.hair.src);
  if (hair){ const hw = W*(q ? 1.18 : 1.25), hh = hair.height*hw/hair.width; drawPartImg(g, PP, look.hair, x + dx*.4, top - .02*S + hh/2, hw, flip, 1, true); }
  const eyeP = realOnly(moodPart(look, 'eyes', o.shout && !o.mood ? 'shocked' : o.mood || ''));
  drawPartImg(g, PP, look.brows, fx, top + .39*S, W*.66, flip, q ? .82 : 1);
  drawPartImg(g, PP, eyeP, fx, top + .47*S, W*.62, flip, q ? .82 : 1);
  drawPartImg(g, PP, realOnly(noseFor(look, turn)), x + dx*1.6, top + .60*S, W*.13, flip);
  const mouthP = realOnly(o.shout ? moodPart(look, 'mouths', '', ['shout']) : moodPart(look, 'mouths', o.mood || ''));
  drawPartImg(g, PP, mouthP, x + dx*1.4, top + .72*S, W*.3, flip, q ? .85 : 1);
  return true;
}


export const SCRIPT_TEMPLATE = `TITLE: Chapter 1 — The Late Bell
STYLE: shonen
READ: right to left

CHARACTER: Kai — 16, spiky black hair, always late
CHARACTER: Mina — 16, Kai's neighbor, long hair, class president

PAGE 1
PANEL 1 (wide): Establishing shot of a rainy Tokyo street at 8:58 AM.
  NARRATION: Tokyo. 8:58 AM.
PANEL 2 (half): Kai runs through puddles, toast in his mouth.
  POSE: Kai run right, shocked
  KAI (shout): I'm late again!!
  SFX: SPLASH
PANEL 3 (half): Close-up of Mina at the school gate, arms crossed, annoyed.
  POSE: Mina crossed, angry
  MINA: Three minutes, Kai.
  MINA (thought): Why do I even wait for him?

PAGE 2
PANEL 1 (tall, third): Kai skids to a stop in front of Mina.
  POSE: Kai crouch left, worried
  KAI: M-Mina! Good morning...?
PANEL 2 (two-thirds): Mina points at the school clock, Kai sweating.
  POSE: Mina point right, angry
  POSE: Kai stand left, worried
  MINA: The bell rings in ONE minute.
  KAI (whisper): ...I can make it.
ROW
PANEL 3 (wide, short): The school bell.
  SFX: DING DONG
`;

// ---------------------------------------------------------------- parsing
const SIZE = [
  [/\b(splash|full[ -]?page|whole page)\b/, {splash: true}],
  [/\b(two[ -]?thirds?|2\/3)\b/, {w: 2/3}],
  [/\b(wide|full[ -]?width|full|across|long)\b/, {w: 1}],
  [/\b(half|1\/2)\b/, {w: .5}],
  [/\b(thirds?|1\/3|small|narrow)\b/, {w: 1/3}],
  [/\b(quarter|1\/4)\b/, {w: .25}],
  [/\b(big|large)\b/, {h: 1.35}],
  [/\b(tall|vertical)\b/, {h: 1.7}],
  [/\b(short|thin|strip)\b/, {h: .62}],
];
const POSE_WORDS = [
  ['run', /\b(run|runs|running|ran|dash|dashes|dashing|sprint\w*|chas\w*|rush\w*)\b/],
  ['walk', /\b(walk|walks|walking|walked|stroll\w*|steps?|enters?|arriv\w*)\b/],
  ['jump', /\b(jump\w*|leap\w*|hop\w*)\b/],
  ['punch', /\b(punch\w*|strik\w*|hits?|attack\w*|swing\w*)\b/],
  ['kick', /\b(kick\w*)\b/],
  ['fight', /\b(fight\w*|stance|guard|ready to fight|brac\w*)\b/],
  ['sit', /\b(sit|sits|sitting|sat|seated)\b/],
  ['kneel', /\b(kneel\w*|knelt|on (his|her|their|one) knees?)\b/],
  ['crouch', /\b(crouch\w*|squat\w*|skid\w*|duck\w*|hid\w*)\b/],
  ['fall', /\b(fall\w*|fell|trip\w*|stumbl\w*|knocked)\b/],
  ['fly', /\b(fly|flies|flying|flew|soar\w*|float\w*)\b/],
  ['lie', /\b(lie|lies|lying|lay|asleep|sleeping|collaps\w*)\b/],
  ['wave', /\b(wav\w*|greet\w*|hello)\b/],
  ['point', /\b(point\w*)\b/],
  ['crossed', /\b(arms? crossed|crosses (his|her|their) arms|cross(ed)?[- ]arm\w*|folded arms)\b/],
  ['hips', /\b(hands? on (his|her|their) hips|hands on hips)\b/],
  ['think', /\b(think\w*|ponder\w*|wonder\w*|hand on chin)\b/],
  ['cheer', /\b(cheer\w*|celebrat\w*|victory|fist pump\w*|raises? (a|his|her|their) fist)\b/],
  ['relaxed', /\b(lean\w*|relax\w*|casual\w*|waits?|waiting)\b/],
  ['stand', /\b(stand\w*|stood)\b/],
];
const MOODS = [
  ['angry', /\b(angry|anger|mad|furious|annoyed|rage|glar\w*|scowl\w*|irritated)\b/],
  ['happy', /\b(happy|smil\w*|laugh\w*|grin\w*|joy\w*|cheerful|excited)\b/],
  ['sad', /\b(sad|cry\w*|cries|tears?|sob\w*|upset)\b/],
  ['shocked', /\b(shock\w*|surpris\w*|gasp\w*|stunned|startled|wide[- ]eyed)\b/],
  ['worried', /\b(worr\w*|nervous|scared|afraid|anxious|sweat\w*|panic\w*|embarrass\w*)\b/],
  ['smug', /\b(smug|smirk\w*|cocky|confident|sly)\b/],
  ['sleepy', /\b(sleepy|tired|yawn\w*|bored)\b/],
  ['love', /\b(love|crush|blush\w*|heart\w*|dreamy)\b/],
  ['serious', /\b(serious|determined|focus\w*|cold|stern|intense)\b/],
];
const KIND = [
  ['thought', /\b(thought|thinks?|thinking|inner|mind)\b/], ['whisper', /\b(whisper\w*|quiet\w*|soft\w*|mutter\w*|murmur\w*)\b/],
  ['shout', /\b(shout\w*|yell\w*|scream\w*|loud|roar\w*|cry|cries)\b/], ['off', /\b(off|o\.s\.|off[- ]?panel|off[- ]?screen)\b/],
  ['electric', /\b(phone|radio|tv|speaker|intercom|electronic|robot|computer)\b/],
];
const CAPTION = /^(narration|narrator|narr|caption|box|text|title card|time|place|location)$/i;
const SFX = /^(sfx|sound|fx|sound effect)$/i;
const POSE_LABEL = /^(pose|figure|action|blocking)$/i;
const NOTE_LABEL = /^(note|notes|description|desc|art|scene|setting|background|bg)$/i;
const SHOT_LABEL = /^(shot|camera|angle)$/i;

const pick = (table, text, dflt) => { for (const [k, re] of table) if (re.test(text)) return k; return dflt; };

export function parseScript(text){
  const S = {title: '', style: 'shonen', read: 'rtl', cast: [], pages: []};
  let page = null, panel = null, speaker = null;
  const needPage = () => { if (!page){ page = {note: '', panels: []}; S.pages.push(page); } return page; };
  const needPanel = () => { if (!panel){ panel = newPanel(''); needPage().panels.push(panel); } return panel; };
  const newPanel = head => {
    const h = head.toLowerCase(), p = {desc: '', w: null, h: 1, splash: false, lines: [], poses: [], shot: ''};
    for (const [re, v] of SIZE) if (re.test(h)){ if (v.w != null && p.w == null) p.w = v.w; if (v.h) p.h = v.h; if (v.splash) p.splash = true; }
    return p;
  };
  const say = (who, kind, txt) => {
    txt = txt.trim(); if (!txt) return;
    if (!kind && /!{2,}$/.test(txt) && txt === txt.toUpperCase()) kind = 'shout';
    needPanel().lines.push({who, kind: kind || 'speech', text: txt});
  };
  for (let raw of text.split(/\r?\n/)){
    let ln = raw.replace(/\*\*|__/g, '').replace(/^\s*[-•>]\s+/, '').trim();
    if (!ln){ speaker = null; continue; }
    if (/^(#|\/\/)/.test(ln) && !/^#\s*page/i.test(ln)) continue;
    ln = ln.replace(/^#+\s*/, '');
    let m;
    if ((m = ln.match(/^(title|chapter|story)\s*:\s*(.+)$/i))){ S.title = m[2].trim(); continue; }
    if ((m = ln.match(/^(style|art style|look)\s*:\s*(.+)$/i))){ S.style = m[2].toLowerCase(); continue; }
    if ((m = ln.match(/^(read|reading)(\s*direction)?\s*:\s*(.+)$/i))){ S.read = /left\s*to\s*right|ltr|comic|western/i.test(m[3]) ? 'ltr' : /scroll|webtoon|vertical/i.test(m[3]) ? 'scroll' : 'rtl'; continue; }
    if ((m = ln.match(/^(character|cast|char)\s*:\s*(.+)$/i))){
      const [, name, about = ''] = m[2].match(/^([^—–\-:,(]+)[—–\-:,(]?\s*(.*)$/) || [, m[2]];
      S.cast.push({name: name.trim(), about: about.replace(/\)\s*$/, '').trim()}); continue;
    }
    if ((m = ln.match(/^page\s*(\d+|[a-z]+(?=\s*$))?\s*(?:[(\[]([^)\]]*)[)\]])?\s*[:.\-–—]?\s*(.*)$/i)) && (m[1] || /^page\s*([(\[]|$)/i.test(ln))){
      page = {note: m[3] || '', panels: [], splash: /splash/i.test(m[2] || '')}; S.pages.push(page); panel = null; speaker = null; continue;
    }
    if (/^(row|tier|new row|---+)$/i.test(ln)){ needPage().panels.push({rowBreak: true}); panel = null; continue; }
    if ((m = ln.match(/^panel\b\s*(.*)$/i))){
      const rest = m[1], i = rest.indexOf(':'), head = i < 0 ? rest : rest.slice(0, i), desc = i < 0 ? '' : rest.slice(i + 1);
      panel = newPanel(head); panel.desc = desc.trim(); needPage().panels.push(panel); speaker = null; continue;
    }
    // "NAME (kind): words"
    if ((m = ln.match(/^([^:()]{1,40}?)\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/))){
      const label = m[1].trim(), paren = (m[2] || '').toLowerCase(), body = m[3];
      if (SFX.test(label)){ needPanel().lines.push({kind: 'sfx', text: body.trim()}); continue; }
      if (CAPTION.test(label)){ needPanel().lines.push({kind: 'caption', text: body.trim()}); continue; }
      if (POSE_LABEL.test(label)){ needPanel().poses.push(body.trim()); continue; }
      if (SHOT_LABEL.test(label)){ needPanel().shot += ' ' + body; continue; }
      if (NOTE_LABEL.test(label)){ const p = needPanel(); p.desc = (p.desc + ' ' + body).trim(); continue; }
      if (/^\d/.test(label) || label.split(/\s+/).length > 4){ const p = needPanel(); p.desc = (p.desc + ' ' + ln).trim(); continue; }
      say(label, pick(KIND, paren, ''), body); speaker = null; continue;
    }
    // screenplay style: a NAME line in capitals, then the words on the next line(s)
    if (/^[A-Z][A-Z0-9 .'\-]{0,30}(\s*\([^)]*\))?$/.test(ln) && ln.split(/\s+/).length <= 4 && ln !== ln.toLowerCase()){
      const mm = ln.match(/^([^()]+?)\s*(?:\(([^)]*)\))?$/); speaker = {who: mm[1].trim(), kind: pick(KIND, (mm[2] || '').toLowerCase(), '')}; continue;
    }
    if (/^\(([^)]*)\)$/.test(ln) && speaker){ speaker.kind = pick(KIND, ln.toLowerCase(), speaker.kind); continue; }
    if (speaker){ say(speaker.who, speaker.kind, ln); continue; }
    if (panel) panel.desc = (panel.desc + ' ' + ln).trim();
    else if (page) page.note = (page.note + ' ' + ln).trim();
  }
  S.pages = S.pages.filter(p => p.panels.some(x => !x.rowBreak) || p.note);
  return S;
}

// ---------------------------------------------------------------- layout
function layoutPage(page, W, H, rtl){
  const mx = Math.round(W*.075), top = Math.round(H*.06), bot = Math.round(H*.075), gx = Math.round(W*.02), gy = Math.round(H*.022);
  const LX = mx, LY = top, LW = W - mx*2, LH = H - top - bot;
  const panels = page.panels.filter(p => !p.rowBreak);
  if (page.splash || (panels.length === 1 && panels[0].splash)){ panels.forEach(p => p.rect = [LX, LY, LW, LH]); return; }
  const rows = []; let row = [], used = 0;
  for (const p of page.panels){
    if (p.rowBreak){ if (row.length) rows.push(row); row = []; used = 0; continue; }
    const w = p.splash ? 1 : p.w ?? .5;
    if (row.length && used + w > 1.001){ rows.push(row); row = []; used = 0; }
    row.push(p); used += w;
  }
  if (row.length) rows.push(row);
  const weights = rows.map(r => Math.max(...r.map(p => p.h || 1)));
  const sumW = weights.reduce((a, b) => a + b, 0), availH = LH - gy*(rows.length - 1);
  let y = LY;
  rows.forEach((r, ri) => {
    const rh = Math.round(availH*weights[ri]/sumW);
    const fixed = r.reduce((a, p) => a + (p.w ?? 0), 0), autos = r.filter(p => p.w == null).length;
    const fr = r.map(p => p.w ?? (autos ? Math.max(.2, (1 - fixed)/autos) : 0));
    const tot = fr.reduce((a, b) => a + b, 0), availW = LW - gx*(r.length - 1);
    let x = 0;
    r.forEach((p, i) => { const pw = Math.round(availW*fr[i]/tot); const px = rtl ? LX + LW - x - pw : LX + x; p.rect = [px, y, pw, rh]; x += pw + gx; });
    y += rh + gy;
  });
}

// ---------------------------------------------------------------- drawing helpers
const BLUE = '#3d8bf2';
const FONT = (fs, w = 700) => `${w} ${fs}px "Comic Neue", "Comic Sans MS", "Segoe Print", sans-serif`;
const SFX_FONT = fs => `${fs}px "Ink Dojo Display", Impact, "Arial Black", sans-serif`;

function wrap(g, text, maxW){
  const words = text.split(/\s+/), lines = []; let cur = '';
  for (const w of words){
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function clipRect(g, r){ g.save(); g.beginPath(); g.rect(...r); g.clip(); }

// stamp a brush tip (eyes, mouths, head guides) in a colour
function stamp(g, tip, x, y, size, color, flip = false){
  const c = tipCanvas(tip, color); g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(c, -size/2, -size/2, size, size); g.restore();
}

const STYLE_EYE = s => /shoj|shouj|romance|josei/.test(s) ? 'eyeShojo' : /seinen|real|gekiga|horror|mature/.test(s) ? 'eyeReal' : /chibi|kodomo|cute|gag/.test(s) ? 'eyeChibi' : 'eyeShonen';
const MOOD_FACE = {
  angry: ['eyeAngry', 'mouthTeeth'], happy: ['eyeHappy', 'mouthGrin'], sad: ['eyeTears', 'mouthFrown'], shocked: ['eyeShock', 'mouthO'],
  worried: ['eyeWorried', 'mouthWavy'], smug: ['eyeSharp', 'mouthSmirk'], sleepy: ['eyeSleepy', 'mouthO'], love: ['eyeHeart', 'mouthSmile'],
  serious: ['eyeSharp', 'mouthFrown'],
};

// a face (head guide + eyes + mouth) centred at x, y, `size` = head height
function drawFace(g, x, y, size, o){
  const turn = o.facing || 0, flip = turn < 0;
  const [eyeT, mouthT] = MOOD_FACE[o.mood] || [STYLE_EYE(o.style), 'mouthSmile'];
  const eye = eyeT, mouth = o.shout ? 'mouthShout' : mouthT;
  const head = Math.abs(turn) > .3 ? 'headThreeQ' : 'headFront';
  if (o.parts && o.look && drawPartFace(g, o.parts, o.look, x, y, size, o)) return;
  stamp(g, head, x, y, size*1.05, BLUE, flip);
  const s = size/128, ex = Math.abs(turn) > .3 ? [-10, 22] : [-17, 17], ey = y + (66 - 64)*s;
  const look = o.parts && o.look, eyeP = look && realOnly(moodPart(look, 'eyes', o.shout && !o.mood ? 'shocked' : o.mood || ''));
  if (eyeP){
    const q = Math.abs(turn) > .3, dx = (flip ? -1 : 1)*(q ? 6 : 0)*s;
    drawPartImg(g, o.parts, eyeP, x + dx, ey, size*.58, flip, q ? .82 : 1);
    drawPartImg(g, o.parts, realOnly(noseFor(look, turn)), x + dx*1.6, y + 22*s, size*.09, flip);
    const mouthP = realOnly(o.shout ? moodPart(look, 'mouths', '', ['shout']) : moodPart(look, 'mouths', o.mood || ''));
    if (!drawPartImg(g, o.parts, mouthP, x + dx*1.4, y + 40*s, size*.26, flip, q ? .85 : 1)) stamp(g, mouth, x + (flip ? -1 : 1)*(q ? 6 : 0)*s, y + 40*s, size*.17, BLUE);
    return;
  }
  const ew = size*(/Chibi|Shojo/.test(eyeT) ? .36 : .3), sh = Math.abs(turn) > .3 ? -4 : 0;
  ex.forEach((dx, i) => {
    const far = Math.abs(turn) > .3 && i === 1, X = x + (flip ? -1 : 1)*(dx + sh)*s;
    stamp(g, eye, X, ey, ew*(far ? .82 : 1), BLUE, i === 1);
  });
  stamp(g, mouth, x + (flip ? -1 : 1)*(Math.abs(turn) > .3 ? 6 : 0)*s, y + 40*s, size*.17, BLUE);
}

// one character figure in a panel
function drawFigure(g, ch, box, style, color = BLUE){
  const [x, y, w, h] = box, tmp = makeCanvas(Math.max(8, Math.ceil(w)), Math.max(8, Math.ceil(h))), t = tmp.getContext('2d');
  t.fillStyle = '#000'; t.strokeStyle = '#000';
  if (ch.flip){ t.translate(tmp.width, 0); t.scale(-1, 1); }
  const P = {...POSES[ch.pose] || POSES.stand};
  if (ch.facing != null && P.sw == null) P.face = ch.facing*(ch.flip ? -1 : 1);
  drawPose(t, P, [2, 2, tmp.width - 2, tmp.height - 2], /chibi/.test(style) ? 'chibi' : 'figure', Math.max(2, h/220), true);
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, tmp.width, tmp.height);
  g.drawImage(tmp, x, y);
}

function balloonShape(g, kind, cx, cy, rx, ry){
  g.beginPath();
  if (kind === 'caption'){ g.rect(cx - rx, cy - ry, rx*2, ry*2); return; }
  if (kind === 'shout' || kind === 'electric'){
    const n = kind === 'shout' ? 22 : 30, amp = kind === 'shout' ? 1.32 : 1.12;
    for (let i = 0; i < n*2; i++){ const a = i/(n*2)*Math.PI*2, k = i % 2 ? 1 : amp*(1 + .06*Math.sin(i*2.3)); g.lineTo(cx + Math.cos(a)*rx*k, cy + Math.sin(a)*ry*k); }
    g.closePath(); return;
  }
  if (kind === 'thought'){
    const n = 11; for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2, bx = cx + Math.cos(a)*rx*.9, by = cy + Math.sin(a)*ry*.9, r = Math.min(rx, ry)*.42; g.moveTo(bx + r, by); g.arc(bx, by, r, 0, Math.PI*2); }
    g.moveTo(cx + rx*.92, cy); g.ellipse(cx, cy, rx*.92, ry*.92, 0, 0, Math.PI*2); return;
  }
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2);
}

function drawBalloon(g, b, lw){
  const {kind, cx, cy, rx, ry, tail} = b;
  const shapes = [() => balloonShape(g, kind, cx, cy, rx, ry)];
  if (tail && kind !== 'thought' && kind !== 'caption'){
    const [tx, ty] = tail, a = Math.atan2(ty - cy, tx - cx), bw = Math.min(rx, ry)*.32;
    const ex = cx + Math.cos(a)*rx*.75, ey = cy + Math.sin(a)*ry*.75, n = [-Math.sin(a), Math.cos(a)];
    shapes.push(() => { g.beginPath(); g.moveTo(ex + n[0]*bw, ey + n[1]*bw); g.quadraticCurveTo((ex + tx)/2 + n[0]*bw*.3, (ey + ty)/2 + n[1]*bw*.3, tx, ty); g.lineTo(ex - n[0]*bw, ey - n[1]*bw); g.closePath(); });
  }
  g.save(); g.lineJoin = 'round'; g.strokeStyle = '#000'; g.fillStyle = '#fff';
  if (kind === 'whisper') g.setLineDash([lw*3, lw*2.2]);
  g.lineWidth = lw*2; for (const s of shapes){ s(); g.stroke(); }
  g.setLineDash([]); for (const s of shapes){ s(); g.fill(); }
  if (kind === 'thought' && tail){
    const [tx, ty] = tail, a = Math.atan2(ty - cy, tx - cx), r0 = Math.min(rx, ry)*.24, ex = Math.abs(Math.cos(a))*rx + Math.abs(Math.sin(a))*ry;
    [0, 1, 2].forEach(i => { const r = r0*(1 - i*.3), dd = ex*1.08 + r0*(.6 + i*1.9), px = cx + Math.cos(a)*dd, py = cy + Math.sin(a)*dd;
      g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.lineWidth = lw; g.stroke(); });
  }
  g.restore();
}

// ---------------------------------------------------------------- page builder
function castNames(S, panels){
  const names = new Map();
  for (const c of S.cast) names.set(c.name.toLowerCase(), c.name);
  for (const p of panels) for (const l of p.lines) if (l.who && !names.has(l.who.toLowerCase())) names.set(l.who.toLowerCase(), titleCase(l.who));
  return names;
}
const titleCase = s => s.toLowerCase().replace(/(^|[\s\-'])\p{L}/gu, m => m.toUpperCase());
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// who is in a panel, in what pose and mood, and where
function figuresFor(S, p, names){
  const out = [], desc = p.desc + ' ' + p.shot;
  if (p.poses.length){
    for (const line of p.poses){
      const low = line.toLowerCase(); let name = null;
      for (const [k, v] of names) if (new RegExp('\\b' + esc(k) + '\\b', 'i').test(low)){ name = v; break; }
      if (!name) name = titleCase(line.split(/[\s,]+/)[0] || '');
      out.push({name, pose: pick(POSE_WORDS, low, '') || Object.keys(POSES).find(k => new RegExp('\\b' + k + '\\b').test(low)) || 'stand',
        mood: pick(MOODS, low, ''), pos: /\bleft\b(?!\s*hand)/.test(low.replace(/facing\s+\w+/, '')) ? 'left' : /\bright\b/.test(low.replace(/facing\s+\w+/, '')) ? 'right' : /\b(center|centre|middle)\b/.test(low) ? 'center' : '',
        facing: /facing\s+left|faces\s+left/.test(low) ? -1 : /facing\s+right|faces\s+right/.test(low) ? 1 : /\b(away|back to)\b/.test(low) ? 0 : null, dirWord: low});
    }
  } else {
    const low = desc.toLowerCase(), seen = [];
    for (const [k, v] of names){ const i = low.search(new RegExp('\\b' + esc(k) + '\\b')); if (i >= 0) seen.push([i, k, v]); }
    for (const l of p.lines) if (l.who){ const k = l.who.toLowerCase(); if (!seen.some(s => s[1] === k)) seen.push([1e6 + seen.length, k, names.get(k) || titleCase(l.who)]); }
    seen.sort((a, b) => a[0] - b[0]);
    for (const [i, k, v] of seen.slice(0, 3)){
      const near = i < 1e6 ? low.slice(i, i + 70) : '';
      out.push({name: v, pose: pick(POSE_WORDS, near, '') || 'stand', mood: pick(MOODS, near || low, ''), pos: '', facing: null});
    }
  }
  // moods from how they talk
  for (const f of out){ const said = p.lines.filter(l => l.who && l.who.toLowerCase() === f.name.toLowerCase()); f.shout = said.some(l => l.kind === 'shout'); if (!f.mood && f.shout) f.mood = 'shocked'; }
  return out;
}

export async function buildPages(S, W, H){
  try { await Promise.all([document.fonts.load(FONT(40)), document.fonts.load(FONT(40, 400)), document.fonts.load(SFX_FONT(40))]); } catch {}
  const rtl = S.read !== 'ltr', docs = [];
  let PP = null; try { PP = await prepareParts(S); } catch(e){ console.warn('parts', e); }
  // shop names for signs, from the whole script ("Kado Coffee", "Mizuno Alterations", "KADO COFFEE")
  const allText = S.pages.flatMap(pg => [pg.note, ...pg.panels.filter(q => !q.rowBreak).map(q => q.desc)]).join(' ');
  const found = [...new Set([...allText.matchAll(/\b([A-Z][\wō'-]+ (?:Coffee|Alterations|Flowers|Florist|Bakery|Books|Café|Cafe|Ramen|Tailors?|Laundry|Market))\b/g)].map(m => m[1]))];
  const shopName = found.find(n => !/coffee|café|cafe/i.test(n)) || 'Alterations', cafeName = found.find(n => /coffee|café|cafe/i.test(n)) || 'Coffee';
  const signNames = [...found, 'Flowers', 'Bakery', 'Books', 'Tofu', 'Shoes', 'Ramen', 'Pharmacy', 'Hardware', 'Tea'];
  let sc = null;
  S.pages.forEach((page, pi) => {
    const doc = newDoc(W, H, `Page ${pi + 1}`);
    const L = (name, o = {}) => { const l = newLayer(doc, {name, ...o}); return l; };
    const figs = L('Pose sketch (blue)', {role: 'sketch', opacity: .6}), panelsL = L('Panels', {role: 'ink'}), balL = L('Balloons', {role: 'text'}),
      sfxL = L('SFX', {role: 'text'}), notes = L('Notes (blue)', {opacity: .85});
    const bgL = L('Background', {role: 'ink'});
    doc.layers.unshift(bgL, figs); doc.layers.push(panelsL, balL, sfxL, notes);
    doc.activeId = doc.layers.find(l => l.role === 'ink' && l.name === 'Inks').id;
    const gBG = bgL.canvas.getContext('2d'), gF = figs.canvas.getContext('2d'), gP = panelsL.canvas.getContext('2d'), gB = balL.canvas.getContext('2d'), gS = sfxL.canvas.getContext('2d'), gN = notes.canvas.getContext('2d');
    layoutPage(page, W, H, rtl);
    const panels = page.panels.filter(p => !p.rowBreak), names = castNames(S, panels);
    const fs0 = Math.round(W*.0195), lw = Math.max(2, W*.0017), noteFs = Math.max(14, Math.round(W*.0125));
    // page note in the top margin
    gN.fillStyle = BLUE; gN.font = FONT(noteFs, 400); gN.textBaseline = 'top';
    gN.fillText(`Page ${pi + 1}${page.note ? ' — ' + page.note : ''}`.slice(0, 140), W*.075, H*.022);
    panels.forEach((p, ni) => {
      const [x, y, w, h] = p.rect;
      // border
      gP.lineWidth = Math.max(4, W*.0035); gP.strokeStyle = '#000'; gP.lineJoin = 'miter'; gP.strokeRect(x, y, w, h);
      // figures
      const shotTxt = (p.shot + ' ' + p.desc).toLowerCase();
      const shot = /extreme close|ecu\b|eyes? only|close on (his|her|their) eyes/.test(shotTxt) ? 'ecu' : /close[- ]?up|closeup|\bcu\b|face|portrait/.test(shotTxt) ? 'cu'
        : /medium|waist|upper body|bust/.test(shotTxt) ? 'mid' : /establishing|wide shot|long shot|distance|far away|skyline|aerial/.test(shotTxt) ? 'wide' : 'full';
      // the setting behind the panel
      sc = sceneFor(p.desc + ' ' + p.shot, sc);
      const scene = S.backgrounds === false ? {horizon: null} : drawScene(gBG, p.rect, sc, {W, shot, seed: pi*31 + ni*7 + 3, names: signNames, shop: shopName, cafe: cafeName, name: cafeName, time: sc.time});
      const chars = scene.closeUp ? [] : figuresFor(S, p, names), n = chars.length, heads = {}, avoid = [];
      clipRect(gF, [x, y, w, h]);
      chars.forEach((c, i) => {
        // position: explicit left/right/center, else spread across the panel (first-mentioned on the reading side)
        let fx = n === 1 ? .5 : (i + .5)/n; if (rtl && n > 1) fx = 1 - fx;
        if (c.pos === 'left') fx = n === 1 ? .32 : .22; if (c.pos === 'right') fx = n === 1 ? .68 : .78; if (c.pos === 'center') fx = .5;
        const facing = c.facing != null ? c.facing : n > 1 ? (fx < .5 ? 1 : -1) : (/\bleft\b/.test(c.dirWord || '') ? -1 : /\bright\b/.test(c.dirWord || '') ? 1 : 0);
        const cx = x + w*fx;
        if (shot === 'cu' || shot === 'ecu'){
          const size = Math.min(h*(shot === 'ecu' ? 1.5 : .78), w/n*.95), cy = y + h*(shot === 'ecu' ? .5 : .55);
          if (shot === 'ecu'){
            const look = PP?.looks.get(c.name.toLowerCase()), eyeP = look && realOnly(moodPart(look, 'eyes', c.mood || (c.shout ? 'shocked' : '')));
            const ew = Math.min(size*.9, w/n*.92);
            if (eyeP && look.brows) drawPartImg(gF, PP, look.brows, cx, cy - ew*.2, ew*1.06, facing < 0);
            if (!(eyeP && drawPartImg(gF, PP, eyeP, cx, cy, ew, facing < 0))){
              const [eyeT] = MOOD_FACE[c.mood] || [STYLE_EYE(S.style)];
              stamp(gF, eyeT, cx - size*.2, cy, size*.36, BLUE); stamp(gF, eyeT, cx + size*.2, cy, size*.36, BLUE, true);
            }
          } else drawFace(gF, cx, cy, size, {mood: c.mood, style: S.style, facing, shout: c.shout, parts: PP, look: PP?.looks.get(c.name.toLowerCase())});
          heads[c.name.toLowerCase()] = [cx, cy + size*.25, size*.4]; avoid.push([cx - size*.34, cy - size*.12, size*.68, size*.5]);
          gN.fillStyle = BLUE; gN.font = FONT(noteFs, 700); gN.textAlign = 'center'; gN.fillText(c.name, cx, Math.min(y + h - noteFs*1.4, cy + size*.55)); gN.textAlign = 'left';
          return;
        }
        // every figure in a panel uses the same head size, so standing and wide poses match
        const style = /chibi/.test(S.style) ? 'chibi' : 'figure', full = style === 'chibi' ? 4.3 : 8.4;
        const target = shot === 'wide' ? .42 : shot === 'mid' ? 1.75 : .9;
        const ext = chars.map(cc => poseExtent(POSES[cc.pose] || POSES.stand, style));
        let unit = h*target/full;                                                     // pixels per head height
        if (scene.horizon != null && shot === 'full') unit = Math.min(unit, Math.max(h*.35/full, (y + h*.97 - scene.horizon)/(full - .55)));   // eyes on the horizon
        const totW = ext.reduce((a, e) => a + e.w, 0)*unit;
        if (totW > w*.96) unit *= w*.96/totW;
        const e = ext[i], fw = e.w*unit + 4, fh = e.h*unit + 4, ground = shot === 'mid' ? y + h*.1 + fh : y + h*.97;
        const fx2 = Math.min(x + w - fw/2, Math.max(x + fw/2, cx));
        drawFigure(gF, {pose: c.pose, flip: facing < 0, facing: Math.abs(facing)}, [fx2 - fw/2, ground - fh, fw, fh], S.style);
        const headY = ground - fh + unit*.55;
        heads[c.name.toLowerCase()] = [fx2, headY + unit*.3, unit*1.1]; avoid.push([fx2 - unit*.45, headY - unit*.25, unit*.9, unit*1.1]);
        gN.fillStyle = BLUE; gN.font = FONT(Math.min(noteFs, unit*.32), 700); gN.textAlign = 'center'; gN.textBaseline = 'middle';
        gN.fillText(c.name, fx2, ground - fh*.45); gN.textAlign = 'left'; gN.textBaseline = 'top';
      });
      gF.restore();
      // notes: what the panel shows, bottom-left inside the panel
      if (p.desc){
        gN.save(); gN.beginPath(); gN.rect(x, y, w, h); gN.clip();
        gN.font = FONT(noteFs, 400); gN.fillStyle = BLUE; gN.textBaseline = 'top';
        const lines = wrap(gN, `${ni + 1}. ${p.desc}`, w - noteFs*1.2).slice(0, 4), lh = noteFs*1.2;
        lines.forEach((t, k) => gN.fillText(t, x + noteFs*.6, y + h - noteFs*.6 - lh*(lines.length - k)));
        gN.restore();
      }
      // balloons and captions in reading order
      placeBalloons(gB, p, heads, fs0, lw, rtl, avoid);
      // sound effects
      const sfx = p.lines.filter(l => l.kind === 'sfx');
      sfx.forEach((l, k) => {
        let fs = Math.round(Math.min(W*.07, h*.3, w/Math.max(3, l.text.length)*1.7));
        gS.save(); gS.font = SFX_FONT(fs);
        const tw = gS.measureText(l.text).width, sx = rtl ? x + w*.06 + k*fs*.4 : x + w - tw - w*.06 - k*fs*.4, sy = y + h*(.62 - k*.2);
        gS.translate(sx + tw/2, sy); gS.rotate((k % 2 ? 6 : -8)*Math.PI/180); gS.textAlign = 'center'; gS.textBaseline = 'middle'; gS.lineJoin = 'round';
        gS.lineWidth = fs*.22; gS.strokeStyle = '#fff'; gS.strokeText(l.text, 0, 0);
        gS.lineWidth = fs*.06; gS.strokeStyle = '#000'; gS.strokeText(l.text, 0, 0);
        gS.fillStyle = '#000'; gS.fillText(l.text, 0, 0); gS.restore();
      });
    });
    for (const l of doc.layers) l.dirty = true;
    doc.script = {panels: panels.map(p => ({rect: p.rect, desc: p.desc})), partStyle: PP?.style || null,
      looks: PP ? Object.fromEntries([...PP.looks].map(([k, v]) => [k, {gender: v.gender, eyes: v.eyes?.id, noses: v.noses?.id, mouths: v.mouths?.id}])) : null};
    docs.push(doc);
  });
  return docs;
}

function placeBalloons(g, p, heads, fs0, lw, rtl, avoid = []){
  const items = p.lines.filter(l => l.kind !== 'sfx');
  if (!items.length) return;
  const [x, y, w, h] = p.rect, pad = Math.max(6, w*.03);
  const hit = (a, b, m) => a[0] < b[0] + b[2] + m && a[0] + a[2] + m > b[0] && a[1] < b[1] + b[3] + m && a[1] + a[3] + m > b[1];
  for (let scale = 1; scale >= .42; scale -= .07){
    const fs = Math.round(fs0*scale), lh = fs*1.18, placed = [], useAvoid = scale > .5;
    let ok = true, prevY = y;
    for (const it of items){
      const cap = it.kind === 'caption';
      g.font = FONT(fs, it.kind === 'whisper' ? 400 : 700);
      const maxW = Math.min(w*(cap ? .6 : .46), fs*(cap ? 16 : 11));
      const lines = wrap(g, it.text, maxW), tw = Math.max(...lines.map(t => g.measureText(t).width)), th = lines.length*lh;
      const k = it.kind === 'shout' ? 1.5 : it.kind === 'thought' ? 1.45 : 1.3;
      const rx = cap ? tw/2 + fs*.55 : tw/2*k + fs*.7, ry = cap ? th/2 + fs*.4 : th/2*k + fs*.55;
      const bw = rx*2*(it.kind === 'shout' ? 1.25 : 1.05), bh = ry*2*(it.kind === 'shout' ? 1.25 : 1.05);
      if (bw > w - pad || bh > h - pad){ ok = false; break; }
      // first free spot in reading order: rows from the top, each row from the reading side
      const step = Math.max(4, fs*.5); let spot = null;
      for (let yy = Math.max(y + pad*.6, prevY - bh*.3); !spot && yy + bh <= y + h - pad*.4; yy += step){
        for (let t = 0; ; t += step){
          const xx = rtl ? x + w - pad*.6 - bw - t : x + pad*.6 + t;
          if (xx < x + pad*.5 - 1e-6 || xx + bw > x + w - pad*.5 + 1e-6) break;
          const r = [xx, yy, bw, bh];
          if (placed.some(q => hit(r, q.r, pad*.15)) || (useAvoid && avoid.some(a => hit(r, a, 0)))) continue;
          spot = r; break;
        }
      }
      if (!spot){ ok = false; break; }
      prevY = spot[1];
      placed.push({...it, lines, fs, lh, cx: spot[0] + bw/2, cy: spot[1] + bh/2, rx, ry, cap, r: spot});
    }
    if (!ok && scale > .45) continue;
    // tails toward the speaker's head (or down and out of the panel when they are off-panel or not drawn)
    for (const b of placed){
      if (b.cap) continue;
      const hd = b.who && heads[b.who.toLowerCase()];
      if (b.kind === 'off'){ b.tail = [rtl ? x + w + 2 : x - 2, b.cy + b.ry*.6]; b.kind = 'speech'; }
      else if (hd){ const dx = hd[0] - b.cx, dy = hd[1] - b.cy, d = Math.hypot(dx, dy), ex = Math.abs(dx/d)*b.rx + Math.abs(dy/d)*b.ry, reach = Math.min(d - hd[2]*1.2, ex + Math.max(b.fs*2.2, b.ry*1.1)); b.tail = [b.cx + dx/d*Math.max(ex*1.15, reach), b.cy + dy/d*Math.max(ex*1.15, reach)]; }
      else b.tail = [b.cx + (rtl ? -1 : 1)*b.rx*.25, Math.min(y + h - pad, b.cy + b.ry*1.9)];
    }
    g.save(); g.beginPath(); g.rect(x - 4, y - 4, w + 8, h + 8); g.clip();
    for (const b of placed){
      drawBalloon(g, {kind: b.cap ? 'caption' : b.kind, cx: b.cx, cy: b.cy, rx: b.rx, ry: b.ry, tail: b.tail}, lw);
      g.fillStyle = '#000'; g.font = FONT(b.fs, b.kind === 'whisper' ? 400 : 700); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (b.cap){ g.textAlign = 'left'; b.lines.forEach((t, i) => g.fillText(t, b.cx - b.rx + b.fs*.55, b.cy - (b.lines.length - 1)*b.lh/2 + i*b.lh)); }
      else b.lines.forEach((t, i) => g.fillText(t, b.cx, b.cy - (b.lines.length - 1)*b.lh/2 + i*b.lh));
    }
    g.restore();
    return;
  }
}
