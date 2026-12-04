// Specimen Zero — the symbiote rig: a goo puddle with droplets, tendril strands
// rising into a toothy head, plus webbing strands for taking things over.
(function () {
  const PI = Math.PI;
  const bez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

  function tube(mat, radial, len) {
    const g = new THREE.CylinderGeometry(1, 1, 1, radial, len, true); g.translate(0, 0.5, 0);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.frustumCulled = false;
    return { m, base: g.attributes.position.array.slice() };
  }

  function create(mat) {
    const group = new THREE.Group();
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.4 });
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0x6a0f1c, roughness: 0.6 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd8485a, roughness: 0.5 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

    // puddle base
    const pg = new THREE.SphereGeometry(0.5, 28, 14);
    const pbase = pg.attributes.position.array.slice();
    const puddle = new THREE.Mesh(pg, mat); puddle.castShadow = true; puddle.receiveShadow = true;
    puddle.position.y = -0.44; puddle.scale.set(1.0, 0.2, 1.0); group.add(puddle);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 12), mat); mound.castShadow = true;
    mound.position.y = -0.36; mound.scale.set(0.5, 0.28, 0.5); group.add(mound);
    // droplets
    const drops = [];
    for (let i = 0; i < 7; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), mat); d.castShadow = true;
      const a = i / 7 * PI * 2 + i * 0.7, r = 0.5 + (i % 3) * 0.07, s = 0.04 + (i % 4) * 0.015;
      d.userData = { a, r, s, ph: i * 1.3 }; d.scale.setScalar(s); group.add(d); drops.push(d);
    }
    // tendrils: thick strands up to the head + thin looping side strands
    const strands = [];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * PI * 2 + (i % 2) * 0.3, rb = 0.24 + (i % 3) * 0.06;
      const t = tube(mat, 7, 14); group.add(t.m);
      strands.push({ t, kind: 'main', a, rb, r0: 0.05 + (i % 3) * 0.012, ph: i * 0.9 });
    }
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * PI * 2 + 0.5;
      const t = tube(mat, 5, 12); group.add(t.m);
      strands.push({ t, kind: 'loop', a, rb: 0.34, r0: 0.014 + (i % 2) * 0.006, ph: i * 1.7, h: 0.25 + (i % 3) * 0.12 });
    }
    // head
    const head = new THREE.Group(); group.add(head);
    const skull = new THREE.Group(); skull.rotation.x = -0.55; skull.scale.setScalar(1.2); head.add(skull);
    const sk = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 16), mat); sk.castShadow = true;
    sk.scale.set(0.24, 0.2, 0.36); sk.position.set(0, 0.03, 0); skull.add(sk);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat); crest.scale.set(0.16, 0.12, 0.3); crest.position.set(0, 0.07, -0.08); skull.add(crest);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mouthMat); inner.scale.set(0.17, 0.08, 0.24); inner.position.set(0, -0.045, 0.06); skull.add(inner);
    const tooth = new THREE.ConeGeometry(0.5, 1, 6);
    for (let k = 0; k < 9; k++) {
      const ang = -1.25 + k * (2.5 / 8);
      const t = new THREE.Mesh(tooth, toothMat);
      t.scale.set(0.022, 0.07 - Math.abs(ang) * 0.012, 0.022); t.position.set(Math.sin(ang) * 0.1, -0.045, 0.07 + Math.cos(ang) * 0.1); t.rotation.x = PI;
      skull.add(t);
    }
    const jaw = new THREE.Group(); jaw.position.set(0, -0.05, -0.08); skull.add(jaw);
    const jm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), mat); jm.castShadow = true; jm.scale.set(0.2, 0.07, 0.3); jm.position.set(0, -0.03, 0.13); jaw.add(jm);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), tongueMat); tongue.scale.set(0.08, 0.03, 0.18); tongue.position.set(0, -0.005, 0.14); jaw.add(tongue);
    for (let k = 0; k < 7; k++) {
      const ang = -1.1 + k * (2.2 / 6);
      const t = new THREE.Mesh(tooth, toothMat);
      t.scale.set(0.02, 0.055, 0.02); t.position.set(Math.sin(ang) * 0.085, 0.01, 0.15 + Math.cos(ang) * 0.09);
      jaw.add(t);
    }
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), eyeMat); e.scale.setScalar(0.04); e.position.set(s * 0.115, 0.0, 0.1); skull.add(e); }

    const st = { lean: new THREE.Vector3(), open: 0.15 };
    function update(t, dt, s) {
      // s: { mx, mz (local move dir * speed01), climbing, eat (0..1), speed01 }
      const k = Math.min(1, dt * 6);
      st.lean.x += (s.mx * 0.14 - st.lean.x) * k; st.lean.z += (s.mz * 0.14 - st.lean.z) * k;
      st.open += ((0.12 + s.eat * 0.75 + Math.max(0, Math.sin(t * 1.7)) * 0.08) - st.open) * Math.min(1, dt * 10);
      // head bob + look-around
      head.position.set(st.lean.x + Math.sin(t * 0.9) * 0.02, 0.2 + Math.sin(t * 2.1) * 0.02 - s.eat * 0.04, 0.05 + st.lean.z);
      head.rotation.y = Math.sin(t * 0.6) * 0.35 * (1 - s.speed01);
      head.rotation.z = Math.sin(t * 1.3) * 0.08;
      jaw.rotation.x = st.open;
      // puddle ooze
      const p = pg.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        const x = pbase[i], y = pbase[i + 1], z = pbase[i + 2];
        const d = 1 + 0.08 * Math.sin(t * 2.2 + x * 11 + z * 7) + 0.05 * Math.sin(t * 3.1 - z * 13);
        p[i] = x * d; p[i + 1] = y; p[i + 2] = z * d;
      }
      pg.attributes.position.needsUpdate = true;
      puddle.scale.set(1.0 + Math.abs(s.mx) * 0.15, 0.2, 1.0 + Math.abs(s.mz) * 0.15);
      puddle.position.set(-st.lean.x * 0.4, -0.44, -st.lean.z * 0.4);
      // droplets trail behind when moving
      for (const d of drops) {
        const u = d.userData;
        const bob = Math.sin(t * 2 + u.ph);
        d.position.set(Math.cos(u.a + t * 0.15) * u.r - st.lean.x * 1.6, -0.46 + Math.max(0, bob) * 0.03, Math.sin(u.a + t * 0.15) * u.r - st.lean.z * 1.6);
        d.scale.setScalar(u.s * (1 + bob * 0.15));
      }
      // strands
      const hx = head.position.x, hy = head.position.y - 0.02, hz = head.position.z - 0.04;
      for (const S of strands) {
        const arr = S.t.m.geometry.attributes.position.array, b = S.t.base;
        const ca = Math.cos(S.a), sa = Math.sin(S.a), sw = Math.sin(t * 1.8 + S.ph) * 0.035;
        let p0x = ca * S.rb - st.lean.x * 0.4, p0y = -0.42, p0z = sa * S.rb - st.lean.z * 0.4, p1x, p1y, p1z, p2x, p2y, p2z;
        if (S.kind === 'main') {
          p2x = hx + ca * 0.08; p2y = hy; p2z = hz + sa * 0.07;
          p1x = ca * (S.rb * 0.75 + 0.06) + sw - st.lean.x * 0.2; p1y = -0.2 + (S.ph % 1) * 0.08; p1z = sa * (S.rb * 0.75 + 0.06) + sw * 0.5 - st.lean.z * 0.2;
        } else {
          const a2 = S.a + 0.9;
          p2x = Math.cos(a2) * 0.3 - st.lean.x * 0.4; p2y = -0.42; p2z = Math.sin(a2) * 0.3 - st.lean.z * 0.4;
          p1x = Math.cos(S.a + 0.45) * 0.62 + sw; p1y = -0.42 + S.h + sw; p1z = Math.sin(S.a + 0.45) * 0.62;
        }
        for (let i = 0; i < arr.length; i += 3) {
          const tt = b[i + 1];
          let r = S.r0 * (1 + 0.35 * Math.sin(tt * PI)) + (S.kind === 'main' ? Math.max(0, 0.18 - tt) * 0.35 : 0);
          if (S.kind === 'main') r *= 1 - tt * 0.35;
          arr[i] = bez(p0x, p1x, p2x, tt) + b[i] * r;
          arr[i + 1] = bez(p0y, p1y, p2y, tt);
          arr[i + 2] = bez(p0z, p1z, p2z, tt) + b[i + 2] * r;
        }
        S.t.m.geometry.attributes.position.needsUpdate = true;
      }
    }
    update(0, 0.016, { mx: 0, mz: 0, climbing: false, eat: 0, speed01: 0 });
    return { group, update };
  }

  // --- webbing strands (pooled), drawn between two world points
  const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _q = new THREE.Quaternion();
  function strandPool(scene, mat, n) {
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 5, 1, true); geo.translate(0, 0.5, 0);
    const list = [];
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; scene.add(m); list.push(m); }
    return {
      list,
      set(m, a, b, w) {
        _d.subVectors(b, a); const len = _d.length(); if (len < 1e-6) { m.visible = false; return; }
        m.visible = true; m.position.copy(a); _q.setFromUnitVectors(UP, _d.multiplyScalar(1 / len)); m.quaternion.copy(_q); m.scale.set(w, len, w);
      },
    };
  }

  // a few web strands laid over a creature shape, built from its own surface points
  function webOver(spec, mat, count) {
    const pos = spec.body.attributes.position, d = spec.dims, n = pos.count;
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 4, 1, true); geo.translate(0, 0.5, 0);
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    let seed = n * 7 + 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      let tries = 0;
      do { const k = Math.floor(rnd() * n); a.fromBufferAttribute(pos, k); tries++; } while (a.y < d.y * 0.35 && tries < 10);
      tries = 0;
      do { const k = Math.floor(rnd() * n); b.fromBufferAttribute(pos, k); tries++; } while ((b.distanceTo(a) > 0.45 || b.distanceTo(a) < 0.08) && tries < 30);
      a.multiplyScalar(1.03); b.multiplyScalar(1.03);
      const m = new THREE.Mesh(geo, mat); const len = a.distanceTo(b);
      m.position.copy(a); _d.subVectors(b, a).normalize(); m.quaternion.setFromUnitVectors(UP, _d); m.scale.set(0.012, len, 0.012);
      g.add(m);
    }
    return g;
  }

  // where to put eyes on a creature: front-most point of its upper body
  function eyeSpot(spec) {
    const pos = spec.body.attributes.position, d = spec.dims, v = new THREE.Vector3();
    let zMax = -1e9;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (v.y > d.y * 0.55 && v.z > zMax) zMax = v.z; }
    let yMax = -1e9;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (v.y > d.y * 0.55 && v.z > zMax - 0.1 && v.y > yMax) yMax = v.y; }
    return { y: yMax - 0.025, z: zMax - 0.03, w: Math.min(d.x * 0.17, 0.07) };
  }

  window.SYMBIOTE = { create, strandPool, webOver, eyeSpot };
})();
