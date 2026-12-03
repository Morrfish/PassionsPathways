export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let toastTimer;
export function toast(msg, ms = 2800) {
  const t = $('#toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
}

export function modal(html) {
  const m = $('#modal');
  const body = $('#modalBody');
  if (typeof html === 'string') body.innerHTML = html; else { body.innerHTML = ''; body.appendChild(html); }
  m.classList.remove('hidden');
  return body;
}
export function closeModal() {
  const m = $('#modal');
  m.classList.add('hidden');
  $$('video', m).forEach(v => v.pause());
}

// el('div.cls', {attrs/props}, children...)
export function el(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const e = document.createElement(tag || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : document.createTextNode(k));
  return e;
}

export function download(blob, name) {
  const cap = window.Capacitor;
  if (cap && cap.isNativePlatform && cap.isNativePlatform()) return nativeSave(blob, name, cap.Plugins);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// Android app: browser downloads don't work inside the app, so write the file and open the share sheet
// (Save to Files / Photos / Drive, or send it to YouTube, email, etc.).
async function nativeSave(blob, name, P) {
  try {
    const data = (await blobToDataURL(blob)).split(',')[1];
    const res = await P.Filesystem.writeFile({ path: name, data, directory: 'CACHE' });
    try {
      await P.Share.share({ title: name, files: [res.uri], dialogTitle: 'Save or share ' + name });
    } catch (e) {
      // share cancelled or unavailable: keep a copy in the app's Documents folder
      await P.Filesystem.writeFile({ path: 'Frame Freak/' + name, data, directory: 'DOCUMENTS', recursive: true });
      toast('Saved to Documents/Frame Freak/' + name);
    }
  } catch (e) { console.error(e); toast('Could not save the file: ' + (e.message || e)); }
}

export const blobToDataURL = (b) => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
export const dataURLToBlob = (u) => fetch(u).then(r => r.blob());
