// Pixel Pour: a sand-picture sliding block puzzle.
(() => {
  'use strict';
  const GW = 90, GH = 90;          // sand grains across / down
  const COLS = 6, ROWS = 5;        // block board
  const CW = GW / COLS;            // grain columns per board column
  const SHAPES = [[2, 1], [2, 1], [2, 1], [1, 2], [1, 2], [1, 2], [3, 1], [3, 1], [1, 3], [2, 2], [1, 1]];
  const THEMES = ['Animals', 'Ocean', 'Dinosaurs', 'Food', 'Space', 'Vehicles', 'Nature', 'Fantasy', 'Fun', 'Holidays', 'My Pictures'];
  const EMPTY_RGB = [42, 15, 69];
  const $ = s => document.querySelector(s);

  // ---------- helpers ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('pixelpour.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('pixelpour.' + k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  const hexToRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgbToHex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  const rgbStr = (c, k = 1, a = 1) => `rgba(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0},${a})`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function nearest(r, g, b, pal) {
    let bi = 0, bd = Infinity;
    for (let i = 0; i < pal.length; i++) { const p = pal[i]; const d = (r - p[0]) ** 2 + (g - p[1]) ** 2 + (b - p[2]) ** 2; if (d < bd) { bd = d; bi = i; } }
    return bi;
  }
  let toastT = 0;
  function toast(msg, ms = 1800) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms); }

  // ---------- drawing kit for built-in art ----------
  function artKit(ctx) {
    const fill = c => { ctx.fillStyle = c; ctx.fill(); };
    return {
      bg(c) { ctx.fillStyle = c; ctx.fillRect(0, 0, 100, 100); },
      rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); },
      rrect(x, y, w, h, r, c) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fill(c); },
      circ(x, y, r, c) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fill(c); },
      ell(x, y, rx, ry, c, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fill(c); },
      half(x, y, r, c) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI); ctx.closePath(); fill(c); },
      dome(x, y, rx, ry, c) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2); ctx.closePath(); fill(c); },
      poly(pts, c) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); fill(c); },
      line(pts, w, c) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = c; ctx.stroke(); },
      arc(x, y, r, w, c, a0, a1) { ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.stroke(); },
      ering(x, y, rx, ry, w, c, rot, a0, a1) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, a0, a1); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); },
      // SVG path data in the 100x100 space, e.g. 'M10 10 C 20 0, 40 0, 50 10 Z'
      path(dstr, c) { ctx.fillStyle = c; ctx.fill(new Path2D(dstr)); },
      spath(dstr, w, c) { ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = c; ctx.stroke(new Path2D(dstr)); },
      star(x, y, r1, r2, n, c) {
        ctx.beginPath();
        for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / n; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        ctx.closePath(); fill(c);
      },
    };
  }

  // Drop palette entries no grain uses and renumber.
  function compact(pic) {
    const used = new Array(pic.palette.length).fill(0);
    for (const v of pic.grid) used[v]++;
    const map = [], pal = [];
    used.forEach((n, i) => { if (n > 0) { map[i] = pal.length; pal.push(pic.palette[i]); } });
    pic.grid = pic.grid.map(v => map[v]);
    pic.palette = pal;
    return pic;
  }

  function artToPicture(a) {
    const SS = 4, S = GW * SS;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.scale(S / 100, S / 100);
    a.draw(artKit(ctx), a.pal);
    const data = ctx.getImageData(0, 0, S, S).data;
    const pal = a.pal.map(hexToRgb);
    const grid = new Uint8Array(GW * GH), cnt = new Array(pal.length);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      cnt.fill(0);
      for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) {
        const i = ((y * SS + dy) * S + x * SS + dx) * 4;
        cnt[nearest(data[i], data[i + 1], data[i + 2], pal)]++;
      }
      let best = 0; for (let k = 1; k < cnt.length; k++) if (cnt[k] > cnt[best]) best = k;
      grid[y * GW + x] = best;
    }
    return compact({ id: a.id, name: a.name, theme: a.theme, palette: a.pal.slice(), grid });
  }

  // ---------- user pictures ----------
  function resampleGrid(g) {
    const n = Math.round(Math.sqrt(g.length));
    if (n === GW) return g;
    const out = new Uint8Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) out[y * GW + x] = g[Math.floor(y * n / GH) * n + Math.floor(x * n / GW)];
    return out;
  }
  function loadUserPics() {
    return store.get('userPics', []).map(u => ({ ...u, theme: 'My Pictures', user: true, grid: resampleGrid(Uint8Array.from(atob(u.g), ch => ch.charCodeAt(0))) }));
  }
  function saveUserPics() {
    const out = userPics.map(u => ({ id: u.id, name: u.name, palette: u.palette, g: btoa(String.fromCharCode(...u.grid)) }));
    if (!store.set('userPics', out)) toast('Your browser is out of room for more pictures. Delete one first.', 3000);
  }

  function kmeans(px, k) {
    const n = px.length / 3, rnd = mulberry32(7);
    const cent = [];
    // k-means++ start
    let first = Math.floor(rnd() * n); cent.push([px[first * 3], px[first * 3 + 1], px[first * 3 + 2]]);
    const dist = new Float64Array(n);
    while (cent.length < k) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        let bd = Infinity;
        for (const c of cent) { const d = (px[i * 3] - c[0]) ** 2 + (px[i * 3 + 1] - c[1]) ** 2 + (px[i * 3 + 2] - c[2]) ** 2; if (d < bd) bd = d; }
        dist[i] = bd; sum += bd;
      }
      if (sum === 0) break;
      let r = rnd() * sum, pick = 0;
      for (let i = 0; i < n; i++) { r -= dist[i]; if (r <= 0) { pick = i; break; } }
      cent.push([px[pick * 3], px[pick * 3 + 1], px[pick * 3 + 2]]);
    }
    const lab = new Uint8Array(n);
    for (let it = 0; it < 16; it++) {
      const acc = cent.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < n; i++) {
        const l = nearest(px[i * 3], px[i * 3 + 1], px[i * 3 + 2], cent); lab[i] = l;
        const a = acc[l]; a[0] += px[i * 3]; a[1] += px[i * 3 + 1]; a[2] += px[i * 3 + 2]; a[3]++;
      }
      acc.forEach((a, j) => { if (a[3]) cent[j] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; });
    }
    return { lab, pal: cent.map(c => rgbToHex(c[0] | 0, c[1] | 0, c[2] | 0)) };
  }

  function imageToPicture(img, k, name) {
    const c = document.createElement('canvas'); c.width = c.height = GW;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const s = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, GW, GH);
    ctx.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, GW, GH);
    const d = ctx.getImageData(0, 0, GW, GH).data;
    const px = new Float64Array(GW * GH * 3);
    for (let i = 0; i < GW * GH; i++) { px[i * 3] = d[i * 4]; px[i * 3 + 1] = d[i * 4 + 1]; px[i * 3 + 2] = d[i * 4 + 2]; }
    const { lab, pal } = kmeans(px, k);
    return compact({ id: 'u' + Date.now().toString(36), name: name || 'My picture', theme: 'My Pictures', user: true, palette: pal, grid: lab });
  }

  function drawPicture(canvas, pic) {
    canvas.width = GW; canvas.height = GH;
    const ctx = canvas.getContext('2d');
    const im = ctx.createImageData(GW, GH), pal = pic.palette.map(hexToRgb);
    for (let i = 0; i < GW * GH; i++) { const c = pal[pic.grid[i]]; im.data.set([c[0], c[1], c[2], 255], i * 4); }
    ctx.putImageData(im, 0, 0);
  }

  // ---------- data ----------
  const builtIn = window.PP_ART.map(artToPicture).sort((a, b) => THEMES.indexOf(a.theme) - THEMES.indexOf(b.theme));
  let userPics = loadUserPics();
  let progress = store.get('progress', {});
  let theme = store.get('theme', 'Animals');
  const allPics = () => builtIn.concat(userPics);
  const themePics = t => t === 'My Pictures' ? userPics : builtIn.filter(p => p.theme === t);

  // ---------- home ----------
  function renderHome() {
    const chips = $('#themeChips'); chips.innerHTML = '';
    THEMES.forEach(t => {
      const b = document.createElement('button'); b.textContent = t; b.className = t === theme ? 'active' : '';
      b.onclick = () => { theme = t; store.set('theme', t); renderHome(); };
      chips.appendChild(b);
    });
    const grid = $('#picGrid'); grid.innerHTML = '';
    if (theme === 'My Pictures') {
      const add = document.createElement('div'); add.className = 'pic add';
      add.innerHTML = '<div class="plus">+</div><div class="nm">Upload a picture</div><div class="meta">Turn any photo into a puzzle</div>';
      add.onclick = openUpload; grid.appendChild(add);
    }
    themePics(theme).forEach(p => {
      const card = document.createElement('div'); card.className = 'pic';
      const cv = document.createElement('canvas'); drawPicture(cv, p); card.appendChild(cv);
      const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = p.name; card.appendChild(nm);
      const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = p.palette.length + ' colors'; card.appendChild(meta);
      if (progress[p.id] != null) { const d = document.createElement('div'); d.className = 'done'; d.textContent = '✓ ' + progress[p.id]; d.title = 'Best: ' + progress[p.id] + ' moves'; card.appendChild(d); }
      if (p.user) {
        const del = document.createElement('button'); del.className = 'del'; del.textContent = '×'; del.title = 'Delete';
        del.onclick = e => { e.stopPropagation(); if (confirm('Delete "' + p.name + '"?')) { userPics = userPics.filter(u => u !== p); saveUserPics(); renderHome(); } };
        card.appendChild(del);
      }
      card.onclick = () => startLevel(p);
      grid.appendChild(card);
    });
    if (theme === 'My Pictures' && !userPics.length) {
      const n = document.createElement('p'); n.className = 'empty-note'; n.textContent = 'Your pictures are saved on this device.'; grid.appendChild(n);
    }
  }
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }

  // ---------- upload ----------
  let upImg = null, upPic = null;
  function openUpload() { upImg = null; upPic = null; $('#upFile').value = ''; $('#upName').value = ''; $('#upSave').disabled = true;
    const c = $('#upPrev'); c.getContext('2d').clearRect(0, 0, c.width, c.height); $('#upModal').classList.remove('hidden'); }
  function rebuildUpload() {
    if (!upImg) return;
    upPic = imageToPicture(upImg, +$('#upK').value, $('#upName').value.trim());
    drawPicture($('#upPrev'), upPic);
    $('#upHint').textContent = 'This is your puzzle in ' + upPic.palette.length + ' sand colors. Change the colors slider to see more or less detail.';
    $('#upSave').disabled = false;
  }
  $('#upFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => { upImg = img; if (!$('#upName').value) $('#upName').value = f.name.replace(/\.[^.]+$/, '').slice(0, 24); rebuildUpload(); };
    img.onerror = () => toast('That file could not be opened as a picture.');
    img.src = url;
  };
  $('#upK').oninput = () => { $('#upKv').textContent = $('#upK').value; rebuildUpload(); };
  $('#upCancel').onclick = () => $('#upModal').classList.add('hidden');
  $('#upSave').onclick = () => {
    if (!upPic) return;
    upPic.name = $('#upName').value.trim() || 'My picture';
    userPics.unshift(upPic); saveUserPics();
    $('#upModal').classList.add('hidden');
    theme = 'My Pictures'; store.set('theme', theme); renderHome();
    startLevel(upPic);
  };

  // ---------- sound ----------
  let ac = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f0, f1, dur, type = 'sine', vol = 0.15, delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const sfx = {
    pick() { tone(520, 640, 0.06, 'triangle', 0.06); },
    pop() { tone(380, 1100, 0.18, 'sine', 0.2); tone(900, 1500, 0.12, 'triangle', 0.08, 0.05); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, 0.25, 'triangle', 0.15, i * 0.12)); },
  };

  // ---------- level ----------
  let G = null;
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const grainCv = document.createElement('canvas'); grainCv.width = GW; grainCv.height = GH;
  const gctx = grainCv.getContext('2d'); const gImg = gctx.createImageData(GW, GH); const g32 = new Uint32Array(gImg.data.buffer);
  const pack = c => (255 << 24) | ((c[2] | 0) << 16) | ((c[1] | 0) << 8) | (c[0] | 0);

  function fits(occ, x, y, w, h) {
    if (x < 0 || y < 0 || x + w > COLS || y + h > ROWS) return false;
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (occ[j * COLS + i]) return false;
    return true;
  }
  function mark(occ, b, v) { for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) occ[j * COLS + i] = v; }

  function genBoard(counts, seed) {
    const K = counts.length;
    for (let att = 0; att < 300; att++) {
      const rnd = mulberry32(seed + att * 7919);
      const occ = new Array(COLS * ROWS).fill(false), blocks = [];
      let filled = 0; const target = Math.round(COLS * ROWS * 0.66);
      for (let t = 0; t < 600 && filled < target; t++) {
        const [w, h] = SHAPES[Math.floor(rnd() * SHAPES.length)];
        const x = Math.floor(rnd() * (COLS - w + 1)), y = Math.floor(rnd() * (ROWS - h + 1));
        if (fits(occ, x, y, w, h)) { const b = { x, y, w, h }; mark(occ, b, true); blocks.push(b); filled += w * h; }
      }
      if (blocks.length < K) continue;
      // how many blocks each color gets
      const nb = new Array(K).fill(1);
      for (let i = K; i < blocks.length; i++) {
        let best = -1, bv = -1;
        for (let c = 0; c < K; c++) if (nb[c] < counts[c] && counts[c] / nb[c] > bv) { bv = counts[c] / nb[c]; best = c; }
        nb[best]++;
      }
      const colors = []; nb.forEach((n, c) => { for (let i = 0; i < n; i++) colors.push(c); });
      shuffle(colors, rnd);
      blocks.forEach((b, i) => { b.color = colors[i]; });
      for (let c = 0; c < K; c++) {
        const bl = blocks.filter(b => b.color === c), area = bl.reduce((s, b) => s + b.w * b.h, 0);
        let left = counts[c];
        bl.forEach((b, j) => { b.cap = j === bl.length - 1 ? left : Math.max(1, Math.floor(counts[c] * b.w * b.h / area)); left -= b.cap; });
      }
      return blocks.map((b, i) => ({ ...b, id: i, fill: 0, rx: b.x, ry: b.y, glow: 0, flash: 0 }));
    }
    throw new Error('could not build board');
  }

  function startLevel(pic) {
    const pal = pic.palette.map(hexToRgb);
    const counts = new Array(pal.length).fill(0); for (const v of pic.grid) counts[v]++;
    const seed = hashStr(pic.id) + (G && G.pic === pic ? (G.seedBump + 1) * 104729 : 0);
    const rnd = mulberry32(seed);
    const col = Int8Array.from(pic.grid), shade = new Uint8Array(GW * GH).map(() => Math.floor(rnd() * 8));
    const bgEmpty = pack(EMPTY_RGB);
    const lit = [], dim = [];
    pal.forEach(c => { for (let s = 0; s < 8; s++) { const k = 0.86 + s * 0.04; const cc = [c[0] * k, c[1] * k, c[2] * k].map(v => Math.min(255, v)); lit.push(pack(cc)); dim.push(pack(mix(cc, EMPTY_RGB, 0.72))); } });
    G = { pic, pal, col, shade, lit, dim, bgEmpty, total: GW * GH, remaining: GW * GH,
      blocks: genBoard(counts, seed), moves: 0, particles: [], pops: [], drag: null, focus: -1, hintCols: null, hintT: 0,
      won: false, seedBump: G && G.pic === pic ? G.seedBump + 1 : 0 };
    $('#picName').textContent = pic.name;
    $('#moveCount').textContent = '0';
    show('play'); resize();
  }

  // ---------- simulation ----------
  function blockAt(cx, cy) { return G.blocks.find(b => cx >= b.x && cx < b.x + b.w && cy >= b.y && cy < b.y + b.h); }
  function freeFor(b, x, y) {
    if (x < 0 || y < 0 || x + b.w > COLS || y + b.h > ROWS) return false;
    for (const o of G.blocks) if (o !== b && x < o.x + o.w && x + b.w > o.x && y < o.y + o.h && y + b.h > o.y) return false;
    return true;
  }

  function tick() {
    const { col, shade } = G;
    // drain into blocks that touch the picture
    for (let bi = G.blocks.length - 1; bi >= 0; bi--) {
      const b = G.blocks[bi];
      let drained = 0;
      if (b.y === 0 && b.fill < b.cap) {
        for (let x = b.x * CW; x < (b.x + b.w) * CW && b.fill < b.cap; x++) {
          const i = (GH - 1) * GW + x;
          if (col[i] === b.color) {
            col[i] = -1; b.fill++; G.remaining--; drained++;
            if (G.particles.length < 260 && Math.random() < 0.5) G.particles.push({ gx: x + Math.random(), y: 0, vy: 0.04 + Math.random() * 0.05, c: b.color });
          }
        }
      }
      b.glow = drained ? 1 : b.glow * 0.88;
      if (b.fill >= b.cap) {
        G.blocks.splice(bi, 1);
        if (G.drag && G.drag.b === b) { G.drag = null; G.focus = -1; }
        G.pops.push({ b, t: 0 });
        sfx.pop(); if (navigator.vibrate) navigator.vibrate(25);
      }
    }
    // gravity: whole columns settle down one row per tick
    for (let y = GH - 2; y >= 0; y--) for (let x = 0; x < GW; x++) {
      const i = y * GW + x, j = i + GW;
      if (col[i] >= 0 && col[j] < 0) { col[j] = col[i]; shade[j] = shade[i]; col[i] = -1; }
    }
    if (!G.won && G.remaining === 0) { G.won = true; setTimeout(showWin, 900); }
  }

  // ---------- layout ----------
  const L = {};
  function resize() {
    if (!G) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const stage = $('#stage');
    const availW = Math.min(stage.clientWidth - 12, 560), availH = stage.clientHeight - 8;
    const PAD = 12, GAP = 10;
    const S = Math.max(120, Math.floor(Math.min(availW - 2 * PAD, (availH - 2 * PAD - GAP) / (1 + ROWS / COLS))));
    L.pad = PAD; L.S = S; L.cell = S / COLS; L.imgX = PAD; L.imgY = PAD; L.boardX = PAD; L.boardY = PAD + S + GAP;
    L.W = S + 2 * PAD; L.H = L.boardY + ROWS * L.cell + PAD;
    cv.style.width = L.W + 'px'; cv.style.height = L.H + 'px';
    cv.width = Math.round(L.W * dpr); cv.height = Math.round(L.H * dpr);
    L.dpr = dpr;
  }
  window.addEventListener('resize', resize);

  // ---------- render ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function drawBlock(b, x, y, lift, alpha = 1, scale = 1) {
    const c = L.cell, inset = 3;
    let w = b.w * c - inset * 2, h = b.h * c - inset * 2;
    x += inset; y += inset;
    if (scale !== 1) { x += w * (1 - scale) / 2; y += h * (1 - scale) / 2; w *= scale; h *= scale; }
    const base = G.pal[b.color];
    ctx.save(); ctx.globalAlpha = alpha;
    if (lift) { ctx.shadowColor = '#0006'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; }
    else if (b.glow > 0.05) { ctx.shadowColor = rgbStr(base, 1.2, b.glow); ctx.shadowBlur = 16 * b.glow; }
    rr(x, y, w, h, 10); ctx.fillStyle = rgbStr(base, 0.62); ctx.fill();
    ctx.shadowColor = 'transparent';
    // glass
    const gx = x + 5, gy = y + 5, gw = w - 10, gh = h - 10;
    rr(gx, gy, gw, gh, 7); ctx.fillStyle = rgbStr(mix(base, [255, 255, 255], 0.6)); ctx.fill();
    ctx.save(); rr(gx, gy, gw, gh, 7); ctx.clip();
    const fh = gh * (b.fill / b.cap);
    ctx.fillStyle = rgbStr(base); ctx.fillRect(gx, gy + gh - fh, gw, fh);
    // sandy speckle on the fill
    ctx.fillStyle = rgbStr(base, 0.85, 0.5);
    for (let k = 0; k < 14; k++) { const sx = gx + ((k * 37 + b.id * 13) % 100) / 100 * gw, sy = gy + gh - ((k * 53 + b.id * 7) % 100) / 100 * fh; ctx.fillRect(sx, sy, 2, 2); }
    ctx.fillStyle = '#ffffff40'; ctx.fillRect(gx, gy, gw, Math.min(8, gh * 0.25));
    ctx.restore();
    if (b.flash > 0) { rr(x, y, w, h, 10); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(b.flash * 0.4)})`; ctx.stroke(); }
    // percent
    const pct = Math.floor(b.fill / b.cap * 100) + '%';
    ctx.font = `800 ${Math.max(11, Math.min(18, c * 0.22))}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.lineWidth = 3; ctx.strokeStyle = rgbStr(base, 0.45); ctx.strokeText(pct, x + w - 8, y + h - 6);
    ctx.fillStyle = '#fff'; ctx.fillText(pct, x + w - 8, y + h - 6);
    ctx.restore();
  }

  function render() {
    const { dpr } = L;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, L.W, L.H);
    // frame
    rr(0, 0, L.W, L.H, 20); ctx.fillStyle = '#fff6e0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2a0f45'; rr(2, 2, L.W - 4, L.H - 4, 18); ctx.stroke();
    // sand picture
    const table = G.focus >= 0 ? null : G.lit;
    for (let i = 0; i < GW * GH; i++) {
      const c = G.col[i];
      g32[i] = c < 0 ? G.bgEmpty : (table ? table[c * 8 + G.shade[i]] : (c === G.focus ? G.lit : G.dim)[c * 8 + G.shade[i]]);
    }
    gctx.putImageData(gImg, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.save(); rr(L.imgX, L.imgY, L.S, L.S, 10); ctx.clip();
    ctx.drawImage(grainCv, L.imgX, L.imgY, L.S, L.S);
    if (G.hintT > 0 && G.hintCols) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.2 * Math.sin(G.hintT * 0.3)})`;
      const gs = L.S / GW;
      G.hintCols.forEach(x => ctx.fillRect(L.imgX + x * CW * gs, L.imgY + L.S - 6 * gs, CW * gs, 6 * gs));
    }
    ctx.restore();
    // drain slot
    ctx.fillStyle = '#3fd9c6'; ctx.fillRect(L.boardX, L.boardY - 7, L.S, 4);
    // board cells
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      rr(L.boardX + x * L.cell + 2, L.boardY + y * L.cell + 2, L.cell - 4, L.cell - 4, 8);
      ctx.fillStyle = y === 0 ? '#d3f5ef' : '#efe2fb'; ctx.fill();
    }
    // blocks
    for (const b of G.blocks) {
      b.rx += (b.x - b.rx) * 0.4; b.ry += (b.y - b.ry) * 0.4;
      if (G.drag && G.drag.b === b) continue;
      drawBlock(b, L.boardX + b.rx * L.cell, L.boardY + b.ry * L.cell, false);
    }
    if (G.drag) { const b = G.drag.b; drawBlock(b, L.boardX + b.rx * L.cell, L.boardY + b.ry * L.cell - 3, true); }
    // pouring sand
    const gs = L.S / GW, dropTo = L.boardY + L.cell * 0.35;
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i]; p.vy += 0.25; p.y += p.vy;
      const py = L.imgY + L.S + p.y;
      if (py > dropTo) { G.particles.splice(i, 1); continue; }
      ctx.fillStyle = rgbStr(G.pal[p.c]); ctx.fillRect(L.imgX + p.gx * gs, py, gs * 0.8, gs * 0.8);
    }
    // pops
    for (let i = G.pops.length - 1; i >= 0; i--) {
      const p = G.pops[i]; p.t++;
      const k = p.t / 22;
      if (k >= 1) { G.pops.splice(i, 1); continue; }
      drawBlock(p.b, L.boardX + p.b.x * L.cell, L.boardY + p.b.y * L.cell, false, 1 - k, 1 + k * 0.35);
      ctx.fillStyle = rgbStr(G.pal[p.b.color], 1.15, 1 - k);
      const cx = L.boardX + (p.b.x + p.b.w / 2) * L.cell, cy = L.boardY + (p.b.y + p.b.h / 2) * L.cell;
      for (let s = 0; s < 14; s++) { const a = s / 14 * Math.PI * 2, r = 10 + k * L.cell * 1.1; ctx.fillRect(cx + Math.cos(a) * r - 3, cy + Math.sin(a) * r - 3, 6, 6); }
    }
    for (const b of G.blocks) if (b.flash > 0) b.flash--;
    if (G.hintT > 0) G.hintT--;
    $('#progFill').style.width = ((1 - G.remaining / G.total) * 100).toFixed(1) + '%';
  }

  // ---------- loop ----------
  let last = 0, acc = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (!G || !$('#play').classList.contains('active')) { last = t; return; }
    acc += Math.min(100, t - last); last = t;
    while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60; }
    render();
  }
  requestAnimationFrame(frame);

  // ---------- input ----------
  function local(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - L.boardX) / L.cell, y: (e.clientY - r.top - L.boardY) / L.cell }; }
  cv.addEventListener('pointerdown', e => {
    if (!G || G.won) return;
    audio();
    const p = local(e), b = blockAt(Math.floor(p.x), Math.floor(p.y));
    if (!b) return;
    G.drag = { b, ox: p.x - b.x, oy: p.y - b.y, sx: b.x, sy: b.y };
    G.focus = b.color; sfx.pick();
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (!G || !G.drag) return;
    const p = local(e), b = G.drag.b;
    const tx = Math.max(0, Math.min(COLS - b.w, Math.round(p.x - G.drag.ox)));
    const ty = Math.max(0, Math.min(ROWS - b.h, Math.round(p.y - G.drag.oy)));
    for (let k = 0; k < 16; k++) {
      const dx = Math.sign(tx - b.x), dy = Math.sign(ty - b.y);
      if (!dx && !dy) break;
      const tryMove = (mx, my) => { if ((mx || my) && freeFor(b, b.x + mx, b.y + my)) { b.x += mx; b.y += my; return true; } return false; };
      const ok = Math.abs(tx - b.x) >= Math.abs(ty - b.y) ? (tryMove(dx, 0) || tryMove(0, dy)) : (tryMove(0, dy) || tryMove(dx, 0));
      if (!ok) break;
    }
  });
  function endDrag() {
    if (!G || !G.drag) return;
    const d = G.drag;
    if (d.b.x !== d.sx || d.b.y !== d.sy) { G.moves++; $('#moveCount').textContent = G.moves; }
    G.drag = null; G.focus = -1;
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  // ---------- buttons ----------
  $('#btnBack').onclick = () => { show('home'); renderHome(); };
  $('#btnRestart').onclick = () => { if (G) { const pic = G.pic; G = null; startLevel(pic); } };
  $('#btnShake').onclick = () => {
    if (!G || G.won) return;
    const rnd = Math.random, bl = G.blocks.slice().sort((a, b) => b.w * b.h - a.w * a.h);
    for (let att = 0; att < 300; att++) {
      const occ = new Array(COLS * ROWS).fill(false), pos = [];
      let ok = true;
      for (const b of bl) {
        const spots = [];
        for (let y = 0; y <= ROWS - b.h; y++) for (let x = 0; x <= COLS - b.w; x++) if (fits(occ, x, y, b.w, b.h)) spots.push([x, y]);
        if (!spots.length) { ok = false; break; }
        const [x, y] = spots[Math.floor(rnd() * spots.length)];
        pos.push([b, x, y]); mark(occ, { x, y, w: b.w, h: b.h }, true);
      }
      if (ok) { pos.forEach(([b, x, y]) => { b.x = x; b.y = y; }); G.moves++; $('#moveCount').textContent = G.moves; tone(300, 200, 0.2, 'square', 0.05); return; }
    }
    toast('No room to shake!');
  };
  $('#btnHint').onclick = () => {
    if (!G || G.won) return;
    // which colors sit on the bottom row, and where?
    const where = {};
    for (let x = 0; x < GW; x++) { const c = G.col[(GH - 1) * GW + x]; if (c >= 0) (where[c] = where[c] || new Set()).add(Math.floor(x / CW)); }
    // prefer a color that isn't already being drained by a top-row block
    const draining = new Set(G.blocks.filter(b => b.y === 0 && b.glow > 0.3).map(b => b.color));
    const cands = Object.keys(where).map(Number).filter(c => G.blocks.some(b => b.color === c));
    if (!cands.length) { toast('Keep going!'); return; }
    cands.sort((a, b) => (draining.has(a) - draining.has(b)) || (where[b].size - where[a].size));
    const c = cands[0];
    G.blocks.filter(b => b.color === c).forEach(b => { b.flash = 90; });
    G.hintCols = [...where[c]]; G.hintT = 90;
    toast('Move a glowing block to the top row, under the lit-up spot.', 2400);
  };

  // ---------- win ----------
  function showWin() {
    sfx.win();
    const pic = G.pic, best = progress[pic.id];
    if (best == null || G.moves < best) { progress[pic.id] = G.moves; store.set('progress', progress); }
    drawPicture($('#winPic'), pic);
    $('#winStats').textContent = `${G.moves} moves` + (best != null && G.moves < best ? ' — new best!' : best != null ? ` (best ${best})` : '');
    $('#winModal').classList.remove('hidden');
  }
  function nextPic() {
    const list = themePics(G.pic.theme);
    let i = list.indexOf(G.pic);
    if (list.length > 1 || i < 0) return list[(i + 1) % list.length];
    const all = allPics(); return all[(all.indexOf(G.pic) + 1) % all.length];
  }
  $('#winHome').onclick = () => { $('#winModal').classList.add('hidden'); show('home'); renderHome(); };
  $('#winNext').onclick = () => { $('#winModal').classList.add('hidden'); const p = nextPic(); G = null; startLevel(p); };

  // Android app: the phone's back button closes a popup, leaves a level, then exits
  const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (capApp) capApp.addListener('backButton', () => {
    const open = document.querySelector('.modal:not(.hidden)');
    if (open) { open.classList.add('hidden'); if (open.id === 'winModal') { show('home'); renderHome(); } }
    else if ($('#play').classList.contains('active')) { show('home'); renderHome(); }
    else capApp.exitApp();
  });

  renderHome();
  window.__pp = { get G() { return G; }, builtIn };   // for testing
})();
