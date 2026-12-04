// ③ Scene: place clay objects, give them motions + faces, add voices, record.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { TransformControls } from '../vendor/TransformControls.js';
import * as CM from './claymesh.js';
import * as DB from './db.js';
import { FaceRig, defaultFace, EYE_STYLE_LABELS, MOUTH_STYLE_LABELS, BROW_STYLES, MOODS, LOOKS } from './face.js';
import { textTimeline, alignedTimeline, voicedFrames, vocalFrames, VISEMES, VISEME_SHORT } from './visemes.js';
import { partsOf, openPartsEditor, getDecoded } from './parts.js';
import { Timeline } from './timeline.js';
import { SHOT_TYPES, newShot, cameraAt } from './camshots.js';
import { saveProject, openBundle } from './project.js';
import * as YT from './youtube.js';
import { resetPartsCache } from './parts.js';
import { OVERLAY_PRESETS, OVERLAY_SHAPES, OVERLAY_FONTS, OVERLAY_ANIMS, newOverlay, drawOverlays, hitOverlay, OverlayEditor } from './overlays.js';
import { LipSync, mergeVoices } from './lipsync.js';
import { MOTIONS, evalMotions, motionEnd } from './motions.js';
import { BACKDROPS, LIGHTS, buildBackdrop, applyLighting } from './backdrops.js';
import * as IP from './imageproc.js';
import { $, $$, el, toast, modal, closeModal, download } from './ui.js';
import { VOICE_FX, FX_RATE, SFX, makeFx, renderSfx, wavBlob } from './audiofx.js';

const CAMS = {
  front: { pos: [0, 1.7, 9], tgt: [0, 1.1, 0] },
  wide: { pos: [0, 3.6, 14], tgt: [0, 1.2, 0] },
  low: { pos: [0, 0.35, 7], tgt: [0, 1.7, 0] },
  top: { pos: [0, 8, 8], tgt: [0, 0.6, 0] },
};

function newSceneData(name = 'My scene') {
  return {
    id: DB.uid(), name, created: Date.now(), updated: Date.now(),
    backdrop: 'room', wall: '', floor: '', bgImage: null, lighting: 'sunny', lightDir: 0.3,
    floorImage: null, floorTile: 4, bgFit: 'fit', bgSize: 12, bgY: 0, hideProps: false, shots: [], camLines: 2,
    camMove: 'none', stopMotion: true, fps: 12, boil: true, duration: 10, loop: true, exportSize: 'yt1080',
    camera: { pos: CAMS.front.pos, tgt: CAMS.front.tgt }, cast: [], clips: [],
    brandLogo: true, titleCard: true, endCard: true, overlays: [], tracks: {}, loopIn: null, loopOut: null,
  };
}

export class Studio {
  constructor(app) {
    this.app = app;
    this.instances = []; this.selected = null; this.cache = new Map();
    this.t = 0; this.playing = false; this.place = null; this.liveWho = '';
    this.buffers = new Map(); this.nodes = []; this.tlCache = new Map(); this.vfCache = new Map(); this.vocalCache = new Map();
    this.parts = { eyes: [], mouth: [] };
    this.initView();
    this.initUI();
  }

