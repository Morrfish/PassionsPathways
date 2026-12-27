// 3D models: the Blender-made instruments and stage gear (models/karah-props.glb) and the people
// (the library's shared family models through MackModels, with a simple code-built stand-in until those load).
(function () {
  "use strict";
  var KG = window.KG, T = window.THREE;
  var M = KG.Models = { props: null };

  // ---------------------------------------------------------------- a tiny .glb reader (meshes, flat colours, nodes)
  function parseGLB(buf) {
    var dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a glb");
    var off = 12, json = null, bin = null;
    while (off < dv.byteLength) {
      var len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
      if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
      else if (type === 0x004e4942) bin = buf.slice(off + 8, off + 8 + len);
      off += 8 + len;
    }
    var SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
    var ARR = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
    function acc(i) {
      var a = json.accessors[i], bv = json.bufferViews[a.bufferView], C = ARR[a.componentType];
      return { array: new C(bin, (bv.byteOffset || 0) + (a.byteOffset || 0), a.count * SIZE[a.type]), size: SIZE[a.type] };
    }
    var mats = (json.materials || []).map(function (m) {
      var p = m.pbrMetallicRoughness || {}, c = p.baseColorFactor || [1, 1, 1, 1];
      var mat = new T.MeshStandardMaterial({ roughness: p.roughnessFactor != null ? p.roughnessFactor : 0.6, metalness: Math.min(0.25, p.metallicFactor != null ? p.metallicFactor : 0) });
      mat.color.setRGB(c[0], c[1], c[2]);
      if (m.emissiveFactor) {
        var s = (m.extensions && m.extensions.KHR_materials_emissive_strength && m.extensions.KHR_materials_emissive_strength.emissiveStrength) || 1;
        mat.emissive.setRGB(m.emissiveFactor[0], m.emissiveFactor[1], m.emissiveFactor[2]); mat.emissiveIntensity = Math.min(1.2, s);
      }
      return mat;
    });
    var white = new T.MeshStandardMaterial({ color: 0xffffff });
    var meshes = (json.meshes || []).map(function (m) {
      return m.primitives.map(function (p) {
        var g = new T.BufferGeometry(), a = acc(p.attributes.POSITION);
        g.setAttribute("position", new T.BufferAttribute(a.array, 3));
        if (p.attributes.NORMAL != null) g.setAttribute("normal", new T.BufferAttribute(acc(p.attributes.NORMAL).array, 3));
        if (p.indices != null) g.setIndex(new T.BufferAttribute(acc(p.indices).array, 1));
        if (p.attributes.NORMAL == null) g.computeVertexNormals();
        return { g: g, m: p.material != null ? mats[p.material] : white };
      });
    });
    function node(i) {
      var n = json.nodes[i], o = new T.Group();
      o.name = n.name || "";
      if (n.translation) o.position.fromArray(n.translation);
      if (n.rotation) o.quaternion.fromArray(n.rotation);
      if (n.scale) o.scale.fromArray(n.scale);
      if (n.mesh != null) meshes[n.mesh].forEach(function (p) { o.add(new T.Mesh(p.g, p.m)); });
      (n.children || []).forEach(function (c) { o.add(node(c)); });
      return o;
    }
    var scene = new T.Group(), byName = {};
    json.scenes[json.scene || 0].nodes.forEach(function (i) { var o = node(i); scene.add(o); byName[o.name] = o; });
    return { scene: scene, byName: byName, animations: [] };
  }
  M.parseGLB = parseGLB;

  function bytes() {
    if (KG.GLBPACK) {
      var s = atob(KG.GLBPACK), u = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return Promise.resolve(u.buffer);
    }
    if (location.protocol === "file:") return Promise.reject(new Error("no model pack"));
    return fetch("models/karah-props.glb?v=1").then(function (r) { if (!r.ok) throw new Error("props " + r.status); return r.arrayBuffer(); });
  }
  function index(scene) {
    var byName = {};
    scene.children.forEach(function (o) { byName[o.name] = o; });
    scene.traverse(function (o) { if (o.material && o.material.metalness > 0.25) o.material.metalness = 0.25; });   // no sky to reflect: keep metal bright
    return { scene: scene, byName: byName };
  }
  var propsWait = null;
  M.loadProps = function () {
    if (propsWait) return propsWait;
    var MM = window.MackModels, p;
    // the library's shared loader when it is there, else the small reader above
    if (MM && MM.loadGLB && !KG.Q.ownloader) {
      if (KG.GLBPACK && MM.registerPack) MM.registerPack({ "karah-props.glb": KG.GLBPACK });
      p = MM.loadGLB("models/karah-props.glb?v=1").then(function (g) { return index(g.scene); }).catch(function () { return bytes().then(function (b) { return index(parseGLB(b).scene); }); });
    } else p = bytes().then(function (b) { return index(parseGLB(b).scene); });
    propsWait = p.then(function (r) { M.props = r; return r; }).catch(function (e) { console.warn("3D gear did not load: " + e.message); M.props = { byName: {} }; return M.props; });
    return propsWait;
  };
  // a fresh copy of a model (shares shapes and colours); null when it is not there
  M.prop = function (name) {
    var o = M.props && M.props.byName[name];
    return o ? o.clone(true) : null;
  };

  // ---------------------------------------------------------------- people
  // stage clothes from the turnaround sheets
  M.LOOK = {
    karah: { h: 1.62, Skin: "#f2c4a2", Hair: "#6b4226", Shirt: "#7b3fc4", Pants: "#1f1f29", Shoes: "#2aa39a", Accent: "#f2c12e", long: 1 },
    felix: { h: 1.25, Skin: "#f4c9a6", Hair: "#c8904c", Shirt: "#8ed021", Pants: "#4b4b57", Shoes: "#f07a22", Accent: "#f07a22" },
    oliver: { h: 1.45, Skin: "#f2c4a2", Hair: "#7a4a28", Shirt: "#2a4f9a", Pants: "#2a2a36", Shoes: "#2b4ea8", Accent: "#c0392b" },
    eli: { h: 1.6, Skin: "#eebf9c", Hair: "#3a2618", Shirt: "#f2c12e", Pants: "#22222c", Shoes: "#2b4ea8", Accent: "#2b4ea8" },
    laurel: { h: 1.66, Skin: "#f2c4a2", Hair: "#6a4226", Shirt: "#a8242b", Pants: "#2a2a30", Shoes: "#6a3a22", Accent: "#f4ead8", long: 1 },
    rick: { h: 1.8, Skin: "#e9b892", Hair: "#5c5c60", Shirt: "#e07a2a", Pants: "#2f4a7a", Shoes: "#5a3a22", Accent: "#6a6a70", beard: "#8a8a8c" },
    courtnee: { h: 1.78, Skin: "#e9b892", Hair: "#5a4a3c", Shirt: "#7a4a24", Pants: "#6a3f1e", Shoes: "#f4f1ea", Accent: "#f2c12e", robe: 1, bald: 1, beard: "#5a4a3c" }
  };

  function standIn(id) {             // a simple rounded figure with the same bone names, used only if the shared model is missing
    var L = M.LOOK[id] || M.LOOK.karah, h = L.h, s = h / 1.62;
    var mats = {};
    ["Skin", "Hair", "Shirt", "Pants", "Shoes", "Accent"].forEach(function (k) { mats[k] = new T.MeshStandardMaterial({ color: L[k], roughness: 0.7 }); });
    var root = new T.Group(), bones = {};
    function bone(name, parent, x, y, z) { var b = new T.Group(); b.name = name; b.position.set(x, y, z); parent.add(b); bones[name] = b; return b; }
    function part(parent, geo, mat, x, y, z, sx, sy, sz) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy, sz); parent.add(m); return m; }
    var sph = standIn.sph || (standIn.sph = new T.SphereGeometry(1, 16, 12)), cyl = standIn.cyl || (standIn.cyl = new T.CylinderGeometry(1, 1, 1, 10));
    var hips = bone("Hips", root, 0, 0.5 * s, 0), spine = bone("Spine", hips, 0, 0.1 * s, 0), chest = bone("Chest", spine, 0, 0.2 * s, 0);
    var neck = bone("Neck", chest, 0, 0.22 * s, 0), head = bone("Head", neck, 0, 0.06 * s, 0);
    part(spine, sph, mats.Shirt, 0, 0.14 * s, 0, 0.21 * s, 0.3 * s, 0.15 * s);
    if (L.robe) part(hips, new T.CylinderGeometry(0.16 * s, 0.3 * s, 0.6 * s, 12), mats.Shirt, 0, -0.2 * s, 0);
    part(head, sph, mats.Skin, 0, 0.2, 0, 0.2, 0.22, 0.2);
    if (!L.bald) {
      part(head, sph, mats.Hair, 0, 0.26, -0.02, 0.215, 0.2, 0.215);
      if (L.long) { part(head, sph, mats.Hair, 0, 0.05, -0.1, 0.23, 0.32, 0.14); }
    } else part(head, sph, mats.Hair, 0, 0.27, -0.02, 0.19, 0.16, 0.19);
    if (L.beard) part(head, sph, new T.MeshStandardMaterial({ color: L.beard }), 0, 0.09, 0.09, 0.14, 0.1, 0.1);
    var eye = new T.MeshBasicMaterial({ color: 0x241a1a });
    part(head, sph, eye, -0.07, 0.22, 0.185, 0.025, 0.035, 0.02); part(head, sph, eye, 0.07, 0.22, 0.185, 0.025, 0.035, 0.02);
    [["L", 1], ["R", -1]].forEach(function (a) {
      var ua = bone("UpperArm." + a[0], chest, a[1] * 0.2 * s, 0.14 * s, 0), la = bone("LowerArm." + a[0], ua, 0, -0.24 * s, 0), hd = bone("Hand." + a[0], la, 0, -0.22 * s, 0);
      part(ua, cyl, mats.Shirt, 0, -0.12 * s, 0, 0.055 * s, 0.26 * s, 0.055 * s);
      part(la, cyl, mats.Shirt, 0, -0.11 * s, 0, 0.05 * s, 0.24 * s, 0.05 * s);
      part(hd, sph, mats.Skin, 0, -0.03 * s, 0, 0.06 * s, 0.06 * s, 0.06 * s);
      var ul = bone("UpperLeg." + a[0], hips, a[1] * 0.09 * s, 0, 0), ll = bone("LowerLeg." + a[0], ul, 0, -0.23 * s, 0), ft = bone("Foot." + a[0], ll, 0, -0.23 * s, 0);
      part(ul, cyl, mats.Pants, 0, -0.115 * s, 0, 0.075 * s, 0.25 * s, 0.075 * s);
      part(ll, cyl, mats.Pants, 0, -0.115 * s, 0, 0.065 * s, 0.25 * s, 0.065 * s);
      part(ft, sph, mats.Shoes, 0, 0, 0.04 * s, 0.07 * s, 0.045 * s, 0.12 * s);
    });
    var clip = "Idle", t = Math.random() * 6;
    return {
      root: root, bones: bones, standIn: true,
      play: function (n) { clip = n; },
      update: function (dt) {
        t += dt;
        var b = bones, w = Math.sin(t * 8), w2 = Math.sin(t * 4);
        b["UpperArm.L"].rotation.set(0, 0, 0.15); b["UpperArm.R"].rotation.set(0, 0, -0.15); b["LowerArm.L"].rotation.set(0, 0, 0); b["LowerArm.R"].rotation.set(0, 0, 0);
        b.Head.rotation.set(0, 0, 0); hips.position.y = 0.5 * s;
        if (clip === "Play") {
          b["UpperArm.R"].rotation.set(-0.5, 0, -0.25); b["LowerArm.R"].rotation.set(-1.2 + w * 0.25, 0, 0.5);
          b["UpperArm.L"].rotation.set(-0.7, 0, 0.9); b["LowerArm.L"].rotation.set(-0.9, 0, 0.2);
          b.Head.rotation.z = w2 * 0.12; hips.position.y = 0.5 * s + Math.abs(w2) * 0.02;
        } else if (clip === "Cheer" || clip === "Jump") {
          b["UpperArm.L"].rotation.set(0, 0, 2.6 + w * 0.2); b["UpperArm.R"].rotation.set(0, 0, -2.6 - w * 0.2); hips.position.y = 0.5 * s + Math.abs(w) * 0.08;
        } else if (clip === "Sad") { b.Head.rotation.x = 0.5; }
        else if (clip === "Wave") { b["UpperArm.R"].rotation.set(0, 0, -2.5 + w * 0.3); }
        else hips.position.y = 0.5 * s + w2 * 0.008;
      },
      setColors: function (c) { for (var k in c) if (mats[k]) mats[k].color.set(c[k]); },
      attach: function (name, o) { (bones[name] || root).add(o); }
    };
  }

  // Promise of { root, bones, play, update, setColors, attach }. Never rejects.
  M.person = function (id) {
    var MM = window.MackModels;
    var L = M.LOOK[id];
    function dress(p) {
      var c = {}; ["Shirt", "Pants", "Shoes", "Accent"].forEach(function (k) { c[k] = L[k]; });
      try { p.setColors(c); } catch (e) { /* keep its own colours */ }
      p.height = L.h; p.id = id;
      return p;
    }
    if (MM && MM.has && MM.has(id) && !KG.Q.standin) {
      try {
        return Promise.resolve(MM.load(id, { base: "../../models/" })).then(function (p) { if (!p || !p.root) throw new Error("empty"); return dress(p); })
          .catch(function (e) { console.warn("shared model " + id + " did not load: " + (e && e.message)); return dress(standIn(id)); });
      } catch (e) { /* fall through */ }
    }
    return Promise.resolve(dress(standIn(id)));
  };
})();
