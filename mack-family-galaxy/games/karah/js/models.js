// 3D models: the Blender-made stage gear (models/karah-props.glb): amps, speaker stacks, wedges, spotlights.
// The musicians are not 3D any more: they are illustrated 2D cut-outs (js/band.js).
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
    return fetch("models/karah-props.glb?v=2").then(function (r) { if (!r.ok) throw new Error("props " + r.status); return r.arrayBuffer(); });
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
    propsWait = bytes().then(function (b) { return index(parseGLB(b).scene); }).then(function (r) { M.props = r; return r; })
      .catch(function (e) { console.warn("3D gear did not load: " + e.message); M.props = { byName: {} }; return M.props; });
    return propsWait;
  };
  // a fresh copy of a model (shares shapes and colours); null when it is not there
  M.prop = function (name) {
    var o = M.props && M.props.byName[name];
    return o ? o.clone(true) : null;
  };

})();