  // ================= setup =================
  initView() {
    const view = this.view = $('#sceneView');
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, devicePixelRatio));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NeutralToneMapping;
    view.appendChild(r.domElement);
    const sc = this.scene = new THREE.Scene();
    sc.background = new THREE.Color('#bfe3f7');
    const cam = this.camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 200);
    cam.position.set(...CAMS.front.pos);
    const orbit = this.orbit = new OrbitControls(cam, r.domElement);
    orbit.addEventListener('start', () => { this.camUser = true; });
    orbit.target.set(...CAMS.front.tgt); orbit.enableDamping = true; orbit.maxPolarAngle = Math.PI * 0.495;
    const tc = this.transform = new TransformControls(cam, r.domElement);
    tc.setSize(0.8);
    tc.addEventListener('dragging-changed', e => { orbit.enabled = !e.value; if (!e.value) { this.readTransform(); this.dirty(); } });
    tc.addEventListener('objectChange', () => { if (this.selected && this.selected.root.position.y < 0 && tc.mode === 'translate') this.selected.root.position.y = 0; this.updateTransformFields(); });
    sc.add(tc);
    const L = this.lights = {
      hemi: new THREE.HemisphereLight('#dff1ff', '#8a7558', 1.1),
      key: new THREE.DirectionalLight('#fff4e0', 2.6),
      rim: new THREE.DirectionalLight('#cfe6ff', 0.8),
    };
    L.key.castShadow = true; L.key.shadow.mapSize.set(2048, 2048);
    Object.assign(L.key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.5, far: 40 });
    L.key.shadow.radius = 6; L.key.shadow.bias = -0.0015; L.key.shadow.normalBias = 0.06;
    L.rim.position.set(-4, 6, -8);
    sc.add(L.hemi, L.key, L.key.target, L.rim);
    this.backdrop = new THREE.Group(); sc.add(this.backdrop);

    this.fitView = () => {
      if (this.fixedSize) return;
      const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
      r.setPixelRatio(Math.min(2, devicePixelRatio));
      r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    };
    new ResizeObserver(this.fitView).observe(view);

    // picking & face placement
    let down = null;
    r.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, gizmo: tc.axis != null }; });
    r.domElement.addEventListener('pointerup', e => {
      if (!down || down.gizmo || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; }
      down = null; this.pick(e);
    });

    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (this.app.tab !== 'scene' && !this.recorder) return;
      this.update(dt);
      orbit.update();
      r.render(sc, cam);
      if (this.compositing) this.drawComposite();
    };
    requestAnimationFrame(loop);
  }

  initUI() {
    $('#backdrop').innerHTML = Object.entries(BACKDROPS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('#lighting').innerHTML = Object.entries(LIGHTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('#backdrop').onchange = e => { this.data.backdrop = e.target.value; this.data.wall = ''; this.data.floor = ''; this.applySet(); this.dirty(); };
    $('#wallColor').oninput = e => { this.data.wall = e.target.value; this.applySet(); this.dirty(); };
    $('#floorColor').oninput = e => { this.data.floor = e.target.value; this.applySet(); this.dirty(); };
    $('#bgImage').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; this.data.bgImage = f; await this.applySet(); this.dirty(); toast('Background picture added. Use the size and fit options to adjust it.'); };
    $('#floorImage').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; this.data.floorImage = f; await this.applySet(); this.dirty(); toast('Floor picture added. Change “Tile size” to make the pattern bigger or smaller.'); };
    $('#bgClear').onclick = async () => { this.data.bgImage = null; await this.applySet(); this.dirty(); };
    $('#floorClear').onclick = async () => { this.data.floorImage = null; await this.applySet(); this.dirty(); };
    let setTimer;
    const setLater = () => { clearTimeout(setTimer); setTimer = setTimeout(() => { this.applySet(); this.dirty(); }, 120); };
    $('#bgFit').onchange = e => { this.data.bgFit = e.target.value; setLater(); };
    $('#bgSize').oninput = e => { this.data.bgSize = +e.target.value; setLater(); };
    $('#bgY').oninput = e => { this.data.bgY = +e.target.value; setLater(); };
    $('#floorTile').oninput = e => { this.data.floorTile = +e.target.value; $('#floorStretch').checked = false; setLater(); };
    $('#floorStretch').onchange = e => { this.data.floorTile = e.target.checked ? 0 : 4; setLater(); this.syncSetPanel(); };
    $('#hideProps').onchange = e => { this.data.hideProps = e.target.checked; setLater(); };
    $('#lighting').onchange = e => { this.data.lighting = e.target.value; this.applyLights(); this.dirty(); };
    $('#lightDir').oninput = e => { this.data.lightDir = +e.target.value; this.applyLights(); this.dirty(); };
    $$('#camPresets button').forEach(b => b.onclick = () => this.camPreset(b.dataset.cam));
    $('#camMove').onchange = e => { this.data.camMove = e.target.value; this.dirty(); };
    $('#addCamKey').onclick = () => this.addShot('still');
    $('#camZoom').oninput = e => { this.camera.fov = +e.target.value; this.camera.updateProjectionMatrix(); this.camUser = true; };
    $('#stopMotion').onchange = e => { this.data.stopMotion = e.target.checked; this.dirty(); };
    $('#smFps').onchange = e => { this.data.fps = +e.target.value; this.dirty(); };
    $('#boil').onchange = e => { this.data.boil = e.target.checked; this.dirty(); };
    $('#duration').onchange = e => { this.data.duration = Math.max(1, +e.target.value || 10); $('#scrub').max = this.data.duration; this.dirty(); this.renderClips(); };
    $('#loop').onchange = e => { this.data.loop = e.target.checked; this.dirty(); };
    $('#scrub').oninput = e => this.seek(+e.target.value);
    $('#playBtn').onclick = () => {
      if (this.playing) return this.stop();
      const d = this.data, loop = d.loop && d.loopIn != null && d.loopOut > d.loopIn;
      if (loop && (this.t < d.loopIn || this.t >= d.loopOut)) return this.play(d.loopIn);
      this.play(this.t >= d.duration - 0.05 ? 0 : this.t);
    };
    $('#toStart').onclick = () => { const p = this.playing; this.stop(); this.t = 0; if (p) this.play(0); };
    $('#sceneName').onchange = e => { this.data.name = e.target.value || 'My scene'; this.dirty(); this.refreshSceneList(); };
    $('#newScene').onclick = () => this.newScene();
    $('#delScene').onclick = () => this.deleteScene();
    $('#sceneSelect').onchange = e => this.loadScene(e.target.value);
    $('#pickCat').onchange = () => this.renderPicker();
    $('#micBtn').onclick = () => this.toggleMic();
    $('#liveWho').onchange = e => { this.liveWho = e.target.value; this.renderCast(); };
    $('#voiceOver').onclick = () => this.voiceOver(null, this.t);
    $('#vLogo').onchange = e => { this.data.brandLogo = e.target.checked; this.dirty(); };
    $('#vTitle').onchange = e => { this.data.titleCard = e.target.checked; this.dirty(); };
    $('#vEnd').onchange = e => { this.data.endCard = e.target.checked; this.dirty(); };
    $('#hearMe').onchange = () => this.rebuildMicFx(true);
    $('#undoBtn').onclick = () => this.undo();
    $('#redoBtn').onclick = () => this.redo();
    const sfx = $('#sfxSel');
    sfx.innerHTML = '<option value="">＋ Sound effect…</option>' + Object.entries(SFX).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    sfx.onchange = async () => {
      const k = sfx.value; sfx.value = ''; if (!k) return;
      const blob = await renderSfx(k);
      this.addAudio(blob, SFX[k], '', +this.t.toFixed(2));
    };
    this.logoImg = new Image(); this.logoImg.src = 'logo.png';
    $('#audioIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) this.addAudio(f, f.name.replace(/\.[^.]+$/, '')); };
    $('#snapBtn').onclick = () => this.snapshot();
    $('#recBtn').onclick = () => this.recordVideo();
    document.addEventListener('keydown', e => this.onKey(e));
    this.timeline = new Timeline(this, $('#timeline'), $('#clipEdit'));
    this.ovCanvas = $('#ovl'); this.ovEditor = new OverlayEditor(this.view, this);
    const ovGrid = $('#ovPresets');
    for (const [k, p] of Object.entries(OVERLAY_PRESETS)) ovGrid.appendChild(el('button.small', { onclick: () => this.addOverlay(k) }, p.label));
    $('#addClayText').onclick = () => this.addClayText();
    $('#saveProject').onclick = async () => { await this.saveNow(); saveProject(this.serialize()); };
    $('#openProject').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) this.openProjectFile(f); };
    $('#exportSize').onchange = e => { this.data.exportSize = e.target.value; this.dirty(); };
    $('#ytSetup').onclick = () => { this.lastTake = null; this.youtubeSetup(); };
    // big view / full screen
    $('#vbPlay').onclick = () => $('#playBtn').click();
    $('#vbBig').onclick = () => this.setBigView(!this.bigView);
    $('#vbFull').onclick = () => this.toggleFullscreen();
    try { $('#vbAuto').checked = localStorage.getItem('ff-bigplay') === '1'; } catch (e) { /* ignore */ }
    $('#vbAuto').onchange = e => { try { localStorage.setItem('ff-bigplay', e.target.checked ? '1' : '0'); } catch (er) { /* ignore */ } };
    document.addEventListener('fullscreenchange', () => { $('#vbFull').textContent = document.fullscreenElement ? '✕ Exit full screen' : '⤢ Full screen'; this.fitView(); });
    const shp = $('#addClayShape');
    shp.innerHTML = '<option value="">＋ 3D clay shape…</option>' + Object.entries(CM.SHAPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    shp.onchange = () => { const k = shp.value; shp.value = ''; if (k) this.addClayShape(k); };
    $('#vSubs').onchange = e => { this.data.subtitles = e.target.checked; this.dirty(); };
    this.loadParts();
  }

  // ================= scenes =================
  async start() {
    const scenes = await DB.all('scenes');
    let id = localStorage.getItem('clay-scene');
    if (!scenes.length) { const d = newSceneData('My first scene'); await DB.put('scenes', d); id = d.id; }
    else if (!scenes.find(s => s.id === id)) id = scenes.sort((a, b) => b.updated - a.updated)[0].id;
    await this.loadScene(id);
  }

  async refreshSceneList() {
    const scenes = (await DB.all('scenes')).sort((a, b) => b.updated - a.updated);
    $('#sceneSelect').innerHTML = scenes.map(s => `<option value="${s.id}">${s.id === this.data.id ? this.data.name : s.name}</option>`).join('');
    $('#sceneSelect').value = this.data.id;
  }

  async newScene() {
    await this.saveNow();
    const d = newSceneData('Scene ' + ((await DB.all('scenes')).length + 1));
    await DB.put('scenes', d);
    await this.loadScene(d.id);
  }

  async deleteScene() {
    if (!confirm(`Delete the scene “${this.data.name}”? (Your library objects stay safe.)`)) return;
    clearTimeout(this.saveTimer);
    await DB.del('scenes', this.data.id);
    const rest = await DB.all('scenes');
    if (!rest.length) { const d = newSceneData(); await DB.put('scenes', d); rest.push(d); }
    this.data = null;
    await this.loadScene(rest[0].id);
  }

  async loadScene(id) {
    if (this.data) await this.saveNow();
    this.stop();
    const d = await DB.get('scenes', id);
    if (!d) return;
    this.data = { ...newSceneData(), ...d };
    if (!Array.isArray(this.data.overlays)) this.data.overlays = [];
    if (!this.data.tracks) this.data.tracks = {};
    if (!Array.isArray(this.data.shots)) this.data.shots = [];
    if (!this.data.camLines) this.data.camLines = 2;
    this.selShot = null;
    this.selOverlay = null; this.ovEditor && this.ovEditor.select(null);
    localStorage.setItem('clay-scene', id);
    for (const i of [...this.instances]) this.removeInstance(i, true);
    this.select(null);
    $('#sceneName').value = this.data.name;
    $('#backdrop').value = this.data.backdrop; $('#lighting').value = this.data.lighting; $('#lightDir').value = this.data.lightDir;
    $('#camMove').value = this.data.camMove; $('#stopMotion').checked = this.data.stopMotion; $('#smFps').value = this.data.fps;
    $('#boil').checked = this.data.boil; $('#duration').value = this.data.duration; $('#scrub').max = this.data.duration; $('#loop').checked = this.data.loop;
    this.camera.position.set(...this.data.camera.pos); this.orbit.target.set(...this.data.camera.tgt);
    this.t = 0;
    await this.applySet(); this.applyLights();
    this.loading = true;
    let missing = 0;
    for (const c of this.data.cast) if (!(await this.addInstance(c.objId, c, true))) missing++;
    this.loading = false;
    if (missing) toast(`${missing} object(s) in this scene were deleted from the library and were skipped.`);
    this.select(null);
    $('#vSubs').checked = !!this.data.subtitles;
    $('#exportSize').value = this.data.exportSize || 'yt1080';
    $('#vLogo').checked = this.data.brandLogo !== false; $('#vTitle').checked = this.data.titleCard !== false; $('#vEnd').checked = this.data.endCard !== false;
    this.renderCast(); this.renderClips(); this.refreshSceneList();
    this.history = [this.snapshotString()]; this.histIdx = 0; this.updateUndoButtons();
  }

  serialize() {
    const d = this.data;
    this.readTransform();
    d.cast = this.instances.map(i => structuredClone(i.d));
    d.camera = { pos: this.camRest ? this.camRest.pos.toArray() : this.camera.position.toArray(), tgt: this.camRest ? this.camRest.tgt.toArray() : this.orbit.target.toArray() };
    d.updated = Date.now();
    return d;
  }
  snapshotString() {
    this.readTransform();
    return JSON.stringify({ cast: this.instances.map(i => i.d), clips: this.data.clips, overlays: this.data.overlays, tracks: this.data.tracks, shots: this.data.shots, camLines: this.data.camLines });
  }
  pushHistory() {
    if (this.loading || this.restoring || !this.history) return;
    const s = this.snapshotString();
    if (s === this.history[this.histIdx]) return;
    this.history = this.history.slice(0, this.histIdx + 1);
    this.history.push(s);
    if (this.history.length > 60) this.history.shift();
    this.histIdx = this.history.length - 1;
    this.updateUndoButtons();
  }
  updateUndoButtons() {
    $('#undoBtn').disabled = !this.history || this.histIdx <= 0;
    $('#redoBtn').disabled = !this.history || this.histIdx >= this.history.length - 1;
  }
  undo() { if (this.history && this.histIdx > 0) { this.histIdx--; this.restore(this.history[this.histIdx]); } }
  redo() { if (this.history && this.histIdx < this.history.length - 1) { this.histIdx++; this.restore(this.history[this.histIdx]); } }
  async restore(str) {
    clearTimeout(this.histTimer);
    this.restoring = true;
    const snap = JSON.parse(str);
    const selUid = this.selected?.d.uid;
    this.stop();
    for (const i of [...this.instances]) this.removeInstance(i, true);
    this.loading = true;
    for (const c of snap.cast) await this.addInstance(c.objId, c, true);
    this.loading = false;
    this.data.clips = snap.clips;
    this.data.overlays = snap.overlays || [];
    this.data.tracks = snap.tracks || this.data.tracks;
    this.data.shots = snap.shots || [];
    this.data.camLines = snap.camLines || 2;
    this.selShot = null;
    if (this.selOverlay) { this.selOverlay = this.data.overlays.find(o => o.id === this.selOverlay.id) || null; this.ovEditor.select(this.selOverlay); }
    this.select(this.instances.find(i => i.d.uid === selUid) || null);
    this.renderCast(); this.renderClips();
    this.restoring = false;
    this.updateUndoButtons();
    clearTimeout(this.saveTimer); this.saveTimer = setTimeout(() => this.saveNow(), 600);
  }

  dirty() {
    if (this.loading || !this.data) return;
    if (!this.restoring) { clearTimeout(this.histTimer); this.histTimer = setTimeout(() => this.pushHistory(), 350); }
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.saveNow(), 1200);
  }
  async saveNow() {
    if (!this.data) return;
    clearTimeout(this.saveTimer);
    await DB.put('scenes', this.serialize());
  }

  // ================= set & lights =================
  async applySet() {
    const d = this.data;
    for (const c of [...this.backdrop.children]) this.backdrop.remove(c);
    const load = async (blob) => {
      if (!blob) return null;
      if (this.picCache?.blob === blob) return this.picCache.img;
      this.picCache2 = this.picCache2 || new Map();
      if (this.picCache2.has(blob)) return this.picCache2.get(blob);
      try { const img = await IP.blobToImage(blob); this.picCache2.set(blob, img); return img; } catch (e) { return null; }
    };
    const image = await load(d.bgImage), floorImage = await load(d.floorImage);
    this.backdrop.add(buildBackdrop(d.backdrop, { wall: d.wall, floor: d.floor, image, floorImage, floorTile: d.floorTile, bgFit: d.bgFit, bgSize: d.bgSize, bgY: d.bgY, hideProps: d.hideProps }));
    this.syncSetPanel();
    const defaults = { room: ['#efe1bb', '#b98658'], meadow: ['#9fd3f0', '#6db54a'], stage: ['#7a1424', '#8a5a34'], studio: ['#dfe7ef', '#dfe7ef'], night: ['#1b2350', '#2a3d6b'], custom: ['#ffffff', '#c7a27a'] }[d.backdrop];
    $('#wallColor').value = d.wall || defaults[0]; $('#floorColor').value = d.floor || defaults[1];
  }
  syncSetPanel() {
    const d = this.data;
    $('#bgPicRow').classList.toggle('has', !!d.bgImage); $('#floorPicRow').classList.toggle('has', !!d.floorImage);
    $('#bgOpts').classList.toggle('hidden', !d.bgImage); $('#floorOpts').classList.toggle('hidden', !d.floorImage);
    $('#bgFit').value = d.bgFit || 'fit'; $('#bgSize').value = d.bgSize ?? 12; $('#bgY').value = d.bgY ?? 0;
    $('#floorTile').value = d.floorTile ?? 4; $('#floorStretch').checked = (d.floorTile ?? 4) === 0;
    $('#hideProps').checked = !!d.hideProps;
  }
  applyLights() {
    const P = applyLighting(this.lights, this.data.lighting);
    if (P) this.scene.background = new THREE.Color(P.bg);
    const a = this.data.lightDir;
    this.lights.key.position.set(a * 8, 9, 6 - Math.abs(a) * 2);
  }

  camPreset(name, instant = false) {
    let pos, tgt;
    if (name === 'close') {
      const s = this.selected || this.instances[0];
      if (!s) return toast('Add a character first.');
      const wp = new THREE.Vector3(); s.root.getWorldPosition(wp);
      const H = s.info.height * s.root.scale.y;
      tgt = wp.clone().add(new THREE.Vector3(0, H * 0.7, 0));
      const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(s.root.quaternion); dir.y = 0; dir.normalize();
      pos = tgt.clone().addScaledVector(dir, Math.max(2.2, H * 1.7)).add(new THREE.Vector3(0, 0.15, 0));
    } else { pos = new THREE.Vector3(...CAMS[name].pos); tgt = new THREE.Vector3(...CAMS[name].tgt); }
    if (instant) { this.camera.position.copy(pos); this.orbit.target.copy(tgt); return; }
    this.camAnim = { from: this.camera.position.clone(), fromT: this.orbit.target.clone(), pos, tgt, k: 0 };
    this.camUser = true;
    this.dirty();
  }

  // ================= objects =================
  getObject(objId) {
    if (!this.cache.has(objId)) {
      this.cache.set(objId, (async () => {
        const rec = await DB.get('objects', objId);
        if (!rec) return null;
        const built = await CM.buildFromRecord(rec);
        return { ...built, rec };
      })().catch(e => { console.error(e); return null; }));
    }
    return this.cache.get(objId);
  }

  async objectChanged(objId) {
    if (!objId || !this.cache.has(objId)) return;
    this.cache.delete(objId);
    const users = this.instances.filter(i => i.d.objId === objId);
    if (!users.length) return;
    const base = await this.getObject(objId);
    if (!base) return;
    for (const inst of users) {
      inst.body.geometry = base.mesh.geometry; inst.body.material = base.mesh.material;
      inst.body.customDepthMaterial = base.mesh.customDepthMaterial;
      inst.info = base.info; inst.face.info = base.info; inst.rec = base.rec; inst.face.rebuild();
    }
    this.renderCast();
  }

  async addInstance(objId, data, quiet) {
    const base = await this.getObject(objId);
    if (!base) { if (!quiet) toast('That object could not be loaded.'); return null; }
    const n = this.instances.length;
    const d = data ? structuredClone(data) : {
      uid: DB.uid(), objId, name: base.rec.name,
      pos: [((n % 5) - 2) * 1.9 * (n % 2 ? -1 : 1) * (n ? 1 : 0), 0, (n % 3) * 0.6], rot: [0, 0, 0], scale: 1, flip: false,
      motions: [{ type: 'breathe', amp: 1, speed: 1, start: 0, end: '' }, { type: 'talkbob', amp: 1, speed: 1, start: 0, end: '' }],
      face: defaultFace(base.info), sens: 1, shadow: true,
    };
    if (!d.face) d.face = defaultFace(base.info);
    const root = new THREE.Group(), motion = new THREE.Group();
    root.add(motion);
    const body = new THREE.Mesh(base.mesh.geometry, base.mesh.material);
    body.customDepthMaterial = base.mesh.customDepthMaterial;
    body.castShadow = true; body.receiveShadow = !base.info.flat;
    motion.add(body);
    const face = new FaceRig(body, base.info, d.face);
    const inst = { d, root, motion, body, face, info: base.info, rec: base.rec, sync: null };
    body.userData.inst = inst;
    this.applyTransform(inst);
    this.scene.add(root);
    this.instances.push(inst);
    if (!this.loading) { this.select(inst); this.renderCast(); this.renderClips(); this.dirty(); if (!data) toast(`Added ${d.name}. Drag the arrows to move it.`); }
    return inst;
  }

  applyTransform(inst) {
    const d = inst.d;
    inst.root.position.set(...d.pos); inst.root.rotation.set(...d.rot); inst.root.scale.setScalar(d.scale);
    inst.body.scale.x = d.flip ? -1 : 1;
  }
  readTransform() {
    for (const i of this.instances) {
      i.d.pos = i.root.position.toArray().map(v => +v.toFixed(3));
      i.d.rot = [i.root.rotation.x, i.root.rotation.y, i.root.rotation.z].map(v => +v.toFixed(3));
      i.d.scale = +i.root.scale.x.toFixed(3);
    }
  }

  removeInstance(inst, quiet) {
    if (this.selected === inst) this.select(null);
    inst.face.dispose();
    this.scene.remove(inst.root);
    this.instances = this.instances.filter(i => i !== inst);
    this.data.clips.forEach(c => { if (c.who === inst.d.uid) c.who = ''; });
    if (this.liveWho === inst.d.uid) this.liveWho = '';
    if (!quiet) { this.renderCast(); this.renderClips(); this.dirty(); }
  }

  async duplicate(inst) {
    this.readTransform();
    const d = structuredClone(inst.d); d.uid = DB.uid(); d.name = inst.d.name + ' 2'; d.pos[0] += 1.2;
    await this.addInstance(d.objId, d);
    this.select(this.instances[this.instances.length - 1]); this.renderCast(); this.dirty();
  }

  select(inst) {
    if (inst && this.selOverlay) { this.selOverlay = null; this.ovEditor.select(null); }
    if (!inst && this.selOverlay) { this.selOverlay = null; this.ovEditor.select(null); }
    this.selected = inst;
    if (inst && !this.recorder) this.transform.attach(inst.root); else this.transform.detach();
    this.setPlace(null);
    this.renderCast(); this.renderInspector();
  }

  pick(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(m, this.camera);
    if (this.place && this.selected) {
      const hit = ray.intersectObject(this.selected.body, false)[0];
      if (!hit) { toast('Click right on the character.'); return; }
      const p = this.selected.body.worldToLocal(hit.point.clone());
      const f = this.selected.d.face;
      if (this.place === 'eyes') { f.eyeX = p.x; f.eyeY = p.y; } else { f.mouthX = p.x; f.mouthY = p.y; }
      f.enabled = true;
      if (this.place === 'mouth' && f.eyeStyle === 'none' && f.mouthStyle === 'none') f.mouthStyle = 'cartoon';
      this.selected.face.rebuild();
      this.setPlace(null); this.renderInspector(); this.dirty();
      return;
    }
    const ov = hitOverlay(this.data.overlays, this.t, e.clientX - r.left, e.clientY - r.top, r.width, r.height);
    if (ov) { this.selectOverlay(ov); return; }
    const hits = ray.intersectObjects(this.instances.map(i => i.body), false);
    this.select(hits[0] ? hits[0].object.userData.inst : null);
  }

  setPlace(mode) {
    this.place = mode;
    const h = $('#placeHint');
    h.classList.toggle('hidden', !mode);
    if (mode) h.textContent = mode === 'eyes' ? 'Click where the EYES should go (between them)' : 'Click where the MOUTH should go';
    this.renderer.domElement.style.cursor = mode ? 'crosshair' : '';
  }

  // ================= per-frame =================
  update(dt) {
    const d = this.data; if (!d) return;
    if (this.playing) {
      this.t = this.ac ? this.playT0 + (this.ac.currentTime - this.playC0) : this.t + dt;
      if (this.t >= d.duration) {
        if (this.recorder) { this.t = d.duration; this.finishTake(); }
        else if (this.voRec) { this.t = d.duration; this.finishVoiceOver(); }
        else if (d.loop) { this.play(d.loopIn != null && d.loopOut > d.loopIn ? d.loopIn : 0); }
        else { this.t = d.duration; this.stop(); }
      }
      if (d.loop && d.loopIn != null && d.loopOut > d.loopIn && this.t >= d.loopOut && !this.recorder && !this.voRec) this.play(d.loopIn);
      $('#scrub').value = this.t;
    }
    $('#timeOut').textContent = this.t.toFixed(1) + 's';
    $('#vbTime').textContent = this.t.toFixed(1) + 's';
    const fps = d.fps || 12;
    const step = Math.floor(this.t * fps);
    const tm = d.stopMotion ? step / fps : this.t;
    const newStep = step !== this.lastStep; this.lastStep = step;
    if (this.playing && d.stopMotion && d.boil && newStep) {
      CM.clayNormalMap().offset.set(Math.random(), Math.random());
    }
    // voices
    if (this.micSrc) this.rebuildMicFx(false);
    const micV = this.micSync ? this.micSync.update() : null;
    if (micV) $('#micMeter').style.width = (micV.level * 100) + '%';
    for (const inst of this.instances) {
      let live = inst.sync ? inst.sync.update(dt) : null;
      if (micV && this.liveWho === inst.d.uid) { this.micSync.sensitivity = inst.d.sens ?? 1; live = mergeVoices(live, micV); }
      if (inst.sync) inst.sync.sensitivity = inst.d.sens ?? 1;
      let v = live && live.level > 0.02 ? { viseme: live.viseme, amt: live.open, level: live.level } : null;
      const tv = this.textVoice(inst, this.t, this.playing ? live : null);
      if (tv && (this.playing || !v)) v = tv;
      // songs: only move the mouth where there is singing (not on the beat)
      const sing = this.singingNow(inst, this.t);
      if (sing === false) v = null;
      if (inst.preview) {
        const p = inst.preview, lt = (performance.now() - p.t0) / 1000;
        if (lt > p.len) inst.preview = null;
        else v = p.tl ? { viseme: p.tl.at(lt), amt: 0.85, level: 0.45 } : { viseme: p.viseme, amt: 0.85, level: 0.3 };
      }
      inst.voice = v;
      const o = evalMotions(inst.d.motions, tm, { level: v ? v.level : 0 });
      const mg = inst.motion;
      mg.position.set(o.x, o.y, o.z); mg.rotation.set(o.rx, o.ry, o.rz); mg.scale.set(o.sx, o.sy, o.sz);
      if (this.playing && d.stopMotion && d.boil) {
        if (newStep) inst.jit = [(Math.random() - 0.5) * 0.008, (Math.random() - 0.5) * 0.008, 1 + (Math.random() - 0.5) * 0.008];
        if (inst.jit) { mg.rotation.z += inst.jit[0]; mg.rotation.x += inst.jit[1]; mg.scale.multiplyScalar(inst.jit[2]); }
      }
      const look = inst.d.face.look;
      let lookAt = null;
      if (look === 'camera') lookAt = this.camera.position;
      else if (look && !LOOKS[look]) {
        const other = this.instances.find(i => i.d.uid === look);
        if (other) { lookAt = new THREE.Vector3(); other.root.getWorldPosition(lookAt); lookAt.y += other.info.height * other.root.scale.y * 0.75; }
      }
      inst.face.update(dt, v, { actions: o.face, lookAt });
    }
    this.timeline.tick();
    this.drawLiveOverlays();
    const sub = d.subtitles ? this.subtitleAt(this.t) : '';
    if (sub !== this.subText) { this.subText = sub; const sb = $('#subs'); sb.textContent = sub; sb.classList.toggle('hidden', !sub); }
    // talking indicator in the cast list
    for (const li of $$('#castList li')) {
      const inst = this.instances.find(i => i.d.uid === li.dataset.uid);
      li.classList.toggle('talking', !!(inst && inst.voice && inst.voice.level > 0.1));
    }
    // camera
    if (this.camAnim) {
      const a = this.camAnim; a.k = Math.min(1, a.k + dt * 2.2); const k = a.k * a.k * (3 - 2 * a.k);
      this.camera.position.lerpVectors(a.from, a.pos, k); this.orbit.target.lerpVectors(a.fromT, a.tgt, k);
      if (a.k >= 1) this.camAnim = null;
    }
    const shotsOn = d.shots && d.shots.length;
    if (shotsOn && (this.playing || (!this.camUser && !this.camAnim)) && this.applyShots(this.t)) { /* a camera shot is driving the view */ }
    else if (this.playing && this.camRest && d.camMove !== 'none') {
      const p = this.camRest.pos, g = this.camRest.tgt, u = Math.min(1, this.t / d.duration), t = this.t;
      const pos = p.clone(), tgt = g.clone();
      if (d.camMove === 'push') pos.lerp(g, 0.35 * u);
      if (d.camMove === 'pull') pos.copy(g).add(p.clone().sub(g).multiplyScalar(1 + 0.5 * u));
      if (d.camMove === 'pan') { pos.x += -2.5 + 5 * u; tgt.x += -2.5 + 5 * u; }
      if (d.camMove === 'orbit') { const off = p.clone().sub(g); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), (u - 0.5) * 1.6); pos.copy(g).add(off); }
      if (d.camMove === 'hand') { pos.x += Math.sin(t * 1.3) * 0.06 + Math.sin(t * 3.1) * 0.02; pos.y += Math.sin(t * 1.7) * 0.05; tgt.x += Math.sin(t * 0.9) * 0.04; }
      this.camera.position.copy(pos); this.orbit.target.copy(tgt);
    }
  }

  async openProjectFile(f) {
    try {
      await this.saveNow();
      const r = await openBundle(f);
      resetPartsCache(); this.cache.clear(); this.buffers.clear();
      await this.app.loadObjects(); await this.loadParts();
      if (r.first) { this.data = null; await this.loadScene(r.first); }
      toast(r.kind === 'backup' ? `Backup restored: ${r.scenes} scene(s), ${r.objects} object(s).` : `Opened “${this.data.name}”.`);
    } catch (e) { console.error(e); toast('That file could not be opened (is it a .framefreak file?).'); }
  }

  // ================= text & shapes (2D, on top of the picture) =================
  drawLiveOverlays() {
    const cv = this.ovCanvas, v = this.view, dpr = Math.min(2, devicePixelRatio);
    const W = Math.round(v.clientWidth * dpr), H = Math.round(v.clientHeight * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
    if (!this.recorder) drawOverlays(g, W, H, this.data.overlays, this.t, this.ovEditor.typing ? this.selOverlay?.id : null, !this.playing);
    if (this.selOverlay) this.ovEditor.place();
  }
  addOverlay(key) {
    const o = newOverlay(key, this.t);
    this.data.overlays.push(o);
    this.selectOverlay(o); this.renderClips(); this.dirty();
    if (o.text) setTimeout(() => this.ovEditor.startTyping(), 60);
    toast('Drag to move · pull the corners to resize · top circle rotates · double-click to type', 4000);
  }
  selectOverlay(o) {
    if (this.selected) { this.selected = null; this.transform.detach(); this.renderCast(); }
    this.selOverlay = o; this.ovEditor.select(o); this.renderInspector(); this.timeline.render();
  }
  removeOverlay(o) {
    this.data.overlays = this.data.overlays.filter(x => x !== o);
    if (this.selOverlay === o) { this.selOverlay = null; this.ovEditor.select(null); }
    this.renderInspector(); this.renderClips(); this.dirty();
  }
  syncOverlayInspector() {
    const o = this.selOverlay; if (!o) return;
    const ta = document.getElementById('ovText'); if (ta && document.activeElement !== ta) ta.value = o.text;
    const r = document.getElementById('ovRot'); if (r && document.activeElement !== r) r.value = Math.round(o.rot || 0);
  }
  renderOverlayInspector(box) {
    const o = this.selOverlay, set = (k, rerender) => v => { o[k] = v; this.dirty(); if (rerender) this.renderInspector(); };
    const sel = (label, opts, val, on) => { const se = el('select', { onchange: e => on(e.target.value) }, ...Object.entries(opts).map(([k, v]) => el('option', { value: k }, v))); se.value = val; return el('label', {}, label, se); };
    const rng = (label, val, min, max, step, on) => el('label', {}, label, el('input', { type: 'range', min, max, step, value: val, oninput: e => on(+e.target.value) }));
    const col = (label, val, on, clear) => el('label.row', {}, label, el('input', { type: 'color', value: val || '#ffffff', oninput: e => on(e.target.value) }), clear ? el('button.small.ghost', { onclick: () => { on(''); this.renderInspector(); } }, 'none') : null);
    const bubble = ['speech', 'thought', 'shout'].includes(o.shape);
    box.append(
      el('h3', {}, '📝 ', (OVERLAY_PRESETS[o.type] || {}).label || 'Text & shape'),
      el('p.hint', {}, 'Drag it in the picture · pull the corner handles to resize (Shift keeps the shape) · top circle rotates · double-click (or Enter) to type right in it.'),
      el('label', {}, 'Text', el('textarea', { id: 'ovText', rows: 3, value: o.text, placeholder: 'Type here…', oninput: e => { o.text = e.target.value; this.dirty(); } })),
      el('div.grid2', {},
        sel('Font', OVERLAY_FONTS, o.font, set('font')),
        rng('Text size', o.size, 0.02, 0.22, 0.005, set('size')),
        col('Text color', o.color, set('color')),
        el('label', {}, 'Align', (() => { const s = el('select', { onchange: e => set('align')(e.target.value) }, el('option', { value: 'left' }, 'Left'), el('option', { value: 'center' }, 'Center'), el('option', { value: 'right' }, 'Right')); s.value = o.align || 'center'; return s; })()),
      ),
      el('label.row', {}, el('input', { type: 'checkbox', checked: !!o.bold, onchange: e => set('bold')(e.target.checked) }), 'Bold'),
      el('label.row', {}, el('input', { type: 'checkbox', checked: !!o.textStroke, onchange: e => set('textStroke')(e.target.checked) }), 'Outline around the letters'),
      el('h4', {}, 'Shape'),
      sel('Background shape', OVERLAY_SHAPES, o.shape || 'none', set('shape', true)),
      el('div.grid2', {},
        col('Fill', o.fill, set('fill'), true),
        col('Outline', o.stroke, set('stroke'), true),
        rng('Outline thickness', o.strokeW ?? 4, 0, 16, 0.5, set('strokeW')),
        rng('See-through', 1 - (o.opacity ?? 1), 0, 0.9, 0.05, v => { o.opacity = 1 - v; this.dirty(); }),
      ),
      bubble ? rng('Bubble tail position', o.tail ?? 0.2, 0, 1, 0.01, set('tail')) : null,
      el('label', {}, 'Turn (°)', el('input', { id: 'ovRot', type: 'number', step: '5', value: Math.round(o.rot || 0), onchange: e => set('rot')(+e.target.value || 0) })),
      el('h4', {}, 'When'),
      el('div.grid2', {},
        el('label', {}, 'Appears at (s)', el('input', { type: 'number', min: '0', step: '0.1', value: o.start, onchange: e => { o.start = Math.max(0, +e.target.value || 0); this.dirty(); this.renderClips(); } })),
        el('label', {}, 'Disappears at (s)', el('input', { type: 'number', min: '0', step: '0.1', value: o.end, placeholder: 'never', onchange: e => { o.end = e.target.value === '' ? '' : +e.target.value; this.dirty(); this.renderClips(); } })),
      ),
      sel('Animation', OVERLAY_ANIMS, o.anim || 'none', set('anim')),
      el('div.btnrow', {},
        el('button.small', { onclick: () => { const i = this.data.overlays.indexOf(o); if (i < this.data.overlays.length - 1) { this.data.overlays.splice(i, 1); this.data.overlays.splice(i + 1, 0, o); this.dirty(); } } }, '⬆ Bring forward'),
        el('button.small', { onclick: () => { const i = this.data.overlays.indexOf(o); if (i > 0) { this.data.overlays.splice(i, 1); this.data.overlays.splice(i - 1, 0, o); this.dirty(); } } }, '⬇ Send back'),
        el('button.small', { onclick: () => { const c = { ...structuredClone(o), id: 'ov' + Date.now().toString(36), x: o.x + 0.03, y: o.y + 0.03 }; this.data.overlays.push(c); this.selectOverlay(c); this.dirty(); this.renderClips(); } }, '⧉ Copy'),
        el('button.small', { onclick: () => this.removeOverlay(o) }, '🗑 Delete'),
      ),
    );
  }

  // ================= 3D clay text & quick clay shapes =================
  async addClayText() {
    const text = el('textarea', { rows: 2, placeholder: 'e.g. WOW!' });
    const color = el('input', { type: 'color', value: '#ff7a1a' });
    const font = el('select', {}, ...Object.entries(CM.FONTS3D).map(([k, v]) => el('option', { value: k }, v)));
    modal(el('div', {}, el('h3', {}, '🧱 3D clay text'),
      el('p.hint', {}, 'Puffy clay letters that stand in the scene. Move, turn and resize them like any character; change the words later in its panel.'),
      el('label', {}, 'Words', text), el('div.grid2', {}, el('label', {}, 'Clay color', color), el('label', {}, 'Letter style', font)),
      el('div.btnrow', {}, el('button.primary', { onclick: async () => {
        const t = text.value.trim(); if (!t) return toast('Type some words first.');
        closeModal(); await this.makeQuickObject('text3d', { text: t, shapeColor: color.value, font3d: font.value, depth3d: 0.28 }, t.split('\n')[0].slice(0, 24), 'Clay text');
      } }, 'Add to scene'))));
    setTimeout(() => text.focus(), 50);
  }
  async addClayShape(shape) {
    const colors = ['#ff7a1a', '#a6d82b', '#34d3dd', '#ff5fb4', '#ffc21a', '#b28dff'];
    await this.makeQuickObject('shape', { shape, shapeColor: colors[Math.floor(Math.random() * colors.length)], lumpy: 0.5 }, 'Clay ' + CM.SHAPES[shape].toLowerCase(), 'Shapes');
  }
  async makeQuickObject(kind, settings, name, category) {
    const st = { ...CM.DEFAULT_SETTINGS, ...settings };
    if (kind === 'text3d') await CM.loadFont(st.font3d);
    const rec = { id: DB.uid(), name, category, kind, settings: st, srcBlob: null, srcSize: 0, edits: null, created: Date.now(), updated: Date.now(), thumb: CM.quickThumb(kind, st) };
    await DB.put('objects', rec);
    await this.app.objectsChanged();
    await this.addInstance(rec.id);
  }
  async updateQuickObject(inst, changes) {
    const rec = { ...inst.rec, settings: { ...inst.rec.settings, ...changes }, updated: Date.now() };
    if (rec.kind === 'text3d' && changes.text != null) rec.name = String(changes.text).split('\n')[0].slice(0, 24) || rec.name;
    rec.thumb = CM.quickThumb(rec.kind, { ...CM.DEFAULT_SETTINGS, ...rec.settings });
    await DB.put('objects', rec);
    await this.app.objectsChanged(rec.id);
    this.renderCast();
  }

  setBigView(on, auto) {
    this.bigView = !!on; this.autoBig = on && auto;
    $('#tab-scene').classList.toggle('big-view', this.bigView);
    $('#vbBig').textContent = this.bigView ? '⊟ Show panels' : '⛶ Big view';
    $('#vbBig').classList.toggle('active', this.bigView);
    requestAnimationFrame(() => this.fitView());
  }
  toggleFullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    const v = this.view;
    (v.requestFullscreen || v.webkitRequestFullscreen || (() => Promise.reject())).call(v).catch(() => this.setBigView(true));
  }

  // ================= camera shots (blocks on camera lines) =================
  currentView() { return { pos: this.camera.position.toArray(), tgt: this.orbit.target.toArray(), fov: this.camera.fov }; }
  headOf(uid) {
    const i = this.instances.find(x => x.d.uid === uid); if (!i) return null;
    const p = new THREE.Vector3(); i.motion.getWorldPosition(p);
    p.y += i.info.height * i.root.scale.y * 0.75;
    return p;
  }
  // kind: one of SHOT_TYPES. Goes on the given line (or the top line) at the given time (or the playhead).
  addShot(kind, line, start) {
    const d = this.data;
    if (line == null) line = d.shots.some(s => s.line === 0) ? Math.min(d.camLines - 1, 1) : 0;
    const target = (kind === 'closeup' || kind === 'follow') ? (this.selected || this.instances[0])?.d.uid : '';
    if ((kind === 'closeup' || kind === 'follow') && !target) { toast('Add a character first — this shot follows one.'); return null; }
    const sh = newShot(kind, line, start ?? this.t, this.currentView(), target);
    // the first shot on Camera 1 runs to the end of the scene (it's usually the main view)
    if (line === 0 && !d.shots.some(s => s.line === 0)) { if (start == null || sh.start < 1) sh.start = 0; sh.len = Math.max(2, d.duration - sh.start); }
    d.shots.push(sh);
    this.selShot = sh; this.camUser = false;
    this.renderClips(); this.dirty();
    toast(`${SHOT_TYPES[kind].icon} ${SHOT_TYPES[kind].label} added on Camera ${line + 1}. Drag it to move, pull its edges to change how long it runs.`, 4500);
    return sh;
  }
  removeShot(sh) { this.data.shots = this.data.shots.filter(x => x !== sh); if (this.selShot === sh) this.selShot = null; this.renderClips(); this.dirty(); }
  applyShots(t) {
    const p = cameraAt(this.data.shots, t, uid => this.headOf(uid));
    if (!p) return false;
    this.camera.position.copy(p.pos); this.orbit.target.copy(p.tgt);
    if (Math.abs(this.camera.fov - p.fov) > 0.01) { this.camera.fov = p.fov; this.camera.updateProjectionMatrix(); }
    this.camera.lookAt(p.tgt);
    return true;
  }

  // ================= timeline helpers =================
  async loadParts() { this.parts.eyes = await partsOf('eyes'); this.parts.mouth = await partsOf('mouth'); if (this.selected) this.renderInspector(); }
  seek(t) {
    if (this.playing) this.stop();
    this.t = Math.max(0, Math.min(t, Math.max(this.data.duration, 600)));
    this.camUser = false;
    $('#scrub').value = this.t;
  }
  clipRate(c) { const inst = this.instances.find(i => i.d.uid === c.who); return FX_RATE[inst?.d.voiceFx] || 1; }
  clipLength(c) {
    if (c.kind === 'text') return textTimeline(c.text, c.speed ?? 1).length;
    return this.clipBufLen(c) / this.clipRate(c);
  }
  // seconds of the recording this clip uses (after trimming)
  clipBufLen(c) {
    const b = this.buffers.get(c.audioId);
    const full = b ? b.duration : (c.length ?? 2);
    return Math.max(0.02, Math.min(c.length ?? full, full - (c.offset || 0)));
  }
  track(who) { return this.data.tracks[who || ''] || { mute: false, solo: false, vol: 1 }; }
  setTrack(who, patch) { this.data.tracks[who || ''] = { ...this.track(who), ...patch }; this.dirty(); }
  trackAudible(who) {
    const anySolo = Object.values(this.data.tracks).some(t => t.solo);
    const tr = this.track(who);
    return !tr.mute && (!anySolo || tr.solo);
  }
  // schedule one clip into an audio graph (live playback or the WAV mixdown)
  scheduleClip(ac, c, from, now, dest, syncInput) {
    const buf = this.buffers.get(c.audioId); if (!buf) return null;
    const inst = this.instances.find(i => i.d.uid === c.who);
    const fx = inst?.d.voiceFx || 'none', rate = FX_RATE[fx] || 1;
    const off = c.offset || 0, len = this.clipBufLen(c), tl = len / rate;
    if (c.start + tl <= from || !this.trackAudible(c.who)) return null;
    const skip = Math.max(0, from - c.start);
    const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
    const g = ac.createGain();
    const vol = (c.vol ?? 1) * (this.track(c.who).vol ?? 1);
    const t0 = now + (c.start - from), when = now + Math.max(0, c.start - from);
    const fi = Math.min(c.fadeIn || 0, tl / 2), fo = Math.min(c.fadeOut || 0, tl / 2);
    const at = (lt) => vol * Math.min(1, fi > 0 ? lt / fi : 1, fo > 0 ? (tl - lt) / fo : 1);
    g.gain.setValueAtTime(Math.max(0, at(skip)), when);
    if (fi > skip) g.gain.linearRampToValueAtTime(vol, t0 + fi);
    if (fo > 0) { const fs = t0 + tl - fo; if (fs > when) g.gain.setValueAtTime(vol, fs); g.gain.linearRampToValueAtTime(0, t0 + tl); }
    const chain = makeFx(ac, fx);
    src.connect(g); g.connect(chain.input); chain.output.connect(dest);
    const mouth = c.mouth || 'talk';
    if (syncInput && mouth !== 'none') {
      if (mouth === 'sing') {
        // follow only the singing voice: cut drums/bass and cymbals before the lip sync listens
        const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220; hp.Q.value = 0.8;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; lp.Q.value = 0.8;
        const pk = ac.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1200; pk.gain.value = 6; pk.Q.value = 0.7;
        chain.output.connect(hp); hp.connect(lp); lp.connect(pk); pk.connect(syncInput);
      } else chain.output.connect(syncInput);
    }
    src.start(when, off + skip * rate, Math.max(0.01, len - skip * rate));
    src.onended = () => chain.stop();
    return src;
  }
  // ---- clip editing (used by the timeline) ----
  splitClip(c, t) {
    if (c.kind === 'text') { toast('Typed lines can’t be split — make two lines instead.'); return null; }
    const rate = this.clipRate(c), local = (t - c.start) * rate, len = this.clipBufLen(c);
    if (local <= 0.03 || local >= len - 0.03) return null;
    const right = { ...structuredClone(c), id: DB.uid(), start: +t.toFixed(3), offset: (c.offset || 0) + local, length: len - local, fadeIn: 0, name: c.name };
    c.length = local; c.fadeOut = 0;
    if (c.words) { right.words = ''; }
    this.data.clips.push(right);
    this.tlCache.delete(c.id);
    return right;
  }
  async reverseClip(c) {
    const buf = await this.getBuffer(c.audioId); if (!buf) return;
    const ac = this.ensureAudio(), out = ac.createBuffer(1, buf.length, buf.sampleRate), src = buf.getChannelData(0), dst = out.getChannelData(0);
    for (let i = 0; i < src.length; i++) dst[i] = src[src.length - 1 - i];
    const id = DB.uid();
    await DB.put('audio', { id, blob: wavBlob(out), name: (c.name || 'clip') + ' (reversed)' });
    this.buffers.set(id, out);
    const len = this.clipBufLen(c);
    c.offset = buf.duration - ((c.offset || 0) + len); c.length = len; c.audioId = id; c.name = (c.name || 'clip') + ' ↺';
    this.tlCache.delete(c.id);
  }
  async normalizeClip(c) {
    const buf = await this.getBuffer(c.audioId); if (!buf) return;
    const d = buf.getChannelData(0), a = Math.floor((c.offset || 0) * buf.sampleRate), b = Math.min(d.length, a + Math.floor(this.clipBufLen(c) * buf.sampleRate));
    let peak = 0; for (let i = a; i < b; i++) peak = Math.max(peak, Math.abs(d[i]));
    c.vol = peak > 0 ? Math.min(4, 0.95 / peak) : 1;
  }
  async exportMix() {
    if (!this.data.clips.some(c => c.audioId)) { toast('There is no audio on the timeline yet.'); return; }
    toast('Mixing the soundtrack…');
    for (const c of this.data.clips) if (c.audioId) await this.getBuffer(c.audioId).catch(() => null);
    const end = Math.max(this.data.duration, ...this.data.clips.map(c => c.start + this.clipLength(c)));
    const sr = 44100, oc = new OfflineAudioContext(1, Math.ceil(sr * (end + 0.2)), sr);
    for (const c of this.data.clips) if (c.kind !== 'text') this.scheduleClip(oc, c, 0, 0, oc.destination, null);
    const out = await oc.startRendering();
    download(wavBlob(out), (this.data.name || 'frame-freak').replace(/[^\w-]+/g, '-') + '-soundtrack.wav');
  }
  fitDuration(c) {
    const end = c.start + this.clipLength(c);
    if (end > this.data.duration) { this.data.duration = Math.ceil(end + 0.5); $('#duration').value = this.data.duration; $('#scrub').max = this.data.duration; }
  }
  removeClip(c) {
    this.data.clips = this.data.clips.filter(x => x !== c);
    if (c.audioId && !this.data.clips.some(x => x.audioId === c.audioId)) DB.del('audio', c.audioId);
    this.renderClips(); this.dirty();
  }
  pickAudioFile(who) {
    const inp = el('input', { type: 'file', accept: 'audio/*', onchange: e => { const f = e.target.files[0]; if (f) this.addAudio(f, f.name.replace(/\.[^.]+$/, ''), who, +this.t.toFixed(2)); } });
    inp.click();
  }
  addTextLine() {
    const who = el('select', {}, ...this.instances.map(i => el('option', { value: i.d.uid }, i.d.name)));
    if (this.selected) who.value = this.selected.d.uid;
    const text = el('input', { placeholder: 'e.g. Hello! Want to see a magic trick?' });
    const speed = el('input', { type: 'range', min: '0.4', max: '2', step: '0.05', value: '1' });
    modal(el('div', {}, el('h3', {}, '💬 Typed line'),
      el('p.hint', {}, 'The mouth acts out these words letter by letter at the playhead — no recording needed. Turn on Subtitles under Video export to show them in your movie.'),
      el('label', {}, 'Who says it', who), el('label', {}, 'Words', text), el('label', {}, 'Talking speed', speed),
      el('div.btnrow', {}, el('button.primary', { onclick: () => {
        if (!text.value.trim()) return toast('Type some words first.');
        const c = { id: DB.uid(), kind: 'text', text: text.value.trim(), who: who.value, start: +this.t.toFixed(2), speed: +speed.value, name: 'line' };
        this.data.clips.push(c); this.fitDuration(c); closeModal(); this.timeline.selectOnly(c); this.renderClips(); this.dirty();
      } }, 'Add line'))));
    setTimeout(() => text.focus(), 50);
  }
  // timeline of mouth shapes for a clip that has typed words
  clipTimeline(c) {
    const words = c.kind === 'text' ? c.text : c.words;
    if (!words) return null;
    const key = (c.kind || 'a') + '|' + words + '|' + (c.speed ?? 1) + '|' + c.audioId;
    const hit = this.tlCache.get(c.id);
    if (hit && hit.key === key) return hit.tl;
    let tl = null;
    if (c.kind === 'text') tl = textTimeline(words, c.speed ?? 1);
    else {
      const buf = this.buffers.get(c.audioId);
      if (!buf) { this.getBuffer(c.audioId).catch(() => {}); return null; }
      let vf;
      if (c.mouth === 'sing') { vf = this.vocalMask(c); if (!vf) return null; }
      else { vf = this.vfCache.get(c.audioId); if (!vf) { vf = voicedFrames(buf); this.vfCache.set(c.audioId, vf); } }
      tl = alignedTimeline(words, vf);
    }
    this.tlCache.set(c.id, { key, tl });
    return tl;
  }
  // 🎤 Sings along: find where the singing is in the song (once per recording)
  vocalMask(c) {
    const hit = this.vocalCache.get(c.audioId);
    if (hit && hit.done) return hit.vf;
    if (!hit) {
      const job = { done: false, vf: null };
      this.vocalCache.set(c.audioId, job);
      this.getBuffer(c.audioId).then(buf => {
        if (!buf) return;
        toast('Listening for the singing in “' + (c.name || 'the song') + '”…', 2500);
        return vocalFrames(buf).then(vf => { job.vf = vf; job.done = true; for (const k of this.data.clips) if (k.audioId === c.audioId) this.tlCache.delete(k.id); });
      }).catch(e => { console.error(e); job.done = true; });
    }
    return null;
  }
  // true/false while a sung clip plays for this character; null when no sung clip is playing
  singingNow(inst, t) {
    let anySing = false;
    for (const c of this.data.clips) {
      if (c.who !== inst.d.uid || c.kind === 'text') continue;
      const rate = this.clipRate(c), off = c.offset || 0, local = (t - c.start) * rate + off;
      if (local < off || local > off + this.clipBufLen(c)) continue;
      if (c.mouth !== 'sing') return null; // a talking clip is playing: no gate
      anySing = true;
      const vf = this.vocalMask(c);
      if (vf && vf.on[Math.floor(local / vf.hop)]) return true;
    }
    return anySing ? false : null;
  }

  // mouth shape from typed words / text lines at time t (or null)
  textVoice(inst, t, live) {
    for (const c of this.data.clips) {
      if (c.who !== inst.d.uid || c.mouth === 'none') continue;
      const tl = this.clipTimeline(c); if (!tl) continue;
      const rate = c.kind === 'text' ? 1 : this.clipRate(c);
      const off = c.kind === 'text' ? 0 : (c.offset || 0);
      const local = (t - c.start) * rate + off;
      if (local < off || local > (c.kind === 'text' ? tl.length : off + this.clipBufLen(c))) continue;
      const v = tl.at(local);
      if (c.kind === 'text') return { viseme: v, amt: v === 'rest' ? 0 : 0.8, level: v === 'rest' ? 0 : 0.45 };
      const open = live ? live.open : tl.openAt(local);
      return { viseme: v, amt: Math.max(open, v === 'rest' || v === 'mbp' ? 0 : 0.35), level: live ? live.level : open * 0.6 };
    }
    return null;
  }
  subtitleAt(t) {
    for (const c of this.data.clips) {
      const words = c.kind === 'text' ? c.text : c.words; if (!words) continue;
      if (t >= c.start && t <= c.start + this.clipLength(c) + 0.3) return words;
    }
    return '';
  }

  // ================= playback & audio =================
  ensureAudio() {
    if (this.ac) return this.ac;
    const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
    this.master = ac.createGain(); this.master.connect(ac.destination);
    this.recDest = ac.createMediaStreamDestination();
    this.master.connect(this.recDest);
    return ac;
  }
  syncFor(inst) { if (!inst.sync) inst.sync = new LipSync(this.ensureAudio()); return inst.sync; }

  async getBuffer(audioId) {
    if (this.buffers.has(audioId)) return this.buffers.get(audioId);
    const rec = await DB.get('audio', audioId);
    if (!rec) return null;
    const buf = await this.ensureAudio().decodeAudioData(await rec.blob.arrayBuffer());
    this.buffers.set(audioId, buf);
    return buf;
  }

  async play(from = 0) {
    const ac = this.ensureAudio();
    this.t = from; this.playT0 = from; this.playC0 = ac.currentTime + 0.06;
    if (ac.state !== 'running') await ac.resume();
    this.stopAudio();
    if (!this.playing) this.camRest = { pos: this.camera.position.clone(), tgt: this.orbit.target.clone() };
    for (const c of this.data.clips) if (c.audioId) { await this.getBuffer(c.audioId).catch(() => null); if (c.mouth === 'sing') this.vocalMask(c); this.clipTimeline(c); }
    const now = ac.currentTime + 0.06;
    this.playT0 = from; this.playC0 = now; this.t = from;
    for (const c of this.data.clips) {
      if (c.kind === 'text') continue;
      const inst = this.instances.find(i => i.d.uid === c.who);
      const src = this.scheduleClip(ac, c, from, now, this.master, inst ? this.syncFor(inst).input : null);
      if (src) this.nodes.push(src);
    }
    this.playing = true;
    if ($('#vbAuto').checked && !this.bigView && !document.fullscreenElement) this.setBigView(true, true);
    $('#vbPlay').textContent = '■';
    if (this.data.camMove !== 'none' || this.data.shots.length) this.orbit.enabled = false;
    $('#playBtn').textContent = '■ Stop';
  }

  stop() {
    this.stopAudio();
    if (!this.playing) return;
    this.playing = false;
    this.orbit.enabled = true;
    if (this.camRest && !this.data.shots.length) { this.camera.position.copy(this.camRest.pos); this.orbit.target.copy(this.camRest.tgt); }
    this.camRest = null;
    for (const i of this.instances) i.jit = null;
    $('#playBtn').textContent = '▶ Play';
    $('#vbPlay').textContent = '▶';
    if (this.autoBig) this.setBigView(false);
    if (this.recorder) this.finishTake();
    if (this.voRec) this.finishVoiceOver();
  }
  stopAudio() { for (const n of this.nodes) { try { n.stop(); } catch (e) { /* already stopped */ } } this.nodes = []; }

  async toggleMic() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(t => t.stop());
      this.micSrc.disconnect(); this.micStream = null; this.micSync = null;
      if (this.micFx) { this.micFx.stop(); this.micFx = null; this.micFxKey = null; }
      $('#micBtn').textContent = '🎤 Mic off'; $('#micBtn').classList.remove('on'); $('#micMeter').style.width = '0';
      return false;
    }
    if (!navigator.mediaDevices?.getUserMedia) { toast('The microphone only works when this page is opened over https (or from localhost).'); return false; }
    try {
      const ac = this.ensureAudio(); await ac.resume();
      this.micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      this.micSrc = ac.createMediaStreamSource(this.micStream);
      this.micSync = new LipSync(ac);
      this.micSrc.connect(this.micSync.input);
      this.rebuildMicFx(true);
      if (!this.liveWho) this.liveWho = (this.selected || this.instances[0])?.d.uid || '';
      $('#micBtn').textContent = '🎤 Mic on'; $('#micBtn').classList.add('on');
      this.renderCast();
      toast('Mic is on — talk and watch the mouth move! Press 1–9 to switch characters.');
      return true;
    } catch (e) { console.error(e); toast('Could not use the microphone. Check your browser permission.'); return false; }
  }

  // live mic -> (voice effect of whoever is talking) -> recording (+ headphones if "Hear me" is on)
  rebuildMicFx(force) {
    if (!this.micSrc) return;
    const inst = this.instances.find(i => i.d.uid === this.liveWho);
    const fx = inst?.d.voiceFx || 'none';
    const hear = $('#hearMe').checked;
    const key = fx + '|' + hear;
    if (!force && key === this.micFxKey) return;
    if (this.micFx) { this.micFx.stop(); try { this.micFx.output.disconnect(); } catch (e) { /* */ } }
    try { this.micSrc.disconnect(this.recDest); } catch (e) { /* not connected */ }
    this.micFx = makeFx(this.ac, fx);
    this.micSrc.connect(this.micFx.input);
    this.micFx.output.connect(this.recDest);
    if (hear) this.micFx.output.connect(this.ac.destination);
    this.micFxKey = key;
  }

  // ---------- branded recording: logo bug, title card and end card ----------
  drawComposite() {
    const c = this.renderer.domElement, rc = this.rc, g = this.rcx;
    if (rc.width !== c.width || rc.height !== c.height) { rc.width = c.width; rc.height = c.height; }
    const W = rc.width, H = rc.height, logo = this.logoImg, hasLogo = logo && logo.complete && logo.naturalWidth;
    if (this.card) {
      const k = Math.min(1, (performance.now() - this.card.t0) / 700);
      const bounce = 1 + Math.sin(k * Math.PI) * 0.08;
      const gr = g.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H / 2, Math.max(W, H) * 0.7);
      gr.addColorStop(0, '#4a1d7a'); gr.addColorStop(0.6, '#1d0b36'); gr.addColorStop(1, '#0d0518');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const lh = H * 0.62 * k * bounce;
      if (hasLogo) { const lw = lh * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, (W - lw) / 2, H * 0.06 + (H * 0.62 - lh) / 2, lw, lh); }
      g.textAlign = 'center'; g.lineJoin = 'round';
      const text = this.card.type === 'title' ? (this.data.name || '') : 'Made with Frame Freak';
      const fs = Math.round(H * (hasLogo ? 0.085 : 0.13));
      g.font = `${fs}px Bangers, Impact, sans-serif`;
      g.globalAlpha = k;
      const y = hasLogo ? H * 0.86 : H * 0.55;
      g.lineWidth = fs * 0.14; g.strokeStyle = '#1a0726'; g.strokeText(text, W / 2, y);
      g.fillStyle = this.card.type === 'title' ? '#ffc21a' : '#a6d82b'; g.fillText(text, W / 2, y);
      g.globalAlpha = 1;
      return;
    }
    g.drawImage(c, 0, 0);
    drawOverlays(g, W, H, this.data.overlays, this.t);
    if (this.data.subtitles && this.subText) {
      const fs = Math.round(H * 0.055); g.font = `800 ${fs}px Nunito, sans-serif`; g.textAlign = 'center';
      const lines = []; let cur = '';
      for (const w of this.subText.split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > W * 0.8 && cur) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur);
      lines.forEach((ln, i) => {
        const y = H - H * 0.07 - (lines.length - 1 - i) * fs * 1.25;
        g.lineWidth = fs * 0.22; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(ln, W / 2, y);
        g.fillStyle = '#fff'; g.fillText(ln, W / 2, y);
      });
    }
    if (this.data.brandLogo !== false && hasLogo) {
      const lw = W * 0.13, lh = lw * logo.naturalHeight / logo.naturalWidth;
      g.globalAlpha = 0.92; g.drawImage(logo, W - lw - W * 0.015, H - lh - W * 0.015, lw, lh); g.globalAlpha = 1;
    }
  }

  countdown(n = 3) {
    const box = $('#countdown');
    return new Promise(res => {
      box.classList.remove('hidden');
      const tick = () => { if (n === 0) { box.classList.add('hidden'); res(); return; } box.textContent = n--; setTimeout(tick, 750); };
      tick();
    });
  }

  pickMime(kind) {
    const opts = kind === 'video' ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'] : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    return opts.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }

  async recordVideo() {
    if (this.recorder) { this.stop(); return; }
    if (this.voRec) return;
    if (!window.MediaRecorder || !this.renderer.domElement.captureStream) { toast('This browser cannot record video. Try Chrome or Edge.'); return; }
    this.stop();
    this.ensureAudio(); await this.ac.resume();
    this.wasSelected = this.selected; this.transform.detach(); this.setPlace(null);
    await this.countdown();
    const SIZES = { yt1080: [1920, 1080], yt720: [1280, 720], shorts: [1080, 1920], square: [1080, 1080] };
    const size = SIZES[this.data.exportSize];
    if (size) {
      this.fixedSize = size;
      this.renderer.setPixelRatio(1); this.renderer.setSize(size[0], size[1], false);
      this.camera.aspect = size[0] / size[1]; this.camera.updateProjectionMatrix();
      this.renderer.domElement.classList.add('fixed-size');
    }
    if (!this.rc) { this.rc = document.createElement('canvas'); this.rcx = this.rc.getContext('2d'); }
    this.compositing = true; this.drawComposite();
    const stream = this.rc.captureStream(30);
    this.recDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const mime = this.pickMime('video');
    const px = this.rc.width * this.rc.height;
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: px > 1.5e6 ? 12_000_000 : 8_000_000 } : {});
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => this.showTake(new Blob(chunks, { type: rec.mimeType || 'video/webm' }));
    rec.start(250);
    this.recorder = rec;
    $('#recBadge').classList.remove('hidden'); $('#recBtn').classList.add('on'); $('#recBtn').textContent = '■ Stop recording';
    if (this.data.titleCard !== false) {
      this.card = { type: 'title', t0: performance.now() };
      await new Promise(r => setTimeout(r, 2200));
      this.card = null;
      if (this.recorder !== rec) return;
    }
    await this.play(0);
  }

  finishTake() {
    const rec = this.recorder; if (!rec || this.ending) return;
    this.ending = true;
    this.stop();
    const done = () => {
      this.recorder = null; this.ending = false; this.card = null; this.compositing = false;
      try { rec.stop(); } catch (e) { /* ignore */ }
      if (this.fixedSize) { this.fixedSize = null; this.renderer.domElement.classList.remove('fixed-size'); this.fitView(); }
      $('#recBadge').classList.add('hidden'); $('#recBtn').classList.remove('on'); $('#recBtn').textContent = '● Record video';
      if (this.wasSelected) this.select(this.wasSelected);
    };
    if (this.data.endCard !== false) { this.card = { type: 'end', t0: performance.now() }; setTimeout(done, 2200); } else done();
  }

  showTake(blob) {
    const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
    const name = (this.data.name || 'frame-freak').replace(/[^\w-]+/g, '-') + '.' + ext;
    const url = URL.createObjectURL(blob);
    const native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    const shorts = this.data.exportSize === 'shorts';
    this.lastTake = { blob, name };
    const title = el('input', { value: ((this.data.name || 'My Frame Freak movie') + (shorts ? ' #Shorts' : '')).slice(0, 100), maxLength: 100 });
    const desc = el('textarea', { rows: 4 }, `${this.data.name || 'My clay movie'} — a claymation made with Frame Freak.\n\n#claymation #stopmotion #animation${shorts ? ' #shorts' : ''}`);
    const tags = el('input', { value: 'claymation, stop motion, animation, Frame Freak' });
    const privacy = el('select', {}, el('option', { value: 'private' }, '🔒 Private (only you)'), el('option', { value: 'unlisted' }, '🔗 Unlisted (anyone with the link)'), el('option', { value: 'public' }, '🌍 Public'));
    const kids = el('select', {}, el('option', { value: '' }, '— choose —'), el('option', { value: 'yes' }, 'Yes, it’s made for kids'), el('option', { value: 'no' }, 'No, it’s not made for kids'));
    const status = el('div.yt-status');
    const bar = el('div.yt-progress.hidden', {}, el('div'));
    const copy = (node, what) => el('button.small', { onclick: async () => { try { await navigator.clipboard.writeText(node.value); toast(what + ' copied.'); } catch (e) { node.select(); toast('Select it and copy (Ctrl+C).'); } } }, '📋');
    const postBtn = el('button.yt', {}, '📤 Post to YouTube');
    const direct = YT.canUploadHere() && !native;
    const setStatus = (html) => { status.innerHTML = ''; status.append(...[].concat(html)); };
    const refreshAccount = async () => {
      if (!direct) { setStatus(el('p.hint', {}, native || location.protocol !== 'https:' ? 'Direct posting works in the web version of Frame Freak (Google only allows sign-in there). Here, ▶ Open YouTube saves the video and opens YouTube’s upload page.' : '')); return; }
      if (!YT.clientId()) { setStatus([el('p.hint', {}, 'To post straight to YouTube, connect Frame Freak to Google once. '), el('button.small', { onclick: () => this.youtubeSetup(() => refreshAccount()) }, '⚙ Set up YouTube')]); return; }
      if (!YT.signedIn()) { setStatus(el('p.hint', {}, 'You’ll be asked to sign in with Google when you press Post.')); return; }
      try {
        const ch = await YT.myChannel();
        setStatus([ch ? el('span.yt-ch', {}, ch.thumb ? el('img', { src: ch.thumb, alt: '' }) : null, 'Posting to ', el('b', {}, ch.title)) : el('span', {}, 'Signed in.'),
          el('button.small.ghost', { onclick: async () => { await YT.signIn(true).catch(e => toast(e.message)); refreshAccount(); } }, 'Switch account'),
          el('button.small.ghost', { onclick: () => { YT.signOut(); refreshAccount(); } }, 'Sign out')]);
      } catch (e) { setStatus(el('p.hint', {}, e.message)); }
    };
    postBtn.onclick = async () => {
      if (!direct) { download(blob, name); if (!native) window.open('https://www.youtube.com/upload', '_blank', 'noopener'); toast(native ? 'Pick YouTube in the share list to post it.' : 'Video saved — on the YouTube page, choose the file you just saved.', 6000); return; }
      if (!YT.clientId()) { this.youtubeSetup(() => refreshAccount()); return; }
      if (!title.value.trim()) return toast('Give the video a title.');
      if (!kids.value) { kids.focus(); return toast('YouTube needs to know: is it made for kids?'); }
      postBtn.disabled = true;
      try {
        await YT.signIn(false);
        await refreshAccount();
        bar.classList.remove('hidden'); bar.firstChild.style.width = '0%';
        postBtn.textContent = 'Uploading…';
        const res = await YT.uploadVideo(blob, {
          title: title.value.trim(), description: desc.value, privacy: privacy.value, madeForKids: kids.value === 'yes',
          tags: tags.value.split(',').map(t => t.trim()).filter(Boolean).slice(0, 30),
        }, p => { bar.firstChild.style.width = Math.round(p * 100) + '%'; postBtn.textContent = `Uploading… ${Math.round(p * 100)}%`; });
        bar.classList.add('hidden');
        postBtn.textContent = '✅ Posted!';
        setStatus([el('p', {}, '🎉 It’s on YouTube! ', el('a', { href: res.url, target: '_blank', rel: 'noopener' }, res.url)),
          el('p.hint', {}, res.privacy === 'private' && privacy.value !== 'private'
            ? 'YouTube kept it Private for now (new apps start that way). Open it in YouTube Studio and switch it to ' + (privacy.value === 'public' ? 'Public' : 'Unlisted') + '. YouTube may take a few minutes to finish processing.'
            : 'YouTube may take a few minutes to finish processing it.'),
          el('a.btn.small', { href: res.studio, target: '_blank', rel: 'noopener' }, 'Open in YouTube Studio')]);
      } catch (e) {
        bar.classList.add('hidden'); postBtn.disabled = false; postBtn.textContent = '📤 Try posting again';
        setStatus(el('p.yt-err', {}, '⚠ ' + e.message));
      }
    };
    modal(el('div', {},
      el('h3', {}, '🎬 Your Frame Freak movie'),
      el('video', { src: url, controls: true, autoplay: true }),
      el('div.btnrow', {}, el('button.primary', { onclick: () => download(blob, name) }, native ? '⬇ Save or share video' : '⬇ Download video')),
      el('div.yt-box', {},
        el('h4', {}, el('span.yt-logo', {}, '▶'), ' Post to YouTube'),
        el('label', {}, 'Title', el('div.row', {}, title, copy(title, 'Title'))),
        el('label', {}, 'Description', desc),
        el('label', {}, 'Tags (separate with commas)', tags),
        el('div.grid2', {}, el('label', {}, 'Who can watch', privacy), el('label', {}, 'Made for kids? (required)', kids)),
        el('div.btnrow', {}, postBtn, direct ? null : el('button.small', { onclick: () => { download(blob, name); window.open('https://www.youtube.com/upload', '_blank', 'noopener'); } }, '▶ Open YouTube')),
        bar, status,
        el('p.hint', {}, (ext === 'webm' ? 'WebM file — YouTube accepts it. ' : 'MP4 file. ') +
          (shorts ? 'Tall videos up to 3 minutes become YouTube Shorts.' : 'Pick “YouTube Shorts” under Video export to make a tall Short.') +
          ' Only post with an account you’re allowed to use, and answer “Made for kids” honestly — it’s the law (COPPA).'))));
    refreshAccount();
  }

  youtubeSetup(onDone) {
    const inp = el('input', { value: YT.clientId(), placeholder: '1234567890-abc123.apps.googleusercontent.com' });
    const origin = location.origin;
    modal(el('div', {},
      el('h3', {}, '⚙ Connect Frame Freak to YouTube'),
      el('p', {}, 'YouTube only accepts uploads from apps registered with Google. You do this once (about 10 minutes, free):'),
      el('ol', {},
        el('li', {}, 'Go to ', el('a', { href: 'https://console.cloud.google.com/projectcreate', target: '_blank', rel: 'noopener' }, 'Google Cloud Console'), ' and make a project called “Frame Freak”.'),
        el('li', {}, 'Turn on the ', el('a', { href: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com', target: '_blank', rel: 'noopener' }, 'YouTube Data API v3'), '.'),
        el('li', {}, 'Set up the ', el('b', {}, 'OAuth consent screen'), ': External, app name “Frame Freak”, and under ', el('b', {}, 'Test users'), ' add the Google account(s) that will post.'),
        el('li', {}, 'In ', el('b', {}, 'Credentials'), ' → Create credentials → ', el('b', {}, 'OAuth client ID'), ' → ', el('b', {}, 'Web application'), '. Under ', el('b', {}, 'Authorized JavaScript origins'), ' add: ', el('code', {}, origin)),
        el('li', {}, 'Copy the ', el('b', {}, 'Client ID'), ' and paste it here:')),
      el('label', {}, 'Client ID', inp),
      el('p.hint', {}, 'A Client ID isn’t a password — it just tells Google which app is asking. It’s saved in this browser. To set it for everyone, put it in frame-freak/js/config.js. New apps’ uploads start out Private until you make them public in YouTube Studio (or Google reviews the app). Full guide: frame-freak/YOUTUBE_SETUP.md.'),
      el('div.btnrow', {},
        el('button.primary', { onclick: () => {
          const v = inp.value.trim();
          if (v && !YT.looksLikeClientId(v)) return toast('That doesn’t look like a Client ID (it ends in .apps.googleusercontent.com).');
          YT.setClientId(v); toast(v ? 'YouTube connected. Press Post to sign in.' : 'YouTube Client ID removed.');
          if (this.lastTake) this.showTake(this.lastTake.blob); else closeModal();
          onDone && onDone();
        } }, 'Save'),
        this.lastTake ? el('button', { onclick: () => this.showTake(this.lastTake.blob) }, 'Back to my video') : null)));
  }

  async voiceOver(whoUid, from = 0) {
    if (this.voRec) { this.stop(); return; }
    if (this.recorder) return;
    if (!this.instances.length) { toast('Add a character first.'); return; }
    if (!this.micStream && !(await this.toggleMic())) return;
    if (whoUid) this.liveWho = whoUid;
    if (!this.liveWho) this.liveWho = (this.selected || this.instances[0]).d.uid;
    this.renderCast();
    const who = this.instances.find(i => i.d.uid === this.liveWho);
    from = Math.max(0, Math.min(from || 0, this.data.duration - 0.5));
    this.stop();
    toast(`Recording ${who.d.name} from ${from.toFixed(1)}s. Speak when the countdown ends — press ■ to stop.`, 3500);
    await this.countdown();
    const mime = this.pickMime('audio');
    const rec = new MediaRecorder(this.micStream, mime ? { mimeType: mime } : {});
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      const n = this.data.clips.filter(c => c.who === who.d.uid).length + 1;
      await this.addAudio(blob, `${who.d.name} line ${n}`, who.d.uid, +recFrom.toFixed(2), { detect: false });
    };
    const recFrom = from;
    rec.start();
    this.voRec = rec;
    $('#voiceOver').textContent = '■ Stop voice line'; $('#voiceOver').classList.add('on', 'rec');
    $('#recBadge').classList.remove('hidden');
    await this.play(from);
  }
  finishVoiceOver() {
    const rec = this.voRec; if (!rec) return;
    this.voRec = null;
    try { rec.stop(); } catch (e) { /* ignore */ }
    this.stop();
    $('#voiceOver').textContent = '🎙 Record voice at playhead'; $('#voiceOver').classList.remove('on', 'rec');
    $('#recBadge').classList.add('hidden');
  }

  async addAudio(blob, name, who, start, opts = {}) {
    const id = DB.uid();
    await DB.put('audio', { id, blob, name });
    const tgt = who ?? (this.selected || this.instances[0])?.d.uid ?? '';
    this.data.clips.push({ id: DB.uid(), audioId: id, name, who: tgt, start: start ?? +this.t.toFixed(2), vol: 1 });
    try {
      const buf = await this.getBuffer(id);
      const clip = this.data.clips[this.data.clips.length - 1];
      if (opts.detect !== false && tgt) {
        const vf = voicedFrames(buf); let on = 0; for (const x of vf.on) on += x;
        let longest = 0, run = 0; for (const x of vf.on) { run = x ? run + 1 : 0; longest = Math.max(longest, run); }
        // speech has pauses; music keeps going
        if (buf.duration > 6 && on / vf.on.length > 0.85 && longest * vf.hop > 5) {
          clip.mouth = 'none';
          setTimeout(() => toast('That sounds like music, so it won’t move the mouth. Click the clip and pick “🎤 Sings along” if the character is singing.', 6000), 400);
        }
      }
      const end = (start ?? this.t) + buf.duration;
      if (end > this.data.duration) { this.data.duration = Math.ceil(end + 0.5); $('#duration').value = this.data.duration; $('#scrub').max = this.data.duration; }
    } catch (e) { toast('That audio file could not be read.'); }
    const added = this.data.clips[this.data.clips.length - 1];
    this.timeline.selectOnly(added);
    this.renderClips(); this.dirty();
    toast(`Added “${name}”.${tgt ? ' Type its words in the bar under the timeline for perfect mouth shapes.' : ''}`, 4000);
  }

  snapshot() {
    this.transform.visible = false;
    this.renderer.render(this.scene, this.camera);
    const src = this.renderer.domElement, c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    const g = c.getContext('2d'); g.drawImage(src, 0, 0);
    drawOverlays(g, c.width, c.height, this.data.overlays, this.t);
    c.toBlob(b => download(b, (this.data.name || 'clay-scene').replace(/[^\w-]+/g, '-') + '.png'));
    this.transform.visible = true;
  }

  onKey(e) {
    if (this.app.tab !== 'scene') return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); this.redo(); return; }
    if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); return; }
    if (e.key === 'Home') { $('#toStart').click(); return; }
    if ((e.key === 'k' || e.key === 'K') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); this.addShot('still'); return; }
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (e.shiftKey) this.toggleFullscreen(); else this.setBigView(!this.bigView); return; }
    if (e.key === 'Escape' && this.bigView && !this.place && !this.selected && !this.selOverlay) { this.setBigView(false); return; }
    if (e.key === 'Escape') { if (this.place) this.setPlace(null); else this.select(null); return; }
    if (/^[1-9]$/.test(e.key)) {
      const inst = this.instances[+e.key - 1];
      if (inst) { this.liveWho = inst.d.uid; this.renderCast(); toast(`Live voice → ${inst.d.name}`, 1200); }
      return;
    }
    if (e.key === '0') { this.liveWho = ''; this.renderCast(); return; }
    if (this.timeline.onKey(e)) return;
    if (this.selOverlay && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); this.removeOverlay(this.selOverlay); return; }
    if (this.selOverlay && e.key === 'Enter') { e.preventDefault(); this.ovEditor.startTyping(); return; }
    if (!this.selected) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); this.removeInstance(this.selected); }
    else if (e.key === 'w' || e.key === 'W') this.transform.setMode('translate');
    else if (e.key === 'e' || e.key === 'E') this.transform.setMode('rotate');
    else if (e.key === 'r' || e.key === 'R') this.transform.setMode('scale');
    else if (e.key === 'd' || e.key === 'D') this.duplicate(this.selected);
  }

  // ================= panels =================
  renderPicker() {
    const objs = this.app.objects;
    const cats = [...new Set(objs.map(o => o.category || 'Uncategorized'))].sort();
    const sel = $('#pickCat'); const cur = sel.value || 'All';
    sel.innerHTML = ['All', ...cats].map(c => `<option>${c.replace(/</g, '&lt;')}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === cur) ? cur : 'All';
    const grid = $('#pickGrid'); grid.innerHTML = '';
    const list = objs.filter(o => sel.value === 'All' || (o.category || 'Uncategorized') === sel.value).sort((a, b) => b.updated - a.updated);
    if (!list.length) grid.appendChild(el('p.hint', { style: 'grid-column:1/-1' }, 'Nothing saved yet — make something in ① Make.'));
    for (const o of list) grid.appendChild(el('button', { title: 'Add ' + o.name, onclick: () => this.addInstance(o.id) }, el('img', { src: o.thumb, alt: '' }), el('span', {}, o.name)));
  }

  renderCast() {
    const ul = $('#castList'); ul.innerHTML = '';
    this.instances.forEach((inst, i) => {
      ul.appendChild(el('li' + (inst === this.selected ? '.sel' : ''), { 'data-uid': inst.d.uid, onclick: () => this.select(inst) },
        el('img', { src: inst.rec.thumb, alt: '' }), el('span', {}, inst.d.name),
        this.liveWho === inst.d.uid && this.micStream ? el('span.talking', { title: 'Your live voice' }, '🎤') : null,
        i < 9 ? el('span.key', { title: `Press ${i + 1} to talk as ${inst.d.name}` }, String(i + 1)) : null));
    });
    if (!this.instances.length) ul.appendChild(el('p.hint', {}, 'Nobody here yet. Add something from the library above.'));
    const lw = $('#liveWho');
    lw.innerHTML = '<option value="">nobody</option>' + this.instances.map((i, k) => `<option value="${i.d.uid}">${k < 9 ? (k + 1) + '. ' : ''}${i.d.name.replace(/</g, '&lt;')}</option>`).join('');
    lw.value = this.liveWho;
  }

  renderClips() { this.timeline.render(); }

  updateTransformFields() {
    const s = this.selected; if (!s) return;
    const set = (id, v) => { const e = document.getElementById(id); if (e && document.activeElement !== e) e.value = (+v).toFixed(2); };
    set('ix', s.root.position.x); set('iy', s.root.position.y); set('iz', s.root.position.z);
    set('iry', THREE.MathUtils.radToDeg(s.root.rotation.y)); set('isc', s.root.scale.x);
  }

  renderInspector() {
    const box = $('#inspector'); box.innerHTML = '';
    if (this.selOverlay) { this.renderOverlayInspector(box); return; }
    const s = this.selected;
    if (!s) { box.appendChild(el('p.empty', {}, 'Click a character, a text box or a shape in the scene to change it.')); return; }
    const d = s.d, f = d.face;
    const num = (id, label, val, step, on) => el('label', {}, label, el('input', { id, type: 'number', step, value: (+val).toFixed(2), onchange: e => on(+e.target.value) }));
    const range = (label, val, min, max, step, on) => el('label', {}, label, el('input', { type: 'range', min, max, step, value: val, oninput: e => on(+e.target.value) }));
    const select = (label, opts, val, on) => { const se = el('select', { onchange: e => on(e.target.value) }, ...Object.entries(opts).map(([k, v]) => el('option', { value: k }, v))); se.value = val; return el('label', {}, label, se); };
    const check = (label, val, on) => el('label.row', {}, el('input', { type: 'checkbox', checked: !!val, onchange: e => on(e.target.checked) }), label);
    const refaceRebuild = () => { s.face.rebuild(); this.dirty(); };

    box.append(
      el('h3', {}, el('img', { src: s.rec.thumb, style: 'width:34px;height:34px;object-fit:contain' }), el('input', { value: d.name, onchange: e => { d.name = e.target.value || d.name; this.renderCast(); this.renderClips(); this.dirty(); } })),
      el('div.btnrow', {},
        el('button.small', { onclick: () => this.transform.setMode('translate'), title: 'W' }, '✥ Move'),
        el('button.small', { onclick: () => this.transform.setMode('rotate'), title: 'E' }, '⟳ Turn'),
        el('button.small', { onclick: () => this.transform.setMode('scale'), title: 'R' }, '⤢ Size'),
        el('button.small', { onclick: () => { d.flip = !d.flip; this.applyTransform(s); this.dirty(); } }, '⇋ Flip'),
        el('button.small', { onclick: () => { s.root.position.y = 0; this.updateTransformFields(); this.dirty(); } }, '⤓ Floor'),
        el('button.small', { onclick: () => this.duplicate(s) }, '⧉ Copy'),
        el('button.small', { onclick: () => this.removeInstance(s) }, '🗑 Remove'),
      ),
      el('div.grid2', {},
        num('ix', 'Left / right', s.root.position.x, 0.1, v => { s.root.position.x = v; this.dirty(); }),
        num('iz', 'Front / back', s.root.position.z, 0.1, v => { s.root.position.z = v; this.dirty(); }),
        num('iy', 'Height', s.root.position.y, 0.1, v => { s.root.position.y = v; this.dirty(); }),
        num('iry', 'Turn (°)', THREE.MathUtils.radToDeg(s.root.rotation.y), 5, v => { s.root.rotation.y = THREE.MathUtils.degToRad(v); this.dirty(); }),
        num('isc', 'Size', s.root.scale.x, 0.1, v => { s.root.scale.setScalar(Math.max(0.05, v)); this.dirty(); }),
      ),
    );

    if (s.rec.kind === 'text3d' || s.rec.kind === 'shape') {
      const st = s.rec.settings;
      let tmr;
      box.append(el('details', { open: true }, el('summary', {}, s.rec.kind === 'text3d' ? '🧱 Clay text' : '🟠 Clay shape'),
        s.rec.kind === 'text3d' ? el('label', {}, 'Words', el('textarea', { rows: 2, value: st.text, oninput: e => { clearTimeout(tmr); const v = e.target.value; tmr = setTimeout(() => this.updateQuickObject(s, { text: v }), 500); } })) : null,
        s.rec.kind === 'text3d' ? (() => { const se = el('select', { onchange: e => this.updateQuickObject(s, { font3d: e.target.value }) }, ...Object.entries(CM.FONTS3D).map(([k, v]) => el('option', { value: k }, v))); se.value = st.font3d || 'helvetiker_bold'; return el('label', {}, 'Letter style', se); })() : null,
        s.rec.kind === 'shape' ? (() => { const se = el('select', { onchange: e => this.updateQuickObject(s, { shape: e.target.value }) }, ...Object.entries(CM.SHAPES).map(([k, v]) => el('option', { value: k }, v))); se.value = st.shape; return el('label', {}, 'Shape', se); })() : null,
        el('label.row', {}, 'Clay color', el('input', { type: 'color', value: st.shapeColor || '#ff7a1a', onchange: e => this.updateQuickObject(s, { shapeColor: e.target.value }) })),
        s.rec.kind === 'text3d' ? range('Thickness', st.depth3d ?? 0.28, 0.05, 0.8, 0.01, v => { clearTimeout(tmr); tmr = setTimeout(() => this.updateQuickObject(s, { depth3d: v }), 300); }) : null,
        el('p.hint', {}, 'Use ⤢ Size (or the R key) and drag the handles to resize it.')));
    }

    // motions
    const mbox = el('div');
    const renderMotions = () => {
      mbox.innerHTML = '';
      d.motions.forEach((m, k) => {
        const grp = (label, keys) => el('optgroup', { label }, ...keys.map(key => el('option', { value: key }, MOTIONS[key].label)));
        const keys = Object.keys(MOTIONS);
        const typeSel = el('select', { onchange: e => { m.type = e.target.value; this.dirty(); this.renderClips(); } },
          grp('Body moves', keys.filter(k => !MOTIONS[k].face)),
          grp('Eye actions', keys.filter(k => MOTIONS[k].face && MOTIONS[k].label.startsWith('👁'))),
          grp('Mouth actions', keys.filter(k => MOTIONS[k].face && MOTIONS[k].label.startsWith('👄'))));
        typeSel.value = m.type;
        mbox.appendChild(el('div.motion', {},
          el('div.top', {}, typeSel, el('button.small', { title: 'Remove', onclick: () => { d.motions.splice(k, 1); renderMotions(); this.dirty(); } }, '✕')),
          el('div.grid4', {},
            el('label', {}, 'Amount', el('input', { type: 'range', min: '0', max: '2.5', step: '0.05', value: m.amp, oninput: e => { m.amp = +e.target.value; this.dirty(); } })),
            el('label', {}, 'Speed', el('input', { type: 'range', min: '0.1', max: '3', step: '0.05', value: m.speed, oninput: e => { m.speed = +e.target.value; this.dirty(); } })),
            el('label', {}, 'Starts at (s)', el('input', { type: 'number', min: '0', step: '0.1', value: m.start, onchange: e => { m.start = Math.max(0, +e.target.value || 0); this.dirty(); this.renderClips(); } })),
            el('label', {}, 'Ends at (s)', el('input', { type: 'number', min: '0', step: '0.1', value: m.end, placeholder: MOTIONS[m.type]?.face ? 'auto' : 'never', onchange: e => { m.end = e.target.value === '' ? '' : +e.target.value; this.dirty(); this.renderClips(); } })),
          )));
      });
      mbox.appendChild(el('div.btnrow', {},
        el('button.small', { onclick: () => { d.motions.push({ type: 'bounce', amp: 1, speed: 1, start: +this.t.toFixed(2), end: '' }); renderMotions(); this.dirty(); this.renderClips(); } }, '＋ Add a motion'),
        el('button.small', { onclick: () => { d.motions.push({ type: 'f_wink', amp: 1, speed: 1, start: +this.t.toFixed(2), end: '' }); renderMotions(); this.dirty(); this.renderClips(); } }, '＋ Face action')));
    };
    renderMotions();
    box.append(el('details', { open: true }, el('summary', {}, 'Motions'), el('p.hint', {}, 'Motions stack together. New ones start at the playhead — drag their bars on the timeline to line them up. Face actions (wink, eye roll, grin, scream…) are in the same list.'), mbox));

    // face
    const faceBox = el('div');
    const grouped = (label, builtIn, pngKind, val, on) => {
      const se = el('select', { onchange: e => on(e.target.value) },
        el('optgroup', { label: 'Built in' }, ...Object.entries(builtIn).map(([k, v]) => el('option', { value: k }, v))),
        this.parts[pngKind].length ? el('optgroup', { label: pngKind === 'eyes' ? 'My PNG eyes' : 'My PNG mouths' }, ...this.parts[pngKind].map(p => el('option', { value: 'png:' + p.id }, '🖼 ' + p.name))) : null);
      se.value = val; if (se.value !== val) se.value = Object.keys(builtIn)[0];
      return el('label', {}, label, se);
    };
    const color = (label, val, def, on, auto) => el('label.row', {}, label, el('input', { type: 'color', value: val || def, oninput: e => on(e.target.value) }), auto ? el('button.small.ghost', { onclick: () => on('') }, 'auto') : null);
    const pngBtns = (kind, cur, set) => el('div.btnrow', {},
      el('button.small', { onclick: () => openPartsEditor(kind, null, async id => { await this.loadParts(); if (id) { set('png:' + id); } }) }, kind === 'eyes' ? '＋ Upload PNG eyes' : '＋ Upload PNG mouth set'),
      String(cur).startsWith('png:') ? el('button.small', { onclick: () => openPartsEditor(kind, cur.slice(4), async id => { await this.loadParts(); getDecoded; set(id ? 'png:' + id : (kind === 'eyes' ? 'round' : 'cartoon')); }) }, '✎ Edit pictures') : null);
    const lookOpts = { ...LOOKS, ...Object.fromEntries(this.instances.filter(i => i !== s).map(i => [i.d.uid, 'Looks at ' + i.d.name])) };
    const renderFace = () => {
      faceBox.innerHTML = '';
      faceBox.append(
        check('Give it an animated face', f.enabled, v => { f.enabled = v; refaceRebuild(); renderFace(); }),
        el('div.btnrow', {},
          el('button.small', { onclick: () => { f.enabled = true; if (f.eyeStyle === 'none') f.eyeStyle = 'round'; if (f.mouthStyle === 'none') f.mouthStyle = 'cartoon'; refaceRebuild(); renderFace(); } }, 'Eyes + mouth'),
          el('button.small', { onclick: () => { f.enabled = true; f.eyeStyle = 'none'; if (f.mouthStyle === 'none') f.mouthStyle = 'cartoon'; f.patch = true; refaceRebuild(); renderFace(); }, title: 'For pictures that already have eyes' }, 'Mouth only'),
          el('button.small', { onclick: () => { f.enabled = true; f.mouthStyle = 'none'; if (f.eyeStyle === 'none') f.eyeStyle = 'round'; refaceRebuild(); renderFace(); } }, 'Eyes only'),
        ),
      );
      if (!f.enabled) return;
      const reb = (k) => (v) => { f[k] = v; refaceRebuild(); renderFace(); };
      faceBox.append(
        el('div.btnrow', {},
          el('button.small', { onclick: () => this.setPlace('eyes') }, '👀 Place eyes'),
          el('button.small', { onclick: () => this.setPlace('mouth') }, '👄 Place mouth'),
        ),
        el('h4', {}, '👀 Eyes'),
        grouped('Eye style', EYE_STYLE_LABELS, 'eyes', f.eyeStyle, reb('eyeStyle')),
        pngBtns('eyes', f.eyeStyle, reb('eyeStyle')),
        range('Eye size', f.eyeSize, 0.02, 0.4, 0.005, v => { f.eyeSize = v; refaceRebuild(); }),
        range('Eye spacing', f.eyeSpacing, 0, 1.2, 0.01, v => { f.eyeSpacing = v; refaceRebuild(); }),
        el('div.colors', {},
          color('Iris', f.irisColor, '#6b4423', reb('irisColor'), true),
          color('Pupil', f.pupilColor, '#1b1410', reb('pupilColor')),
          color('Whites', f.whiteColor, '#fbfaf6', reb('whiteColor')),
          color('Eyelids', f.lidColor, '#d9a070', reb('lidColor'), true)),
        select('Eyebrows', BROW_STYLES, f.browStyle || 'thick', reb('browStyle')),
        f.browStyle !== 'none' ? color('Eyebrow color', f.browColor, '#4a2c1a', reb('browColor'), true) : null,
        select('Where it looks', lookOpts, f.look || 'wander', v => { f.look = v; this.dirty(); }),
        check('Blinks', f.blink, v => { f.blink = v; this.dirty(); }),
        el('h4', {}, '👄 Mouth'),
        grouped('Mouth style', MOUTH_STYLE_LABELS, 'mouth', f.mouthStyle, reb('mouthStyle')),
        pngBtns('mouth', f.mouthStyle, reb('mouthStyle')),
        range('Mouth size', f.mouthSize, 0.05, 1.2, 0.01, v => { f.mouthSize = v; refaceRebuild(); }),
        el('div.colors', {},
          color('Lips', f.lipColor, '#8a3b3b', reb('lipColor'), true),
          color('Tongue', f.tongueColor, '#e46a7e', reb('tongueColor')),
          color('Teeth', f.teethColor, '#fbf7ee', reb('teethColor'))),
        check('Cover the drawn mouth with skin color', f.patch, reb('patch')),
        select('Mood', MOODS, f.mood, reb('mood')),
        el('h4', {}, '🔤 Try the letter shapes'),
        el('div.viseme-row', {}, ...Object.keys(VISEMES).map(k => el('button.small', { title: VISEMES[k], onclick: () => { s.preview = { viseme: k, t0: performance.now(), len: 1.2 }; } }, VISEME_SHORT[k]))),
        (() => {
          const inp = el('input', { placeholder: 'Type words to test the mouth…', value: this.testWords || '' });
          const go = () => { this.testWords = inp.value; const tl = textTimeline(inp.value); s.preview = { tl, t0: performance.now(), len: tl.length + 0.2 }; };
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
          return el('div.row', {}, inp, el('button.small', { onclick: go }, '▶ Say it'));
        })(),
      );
    };
    renderFace();
    box.append(el('details', { open: true }, el('summary', {}, 'Face'), faceBox));

    // voice
    const clipsFor = this.data.clips.filter(c => c.who === d.uid).length;
    box.append(el('details', { open: true }, el('summary', {}, 'Voice'),
      el('div.btnrow', {},
        el('button.small' + (this.liveWho === d.uid ? '.active' : ''), { onclick: () => { this.liveWho = d.uid; $('#liveWho').value = d.uid; this.renderCast(); this.renderInspector(); if (!this.micStream) this.toggleMic(); } }, '🎤 Talk as this character'),
        el('button.small', { onclick: () => this.voiceOver(d.uid, this.t) }, '🎙 Record a line here'),
        el('button.small', { onclick: () => { this.selected = s; this.addTextLine(); } }, '💬 Typed line'),
        el('label.btn.small', {}, '＋ Audio file', el('input', { type: 'file', accept: 'audio/*', hidden: true, onchange: e => { const fl = e.target.files[0]; if (fl) this.addAudio(fl, fl.name.replace(/\.[^.]+$/, ''), d.uid); } })),
      ),
      el('p.hint', {}, clipsFor ? `${clipsFor} voice clip(s) belong to this character.` : 'No voice clips yet.'),
      select('Voice effect', VOICE_FX, d.voiceFx || 'none', v => { d.voiceFx = v; this.dirty(); toast(FX_RATE[v] ? 'Pitch changes apply to recorded lines and audio files; your live mic gets the tone.' : 'Voice effect set.'); }),
      range('Mouth sensitivity', d.sens ?? 1, 0.3, 2.5, 0.05, v => { d.sens = v; this.dirty(); }),
      el('p.hint', {}, 'Tip: type the words of each voice clip (click it on the timeline) and the mouth makes the exact letter shapes. “Talk bounce” makes the body bob while it talks.'),
    ));
  }
}
