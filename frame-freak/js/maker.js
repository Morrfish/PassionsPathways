// ① Make: upload a picture → clay object, recolor, sculpt, save to the library.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import * as IP from './imageproc.js';
import * as CM from './claymesh.js';
import * as DB from './db.js';
import { $, $$, toast } from './ui.js';

const SLIDERS = ['tolerance', 'colors', 'smooth', 'hue', 'sat', 'bright', 'thickness', 'roundness', 'backDepth', 'detail', 'prints', 'shine', 'lumpy'];
const CHECKS = ['removeBg', 'trapped', 'keepLargest', 'seams', 'outline'];
const LEVEL = { tolerance: 'mask', removeBg: 'mask', trapped: 'mask', keepLargest: 'mask', colors: 'clay', smooth: 'clay',
  hue: 'tex', sat: 'tex', bright: 'tex', seams: 'build', outline: 'build', outlineColor: 'build',
  thickness: 'build', roundness: 'build', backDepth: 'build', detail: 'build', prints: 'mat', shine: 'mat', lumpy: 'build', shapeColor: 'build', shape: 'build' };
const ORDER = ['mat', 'tex', 'build', 'clay', 'mask'];

export class Maker {
  constructor(app) {
    this.app = app;
    this.kind = 'clay';
    this.st = structuredClone(CM.DEFAULT_SETTINGS);
    this.src = null; this.edits = null; this.autoMaskCache = null; this.proc = null;
    this.editId = null; this.built = null; this.pending = null; this.brush = 'off';
    this.initView();
    this.initUI();
    this.syncControls();
    this.schedule('build');
  }

