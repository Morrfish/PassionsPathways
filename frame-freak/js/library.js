// ② Library: sorted, searchable collection of saved clay objects.
import * as DB from './db.js';
import { exportParts, importParts } from './parts.js';
import { backupAll } from './project.js';
import { $, el, toast, modal, closeModal, download, blobToDataURL, dataURLToBlob } from './ui.js';

function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); }

const KIND = { clay: '3D clay', flat: '2D', shape: 'shape', text3d: 'clay text' };

export class Library {
  constructor(app) {
    this.app = app;
    this.cat = 'All';
    $('#libSearch').oninput = () => this.render();
    $('#libSort').onchange = () => this.render();
    $('#exportLib').onclick = () => this.exportAll();
    $('#backupAll').onclick = () => backupAll();
    $('#restoreAll').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) this.app.studio.openProjectFile(f); };
    $('#importLib').onchange = (e) => { if (e.target.files[0]) this.importFile(e.target.files[0]); e.target.value = ''; };
  }

  categories() {
    return [...new Set(this.app.objects.map(o => o.category || 'Uncategorized'))].sort((a, b) => a.localeCompare(b));
  }

  render() {
    const cats = this.categories();
    $('#catList').innerHTML = cats.map(c => `<option value="${c.replace(/"/g, '&quot;')}">`).join('');
    const chips = $('#libCats'); chips.innerHTML = '';
    for (const c of ['All', ...cats]) {
      chips.appendChild(el('button' + (c === this.cat ? '.active' : ''), { onclick: () => { this.cat = c; this.render(); } }, c));
    }
    const q = $('#libSearch').value.trim().toLowerCase();
    const sort = $('#libSort').value;
    let list = this.app.objects.filter(o => (this.cat === 'All' || (o.category || 'Uncategorized') === this.cat) && (!q || (o.name + ' ' + o.category).toLowerCase().includes(q)));
    const by = {
      new: (a, b) => b.updated - a.updated, old: (a, b) => a.created - b.created,
      name: (a, b) => a.name.localeCompare(b.name),
      cat: (a, b) => (a.category || '').localeCompare(b.category || '') || a.name.localeCompare(b.name),
    }[sort];
    list.sort(by);
    const grid = $('#libGrid'); grid.innerHTML = '';
    $('#libEmpty').classList.toggle('hidden', this.app.objects.length > 0);
    let lastCat = null;
    for (const o of list) {
      if (sort === 'cat' && o.category !== lastCat) { lastCat = o.category; grid.appendChild(el('div.lib-section', {}, o.category || 'Uncategorized')); }
      grid.appendChild(this.card(o));
    }
    this.app.studio?.renderPicker();
  }

  card(o) {
    return el('div.card', {},
      el('div.thumb', { title: 'Put in scene', onclick: () => this.addToScene(o) }, el('img', { src: o.thumb, alt: o.name, loading: 'lazy' })),
      el('div.meta', {}, el('div.name', {}, o.name, el('span.kind', {}, KIND[o.kind] || o.kind)), el('div.cat', {}, o.category || 'Uncategorized')),
      el('div.acts', {},
        el('button.primary', { onclick: () => this.addToScene(o) }, '＋ Scene'),
        el('button', { onclick: () => this.edit(o) }, 'Edit'),
        el('button', { onclick: () => this.rename(o) }, 'Rename'),
        el('button', { onclick: () => this.duplicate(o) }, 'Copy'),
        el('button', { onclick: () => this.remove(o) }, 'Delete'),
      ));
  }

  addToScene(o) { this.app.showTab('scene'); this.app.studio.addInstance(o.id); }
  async edit(o) {
    if (o.kind === 'text3d') { toast('Clay text is edited in the Scene: add it, click it, and change the words in its panel.'); return; }
    this.app.showTab('create'); await this.app.maker.loadRecord(o);
  }

  rename(o) {
    const name = el('input', { value: o.name });
    const cat = el('input', { value: o.category || '', list: 'catList', placeholder: 'Category' });
    cat.setAttribute('list', 'catList');
    modal(el('div', {}, el('h3', {}, 'Rename / move'), el('label', {}, 'Name', name), el('label', {}, 'Category', cat),
      el('div.btnrow', {}, el('button.primary', {
        onclick: async () => {
          o.name = name.value.trim() || o.name; o.category = cat.value.trim() || 'Uncategorized'; o.updated = Date.now();
          await DB.put('objects', o); closeModal(); await this.app.objectsChanged();
        }
      }, 'Save'))));
    name.focus();
  }

  async duplicate(o) {
    const c = { ...o, id: DB.uid(), name: o.name + ' copy', created: Date.now(), updated: Date.now() };
    await DB.put('objects', c);
    await this.app.objectsChanged();
    toast('Copied.');
  }

  async remove(o) {
    if (!confirm(`Delete “${o.name}” from your library? Scenes that use it will skip it.`)) return;
    await DB.del('objects', o.id);
    await this.app.objectsChanged();
  }

  async exportAll() {
    const out = [];
    for (const o of this.app.objects) {
      out.push({ ...o, srcBlob: o.srcBlob ? await blobToDataURL(o.srcBlob) : null, edits: o.edits ? b64(new Uint8Array(o.edits.buffer, o.edits.byteOffset, o.edits.byteLength)) : null });
    }
    const parts = await exportParts(blobToDataURL);
    download(new Blob([JSON.stringify({ app: 'clay-studio', version: 2, objects: out, parts })], { type: 'application/json' }), 'frame-freak-library.json');
  }

  async importFile(f) {
    try {
      const data = JSON.parse(await f.text());
      let n = 0;
      for (const o of data.objects || []) {
        const rec = { ...o };
        if (o.srcBlob) rec.srcBlob = await dataURLToBlob(o.srcBlob);
        if (o.edits) { const s = atob(o.edits); const a = new Int8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = (s.charCodeAt(i) << 24) >> 24; rec.edits = a; }
        await DB.put('objects', rec); n++;
      }
      await importParts(data.parts, dataURLToBlob);
      await this.app.objectsChanged();
      this.app.studio.loadParts();
      toast(`Imported ${n} object${n === 1 ? '' : 's'}` + (data.parts?.length ? ` and ${data.parts.length} face part set(s).` : '.'));
    } catch (e) { console.error(e); toast('That file is not a Frame Freak library.'); }
  }
}
