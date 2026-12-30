/* 3D helpers: renderer, textures, the Blender props (models/props.glb), picture sprites, and the two heroes
   (shared family Blender models through MackModels when they are there, a simple code figure otherwise).
   The props carry real UVs and a SURFACE per part (wood, stone, metal, brick ...). One picture, tex/prop-layers,
   holds a grey tile for each surface; it is cut into a texture array and multiplied over the flat colours in the
   props' one shared material, so every prop is textured and still costs a single draw call. */
(function () {
  "use strict";
  const R = window.R, T = window.THREE;
  const G3 = R.G3 = { props: {}, ready: null, people: {} };
  const FILE = location.protocol === "file:";
  let renderer = null, texCache = {}, litMat, glowMat, shadowGeo, shadowMat;
  const SURF = ["pencil", "wood", "stone", "metal", "brick", "roof", "bark", "leaves", "plaster", "felt", "canyon", "scrap", "pages", "ink", "sand", "water"];
  const layerU = { tex: { value: null }, on: { value: 0 } };

  G3.init = function (canvas) {
    if (!T) return false;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !R.isTouch, powerPreference: "high-performance" }); } catch (e) { return false; }
    G3.renderer = renderer; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, R.isTouch ? 1.5 : 2));
    renderer.autoClear = false;
    // soft sun shadows on computers; phones and tablets keep the cheap round blob shadows only
    G3.shadows = !R.isTouch && !R.q.get("noshadow") || !!R.q.get("shadow");
    if (G3.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    litMat = new T.MeshLambertMaterial({ vertexColors: true }); glowMat = new T.MeshBasicMaterial({ vertexColors: true });
    G3.litMat = litMat; G3.glowMat = glowMat;
    if (renderer.capabilities.isWebGL2 && T.DataArrayTexture) {
      layerU.tex.value = new T.DataArrayTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, 1); layerU.tex.value.needsUpdate = true;
      litMat.onBeforeCompile = function (sh) {
        sh.uniforms.propLayers = layerU.tex; sh.uniforms.propOn = layerU.on;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 puv;\nvarying vec3 vPuv;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPuv = puv;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform highp sampler2DArray propLayers;\nuniform float propOn;\nvarying vec3 vPuv;")
          .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(1.0), texture(propLayers, vec3(vPuv.xy, floor(vPuv.z + 0.5))).rgb * 1.16, propOn);");
      };
      loadLayers();
    }
    shadowGeo = new T.CircleGeometry(0.5, 16); shadowGeo.rotateX(-Math.PI / 2);
    shadowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: G3.shadows ? 0.2 : 0.3, depthWrite: false, map: blobTex() });
    return true;
  };
  function blobTex() {          // a soft round shadow: dark in the middle, fading out
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c); return t;
  }
  function loadLayers() {        // tex/prop-layers: 4 x 4 grey tiles of 256 px -> one 16-layer texture
    const key = "tex/prop-layers"; if ((window.RICK_HAVE || []).indexOf(key) < 0) return;
    const im = new Image();
    im.onload = function () {
      try {
        const n = 256, c = document.createElement("canvas"); c.width = c.height = n * 4; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, n * 4, n * 4);
        const data = new Uint8Array(n * n * 4 * 16);
        for (let i = 0; i < 16; i++) data.set(g.getImageData((i % 4) * n, (i >> 2) * n, n, n).data, i * n * n * 4);
        const t = new T.DataArrayTexture(data, n, n, 16); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
        layerU.tex.value = t; layerU.on.value = 1;
      } catch (e) { console.warn("prop layers", e); }
    };
    im.src = (FILE && window.RICK_PACK && window.RICK_PACK[key]) ? window.RICK_PACK[key] : key + ".webp?v=5";
  }
  G3.size = function (w, h) { if (renderer) renderer.setSize(w, h, false); G3.w = w; G3.h = h; };

  /* ---------- textures and picture sprites ---------- */
  G3.tex = function (key, rx, ry) {      // key like "tex/desk" or "sprites/ink-drop"
    const id = key + "|" + (rx || 0) + "|" + (ry || 0);
    if (id in texCache) return texCache[id];
    const have = (window.RICK_HAVE || []).indexOf(key) >= 0 || key.startsWith("data:");
    if (!have) return texCache[id] = null;
    const url = key.startsWith("data:") ? key : (FILE && window.RICK_PACK && window.RICK_PACK[key]) ? window.RICK_PACK[key] : key + ".webp?v=5";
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
  G3.shadow = function (r) { const m = new T.Mesh(shadowGeo, shadowMat); m.scale.setScalar((r || 0.5) * 2.5); m.renderOrder = 1; return m; };
  // sky light from above, bounce light from the ground, one warm key light (the sun or the desk lamp) and a
  // soft cool fill from the other side so the shaded faces keep their colour
  const SUN = T ? new T.Vector3(7, 13, 6) : null;
  G3.lights = function (scene, sky, ground, sun, opt) {
    opt = opt || {};
    scene.add(new T.HemisphereLight(sky || 0xffffff, ground || 0x8a7a66, opt.amb != null ? opt.amb : 0.95));
    const d = new T.DirectionalLight(sun || 0xfff2dc, opt.key != null ? opt.key : 2.45); d.position.copy(SUN); scene.add(d); scene.add(d.target);
    const f = new T.DirectionalLight(opt.fill || 0xa8c4ff, 0.4); f.position.set(-8, 5, -7); scene.add(f);
    if (G3.shadows && opt.shadow !== false) {
      const r = opt.range || 24; d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
      const c = d.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = 80; c.updateProjectionMatrix();
      d.shadow.bias = -0.0006; d.shadow.normalBias = 0.05; d.shadow.radius = 2.5;
    }
    scene.userData.sun = d; return d;
  };
  // keep the sun's shadow box around the place the camera looks at
  G3.sunAt = function (scene, x, y, z) { const d = scene.userData.sun; if (!d) return; d.target.position.set(x, y, z); d.position.set(x + SUN.x * 2, y + SUN.y * 2, z + SUN.z * 2); };
  // let an object cast and take sun shadows (does nothing on phones)
  G3.shade = function (o, cast, take) {
    if (!G3.shadows || !o) return o;
    o.traverse(function (m) { if (!m.isMesh || m.isSprite) return; const mt = m.material; if (mt && (mt.transparent || mt.isMeshBasicMaterial)) return; if (cast !== false) m.castShadow = true; if (take !== false) m.receiveShadow = true; });
    return o;
  };
  // sky colour, horizon haze and fog in one call: far things fade into the haze colour
  G3.haze = function (scene, color, near, far) { scene.fog = new T.Fog(color, near, far); };

  /* ---------- little puffs: dust, sparkles, splashes. All of a level's puffs are ONE draw call. ---------- */
  G3.puffs = function (scene, max) {
    max = max || 120;
    const geo = new T.IcosahedronGeometry(1, 0), mat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false });
    const im = new T.InstancedMesh(geo, mat, max), list = [], col = new T.Color(), o = new T.Object3D();
    im.count = 0; im.frustumCulled = false; im.renderOrder = 2; im.setColorAt(0, col.set(0xffffff)); scene.add(im);
    return {
      mesh: im,
      // add(x, y, z, colour, how many, { sp: speed, up: lift, g: gravity, life, size, spread })
      add: function (x, y, z, c, n, q) {
        q = q || {}; const sp = q.sp != null ? q.sp : 3, up = q.up != null ? q.up : 4, sprd = q.spread || 0;
        for (let i = 0; i < (n || 6); i++) {
          if (list.length >= max) list.shift();
          list.push({ x: x + R.rand(-sprd, sprd), y: y, z: z + R.rand(-sprd, sprd), vx: R.rand(-sp, sp), vy: q.ball ? R.rand(-sp, sp) : q.flat ? R.rand(0.2, up) : R.rand(up * 0.35, up), vz: R.rand(-sp, sp), t: 0, life: (q.life || 0.5) * R.rand(0.75, 1.15), g: q.g != null ? q.g : 12, s: (q.size || 0.16) * R.rand(0.7, 1.25), c: c });
        }
      },
      step: function (dt, dz) {
        let n = 0;
        for (let i = 0; i < list.length; i++) {
          const p = list[i]; p.t += dt; if (p.t >= p.life) continue;
          p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + (dz || 0);
          const k = p.t / p.life, s = p.s * (k < 0.15 ? 0.5 + k / 0.3 : 1 - (k - 0.15) / 0.85 * 0.9);
          o.position.set(p.x, p.y, p.z); o.scale.setScalar(s); o.rotation.set(p.t * 5, p.t * 3, 0); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n, col.set(p.c)); list[n++] = p;
        }
        list.length = n; im.count = n;
        if (n) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
      }
    };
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
      const B = [{ p: [], n: [], c: [], u: [] }, { p: [], n: [], c: [], u: [] }];
      m.primitives.forEach(function (pr) {
        const mt = json.materials && pr.material != null ? json.materials[pr.material] : {}, pb = mt.pbrMetallicRoughness || {}, col = pb.baseColorFactor || [0.8, 0.8, 0.8, 1];
        const glow = mt.emissiveFactor && (mt.emissiveFactor[0] + mt.emissiveFactor[1] + mt.emissiveFactor[2]) > 0.05;
        const P = acc(pr.attributes.POSITION), N = pr.attributes.NORMAL != null ? acc(pr.attributes.NORMAL) : null, I = pr.indices != null ? acc(pr.indices) : null, b = B[glow ? 1 : 0];
        const UV = pr.attributes.TEXCOORD_0 != null ? acc(pr.attributes.TEXCOORD_0) : null, layer = Math.max(0, SURF.indexOf(String(mt.name || "").split("|")[1] || "pencil"));
        const cnt = I ? I.length : P.length / 3;
        for (let k = 0; k < cnt; k++) {
          const i = I ? I[k] : k;
          b.p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (N) b.n.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); else b.n.push(0, 1, 0);
          b.c.push(col[0], col[1], col[2]); if (UV) b.u.push(UV[i * 2], UV[i * 2 + 1], layer); else b.u.push(0, 0, layer);
        }
        if (!UV) b.box = true;
      });
      return B.map(function (b, gi) {
        if (!b.p.length) return null;
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(b.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(b.c, 3));
        if (!gi) { if (b.box) boxUV(b.p, b.u); g.setAttribute("puv", new T.Float32BufferAttribute(b.u, 3)); }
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
  // UVs for a prop: each triangle is mapped flat from the side it faces most (the same box projection as
  // tools/build_props.py makes in Blender), at one scale for the whole prop, so the surface tiles never stretch
  function boxUV(p, u) {
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < p.length; i++) { const a = i % 3; if (p[i] < lo[a]) lo[a] = p[i]; if (p[i] > hi[a]) hi[a] = p[i]; }
    const k = Math.min(3, Math.max(0.28, 1.4 / Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 0.01)));
    for (let t = 0; t < p.length; t += 9) {
      const ax = p[t + 3] - p[t], ay = p[t + 4] - p[t + 1], az = p[t + 5] - p[t + 2], bx = p[t + 6] - p[t], by = p[t + 7] - p[t + 1], bz = p[t + 8] - p[t + 2];
      const nx = Math.abs(ay * bz - az * by), ny = Math.abs(az * bx - ax * bz), nz = Math.abs(ax * by - ay * bx);
      for (let v = 0; v < 3; v++) {
        const x = p[t + v * 3], y = p[t + v * 3 + 1], z = p[t + v * 3 + 2], o = (t / 3 + v) * 3;
        if (ny >= nx && ny >= nz) { u[o] = x * k; u[o + 1] = -z * k; } else if (nz >= nx) { u[o] = x * k; u[o + 1] = y * k; } else { u[o] = -z * k; u[o + 1] = y * k; }
      }
    }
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
    return G3.shade(o);
  };
  G3.part = (root, name) => root.getObjectByName(name);
  // many copies of one small prop as ONE draw call (two when it has glowing parts): list of [x, y, z, turn, size]
  const dummy = T ? new T.Object3D() : null;
  G3.scatter = function (name, list) {
    const src = G3.props[name], grp = new T.Group(); if (!src || !list.length) return grp;
    src.children.forEach(function (ch) {
      if (!ch.isMesh) return; const im = new T.InstancedMesh(ch.geometry, ch.material, list.length);
      list.forEach(function (q, i) { dummy.position.set(q[0], q[1], q[2]); dummy.rotation.set(0, q[3] || 0, 0); dummy.scale.setScalar(q[4] || 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; grp.add(im);
      if (G3.shadows && ch.material === litMat) { im.castShadow = true; im.receiveShadow = true; }
    });
    return grp;
  };
  // many still props baked into ONE mesh (two when some parts glow): items are [name, x, y, z, turn, size]
  G3.merge = function (items) {
    const B = [{ p: [], n: [], c: [], u: [] }, { p: [], n: [], c: [], u: [] }], grp = new T.Group(), v = new T.Vector3(), nm = new T.Matrix3();
    items.forEach(function (q) {
      const src = G3.props[q[0]]; if (!src) return;
      const o = src.clone(true); o.position.set(q[1], q[2], q[3]); o.rotation.y = q[4] || 0; o.scale.setScalar(q[5] || 1); o.updateMatrixWorld(true);
      o.traverse(function (ch) {
        if (!ch.isMesh) return; const b = B[ch.material === glowMat ? 1 : 0], a = ch.geometry.attributes, P = a.position.array, N = a.normal.array, C = a.color.array, U = a.puv ? a.puv.array : null;
        nm.getNormalMatrix(ch.matrixWorld);
        for (let i = 0; i < P.length; i += 3) {
          v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(ch.matrixWorld); b.p.push(v.x, v.y, v.z);
          v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z);
          b.c.push(C[i], C[i + 1], C[i + 2]); if (U) b.u.push(U[i], U[i + 1], U[i + 2]); else b.u.push(0, 0, 0);
        }
      });
    });
    B.forEach(function (b, gi) {
      if (!b.p.length) return; const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(b.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(b.c, 3)); g.setAttribute("puv", new T.Float32BufferAttribute(b.u, 3));
      const me = new T.Mesh(g, gi ? glowMat : litMat); me.userData.own = true; me.frustumCulled = false; grp.add(me);
      if (G3.shadows && !gi) { me.castShadow = true; me.receiveShadow = true; }
    });
    return grp;
  };
  // a flat painted picture standing far away (not lit, not fogged unless asked): key like "sprites/world-03"
  G3.board = function (key, w, h, opt) {
    const t = G3.tex(key); if (!t) return null; opt = opt || {};
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: !!opt.alpha, alphaTest: opt.alpha ? 0.05 : 0, fog: !!opt.fog, depthWrite: !opt.alpha, color: opt.color || 0xffffff, opacity: opt.opacity == null ? 1 : opt.opacity, side: T.DoubleSide }));
    if (opt.opacity != null) m.material.transparent = true;
    return m;
  };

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
  const tmp = T ? new T.Vector3() : null, tq = T ? new T.Quaternion() : null, tq2 = T ? new T.Quaternion() : null;
  // G3.hero(id) -> { root, play(name), update(dt), hold(bone, object, dx,dy,dz, worn), drop(object), color(map), h }
  // worn: the thing is strapped to that part of the body, so it also leans and twists with it (a pack on his back,
  // a sash across his chest); without it the thing only follows the bone's position and stays upright (a held tool).
  G3.hero = function (id) {
    let m = null;
    const src = G3.people[id];
    if (src) { try { m = src.clone ? src.clone() : null; } catch (e) { m = null; } if (m && !m.root) m = null; }
    const shared = !!m; if (!m) m = codeFigure(id);
    // Rick's flannel: the painted plaid (tex/plaid) on the "Shirt" part of the shared model, only in this game.
    // Without the picture, or if the model has no such part, the shirt keeps its flat colour.
    if (shared && id === "rick") try {
      const slot = (m.materials || []).indexOf("Shirt"), u = m.mesh && m.mesh.material && m.mesh.material.userData.plaid;
      const t = u && slot >= 0 ? G3.tex("tex/plaid", 1, 1) : null;
      if (t) { plaidU.value = t; u.value = slot; }
    } catch (e) { }
    const root = new T.Group(); root.add(m.root);
    const held = [], H = { root: root, model: m, shared: shared, h: LOOKS[id].h, id: id, cur: "" };
    H.play = function (n, fade) { if (H.cur === n) return; H.cur = n; try { m.play(n, fade == null ? 0.15 : fade); } catch (e) { } };
    H.color = function (map) { try { if (m.setColors) m.setColors(map); } catch (e) { } };
    H.hold = function (bone, obj, dx, dy, dz, worn) { obj.userData.bone = bone; obj.userData.off = new T.Vector3(dx || 0, dy || 0, dz || 0); obj.userData.worn = !!worn && shared; held.push(obj); root.add(obj); return obj; };
    H.drop = function (obj) { const i = held.indexOf(obj); if (i >= 0) held.splice(i, 1); root.remove(obj); };
    H.dropAll = function () { while (held.length) root.remove(held.pop()); };
    H.update = function (dt) {
      try { m.update(dt); } catch (e) { }
      if (!held.length) return;
      root.updateWorldMatrix(true, true);
      for (let i = 0; i < held.length; i++) {
        const o = held[i], b = m.bones && m.bones[o.userData.bone];
        if (b && o.userData.worn) {       // the shared people's bones have no turn of their own at rest, so the bone's turn inside the hero IS the lean
          b.getWorldQuaternion(tq); root.getWorldQuaternion(tq2); tq.premultiply(tq2.invert()); o.quaternion.copy(tq);
          b.getWorldPosition(tmp); root.worldToLocal(tmp); o.position.copy(o.userData.off).applyQuaternion(tq).add(tmp);
        } else if (b) { b.getWorldPosition(tmp); root.worldToLocal(tmp); o.position.copy(tmp).add(o.userData.off); } else o.position.copy(o.userData.off).y += 1;
      }
    };
    return H;
  };
  // the heroes' own material: the shared model's flat colours plus a soft light rim around the outline,
  // so the two friends stand out from the ground and the scenery at any distance
  // ... and, for Rick, a painted cloth pattern on one part of the body. The shared people look their colours up in a
  // 32-texel palette (one texel for each named part), so a part is known by where its vertices point in that palette;
  // the pattern is laid over the body as it stands in its rest pose (front/back and the two sides), so it moves with him.
  G3.rim = { value: null };
  const plaidU = { value: null };
  function heroMat(tex) {
    const m = new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5 });
    if (!G3.rim.value) G3.rim.value = new T.Color(0xfff3d0);
    m.userData.plaid = { value: -1 };      // palette slot that wears the pattern; -1 = none
    m.onBeforeCompile = function (sh) {
      sh.uniforms.rimCol = G3.rim; sh.uniforms.plaidMap = plaidU; sh.uniforms.plaidSlot = m.userData.plaid;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRest;\nvarying vec3 vRestN;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position; vRestN = normal;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 rimCol;\nuniform sampler2D plaidMap;\nuniform float plaidSlot;\nvarying vec3 vRest;\nvarying vec3 vRestN;")
        .replace("#include <map_fragment>", "#include <map_fragment>\n{ vec3 pw = abs(normalize(vRestN)); float pk = smoothstep(0.35, 0.65, pw.x / (pw.x + pw.z + 0.0001));\n"
          + "vec3 pc = mix(texture2D(plaidMap, vRest.xy * 2.2).rgb, texture2D(plaidMap, vRest.zy * 2.2).rgb, pk);\n"
          + "float pm = step(0.0, plaidSlot) * (1.0 - step(0.45, abs(vMapUv.x * 32.0 - 0.5 - plaidSlot)));\ndiffuseColor.rgb = mix(diffuseColor.rgb, pc, pm); }")
        .replace("#include <opaque_fragment>", "float rimK = 1.0 - clamp(dot(normalize(vViewPosition), normalize(normal)), 0.0, 1.0);\noutgoingLight += rimCol * (rimK * rimK * rimK) * 0.55;\n#include <opaque_fragment>");
    };
    m.customProgramCacheKey = function () { return "rickhero2"; };
    return m;
  }
  function loadPeople() {
    return new Promise(function (res) {
      const done = () => res(); let left = 2;
      const go = function () {
        const MM = window.MackModels; if (!MM || !MM.load) return done();
        ["rick", "courtnee"].forEach(function (id) {
          let p; try { p = MM.load(id, { base: "../../models/", makeMaterial: heroMat, castShadow: G3.shadows }); } catch (e) { p = Promise.reject(e); }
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
