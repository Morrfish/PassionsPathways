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

// image: a canvas or null. Returns a canvas.
export async function generate({prompt, image, w, h, signal}){
  const key = aiSettings.key; if (!key) throw new Error('Add your OpenAI API key first (AI tab → Settings).');
  const size = w > h*1.2 ? '1536x1024' : h > w*1.2 ? '1024x1536' : '1024x1024';
  let res;
  if (image){
    // fit the page into the request size on white
    const [sw, sh] = size.split('x').map(Number), c = makeCanvas(sw, sh), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, sw, sh);
    const s = Math.min(sw/image.width, sh/image.height); g.drawImage(image, (sw - image.width*s)/2, (sh - image.height*s)/2, image.width*s, image.height*s);
    const fd = new FormData();
    fd.append('model', aiSettings.model); fd.append('prompt', prompt); fd.append('size', size);
    fd.append('image', await canvasBlob(c), 'page.png');
    res = await fetch('https://api.openai.com/v1/images/edits', {method: 'POST', headers: {Authorization: 'Bearer ' + key}, body: fd, signal});
  } else {
    res = await fetch('https://api.openai.com/v1/images/generations', {method: 'POST', signal,
      headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'},
      body: JSON.stringify({model: aiSettings.model, prompt, size, n: 1})});
  }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error?.message || `The picture service said ${res.status}`);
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
