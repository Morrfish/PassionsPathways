// ③ Scene: place clay objects, give them motions + faces, add voices, record.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { TransformControls } from '../vendor/TransformControls.js';
import * as CM from './claymesh.js';
import * as DB from './db.js';
import { FaceRig, defaultFace, EYE_STYLES, MOUTH_STYLES, MOODS } from './face.js';
import { LipSync, mergeVoices } from './lipsync.js';
import { MOTIONS, evalMotions } from './motions.js';
import { BACKDROPS, LIGHTS, buildBackdrop, applyLighting } from './backdrops.js';
import * as IP from './imageproc.js';
import { $, $$, el, toast, modal, download } from './ui.js';
import { VOICE_FX, FX_RATE, SFX, makeFx, renderSfx } from './audiofx.js';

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
    camMove: 'none', stopMotion: true, fps: 12, boil: true, duration: 10, loop: true,
    camera: { pos: CAMS.front.pos, tgt: CAMS.front.tgt }, cast: [], clips: [],
    brandLogo: true, titleCard: true, endCard: true,
  };
}

export class Studio {
  constructor(app) {
    this.app = app;
    this.instances = []; this.selected = null; this.cache = new Map();
    this.t = 0; this.playing = false; this.place = null; this.liveWho = '';
    this.buffers = new Map(); this.nodes = [];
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

    new ResizeObserver(() => {
      const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
      r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }).observe(view);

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
    $('#bgImage').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; this.data.bgImage = f; this.data.backdrop = 'custom'; $('#backdrop').value = 'custom'; await this.applySet(); this.dirty(); };
    $('#lighting').onchange = e => { this.data.lighting = e.target.value; this.applyLights(); this.dirty(); };
    $('#lightDir').oninput = e => { this.data.lightDir = +e.target.value; this.applyLights(); this.dirty(); };
    $$('#camPresets button').forEach(b => b.onclick = () => this.camPreset(b.dataset.cam));
    $('#camMove').onchange = e => { this.data.camMove = e.target.value; this.dirty(); };
    $('#stopMotion').onchange = e => { this.data.stopMotion = e.target.checked; this.dirty(); };
    $('#smFps').onchange = e => { this.data.fps = +e.target.value; this.dirty(); };
    $('#boil').onchange = e => { this.data.boil = e.target.checked; this.dirty(); };
    $('#duration').onchange = e => { this.data.duration = Math.max(1, +e.target.value || 10); $('#scrub').max = this.data.duration; this.dirty(); };
    $('#loop').onchange = e => { this.data.loop = e.target.checked; this.dirty(); };
    $('#scrub').oninput = e => { if (this.playing) this.stop(); this.t = +e.target.value; };
    $('#playBtn').onclick = () => this.playing ? this.stop() : this.play(this.t >= this.data.duration - 0.05 ? 0 : this.t);
    $('#toStart').onclick = () => { const p = this.playing; this.stop(); this.t = 0; if (p) this.play(0); };
    $('#sceneName').onchange = e => { this.data.name = e.target.value || 'My scene'; this.dirty(); this.refreshSceneList(); };
    $('#newScene').onclick = () => this.newScene();
    $('#delScene').onclick = () => this.deleteScene();
    $('#sceneSelect').onchange = e => this.loadScene(e.target.value);
    $('#pickCat').onchange = () => this.renderPicker();
    $('#micBtn').onclick = () => this.toggleMic();
    $('#liveWho').onchange = e => { this.liveWho = e.target.value; this.renderCast(); };
    $('#voiceOver').onclick = () => this.voiceOver();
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
    return JSON.stringify({ cast: this.instances.map(i => i.d), clips: this.data.clips });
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
    let image = null;
    if (d.backdrop === 'custom' && d.bgImage) { try { image = await IP.blobToImage(d.bgImage); } catch (e) { /* ignore */ } }
    this.backdrop.add(buildBackdrop(d.backdrop, { wall: d.wall, floor: d.floor, image }));
    const defaults = { room: ['#efe1bb', '#b98658'], meadow: ['#9fd3f0', '#6db54a'], stage: ['#7a1424', '#8a5a34'], studio: ['#dfe7ef', '#dfe7ef'], night: ['#1b2350', '#2a3d6b'], custom: ['#ffffff', '#c7a27a'] }[d.backdrop];
    $('#wallColor').value = d.wall || defaults[0]; $('#floorColor').value = d.floor || defaults[1];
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
    if (!this.loading) { this.select(inst); this.renderCast(); this.dirty(); if (!data) toast(`Added ${d.name}. Drag the arrows to move it.`); }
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
        else if (d.loop) { this.play(0); }
        else { this.t = d.duration; this.stop(); }
      }
      $('#scrub').value = this.t;
    }
    $('#timeOut').textContent = this.t.toFixed(1) + 's';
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
      let v = inst.sync ? inst.sync.update() : null;
      if (micV && this.liveWho === inst.d.uid) { this.micSync.sensitivity = inst.d.sens ?? 1; v = mergeVoices(v, micV); }
      if (inst.sync) inst.sync.sensitivity = inst.d.sens ?? 1;
      inst.voice = v;
      const o = evalMotions(inst.d.motions, tm, { level: v ? v.level : 0 });
      const mg = inst.motion;
      mg.position.set(o.x, o.y, o.z); mg.rotation.set(o.rx, o.ry, o.rz); mg.scale.set(o.sx, o.sy, o.sz);
      if (this.playing && d.stopMotion && d.boil) {
        if (newStep) inst.jit = [(Math.random() - 0.5) * 0.008, (Math.random() - 0.5) * 0.008, 1 + (Math.random() - 0.5) * 0.008];
        if (inst.jit) { mg.rotation.z += inst.jit[0]; mg.rotation.x += inst.jit[1]; mg.scale.multiplyScalar(inst.jit[2]); }
      }
      inst.face.update(dt, v);
    }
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
    if (this.playing && this.camRest && d.camMove !== 'none') {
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
    for (const c of this.data.clips) await this.getBuffer(c.audioId);
    const now = ac.currentTime + 0.06;
    this.playT0 = from; this.playC0 = now; this.t = from;
    for (const c of this.data.clips) {
      const buf = this.buffers.get(c.audioId); if (!buf) continue;
      const inst = this.instances.find(i => i.d.uid === c.who);
      const fx = inst?.d.voiceFx || 'none', rate = FX_RATE[fx] || 1;
      if (c.start + buf.duration / rate <= from) continue;
      const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
      const g = ac.createGain(); g.gain.value = c.vol ?? 1;
      const chain = makeFx(ac, fx);
      src.connect(g); g.connect(chain.input); chain.output.connect(this.master);
      if (inst) chain.output.connect(this.syncFor(inst).input);
      src.start(now + Math.max(0, c.start - from), Math.max(0, from - c.start) * rate);
      src.onended = () => chain.stop();
      this.nodes.push(src);
    }
    this.playing = true;
    if (this.data.camMove !== 'none') this.orbit.enabled = false;
    $('#playBtn').textContent = '■ Stop';
  }

  stop() {
    this.stopAudio();
    if (!this.playing) return;
    this.playing = false;
    this.orbit.enabled = true;
    if (this.camRest) { this.camera.position.copy(this.camRest.pos); this.orbit.target.copy(this.camRest.tgt); this.camRest = null; }
    for (const i of this.instances) i.jit = null;
    $('#playBtn').textContent = '▶ Play';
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
    if (!this.rc) { this.rc = document.createElement('canvas'); this.rcx = this.rc.getContext('2d'); }
    this.compositing = true; this.drawComposite();
    const stream = this.rc.captureStream(30);
    this.recDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const mime = this.pickMime('video');
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8_000_000 } : {});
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
      $('#recBadge').classList.add('hidden'); $('#recBtn').classList.remove('on'); $('#recBtn').textContent = '● Record video';
      if (this.wasSelected) this.select(this.wasSelected);
    };
    if (this.data.endCard !== false) { this.card = { type: 'end', t0: performance.now() }; setTimeout(done, 2200); } else done();
  }

  showTake(blob) {
    const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
    const name = (this.data.name || 'clay-scene').replace(/[^\w-]+/g, '-') + '.' + ext;
    const url = URL.createObjectURL(blob);
    modal(el('div', {},
      el('h3', {}, '🎬 Your Frame Freak movie'),
      el('video', { src: url, controls: true, autoplay: true }),
      el('div.btnrow', {}, el('button.primary', { onclick: () => download(blob, name) }, '⬇ Download video')),
      el('p.hint', {}, ext === 'webm' ? 'This browser saves .webm — it plays in Chrome, Edge, Firefox and VLC, and uploads to YouTube. (Chrome/Edge 126+ save MP4.)' : 'Saved as MP4 — plays on phones, in video editors and on YouTube.')));
  }

  async voiceOver() {
    if (this.voRec) { this.stop(); return; }
    if (this.recorder) return;
    if (!this.instances.length) { toast('Add a character first.'); return; }
    if (!this.micStream && !(await this.toggleMic())) return;
    if (!this.liveWho) { this.liveWho = (this.selected || this.instances[0]).d.uid; this.renderCast(); }
    const who = this.instances.find(i => i.d.uid === this.liveWho);
    this.stop();
    toast(`Recording a line for ${who.d.name}. The scene plays from the start — speak when ready!`, 3500);
    await this.countdown();
    const mime = this.pickMime('audio');
    const rec = new MediaRecorder(this.micStream, mime ? { mimeType: mime } : {});
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      const n = this.data.clips.filter(c => c.who === who.d.uid).length + 1;
      await this.addAudio(blob, `${who.d.name} line ${n}`, who.d.uid, 0);
    };
    rec.start();
    this.voRec = rec;
    $('#voiceOver').textContent = '■ Stop voice line'; $('#voiceOver').classList.add('on', 'rec');
    $('#recBadge').classList.remove('hidden');
    await this.play(0);
  }
  finishVoiceOver() {
    const rec = this.voRec; if (!rec) return;
    this.voRec = null;
    try { rec.stop(); } catch (e) { /* ignore */ }
    this.stop();
    $('#voiceOver').textContent = '🎙 Record a voice line'; $('#voiceOver').classList.remove('on', 'rec');
    $('#recBadge').classList.add('hidden');
  }

  async addAudio(blob, name, who, start) {
    const id = DB.uid();
    await DB.put('audio', { id, blob, name });
    const tgt = who ?? (this.selected || this.instances[0])?.d.uid ?? '';
    this.data.clips.push({ id: DB.uid(), audioId: id, name, who: tgt, start: start ?? +this.t.toFixed(2), vol: 1 });
    try {
      const buf = await this.getBuffer(id);
      const end = (start ?? this.t) + buf.duration;
      if (end > this.data.duration) { this.data.duration = Math.ceil(end + 0.5); $('#duration').value = this.data.duration; $('#scrub').max = this.data.duration; }
    } catch (e) { toast('That audio file could not be read.'); }
    this.renderClips(); this.dirty();
    toast(`Added “${name}”. Press Play to hear it${tgt ? ' and watch the mouth move' : ''}.`);
  }

  snapshot() {
    this.transform.visible = false;
    this.renderer.render(this.scene, this.camera);
    this.renderer.domElement.toBlob(b => download(b, (this.data.name || 'clay-scene').replace(/[^\w-]+/g, '-') + '.png'));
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
    if (e.key === 'Escape') { if (this.place) this.setPlace(null); else this.select(null); return; }
    if (/^[1-9]$/.test(e.key)) {
      const inst = this.instances[+e.key - 1];
      if (inst) { this.liveWho = inst.d.uid; this.renderCast(); toast(`Live voice → ${inst.d.name}`, 1200); }
      return;
    }
    if (e.key === '0') { this.liveWho = ''; this.renderCast(); return; }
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

  renderClips() {
    const box = $('#clipList'); box.innerHTML = '';
    for (const c of this.data.clips) {
      const who = el('select', { onchange: e => { c.who = e.target.value; this.dirty(); } },
        el('option', { value: '' }, '(no one)'), ...this.instances.map(i => el('option', { value: i.d.uid }, i.d.name)));
      who.value = c.who || '';
      box.appendChild(el('div.clip', {},
        el('span', {}, '🔊'),
        el('input.nm', { value: c.name, style: 'width:11em', onchange: e => { c.name = e.target.value; this.dirty(); } }),
        el('span.hint', {}, 'voice of'), who,
        el('span.hint', {}, 'starts at'), el('input', { type: 'number', step: '0.1', min: '0', value: c.start, onchange: e => { c.start = Math.max(0, +e.target.value || 0); this.dirty(); } }), el('span.hint', {}, 's'),
        el('span.hint', {}, 'volume'), el('input', { type: 'range', min: '0', max: '2', step: '0.05', value: c.vol ?? 1, oninput: e => { c.vol = +e.target.value; this.dirty(); } }),
        el('button.small', { title: 'Play from this clip', onclick: () => { this.stop(); this.play(c.start); } }, '▶'),
        el('button.small', { title: 'Remove clip', onclick: () => { this.data.clips = this.data.clips.filter(x => x !== c); DB.del('audio', c.audioId); this.renderClips(); this.dirty(); } }, '✕')));
    }
  }

  updateTransformFields() {
    const s = this.selected; if (!s) return;
    const set = (id, v) => { const e = document.getElementById(id); if (e && document.activeElement !== e) e.value = (+v).toFixed(2); };
    set('ix', s.root.position.x); set('iy', s.root.position.y); set('iz', s.root.position.z);
    set('iry', THREE.MathUtils.radToDeg(s.root.rotation.y)); set('isc', s.root.scale.x);
  }

  renderInspector() {
    const box = $('#inspector'); box.innerHTML = '';
    const s = this.selected;
    if (!s) { box.appendChild(el('p.empty', {}, 'Click a character in the scene (or in the list) to change it.')); return; }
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

    // motions
    const mbox = el('div');
    const renderMotions = () => {
      mbox.innerHTML = '';
      d.motions.forEach((m, k) => {
        const typeSel = el('select', { onchange: e => { m.type = e.target.value; this.dirty(); } }, ...Object.entries(MOTIONS).map(([key, v]) => el('option', { value: key }, v.label)));
        typeSel.value = m.type;
        mbox.appendChild(el('div.motion', {},
          el('div.top', {}, typeSel, el('button.small', { title: 'Remove', onclick: () => { d.motions.splice(k, 1); renderMotions(); this.dirty(); } }, '✕')),
          el('div.grid4', {},
            el('label', {}, 'Amount', el('input', { type: 'range', min: '0', max: '2.5', step: '0.05', value: m.amp, oninput: e => { m.amp = +e.target.value; this.dirty(); } })),
            el('label', {}, 'Speed', el('input', { type: 'range', min: '0.1', max: '3', step: '0.05', value: m.speed, oninput: e => { m.speed = +e.target.value; this.dirty(); } })),
            el('label', {}, 'Starts at (s)', el('input', { type: 'number', min: '0', step: '0.1', value: m.start, onchange: e => { m.start = Math.max(0, +e.target.value || 0); this.dirty(); } })),
            el('label', {}, 'Ends at (s)', el('input', { type: 'number', min: '0', step: '0.1', value: m.end, placeholder: 'never', onchange: e => { m.end = e.target.value === '' ? '' : +e.target.value; this.dirty(); } })),
          )));
      });
      mbox.appendChild(el('button.small', { onclick: () => { d.motions.push({ type: 'bounce', amp: 1, speed: 1, start: 0, end: '' }); renderMotions(); this.dirty(); } }, '＋ Add a motion'));
    };
    renderMotions();
    box.append(el('details', { open: true }, el('summary', {}, 'Motions'), el('p.hint', {}, 'Motions stack together. Set start/end times to make them happen at a certain moment.'), mbox));

    // face
    const faceBox = el('div');
    const renderFace = () => {
      faceBox.innerHTML = '';
      faceBox.append(
        check('Give it an animated face', f.enabled, v => { f.enabled = v; refaceRebuild(); renderFace(); }),
        el('div.btnrow', {},
          el('button.small', { onclick: () => { f.enabled = true; f.eyeStyle = 'round'; f.mouthStyle = 'cartoon'; refaceRebuild(); renderFace(); } }, 'Eyes + mouth'),
          el('button.small', { onclick: () => { f.enabled = true; f.eyeStyle = 'none'; f.brows = false; if (f.mouthStyle === 'none') f.mouthStyle = 'cartoon'; f.patch = true; refaceRebuild(); renderFace(); }, title: 'For pictures that already have eyes' }, 'Mouth only'),
        ),
      );
      if (!f.enabled) return;
      faceBox.append(
        el('div.btnrow', {},
          el('button.small', { onclick: () => this.setPlace('eyes') }, '👀 Place eyes'),
          el('button.small', { onclick: () => this.setPlace('mouth') }, '👄 Place mouth'),
        ),
        select('Eyes', EYE_STYLES, f.eyeStyle, v => { f.eyeStyle = v; refaceRebuild(); }),
        range('Eye size', f.eyeSize, 0.02, 0.4, 0.005, v => { f.eyeSize = v; refaceRebuild(); }),
        range('Eye spacing', f.eyeSpacing, 0, 1.2, 0.01, v => { f.eyeSpacing = v; refaceRebuild(); }),
        el('label.row', {}, 'Pupil color', el('input', { type: 'color', value: f.pupilColor, oninput: e => { f.pupilColor = e.target.value; refaceRebuild(); } })),
        check('Eyebrows', f.brows, v => { f.brows = v; refaceRebuild(); }),
        check('Blinks', f.blink, v => { f.blink = v; this.dirty(); }),
        check('Looks around', f.look, v => { f.look = v; this.dirty(); }),
        select('Mouth', MOUTH_STYLES, f.mouthStyle, v => { f.mouthStyle = v; refaceRebuild(); }),
        range('Mouth size', f.mouthSize, 0.05, 1.2, 0.01, v => { f.mouthSize = v; refaceRebuild(); }),
        el('label.row', {}, 'Lip color', el('input', { type: 'color', value: f.lipColor || '#8a3b3b', oninput: e => { f.lipColor = e.target.value; refaceRebuild(); } }), el('button.small.ghost', { onclick: () => { f.lipColor = ''; refaceRebuild(); } }, 'auto')),
        check('Cover the drawn mouth with skin color', f.patch, v => { f.patch = v; refaceRebuild(); }),
        select('Mood', MOODS, f.mood, v => { f.mood = v; refaceRebuild(); }),
      );
    };
    renderFace();
    box.append(el('details', { open: true }, el('summary', {}, 'Face'), faceBox));

    // voice
    const clipsFor = this.data.clips.filter(c => c.who === d.uid).length;
    box.append(el('details', { open: true }, el('summary', {}, 'Voice'),
      el('div.btnrow', {},
        el('button.small' + (this.liveWho === d.uid ? '.active' : ''), { onclick: () => { this.liveWho = d.uid; $('#liveWho').value = d.uid; this.renderCast(); this.renderInspector(); if (!this.micStream) this.toggleMic(); } }, '🎤 Talk as this character'),
        el('button.small', { onclick: () => { this.liveWho = d.uid; this.voiceOver(); } }, '🎙 Record a line'),
        el('label.btn.small', {}, '＋ Audio file', el('input', { type: 'file', accept: 'audio/*', hidden: true, onchange: e => { const fl = e.target.files[0]; if (fl) this.addAudio(fl, fl.name.replace(/\.[^.]+$/, ''), d.uid); } })),
      ),
      el('p.hint', {}, clipsFor ? `${clipsFor} voice clip(s) belong to this character.` : 'No voice clips yet.'),
      select('Voice effect', VOICE_FX, d.voiceFx || 'none', v => { d.voiceFx = v; this.dirty(); toast(FX_RATE[v] ? 'Pitch changes apply to recorded lines and audio files; your live mic gets the tone.' : 'Voice effect set.'); }),
      range('Mouth sensitivity', d.sens ?? 1, 0.3, 2.5, 0.05, v => { d.sens = v; this.dirty(); }),
      el('p.hint', {}, 'Tip: the “Talk bounce” motion makes the whole body bob while it talks.'),
    ));
  }
}
