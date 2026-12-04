/* Elephantman Destroys the World: textures, scenery and atmosphere. */
window.EM_WORLD = (function () {
  const T = THREE;
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const rnd = (a, b) => a + Math.random() * (b - a);
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function tex(c, srgb, rx, ry) {
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    if (srgb) t.encoding = T.sRGBEncoding; if (rx) t.repeat.set(rx, ry || rx); return t;
  }
  function shade(n, f) { // multiply a hex colour by f
    const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  function grain(g, w, h, n, a) {
    for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  }

  /* ---- building facades: one tile = 4 floors x 4 bays ---- */
  // kind: 'brick' | 'concrete' | 'glass'. Returns colour map, bump map and (night) emissive map.
  function facade(wall, lit, night, kind) {
    const S = 256, cm = canvas(S), bm = canvas(S), em = canvas(S);
    const g = cm.getContext('2d'), b = bm.getContext('2d'), e = em.getContext('2d');
    e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
    b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
    if (kind === 'glass') {
      const gr = g.createLinearGradient(0, 0, S, S);
      gr.addColorStop(0, shade(wall, 0.55)); gr.addColorStop(0.5, shade(wall, 0.9)); gr.addColorStop(1, shade(wall, 0.5));
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
    } else {
      g.fillStyle = hex(wall); g.fillRect(0, 0, S, S);
      if (kind === 'brick') {
        for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < S; x += 16) {
          g.fillStyle = shade(wall, rnd(0.82, 1.08)); g.fillRect(x + 1, y + 1, 14, 6);
          b.fillStyle = '#9a9a9a'; b.fillRect(x + 1, y + 1, 14, 6);
        }
        b.fillStyle = '#505050'; for (let y = 0; y < S; y += 8) b.fillRect(0, y, S, 1);
      } else {
        // concrete panels with seams and water stains
        g.strokeStyle = shade(wall, 0.75); b.strokeStyle = '#404040'; g.lineWidth = b.lineWidth = 2;
        for (let y = 0; y <= S; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); b.beginPath(); b.moveTo(0, y); b.lineTo(S, y); b.stroke(); }
        for (let x = 0; x <= S; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
        for (let i = 0; i < 14; i++) { const x = rnd(0, S), y = rnd(0, S); const st = g.createLinearGradient(x, y, x, y + 50); st.addColorStop(0, 'rgba(0,0,0,.12)'); st.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = st; g.fillRect(x, y, rnd(3, 8), 50); }
      }
      grain(g, S, S, 1800, 0.07);
    }
    // floor ledges
    for (let y = 0; y < S; y += 64) {
      g.fillStyle = kind === 'glass' ? 'rgba(20,24,30,.9)' : shade(wall, 0.68); g.fillRect(0, y + 58, S, 6);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + 58, S, 1);
      b.fillStyle = '#d0d0d0'; b.fillRect(0, y + 58, S, 6);
    }
    // windows
    const blinds = ['#e8d8b0', '#c8d8f0', '#f0c8a0', '#d0f0d8'];
    for (let fy = 0; fy < 4; fy++) for (let fx = 0; fx < 4; fx++) {
      const x = fx * 64, y = fy * 64;
      const wx = kind === 'glass' ? x + 3 : x + 14, wy = kind === 'glass' ? y + 4 : y + 12, ww = kind === 'glass' ? 58 : 36, wh = kind === 'glass' ? 52 : 40;
      const on = Math.random() < (night ? 0.55 : 0.22);
      // frame + sill
      if (kind !== 'glass') { g.fillStyle = shade(wall, 0.55); g.fillRect(wx - 3, wy - 3, ww + 6, wh + 6); g.fillStyle = shade(wall, 1.15); g.fillRect(wx - 5, wy + wh + 2, ww + 10, 4); }
      b.fillStyle = '#303030'; b.fillRect(wx, wy, ww, wh);
      if (on) {
        const c = Math.random() < 0.7 ? hex(lit) : blinds[(Math.random() * 4) | 0];
        g.fillStyle = c; g.fillRect(wx, wy, ww, wh); e.fillStyle = c; e.fillRect(wx, wy, ww, wh);
        if (Math.random() < 0.4) { const bh = rnd(8, wh * 0.6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(wx, wy, ww, bh); e.fillStyle = 'rgba(0,0,0,.6)'; e.fillRect(wx, wy, ww, bh); }
      } else {
        const gr = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
        gr.addColorStop(0, night ? '#1a2230' : '#5a7890'); gr.addColorStop(0.5, night ? '#0c1018' : '#2a3a4a'); gr.addColorStop(1, night ? '#141a26' : '#4a6880');
        g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
        g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(wx + 4, wy + wh); g.lineTo(wx + ww * 0.4, wy); g.lineTo(wx + ww * 0.55, wy); g.lineTo(wx + 12, wy + wh); g.fill();
      }
      // mullions
      g.fillStyle = kind === 'glass' ? 'rgba(10,12,16,.9)' : shade(wall, 0.5);
      g.fillRect(wx + ww / 2 - 1, wy, 2, wh); if (kind !== 'glass') g.fillRect(wx, wy + wh / 2 - 1, ww, 2);
      // the odd air conditioner
      if (kind !== 'glass' && Math.random() < 0.12) { g.fillStyle = '#c8c8c0'; g.fillRect(wx + 6, wy + wh - 10, 16, 10); g.fillStyle = '#888'; g.fillRect(wx + 8, wy + wh - 8, 12, 1); b.fillStyle = '#f0f0f0'; b.fillRect(wx + 6, wy + wh - 10, 16, 10); }
    }
    if (kind === 'glass') { // sky reflection sheen
      const sh = g.createLinearGradient(0, 0, 0, S); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
    }
    return { map: tex(cm, true), bump: tex(bm, false), emi: night ? tex(em, true) : null };
  }

  /* ---- ground floor shops ---- */
  const SHOPS = ['CAFE', 'DINER', 'PIZZA', 'BOOKS', 'BANK', 'GYM', 'TOYS', 'TACOS', 'ARCADE', 'BAKERY', 'DONUTS', 'MUSIC'];
  function storefront(night) {
    const W = 512, H = 128, c = canvas(W, H), g = c.getContext('2d');
    g.fillStyle = '#3a3836'; g.fillRect(0, 0, W, H);
    const awn = ['#c83a2a', '#2a6ac8', '#2a9a4a', '#e8a020', '#8a3ac8', '#e8e8e8'];
    for (let i = 0; i < 4; i++) {
      const x = i * 128;
      g.fillStyle = '#26221e'; g.fillRect(x, 0, 128, H);
      // sign
      g.fillStyle = night ? '#101018' : '#f0ece0'; g.fillRect(x + 10, 8, 108, 24);
      g.fillStyle = night ? ['#ff4ad8', '#40e8ff', '#ffd040', '#7aff5a'][i] : '#1a1a1a';
      g.font = 'bold 18px Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(SHOPS[(Math.random() * SHOPS.length) | 0], x + 64, 21);
      // awning stripes
      const a = awn[(Math.random() * awn.length) | 0];
      for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? '#f4f0e8' : a; g.fillRect(x + 6 + s * 14.5, 36, 14.5, 16); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 6, 52, 116, 4);
      // window and door
      const gl = g.createLinearGradient(x, 60, x, H);
      gl.addColorStop(0, night ? '#ffe8a0' : '#7a9ab0'); gl.addColorStop(1, night ? '#e8a040' : '#2a3a48');
      g.fillStyle = gl; g.fillRect(x + 10, 60, 74, 60);
      g.fillStyle = night ? '#ffd890' : '#3a4a58'; g.fillRect(x + 92, 62, 26, 58);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 46, 60, 2, 60);
    }
    grain(g, W, H, 1500, 0.08);
    return tex(c, true);
  }

  /* ---- roads, sidewalks, grass, cracks ---- */
  function asphalt(base, lineCol, dir) {
    const S = 128, c = canvas(S), g = c.getContext('2d');
    g.fillStyle = hex(base); g.fillRect(0, 0, S, S);
    grain(g, S, S, 2500, 0.09);
    for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(rnd(0, S), rnd(0, S), rnd(10, 30), rnd(6, 20)); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1;
    for (let i = 0; i < 2; i++) { let x = rnd(0, S), y = rnd(0, S); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-10, 10); y += rnd(-10, 10); g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = lineCol;
    if (dir) g.fillRect(61, 8, 6, 56); else g.fillRect(8, 61, 56, 6);
    return tex(c, true);
  }
  function sidewalk() {
    const S = 128, c = canvas(S), g = c.getContext('2d');
    g.fillStyle = '#9a968e'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 32) for (let x = 0; x < S; x += 32) { { const v = rnd(135, 170) | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; } g.fillRect(x + 1, y + 1, 30, 30); }
    grain(g, S, S, 1500, 0.08);
    return tex(c, true);
  }
  function grass(col) {
    const S = 128, c = canvas(S), g = c.getContext('2d');
    g.fillStyle = hex(col); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,40,10' : '160,200,90'},${Math.random() * 0.25})`; g.fillRect(rnd(0, S), rnd(0, S), 1, rnd(1, 4)); }
    return tex(c, true);
  }
  function crackTex() {
    const S = 128, c = canvas(S), g = c.getContext('2d');
    g.clearRect(0, 0, S, S);
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 60); rg.addColorStop(0, 'rgba(20,16,12,.85)'); rg.addColorStop(0.35, 'rgba(30,24,20,.4)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(10,8,6,.95)'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      let x = 64, y = 64, a = (i / 9) * Math.PI * 2 + rnd(-0.3, 0.3); g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { a += rnd(-0.5, 0.5); x += Math.cos(a) * rnd(6, 11); y += Math.sin(a) * rnd(6, 11); g.lineTo(x, y); g.lineWidth = Math.max(0.6, 3 - k * 0.5); }
      g.stroke();
    }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }

  /* ---- sky with clouds and a sun ---- */
  function skyMaterial(top, bot, sunDir, night, cloudCol) {
    return new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(top) }, bot: { value: new T.Color(bot) }, sun: { value: sunDir.clone().normalize() }, cloud: { value: new T.Color(cloudCol) }, night: { value: night ? 1 : 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: [
        'uniform vec3 top; uniform vec3 bot; uniform vec3 sun; uniform vec3 cloud; uniform float night; uniform float time; varying vec3 vP;',
        'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
        'float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }',
        'float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }',
        'void main(){',
        '  float y = vP.y; float t = clamp(y*1.6+0.15,0.0,1.0);',
        '  vec3 col = mix(bot, top, pow(t,0.8));',
        '  float sd = max(dot(vP, sun), 0.0);',
        '  col += vec3(1.0,0.85,0.6) * (pow(sd, 6.0)*0.35 + pow(sd, 60.0)*0.6) * (1.0 - night*0.6);',
        '  col = mix(col, vec3(1.0,0.97,0.85), smoothstep(0.9985, 0.9995, sd) * (1.0 - night*0.3));',
        '  if (y > 0.0) {',
        '    vec2 uv = vP.xz / (y + 0.25) * 1.6 + vec2(time*0.012, time*0.004);',
        '    float c = smoothstep(0.48, 0.82, fbm(uv));',
        '    float lit = 0.6 + 0.4*pow(sd, 3.0);',
        '    col = mix(col, cloud * lit, c * smoothstep(0.0, 0.25, y) * 0.85);',
        '  }',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'].join('\n')
    });
  }

  /* ---- scenery that Elephantman can knock over ---- */
  function decorate(o) {
    const { root, L, S, N, B, ROAD, treeSpots } = o;
    const dummy = new T.Object3D();
    const out = { lamps: [], trees: [], glow: null, dust: null, update: null };
    // sidewalks with a curb
    const inner = B - ROAD;
    const sw = sidewalk(); sw.repeat.set(inner / 4, inner / 4);
    const swMat = new T.MeshStandardMaterial({ map: sw, roughness: 0.95 });
    const swMesh = new T.InstancedMesh(new T.BoxGeometry(inner + 2, 0.35, inner + 2), swMat, N * N);
    let k = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { dummy.position.set(-S + B * (i + 0.5), 0.175, -S + B * (j + 0.5)); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); swMesh.setMatrixAt(k++, dummy.matrix); }
    swMesh.receiveShadow = true; root.add(swMesh);

    // street lamps at every corner
    const poleG = new T.CylinderGeometry(0.18, 0.28, 9, 6); poleG.translate(0, 4.5, 0);
    const armG = new T.BoxGeometry(0.2, 0.2, 2.6); armG.translate(0, 8.8, 1.2);
    const headG = new T.BoxGeometry(0.7, 0.3, 1.0); headG.translate(0, 8.6, 2.4);
    const metal = new T.MeshStandardMaterial({ color: 0x2a2e34, metalness: 0.7, roughness: 0.45 });
    const headM = new T.MeshStandardMaterial({ color: 0xfff4d0, emissive: L.night ? 0xffd890 : 0x000000, emissiveIntensity: 2 });
    const spots = [];
    for (let a = 0; a <= N; a++) for (let c = 0; c <= N; c++) {
      const x = -S + a * B, z = -S + c * B;
      spots.push([x + ROAD / 2 + 0.6, z + ROAD / 2 + 0.6, Math.PI * 1.25]);
      if (a < N) spots.push([x + B / 2, z + ROAD / 2 + 0.6, Math.PI]);
      if (c < N) spots.push([x - ROAD / 2 - 0.6, z + B / 2, Math.PI / 2]);
    }
    const nL = spots.length;
    const poles = new T.InstancedMesh(poleG, metal, nL), arms = new T.InstancedMesh(armG, metal, nL), heads = new T.InstancedMesh(headG, headM, nL);
    [poles, arms, heads].forEach(m => { m.castShadow = true; root.add(m); });
    const glowPos = new Float32Array(nL * 3);
    spots.forEach(([x, z, r], i) => out.lamps.push({ x, z, r, fall: 0, dirX: 0, dirZ: 0, down: false, i }));
    // trees (parks and sidewalks)
    const trunkG = new T.CylinderGeometry(0.35, 0.5, 3.2, 6); trunkG.translate(0, 1.6, 0);
    const leafG = new T.IcosahedronGeometry(2.1, 1); leafG.translate(0, 4.4, 0);
    const leafG2 = new T.IcosahedronGeometry(1.5, 1); leafG2.translate(0.5, 6.0, -0.3);
    const trunkM = new T.MeshStandardMaterial({ color: 0x5a3a22, roughness: 1 });
    const leafM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
    const nT = treeSpots.length;
    const trunks = new T.InstancedMesh(trunkG, trunkM, Math.max(1, nT)), leaves = new T.InstancedMesh(leafG, leafM, Math.max(1, nT)), leaves2 = new T.InstancedMesh(leafG2, leafM, Math.max(1, nT));
    const base = new T.Color(L.night ? 0x18381e : 0x2a5a1c);
    treeSpots.forEach(([x, z], i) => {
      out.trees.push({ x, z, r: rnd(0, 6.28), s: rnd(0.8, 1.3), fall: 0, dirX: 0, dirZ: 0, down: false, i });
      const c = base.clone().offsetHSL(rnd(-0.04, 0.04), rnd(-0.1, 0.1), rnd(-0.08, 0.08));
      leaves.setColorAt(i, c); leaves2.setColorAt(i, c.clone().offsetHSL(0, 0, 0.05));
    });
    if (!nT) { trunks.count = leaves.count = leaves2.count = 0; }
    [trunks, leaves, leaves2].forEach(m => { m.castShadow = true; root.add(m); });

    function place(list, meshes, item) {
      dummy.position.set(item.x, 0.35, item.z);
      dummy.rotation.order = 'ZXY'; // yaw first, then tip over in world space
      dummy.rotation.set(item.dirZ * item.fall, item.r, -item.dirX * item.fall);
      dummy.scale.setScalar(item.s || 1);
      dummy.updateMatrix();
      meshes.forEach(m => m.setMatrixAt(item.i, dummy.matrix));
    }
    out.lamps.forEach(l => place(out.lamps, [poles, arms, heads], l));
    out.trees.forEach(t => place(out.trees, [trunks, leaves, leaves2], t));
    [poles, arms, heads, trunks, leaves, leaves2].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });

    // lamp glow halos at night
    if (L.night) {
      const glowTex = o.soft;
      out.lamps.forEach((l, i) => glowPos.set([l.x + Math.sin(l.r) * 2.4, 8.4, l.z + Math.cos(l.r) * 2.4], i * 3));
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(glowPos, 3));
      out.glow = new T.Points(gg, new T.PointsMaterial({ map: glowTex, color: 0xffc870, size: 9, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }));
      root.add(out.glow);
    }

    // far skyline silhouettes for depth
    const skyN = 220;
    const fac = o.skylineTex;
    const skyM = new T.MeshStandardMaterial({ color: new T.Color(L.fog).multiplyScalar(0.7), map: fac.map, emissive: L.night ? 0xffffff : 0x000000, emissiveMap: fac.emi || null, emissiveIntensity: 0.5, roughness: 1 });
    const sky = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), skyM, skyN);
    for (let i = 0; i < skyN; i++) {
      const a = rnd(0, Math.PI * 2), d = S + rnd(70, 330), w = rnd(14, 34);
      dummy.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); dummy.rotation.set(0, rnd(0, 3), 0);
      dummy.scale.set(w, rnd(25, 120) * (d > S + 200 ? 1.4 : 1), rnd(14, 34)); dummy.updateMatrix(); sky.setMatrixAt(i, dummy.matrix);
    }
    root.add(sky);

    // floating motes: embers at night, dust in the day
    const nD = 500, dp = new Float32Array(nD * 3), dv = [];
    for (let i = 0; i < nD; i++) { dp.set([rnd(-90, 90), rnd(0, 60), rnd(-90, 90)], i * 3); dv.push(rnd(0.5, 2)); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
    out.dust = new T.Points(dg, new T.PointsMaterial({ map: o.soft, color: L.night ? 0xff9a40 : 0xfff0d0, size: L.night ? 0.9 : 0.6, transparent: true, opacity: L.night ? 0.9 : 0.45, depthWrite: false, blending: T.AdditiveBlending }));
    out.dust.frustumCulled = false; root.add(out.dust);

    let t = 0;
    out.update = function (dt, pp, radius, charging) {
      t += dt;
      // knock over lamps and trees that Elephantman walks into
      const hit = (list, meshes, glow) => {
        let changed = false;
        for (const it of list) {
          if (!it.down) {
            const dx = it.x - pp.x, dz = it.z - pp.z, d = Math.hypot(dx, dz);
            if (d < radius && pp.y < 6) { it.down = true; it.dirX = dx / (d || 1); it.dirZ = dz / (d || 1); if (o.onTopple) o.onTopple(it, charging); }
          } else if (it.fall < 1.45) {
            it.fall = Math.min(1.45, it.fall + dt * (1 + it.fall * 3)); place(list, meshes, it); changed = true;
            if (glow && it.fall >= 1.45) { glowPos[it.i * 3 + 1] = -100; glow.geometry.attributes.position.needsUpdate = true; }
          }
        }
        if (changed) meshes.forEach(m => (m.instanceMatrix.needsUpdate = true));
      };
      hit(out.lamps, [poles, arms, heads], out.glow);
      hit(out.trees, [trunks, leaves, leaves2], null);
      // drift motes around the player
      const a = out.dust.geometry.attributes.position.array;
      for (let i = 0; i < nD; i++) {
        let x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2];
        y += dv[i] * dt * (L.night ? 1 : 0.3); x += Math.sin(t * 0.5 + i) * dt * 0.8;
        if (y > 60) y = 0;
        // keep each mote inside a 180-unit box centred on the player
        const rx = x - pp.x, rz = z - pp.z;
        if (rx > 90) x -= 180; else if (rx < -90) x += 180;
        if (rz > 90) z -= 180; else if (rz < -90) z += 180;
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
      }
      out.dust.geometry.attributes.position.needsUpdate = true;
    };
    return out;
  }

  return { facade, storefront, asphalt, sidewalk, grass, crackTex, skyMaterial, decorate };
})();
