// Ink Dojo — optional AI picture help. Uses your own OpenAI API key, kept only in this browser.
import {canvasBlob, blobCanvas} from './files.js';
import {makeCanvas} from './engine.js';

export const STYLE_WORDS = {
  basics: 'clean professional manga', shonen: 'bold dynamic shōnen action manga, heavy blacks and confident G-pen lines',
  shojo: 'delicate shōjo manga, fine maru-pen lines, flowing hair', seinen: 'gritty seinen manga, scratchy dip-pen lines and crosshatching',
  gekiga: 'dramatic gekiga manga with swelling brush lines', chibi: 'cute chibi manga with round even lines',
  horror: 'dark horror manga, trembling lines, deep shadows, eerie stipple and gloom', josei: 'gentle josei slice-of-life manga, calm fine lines and soft tones',
  fantasy: 'epic fantasy isekai manga, magic effects, flowing capes and detailed armor', mecha: 'precise mecha sci-fi manga, ruler-straight tech-pen lines and panel details',
  sports: 'energetic sports manga, motion streaks, sweat and dynamic poses', gag: 'comedic gag manga, bouncy simple lines and exaggerated expressions',
  textures: 'richly textured manga background art', effects: 'manga with dramatic effects, impact bursts and emotion symbols',
  eyes: 'expressive manga character faces', body: 'manga character in a clear dynamic pose with well-drawn hands', hair: 'manga character art with detailed flowing hair', clothing: 'manga character art with detailed clothing folds',
  city: 'detailed manga city background with buildings and street details', nature: 'detailed manga landscape background', interior: 'detailed manga interior background',
  webtoon: 'clean digital webtoon line art', tones: 'classic manga with screentone shading', mine: 'clean professional manga',
};
export const AI_PRESETS = [
  {id: 'ink', name: 'Ink my sketch (to trace over)', useImage: true,
   prompt: s => `Redraw this rough sketch as clean, finished black-and-white ${s} line art. Keep the exact same poses, composition, proportions and framing. Pure black ink lines on plain white, no grey wash, no color, no text, no speech bubbles.`},
  {id: 'tone', name: 'Add screentone shading', useImage: true,
   prompt: s => `Keep this exact ${s} line art and composition, and add black-and-white screentone shading and spot blacks like a printed manga page. No color, no text.`},
  {id: 'bg', name: 'Background for this panel', useImage: false,
   prompt: s => `A detailed black-and-white ${s} background drawing of: `},
  {id: 'free', name: 'Anything (type your own)', useImage: false, prompt: () => ''},
];

const KEY = 'inkdojo-openai-key', MODEL = 'inkdojo-openai-model';
export const aiSettings = {
  get key(){ try { return localStorage.getItem(KEY) || ''; } catch(e){ return ''; } },
  set key(v){ try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch(e){} },
  get model(){ try { return localStorage.getItem(MODEL) || 'gpt-image-1'; } catch(e){ return 'gpt-image-1'; } },
  set model(v){ try { localStorage.setItem(MODEL, v || 'gpt-image-1'); } catch(e){} },
};

// Picture models in order of preference. gpt-image models can also edit (start from your page); dall-e-3 can only make new pictures.
export const IMAGE_MODELS = ['gpt-image-1.5', 'gpt-image-1', 'gpt-image-1-mini', 'dall-e-3'];
const canEdit = m => /^(gpt-image|chatgpt-image)/.test(m);

// Ask OpenAI which picture models this key may use.
export async function listImageModels(key = aiSettings.key){
  const res = await fetch('https://api.openai.com/v1/models', {headers: {Authorization: 'Bearer ' + key}});
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(friendly(j.error, res.status));
  const ids = (j.data || []).map(m => m.id).filter(id => /^(gpt-image|chatgpt-image|dall-e-3)/.test(id));
  return ids.sort((a, b) => rank(a) - rank(b));
}
const rank = id => { const i = IMAGE_MODELS.indexOf(id); return i < 0 ? 50 + (id.includes('dall-e') ? 10 : 0) : i; };
const modelProblem = e => e && (e.code === 'model_not_found' || /does not exist|do not have access|must be verified|verify your organization|not available/i.test(e.message || ''));