  // ---------- 3D preview ----------
  initView() {
    const el = $('#previewView');
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, devicePixelRatio));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NeutralToneMapping;
    el.appendChild(r.domElement);
    const sc = this.scene = new THREE.Scene();
    sc.background = new THREE.Color('#24123d');
    const cam = this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
    cam.position.set(0, 1.4, 5.2);
    this.orbit = new OrbitControls(cam, r.domElement);
    this.orbit.target.set(0, 1, 0); this.orbit.enableDamping = true;
    sc.add(new THREE.HemisphereLight('#fff3e6', '#5a4a40', 1.2));
    const key = new THREE.DirectionalLight('#fff4e4', 2.4);
    key.position.set(2.5, 5, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -3; key.shadow.camera.right = key.shadow.camera.top = 3; key.shadow.radius = 5; key.shadow.bias = -0.002; key.shadow.normalBias = 0.06;
    sc.add(key);
    const rim = new THREE.DirectionalLight('#cfe2ff', 1.0); rim.position.set(-3, 3, -4); sc.add(rim);
    const disc = this.disc = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 0.16, 64), CM.clayMaterial(null, { prints: 0.4, shine: 0 }, { color: '#7d4fc0' }));
    disc.position.y = -0.08; disc.receiveShadow = true; sc.add(disc);
    this.holder = new THREE.Group(); sc.add(this.holder);
    new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }).observe(el);
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (this.app.tab !== 'create') return;
      if ($('#turntable').checked) this.holder.rotation.y += dt * 0.5;
      this.orbit.update();
      r.render(sc, cam);
    };
    requestAnimationFrame(loop);
  }

  // ---------- controls ----------
  initUI() {
    $$('.kind-switch button').forEach(b => b.onclick = () => this.setKind(b.dataset.kind));
    const box = $('#uploadBox');
    $('#pickFile').onclick = () => $('#fileIn').click();
    $('#fileIn').onchange = e => { if (e.target.files[0]) this.loadFile(e.target.files[0]); e.target.value = ''; };
    box.ondragover = e => { e.preventDefault(); box.classList.add('over'); };
    box.ondragleave = () => box.classList.remove('over');
    box.ondrop = e => { e.preventDefault(); box.classList.remove('over'); const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) this.loadFile(f); };
    document.addEventListener('paste', e => {
      if (this.app.tab !== 'create') return;
      const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
      if (it) this.loadFile(it.getAsFile());
    });
    for (const id of SLIDERS) $('#' + id).addEventListener('input', e => {
      this.st[id] = +e.target.value;
      if (id === 'colors') { $('#colorsOut').textContent = e.target.value; }
      if (id === 'colors' || id === 'smooth') this.st.paletteEdits = {};
      this.schedule(LEVEL[id]);
    });
    for (const id of CHECKS) $('#' + id).addEventListener('change', e => { this.st[id] = e.target.checked; this.schedule(LEVEL[id]); });
    $('#outlineColor').addEventListener('input', e => { this.st.outlineColor = e.target.value; this.schedule('build'); });
    $('#shapeColor').addEventListener('input', e => { this.st.shapeColor = e.target.value; this.schedule('build'); });
    $$('#colorMode button').forEach(b => b.onclick = () => { this.st.colorMode = b.dataset.v; this.syncControls(); this.schedule('build'); });
    $('#resetColors').onclick = () => { this.st.paletteEdits = {}; this.st.hue = 0; this.st.sat = 1; this.st.bright = 0; this.syncControls(); this.schedule('tex'); };
    const sc = $('#shapeChips');
    for (const [k, v] of Object.entries(CM.SHAPES)) {
      const b = document.createElement('button'); b.textContent = v; b.dataset.shape = k;
      b.onclick = () => { this.st.shape = k; this.syncControls(); this.schedule('build'); if (!$('#objName').value) $('#objName').value = 'Clay ' + v.toLowerCase(); };
      sc.appendChild(b);
    }
    $$('[data-brush]').forEach(b => b.onclick = () => {
      this.brush = b.dataset.brush; $$('[data-brush]').forEach(x => x.classList.toggle('active', x === b));
      $('#maskWrap').classList.toggle('big', this.brush !== 'off');
      const tips = { trace: 'Draw a loop around your character on the picture.', magic: 'Click each part of the character you want to keep.', erase: 'Paint over bits you want gone.', restore: 'Paint over bits you want back.' };
      if (tips[this.brush]) toast(tips[this.brush]);
    });
    $('#clearBrush').onclick = () => { this.edits = null; this.magicUsed = false; this.schedule('edits'); };
    this.initMaskCanvas();
    $('#saveObj').onclick = () => this.save(false, false);
    $('#saveAdd').onclick = () => this.save(false, true);
    $('#saveNew').onclick = () => this.save(true, false);
    $('#newObj').onclick = () => this.reset();
  }

  syncControls() {
    const st = this.st;
    for (const id of SLIDERS) $('#' + id).value = st[id];
    for (const id of CHECKS) $('#' + id).checked = !!st[id];
    $('#colorsOut').textContent = st.colors;
    $('#outlineColor').value = st.outlineColor; $('#shapeColor').value = st.shapeColor;
    $$('#colorMode button').forEach(b => b.classList.toggle('active', b.dataset.v === st.colorMode));
    $$('#shapeChips button').forEach(b => b.classList.toggle('active', b.dataset.shape === st.shape));
    $$('.kind-switch button').forEach(b => b.classList.toggle('active', b.dataset.kind === this.kind));
    const shape = this.kind === 'shape';
    $('#uploadBox').classList.toggle('hidden', shape);
    $('#shapeBox').classList.toggle('hidden', !shape);
    $('#bgGroup').classList.toggle('hidden', shape);
    $('#colorGroup').classList.toggle('hidden', shape);
    $('#shapeGroup').classList.toggle('hidden', shape);
    $('#maskWrap').classList.toggle('hidden', shape || !this.src);
    $$('#shapeGroup > label').forEach(l => l.classList.toggle('hidden', this.kind === 'flat'));
    $('#flatOpts').classList.toggle('hidden', this.kind !== 'flat');
    $('#saveNew').classList.toggle('hidden', !this.editId);
    $('#editing').textContent = this.editId ? 'Editing a saved object — "Save to Library" updates it.' : '';
  }

  setKind(k) {
    if (k === this.kind) return;
    // switching between a picture and a plain shape starts a new object (never overwrite the saved one)
    this.editId = null;
    if ((k === 'shape') !== (this.kind === 'shape')) $('#objName').value = '';
    else if (k === 'flat' && $('#objName').value && !/2D$/.test($('#objName').value)) $('#objName').value += ' 2D';
    this.kind = k;
    this.syncControls();
    this.schedule('build');
  }

  reset() {
    this.src = null; this.edits = null; this.proc = null; this.autoMaskCache = null; this.editId = null;
    this.st = structuredClone(CM.DEFAULT_SETTINGS);
    $('#objName').value = ''; $('#objCat').value = '';
    this.syncControls(); this.renderPalette(); this.drawMask();
    this.schedule('build');
  }

  async loadFile(file) {
    try {
      const img = await IP.blobToImage(file);
      this.src = IP.rasterize(img, 512);
      this.srcBlob = null;
      this.edits = null; this.magicUsed = false; this.editId = null; this.st.paletteEdits = {}; this.st.removeBg = true;
      if (this.kind === 'shape') this.kind = 'clay';
      if (!$('#objName').value || this.lastAutoName === $('#objName').value) {
        this.lastAutoName = (file.name || 'My clay').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 40);
        $('#objName').value = this.lastAutoName;
      }
      this.syncControls();
      this.schedule('mask');
    } catch (e) { console.error(e); toast('Sorry, that picture could not be opened.'); }
  }

  async loadRecord(rec) {
    this.kind = rec.kind;
    this.st = { ...structuredClone(CM.DEFAULT_SETTINGS), ...structuredClone(rec.settings) };
    this.editId = rec.id;
    $('#objName').value = rec.name || ''; $('#objCat').value = rec.category || '';
    if (rec.kind !== 'shape') {
      const img = await IP.blobToImage(rec.srcBlob);
      this.src = IP.rasterize(img, rec.srcSize || 512);
      this.srcBlob = rec.srcBlob;
      this.edits = rec.edits ? new Int8Array(rec.edits) : null;
    } else { this.src = null; this.edits = null; }
    this.syncControls();
    this.schedule('mask');
  }

  // ---------- processing pipeline (debounced) ----------
  schedule(level) {
    if (level === 'edits') level = 'maskEdits';
    const rank = l => ({ mat: 0, tex: 1, build: 2, clay: 3, maskEdits: 4, mask: 5 })[l] ?? 2;
    if (!this.pending || rank(level) > rank(this.pending)) this.pending = level;
    clearTimeout(this.timer);
    $('#busy').classList.remove('hidden');
    this.timer = setTimeout(() => this.run(), level === 'mat' || level === 'tex' ? 30 : 140);
  }

  run() {
    const level = this.pending; this.pending = null;
    try {
      if (this.kind !== 'shape' && this.src) {
        if (level === 'mask' || !this.autoMaskCache) this.autoMaskCache = IP.autoMask(this.src, this.st);
        if (['mask', 'maskEdits', 'clay'].includes(level) || !this.proc) {
          const mask = IP.applyEdits(this.autoMaskCache, this.edits);
          const prep = IP.crop(this.src, mask);
          const cl = IP.clayify(prep, { colors: this.st.colors, smooth: this.st.smooth });
          if (this.proc && this.proc.cl.palette.length !== cl.palette.length) this.st.paletteEdits = {};
          this.proc = { mask, prep, cl };
          this.drawMask();
        }
      }
      if (level === 'mat' && this.built) {
        const m = this.built.mesh.material;
        m.roughness = 0.78 - this.st.shine * 0.45; m.clearcoat = this.st.shine * 0.5;
        if (m.normalScale) m.normalScale.setScalar(this.st.prints * (this.kind === 'flat' ? 0.4 : 0.9));
      } else if (level === 'tex' && this.built && this.kind !== 'shape' && this.proc) {
        const canvas = IP.colorCanvas(this.proc.prep, this.proc.cl, this.st, this.kind === 'flat');
        const old = this.built.mesh.material.map;
        const t = CM.canvasTexture(canvas);
        this.built.mesh.material.map = t; this.built.mesh.material.needsUpdate = true;
        if (this.built.mesh.customDepthMaterial) this.built.mesh.customDepthMaterial.map = t;
        old?.dispose();
        this.built.canvas = canvas;
      } else {
        this.buildMesh();
      }
      this.renderPalette();
    } catch (e) { console.error(e); toast('Something went wrong while sculpting: ' + e.message); }
    $('#busy').classList.add('hidden');
  }

  buildMesh() {
    if (this.built) {
      this.holder.remove(this.built.mesh);
      this.built.mesh.geometry.dispose(); this.built.mesh.material.map?.dispose(); this.built.mesh.material.dispose();
      this.built = null;
    }
    if (this.kind !== 'shape' && !this.proc) { this.showPlaceholder(); return; }
    if (this.placeholder) { this.holder.remove(this.placeholder); this.placeholder = null; }
    this.built = CM.buildMesh(this.kind, this.proc, this.st);
    this.holder.add(this.built.mesh);
    const H = this.built.info.height;
    this.orbit.target.set(0, H * 0.5, 0);
    const dist = Math.max(H, this.built.info.width) * 2.1 + 1;
    const dir = this.camera.position.clone().sub(this.orbit.target).normalize();
    this.camera.position.copy(this.orbit.target).addScaledVector(dir, dist);
  }

  showPlaceholder() {
    if (this.placeholder) return;
    const g = CM.shapeGeometry('ball', 0.6);
    this.placeholder = new THREE.Mesh(g, CM.clayMaterial(null, { prints: 0.6, shine: 0.2 }, { color: '#c8b8a6' }));
    this.placeholder.castShadow = true;
    this.holder.add(this.placeholder);
  }

  // ---------- palette ----------
  renderPalette() {
    const box = $('#palette'); box.innerHTML = '';
    if (!this.proc || this.kind === 'shape') return;
    const pal = this.proc.cl.palette;
    pal.forEach((c, i) => {
      const hex = this.st.paletteEdits[i] || IP.rgbToHex(c);
      const sw = document.createElement('label');
      sw.className = 'swatch' + (this.st.paletteEdits[i] ? ' edited' : '');
      sw.style.background = hex; sw.title = 'Change this color';
      sw.dataset.i = i;
      const inp = document.createElement('input'); inp.type = 'color'; inp.value = hex; inp.hidden = true;
      inp.oninput = () => { this.st.paletteEdits[i] = inp.value; sw.style.background = inp.value; sw.classList.add('edited'); this.schedule('tex'); };
      sw.appendChild(inp);
      sw.oncontextmenu = (e) => { e.preventDefault(); delete this.st.paletteEdits[i]; this.schedule('tex'); };
      box.appendChild(sw);
    });
    if (this.st.colorMode === 'photo') box.insertAdjacentHTML('beforeend', '<p class="hint">Photo detail mode keeps the original picture colors — use the sliders below to shift them, or switch to Smooth clay colors to recolor each part.</p>');
  }

  // ---------- cut-out canvas: shows the mask, touch-up brush, color picking ----------
  initMaskCanvas() {
    const cv = $('#maskCanvas');
    let painting = false;
    const toPx = (e) => {
      const r = cv.getBoundingClientRect();
      return [Math.floor((e.clientX - r.left) / r.width * cv.width), Math.floor((e.clientY - r.top) / r.height * cv.height)];
    };
    const paint = (e) => {
      const [x, y] = toPx(e); const { w, h } = this.src;
      if (!this.edits) this.edits = new Int8Array(w * h);
      const rad = +$('#brushSize').value * w / 512 * 1.5;
      const v = this.brush === 'erase' ? -1 : 1;
      for (let yy = Math.max(0, Math.floor(y - rad)); yy <= Math.min(h - 1, y + rad); yy++)
        for (let xx = Math.max(0, Math.floor(x - rad)); xx <= Math.min(w - 1, x + rad); xx++)
          if ((xx - x) ** 2 + (yy - y) ** 2 <= rad * rad) this.edits[yy * w + xx] = v;
      this.drawMask(IP.applyEdits(this.autoMaskCache, this.edits));
    };
    let trace = null;
    const drawTrace = () => {
      this.drawMask(IP.applyEdits(this.autoMaskCache, this.edits));
      const g = cv.getContext('2d');
      g.lineWidth = Math.max(2, cv.width / 160); g.strokeStyle = '#ffc24b'; g.setLineDash([g.lineWidth * 3, g.lineWidth * 2]);
      g.beginPath(); trace.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
    };
    cv.addEventListener('pointerdown', e => {
      if (!this.src) return;
      if (this.brush === 'off') { this.pickColor(...toPx(e)); return; }
      if (this.brush === 'magic') { this.magicPick(...toPx(e)); return; }
      cv.setPointerCapture(e.pointerId);
      if (this.brush === 'trace') { trace = [toPx(e)]; return; }
      painting = true; paint(e);
    });
    cv.addEventListener('pointermove', e => {
      if (painting) paint(e);
      else if (trace) { trace.push(toPx(e)); drawTrace(); }
    });
    const end = () => {
      if (trace) { const t = trace; trace = null; if (t.length > 8) this.applyTrace(t); else this.drawMask(); return; }
      if (painting) { painting = false; this.schedule('edits'); }
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }

  // Everything outside the drawn loop is cut away; inside, the automatic cut-out decides.
  applyTrace(pts) {
    const { w, h } = this.src;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    const a = g.getImageData(0, 0, w, h).data;
    if (!this.edits) this.edits = new Int8Array(w * h);
    for (let i = 0; i < w * h; i++) if (a[i * 4 + 3] < 128) this.edits[i] = -1;
    this.schedule('edits');
  }

  // Click a part to keep it: grows a region of similar color from the click.
  magicPick(x, y) {
    const { w, h, rgba } = this.src;
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    if (!this.edits || !this.magicUsed) { this.edits = new Int8Array(w * h).fill(-1); this.magicUsed = true; }
    const tol = 12 + +$('#brushSize').value * 2.2, tol2 = tol * tol * 3;
    const p0 = y * w + x, r0 = rgba[p0 * 4], g0 = rgba[p0 * 4 + 1], b0 = rgba[p0 * 4 + 2];
    const seen = new Uint8Array(w * h), q = new Int32Array(w * h);
    let qh = 0, qt = 0; q[qt++] = p0; seen[p0] = 1;
    while (qh < qt) {
      const p = q[qh++]; this.edits[p] = 1;
      const px = p % w, py = (p / w) | 0;
      for (const n of [px > 0 ? p - 1 : -1, px < w - 1 ? p + 1 : -1, py > 0 ? p - w : -1, py < h - 1 ? p + w : -1]) {
        if (n < 0 || seen[n]) continue;
        const dr = rgba[n * 4] - r0, dg = rgba[n * 4 + 1] - g0, db = rgba[n * 4 + 2] - b0;
        if (dr * dr + dg * dg + db * db < tol2) { seen[n] = 1; q[qt++] = n; }
      }
    }
    // magic pick decides the shape on its own, so automatic background removal is switched off
    if (this.st.removeBg) { this.st.removeBg = false; this.syncControls(); this.autoMaskCache = null; this.schedule('mask'); }
    else this.schedule('edits');
  }

  pickColor(x, y) {
    if (!this.proc || this.st.colorMode === 'photo') return;
    const { prep, cl } = this.proc;
    const cx = x - prep.ox, cy = y - prep.oy;
    if (cx < 0 || cy < 0 || cx >= prep.w || cy >= prep.h) return;
    const i = cl.index[cy * prep.w + cx];
    if (i === 255) { toast('That spot is cut away. Use the Restore brush to bring it back.'); return; }
    const sw = $(`#palette .swatch[data-i="${i}"]`);
    if (sw) { sw.classList.add('flash'); setTimeout(() => sw.classList.remove('flash'), 900); sw.querySelector('input').click(); }
  }

  drawMask(maskOverride) {
    const cv = $('#maskCanvas');
    $('#maskWrap').classList.toggle('hidden', !this.src || this.kind === 'shape');
    if (!this.src) return;
    const { w, h, rgba } = this.src;
    const mask = maskOverride || (this.proc && this.proc.mask) || this.autoMaskCache;
    cv.width = w; cv.height = h;
    const d = new Uint8ClampedArray(rgba);
    if (mask) for (let i = 0; i < w * h; i++) if (!mask[i]) d[i * 4 + 3] = 40;
    cv.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0);
  }

  // ---------- save ----------
  thumbnail() {
    const r = this.renderer, cam = this.camera;
    const size = r.getSize(new THREE.Vector2());
    const savedPos = cam.position.clone(), savedT = this.orbit.target.clone(), savedRot = this.holder.rotation.y, savedBg = this.scene.background;
    const info = this.built.info;
    const H = info.height, W = info.width;
    this.holder.rotation.y = this.kind === 'flat' ? 0 : -0.35;
    this.disc.visible = false; this.scene.background = null;
    cam.aspect = 1; cam.updateProjectionMatrix();
    r.setSize(256, 256, false);
    const tgt = new THREE.Vector3(0, H / 2, 0);
    const dist = Math.max(H, W) / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 1.25 + info.depth;
    cam.position.set(0, H / 2 + dist * 0.12, dist); cam.lookAt(tgt);
    r.render(this.scene, cam);
    const url = r.domElement.toDataURL('image/png');
    this.disc.visible = true; this.scene.background = savedBg;
    this.holder.rotation.y = savedRot;
    r.setSize(size.x, size.y, false); cam.aspect = size.x / size.y; cam.updateProjectionMatrix();
    cam.position.copy(savedPos); this.orbit.target.copy(savedT); cam.lookAt(savedT);
    return url;
  }

  async save(asNew, addToScene) {
    if (this.kind !== 'shape' && !this.src) { toast('Upload a picture first (or pick Clay Shape).'); return; }
    if (this.pending) { clearTimeout(this.timer); this.run(); }
    if (!this.built) return;
    const name = $('#objName').value.trim() || (this.kind === 'shape' ? 'Clay ' + this.st.shape : 'Untitled');
    const category = $('#objCat').value.trim() || (this.kind === 'shape' ? 'Shapes' : 'Characters');
    let srcBlob = null;
    if (this.kind !== 'shape') srcBlob = this.srcBlob || (this.srcBlob = await IP.srcToBlob(this.src));
    const old = this.editId && !asNew ? await DB.get('objects', this.editId) : null;
    const rec = {
      id: old ? old.id : DB.uid(), name, category, kind: this.kind,
      settings: structuredClone(this.st), srcBlob, srcSize: this.src ? Math.max(this.src.w, this.src.h) : 0,
      edits: this.edits ? new Int8Array(this.edits) : null,
      created: old ? old.created : Date.now(), updated: Date.now(), thumb: this.thumbnail(),
    };
    await DB.put('objects', rec);
    this.editId = rec.id;
    this.syncControls();
    await this.app.objectsChanged(rec.id);
    toast(`Saved “${name}” to your library` + (addToScene ? ' and added it to the scene.' : '.'));
    if (addToScene) { this.app.showTab('scene'); this.app.studio.addInstance(rec.id); }
  }
}
