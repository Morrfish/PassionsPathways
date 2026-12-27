/* 3D helpers: renderer, textures, the Blender props (models/props.glb), picture sprites, and the two heroes
   (shared family Blender models through MackModels when they are there, a simple code figure otherwise). */
(function () {
  "use strict";
  const R = window.R, T = window.THREE;
  const G3 = R.G3 = { props: {}, ready: null, people: {} };
  const FILE = location.protocol === "file:";
  let renderer = null, texCache = {}, litMat, glowMat, shadowGeo, shadowMat;

  G3.init = function (canvas) {
    if (!T) return false;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !R.isTouch, powerPreference: "high-performance" }); } catch (e) { return false; }
    G3.renderer = renderer; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, R.isTouch ? 1.5 : 2));
    renderer.autoClear = false;
    litMat = new T.MeshLambertMaterial({ vertexColors: true }); glowMat = new T.MeshBasicMaterial({ vertexColors: true });
    shadowGeo = new T.CircleGeometry(0.5, 16); shadowGeo.rotateX(-Math.PI / 2);
    shadowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
    return true;
  };
  G3.size = function (w, h) { if (renderer) renderer.setSize(w, h, false); G3.w = w; G3.h = h; };

  /* ---------- textures and picture sprites ---------- */
  G3.tex = function (key, rx, ry) {      // key like "tex/desk" or "sprites/ink-drop"
    const id = key + "|" + (rx || 0) + "|" + (ry || 0);
    if (id in texCache) return texCache[id];
    const have = (window.RICK_HAVE || []).indexOf(key) >= 0 || key.startsWith("data:");
    if (!have) return texCache[id] = null;
    const url = key.startsWith("data:") ? key : (FILE && window.RICK_PACK && window.RICK_PACK[key]) ? window.RICK_PACK[key] : key + ".webp";
    const t = new T.TextureLoader().load(url); t.colorSpace = T.SRGBColorSpace;
    if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry || rx); }
    return texCache[id] = t;
  };
  G3.mat = function (texName, color, rx, ry) {
    const t = texName ? G3.tex("tex/" + texName, rx || 1, ry) : null;
    return new T.MeshLambertMaterial(t ? { map: t } : { color: color || 0x888888 });
  };
  G3.sky = function (scene, name, color) {
    scene.background = new T.Color(color || 0x223355);
    const t = name ? G3.tex("tex/sky-" + name) : null; if (!t) return null;
    const m = new T.Mesh(new T.SphereGeometry(400, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -1; scene.add(m); return m;
  };
  const sprMats = {};
  G3.sprite = function (name, h, key) {   // upright picture that always faces the camera, feet at its position
    const k = key || ("sprites/" + name);
    let m = sprMats[k];
    if (!m) {
      const t = G3.tex(k);
      m = sprMats[k] = new T.SpriteMaterial(t ? { map: t, transparent: true, alphaTest: 0.08 } : { color: 0x3b4a9a });
      m._aspect = 0.8;
      if (t) { const chk = () => { if (t.image && t.image.width) { m._aspect = t.image.width / t.image.height; (m._users || []).forEach(s => s.scale.set(s.userData.h * m._aspect, s.userData.h, 1)); m._users = null; } else setTimeout(chk, 120); }; m._users = []; chk(); }
    }
    const s = new T.Sprite(m); s.center.set(0.5, 0); s.userData.h = h; s.scale.set(h * m._aspect, h, 1);
    if (m._users) m._users.push(s);
    return s;
  };
  G3.shadow = function (r) { const m = new T.Mesh(shadowGeo, shadowMat); m.scale.setScalar((r || 0.5) * 2); m.renderOrder = 1; return m; };
  G3.lights = function (scene, sky, ground, sun) {
    scene.add(new T.HemisphereLight(sky || 0xffffff, ground || 0x8a7a66, 1.5));
    const d = new T.DirectionalLight(sun || 0xffffff, 1.6); d.position.set(6, 12, 8); scene.add(d); return d;
  };

  /* ---------- a tiny .glb reader for the Blender props (flat colours become vertex colours) ---------- */
  function parseGLB(buf) {
    const dv = new DataView(buf); let off = 12, json = null, bin = null;
    while (off < dv.byteLength) {
      const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
      if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
      else if (type === 0x004E4942) bin = buf.slice(off + 8, off + 8 + len);
      off += 8 + len;
    }
    const acc = function (i) {
      const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
      const C = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType];
      return new C(bin, (v.byteOffset || 0) + (a.byteOffset || 0), a.count * n);
    };
    const meshes = (json.meshes || []).map(function (m) {
      const B = [{ p: [], n: [], c: [] }, { p: [], n: [], c: [] }];
      m.primitives.forEach(function (pr) {
        const mt = json.materials && pr.material != null ? json.materials[pr.material] : {}, pb = mt.pbrMetallicRoughness || {}, col = pb.baseColorFactor || [0.8, 0.8, 0.8, 1];
        const glow = mt.emissiveFactor && (mt.emissiveFactor[0] + mt.emissiveFactor[1] + mt.emissiveFactor[2]) > 0.05;
        const P = acc(pr.attributes.POSITION), N = pr.attributes.NORMAL != null ? acc(pr.attributes.NORMAL) : null, I = pr.indices != null ? acc(pr.indices) : null, b = B[glow ? 1 : 0];
        const cnt = I ? I.length : P.length / 3;
        for (let k = 0; k < cnt; k++) {
          const i = I ? I[k] : k;
          b.p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (N) b.n.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); else b.n.push(0, 1, 0);
          b.c.push(col[0], col[1], col[2]);
        }
      });
      return B.map(function (b, gi) {
        if (!b.p.length) return null;
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(b.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(b.c, 3));
        return g;
      });
    });
    const nodes = json.nodes.map(function (n) {
      const o = new T.Object3D(); o.name = n.name || "";
      if (n.translation) o.position.fromArray(n.translation); if (n.rotation) o.quaternion.fromArray(n.rotation); if (n.scale) o.scale.fromArray(n.scale);
      if (n.mesh != null) meshes[n.mesh].forEach(function (g, gi) { if (g) o.add(new T.Mesh(g, gi ? glowMat : litMat)); });
      return o;
    });
    json.nodes.forEach(function (n, i) { (n.children || []).forEach(c => nodes[i].add(nodes[c])); });
    const out = {};
    (json.scenes[json.scene || 0].nodes || []).forEach(i => { out[nodes[i].name] = nodes[i]; });
    return out;
  }
  function loadProps() {
    if (FILE || !window.fetch) {
      return new Promise(function (res) {
        try {
          const s = atob(window.RICK_GLB || ""), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
          if (s.length) G3.props = parseGLB(u.buffer);
        } catch (e) { console.warn("props", e); }
        res();
      });
    }
    return fetch("models/props.glb").then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) G3.props = parseGLB(b); }).catch(function () { });
  }
  // a copy of a Blender prop by name (a plain box when it is missing, so nothing ever breaks)
  G3.prop = function (name, scale) {
    let o;
    if (G3.props[name]) o = G3.props[name].clone(true);
    else { o = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: 0xb08a5a })); o.position.y = 0.5; const g = new T.Group(); g.add(o); o = g; }
    o.position.set(0, 0, 0); if (scale) o.scale.setScalar(scale);
    return o;
  };
  G3.part = (root, name) => root.getObjectByName(name);

  /* ---------- the heroes ---------- */
  const LOOKS = {
    rick: { skin: 0xe8b890, hair: 0x5a5a5e, shirt: 0x5f7088, pants: 0x3f5273, shoes: 0x6b4426, apron: 0xc9a063, h: 1.8 },
    courtnee: { skin: 0xe2b08a, hair: 0x4a3a30, shirt: 0x6b4426, pants: 0x3a3a44, shoes: 0x26262c, apron: 0xd8c8a0, h: 1.78 }
  };
  function codeFigure(id) {       // stand-in used only until the shared Blender people are in models/
    const L = LOOKS[id], root = new T.Group(), bones = {}, M = c => new T.MeshLambertMaterial({ color: c });
    const mk = (name, parent, x, y, z) => { const b = new T.Object3D(); b.position.set(x, y, z); parent.add(b); bones[name] = b; return b; };
    const add = (b, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); b.add(m); return m; };
    const hips = mk("Hips", root, 0, 0.8, 0), chest = mk("Chest", hips, 0, 0.35, 0), head = mk("Head", chest, 0, 0.45, 0);
    bones.Spine = hips; bones.Neck = chest;
    const shirt = M(L.shirt), skin = M(L.skin), pants = M(L.pants);
    add(hips, new T.CapsuleGeometry(0.24, 0.5, 4, 10), shirt, 0, 0.2, 0);
    if (id === "courtnee") add(hips, new T.CylinderGeometry(0.26, 0.4, 0.8, 10), shirt, 0, -0.25, 0); else add(hips, new T.BoxGeometry(0.44, 0.6, 0.1), M(L.apron), 0, 0.05, 0.2);
    add(head, new T.SphereGeometry(0.3, 14, 10), skin, 0, 0.2, 0); add(head, new T.SphereGeometry(0.31, 14, 10, 0, 7, 0, 1.2), M(L.hair), 0, 0.22, -0.02);
    if (id === "rick") add(head, new T.SphereGeometry(0.2, 10, 8), M(0x8a8a8e), 0, 0.06, 0.14);
    [-1, 1].forEach(function (s) {
      const side = s < 0 ? "L" : "R";
      const ua = mk("UpperArm." + side, chest, s * 0.3, 0.3, 0); add(ua, new T.CapsuleGeometry(0.08, 0.4, 3, 8), shirt, 0, -0.25, 0);
      const hand = mk("Hand." + side, ua, 0, -0.55, 0); add(hand, new T.SphereGeometry(0.09, 8, 6), skin); bones["LowerArm." + side] = ua;
      const ul = mk("UpperLeg." + side, hips, s * 0.13, 0, 0); add(ul, new T.CapsuleGeometry(0.1, 0.5, 3, 8), pants, 0, -0.38, 0);
      const ft = mk("Foot." + side, ul, 0, -0.74, 0.05); add(ft, new T.BoxGeometry(0.16, 0.12, 0.3), M(L.shoes)); bones["LowerLeg." + side] = ul;
    });
    let anim = "Idle", t = 0;
    return {
      root: root, bones: bones, play: function (n) { anim = n; }, setColors: function () { }, attach: function (b, o) { (bones[b] || root).add(o); },
      update: function (dt) {
        t += dt; const run = anim === "Run" ? 1 : anim === "Walk" ? 0.6 : 0, sw = Math.sin(t * (9 + run * 4)) * run * 0.9;
        bones["UpperLeg.L"].rotation.x = sw; bones["UpperLeg.R"].rotation.x = -sw; bones["UpperArm.L"].rotation.x = -sw * 0.8; bones["UpperArm.R"].rotation.x = sw * 0.8;
        bones["UpperArm.L"].rotation.z = bones["UpperArm.R"].rotation.z = 0; hips.position.y = 0.8 + Math.abs(Math.sin(t * 9)) * run * 0.05; hips.rotation.x = 0;
        if (anim === "Jump" || anim === "Fall") { bones["UpperArm.L"].rotation.z = -2.2; bones["UpperArm.R"].rotation.z = 2.2; bones["UpperLeg.L"].rotation.x = 0.5; bones["UpperLeg.R"].rotation.x = -0.3; }
        if (anim === "Cheer") { bones["UpperArm.L"].rotation.z = -2.6; bones["UpperArm.R"].rotation.z = 2.6; hips.position.y = 0.8 + Math.abs(Math.sin(t * 8)) * 0.15; }
        if (anim === "Sit" || anim === "Drive") { bones["UpperLeg.L"].rotation.x = bones["UpperLeg.R"].rotation.x = -1.4; hips.position.y = 0.45; bones["UpperArm.L"].rotation.x = bones["UpperArm.R"].rotation.x = -1.1; }
        if (anim === "Sad") hips.rotation.x = 0.3;
      }
    };
  }
  const tmp = T ? new T.Vector3() : null;
  // G3.hero(id) -> { root, play(name), update(dt), hold(bone, object, dx,dy,dz), drop(object), color(map), h }
  G3.hero = function (id) {
    let m = null;
    const src = G3.people[id];
    if (src) { try { m = src.clone ? src.clone() : null; } catch (e) { m = null; } if (m && !m.root) m = null; }
    const shared = !!m; if (!m) m = codeFigure(id);
    const root = new T.Group(); root.add(m.root);
    const held = [], H = { root: root, model: m, shared: shared, h: LOOKS[id].h, id: id, cur: "" };
    H.play = function (n, fade) { if (H.cur === n) return; H.cur = n; try { m.play(n, fade == null ? 0.15 : fade); } catch (e) { } };
    H.color = function (map) { try { if (m.setColors) m.setColors(map); } catch (e) { } };
    H.hold = function (bone, obj, dx, dy, dz) { obj.userData.bone = bone; obj.userData.off = new T.Vector3(dx || 0, dy || 0, dz || 0); held.push(obj); root.add(obj); return obj; };
    H.drop = function (obj) { const i = held.indexOf(obj); if (i >= 0) held.splice(i, 1); root.remove(obj); };
    H.dropAll = function () { while (held.length) root.remove(held.pop()); };
    H.update = function (dt) {
      try { m.update(dt); } catch (e) { }
      if (!held.length) return;
      root.updateWorldMatrix(true, true);
      for (let i = 0; i < held.length; i++) {
        const o = held[i], b = m.bones && m.bones[o.userData.bone];
        if (b) { b.getWorldPosition(tmp); root.worldToLocal(tmp); o.position.copy(tmp).add(o.userData.off); } else o.position.copy(o.userData.off).y += 1;
      }
    };
    return H;
  };
  function loadPeople() {
    return new Promise(function (res) {
      const done = () => res(); let left = 2;
      const go = function () {
        const MM = window.MackModels; if (!MM || !MM.load) return done();
        ["rick", "courtnee"].forEach(function (id) {
          let p; try { p = MM.load(id, { base: "../../models/" }); } catch (e) { p = Promise.reject(e); }
          Promise.resolve(p).then(m => { if (m && m.root) G3.people[id] = m; }).catch(function () { }).then(() => { if (--left === 0) done(); });
        });
      };
      if (window.MackModels) go(); else done();
      setTimeout(done, 6000);
    });
  }
  G3.load = function () { return G3.ready || (G3.ready = Promise.all([loadProps(), loadPeople()])); };

  /* ---------- drawing one or two views (split screen) ---------- */
  G3.render = function (scene, cams) {
    if (!renderer) return;
    const w = G3.w, h = G3.h; renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear();
    if (cams.length === 1) { cams[0].aspect = w / h; cams[0].updateProjectionMatrix(); renderer.render(scene, cams[0]); return; }
    renderer.setScissorTest(true);
    for (let i = 0; i < 2; i++) {
      const x = i ? Math.ceil(w / 2) + 1 : 0, vw = Math.floor(w / 2) - 1;
      renderer.setViewport(x, 0, vw, h); renderer.setScissor(x, 0, vw, h);
      cams[i].aspect = vw / h; cams[i].updateProjectionMatrix(); renderer.clear(); renderer.render(scene, cams[i]);
    }
    renderer.setScissorTest(false);
  };
  G3.dispose = function (scene) {
    scene.traverse(function (o) {
      if (o.geometry && o.geometry !== shadowGeo && o.userData.own) o.geometry.dispose();
    });
  };
})();