function friendly(e, status){
  const m = e?.message || '';
  if (status === 401 || e?.code === 'invalid_api_key') return 'OpenAI didn\'t accept that API key. Copy it again from platform.openai.com → API keys (it starts with "sk-") and press Save.';
  if (/must be verified|verify your organization|verification/i.test(m)) return 'OpenAI needs your organization verified before its picture models work. Go to platform.openai.com → Settings → Organization → General → "Verify Organization". It can take about 15 minutes to start working after that.';
  if (e?.code === 'model_not_found' || /does not exist|do not have access/i.test(m)) return `Your key can't use "${aiSettings.model}" yet. This usually means the organization isn't verified (platform.openai.com → Settings → Organization → General → Verify Organization), or the key's project has that model turned off (Settings → Project → Limits).`;
  if (status === 429 || /quota|billing|credit/i.test(m)) return 'OpenAI says the account is out of credit or over its limit. Add credit at platform.openai.com → Settings → Billing.';
  if (/safety|moderation|rejected/i.test(m)) return 'OpenAI\'s safety check turned this one down. Try different wording.';
  return m || `The picture service said ${status}`;
}

// image: a canvas or null. Returns a canvas. If the chosen model isn't available to this key, switches to one
// that is (and remembers it) and says so in result.note.
export async function generate(opts){
  try { return await generateWith(aiSettings.model, opts); }
  catch(err){
    if (!modelProblem(err.apiError)) throw err;
    let ids = [];
    try { ids = await listImageModels(); } catch(e){}
    const usable = ids.filter(id => id !== aiSettings.model && (!opts.image || canEdit(id)));
    if (!usable.length){
      if (opts.image && ids.some(id => !canEdit(id))) throw new Error(`Your key can only use ${ids.join(', ')}, which can't start from your page. Untick "Send this page" to make a new picture, or verify your organization at platform.openai.com → Settings → Organization → General so gpt-image models work.`);
      throw err;
    }
    const was = aiSettings.model; aiSettings.model = usable[0];
    const out = await generateWith(usable[0], opts);
    out.note = `"${was}" isn't available on your key, so I used "${usable[0]}" (saved for next time).`;
    return out;
  }
}

async function generateWith(model, {prompt, image, w, h, signal}){
  const key = aiSettings.key; if (!key) throw new Error('Add your OpenAI API key first (AI tab → Settings).');
  const dalle = /^dall-e/.test(model);
  if (image && dalle) throw Object.assign(new Error(`"${model}" can't start from your page. Untick "Send this page", or pick a gpt-image model in Settings.`), {apiError: null});
  const size = dalle ? (w > h*1.2 ? '1792x1024' : h > w*1.2 ? '1024x1792' : '1024x1024')
                     : (w > h*1.2 ? '1536x1024' : h > w*1.2 ? '1024x1536' : '1024x1024');
  let res;
  if (image){
    // fit the page into the request size on white
    const [sw, sh] = size.split('x').map(Number), c = makeCanvas(sw, sh), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, sw, sh);
    const s = Math.min(sw/image.width, sh/image.height); g.drawImage(image, (sw - image.width*s)/2, (sh - image.height*s)/2, image.width*s, image.height*s);
    const fd = new FormData();
    fd.append('model', model); fd.append('prompt', prompt); fd.append('size', size);
    fd.append('image', await canvasBlob(c), 'page.png');
    res = await fetch('https://api.openai.com/v1/images/edits', {method: 'POST', headers: {Authorization: 'Bearer ' + key}, body: fd, signal});
  } else {
    const body = {model, prompt, size, n: 1}; if (dalle) body.response_format = 'b64_json';
    res = await fetch('https://api.openai.com/v1/images/generations', {method: 'POST', signal,
      headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(friendly(j.error, res.status)), {apiError: j.error || {message: ''}});
  const item = j.data?.[0];
  let blob;
  if (item?.b64_json){ const bin = atob(item.b64_json), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); blob = new Blob([u], {type: 'image/png'}); }
  else if (item?.url) blob = await (await fetch(item.url)).blob();
  else throw new Error('No picture came back');
  const out = await blobCanvas(blob);
  // scale back to the page, centred, same fit as we sent
  const page = makeCanvas(w, h), pg = page.getContext('2d'), s = Math.max(w/out.width, h/out.height);
  pg.imageSmoothingQuality = 'high';
  if (image){ const s2 = Math.min(out.width/image.width, out.height/image.height), cw = image.width*s2, ch = image.height*s2;
    pg.drawImage(out, (out.width - cw)/2, (out.height - ch)/2, cw, ch, 0, 0, w, h); }
  else pg.drawImage(out, (w - out.width*s)/2, (h - out.height*s)/2, out.width*s, out.height*s);
  return page;
}
