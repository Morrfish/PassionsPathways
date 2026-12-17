// TITAN WASTE LAND - post-processing, the "PS4 look".
// The scene is drawn into a high-dynamic-range buffer, then bright parts bloom
// (glowing visors, muzzle flashes, the sun), and a filmic tone curve, colour
// grade, vignette and a touch of film grain finish the frame, the way
// PlayStation 4 games of 2013-2020 did.
var TW = window.TW || (window.TW = {});

TW.post = (function () {
  var renderer, rtScene, rtA, rtB, rtC, rtD, quad, qScene, qCam, mats = {}, enabled = true, w = 0, h = 0, time = 0;
  var VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function sm(fs, uniforms) { return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: uniforms, depthTest: false, depthWrite: false }); }

  function init(r) {
    renderer = r;
    qScene = new THREE.Scene(); qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qScene.add(quad);
    mats.bright = sm([
      'uniform sampler2D tex; uniform float threshold; varying vec2 vUv;',
      'void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = dot(c, vec3(0.2126,0.7152,0.0722));',
      ' float k = clamp((l - threshold) / (l + 0.0001), 0.0, 1.0); gl_FragColor = vec4(min(c * k, vec3(12.0)), 1.0); }'].join('\n'),
      { tex: { value: null }, threshold: { value: 0.95 } });
    mats.blur = sm([
      'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;',
      'void main(){ vec3 s = texture2D(tex, vUv).rgb * 0.2270270270;',
      ' s += texture2D(tex, vUv + dir * 1.3846153846).rgb * 0.3162162162; s += texture2D(tex, vUv - dir * 1.3846153846).rgb * 0.3162162162;',
      ' s += texture2D(tex, vUv + dir * 3.2307692308).rgb * 0.0702702703; s += texture2D(tex, vUv - dir * 3.2307692308).rgb * 0.0702702703;',
      ' gl_FragColor = vec4(s, 1.0); }'].join('\n'), { tex: { value: null }, dir: { value: new THREE.Vector2() } });
    mats.comp = sm([
      'uniform sampler2D tex; uniform sampler2D bloomA; uniform sampler2D bloomB; uniform float bloom; uniform float exposure; uniform float time; uniform float hurt; uniform vec2 res; varying vec2 vUv;',
      'vec3 aces(vec3 x){ const float a=2.51, b=0.03, c=2.43, d=0.59, e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0); }',
      'float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }',
      'void main(){',
      ' vec2 d = vUv - 0.5; float r2 = dot(d,d);',
      // subtle lens chromatic aberration at the edges
      ' vec2 ca = d * r2 * 0.012;',
      ' vec3 c = vec3(texture2D(tex, vUv + ca).r, texture2D(tex, vUv).g, texture2D(tex, vUv - ca).b);',
      ' vec3 b = texture2D(bloomA, vUv).rgb * 0.6 + texture2D(bloomB, vUv).rgb * 0.8;',
      ' c += b * bloom;',
      ' c *= exposure;',
      ' c = aces(c);',
      // colour grade: warm highlights, teal-ish shadows, a little extra contrast (dusty wasteland)
      ' float l = dot(c, vec3(0.299,0.587,0.114));',
      ' c = mix(c * vec3(0.92,1.0,1.06), c * vec3(1.06,1.0,0.9), smoothstep(0.1, 0.8, l));',
      ' c = mix(vec3(l), c, 1.08);',
      ' c = (c - 0.5) * 1.06 + 0.5;',
      ' c *= 1.0 - smoothstep(0.18, 0.75, r2) * 0.55;',          // vignette
      ' c = mix(c, vec3(c.r * 1.2 + 0.1, c.g * 0.6, c.b * 0.6), hurt * smoothstep(0.05, 0.5, r2));',
      ' c += (rnd(vUv * res) - 0.5) * 0.025;',                    // film grain
      ' c = pow(clamp(c, 0.0, 1.0), vec3(1.0/2.2));',            // to the screen (sRGB-ish)
      ' gl_FragColor = vec4(c, 1.0); }'].join('\n'),
      { tex: { value: null }, bloomA: { value: null }, bloomB: { value: null }, bloom: { value: 0.6 }, exposure: { value: 0.92 }, time: { value: 0 }, hurt: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } });
  }
  function mk(W, H, msaa) {
    var o = { type: THREE.HalfFloatType, depthBuffer: !!msaa, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    var t = new THREE.WebGLRenderTarget(W, H, o); if (msaa) t.samples = 4; return t;
  }
  function resize() {
    var v = renderer.getDrawingBufferSize(new THREE.Vector2());
    if (v.x === w && v.y === h) return; w = v.x; h = v.y;
    [rtScene, rtA, rtB, rtC, rtD].forEach(function (t) { if (t) t.dispose(); });
    rtScene = mk(w, h, true);
    rtA = mk(w >> 2, h >> 2); rtB = mk(w >> 2, h >> 2); rtC = mk(w >> 3, h >> 3); rtD = mk(w >> 3, h >> 3);
    mats.comp.uniforms.res.value.set(w, h);
  }
  function pass(m, target) { quad.material = m; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }
  function blur(src, tmp, W, H, rad) {
    mats.blur.uniforms.tex.value = src.texture; mats.blur.uniforms.dir.value.set(rad / W, 0); pass(mats.blur, tmp);
    mats.blur.uniforms.tex.value = tmp.texture; mats.blur.uniforms.dir.value.set(0, rad / H); pass(mats.blur, src);
  }
  // draw = function() that renders the scenes into the current target
  function render(draw, dt, hurt) {
    time += dt || 0.016;
    if (!enabled) { renderer.setRenderTarget(null); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.clear(); draw(); return; }
    resize();
    renderer.setRenderTarget(rtScene); renderer.clear(); draw();
    mats.bright.uniforms.tex.value = rtScene.texture; pass(mats.bright, rtA);
    blur(rtA, rtB, w >> 2, h >> 2, 1.0); blur(rtA, rtB, w >> 2, h >> 2, 2.0);
    mats.blur.uniforms.tex.value = rtA.texture; mats.blur.uniforms.dir.value.set(0, 0); pass(mats.blur, rtC); // downsample
    blur(rtC, rtD, w >> 3, h >> 3, 1.5); blur(rtC, rtD, w >> 3, h >> 3, 3.0);
    var u = mats.comp.uniforms; u.tex.value = rtScene.texture; u.bloomA.value = rtA.texture; u.bloomB.value = rtC.texture; u.time.value = time % 100; u.hurt.value = hurt || 0;
    pass(mats.comp, null);
  }
  return { init: init, render: render, set enabled(v) { enabled = v; }, get enabled() { return enabled; } };
})();
