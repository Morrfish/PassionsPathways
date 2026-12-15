// RENAGADE: textures painted in code on canvases (no image files needed).
// Each makes a color map and, where useful, a bump map, the way early-2000s
// Xbox games used bump mapping to make flat walls look rough.
'use strict';
const TEX = (() => {
  let seed = 12345;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const rr = (a, b) => a + rnd() * (b - a);
  const cache = {};

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function noise(ctx, w, h, amt, alpha) {
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (rnd() - 0.5) * amt;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
      if (alpha) d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function blotches(ctx, w, h, n, colors, rmin, rmax, a) {
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, r = rr(rmin, rmax);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const c = colors[(rnd() * colors.length) | 0];
      g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      // wrap so the texture tiles
      for (const [dx, dy] of [[w, 0], [-w, 0], [0, h], [0, -h]]) {
        if (x + dx - r < w && x + dx + r > 0 && y + dy - r < h && y + dy + r > 0) {
          ctx.save(); ctx.translate(dx, dy); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
        }
      }
    }
  }
  function cracks(ctx, w, h, n, color, width) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    for (let i = 0; i < n; i++) {
      let x = rnd() * w, y = rnd() * h, a = rnd() * 6.28;
      ctx.beginPath(); ctx.moveTo(x, y);
      const len = rr(6, 20);
      for (let j = 0; j < len; j++) { a += rr(-0.7, 0.7); x += Math.cos(a) * 6; y += Math.sin(a) * 6; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  }
  function toBump(c) {
    // grayscale copy for the bump map
    const b = canvas(c.width, c.height), x = b.getContext('2d');
    x.filter = 'grayscale(1) contrast(1.4)'; x.drawImage(c, 0, 0);
    return b;
  }
  function tex(c, rep, srgb = true) {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (rep) t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 4;
    if (srgb) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  const painters = {
    asphalt(ctx, w) {
      ctx.fillStyle = '#3a3a3c'; ctx.fillRect(0, 0, w, w);
      noise(ctx, w, w, 40);
      blotches(ctx, w, w, 30, ['20,20,20', '70,68,62'], 10, 50, 0.35);
      cracks(ctx, w, w, 14, 'rgba(15,15,15,0.8)', 1.5);
    },
    road(ctx, w) {
      painters.asphalt(ctx, w);
      ctx.fillStyle = 'rgba(190,160,40,0.85)';
      for (let y = 0; y < w; y += 128) { ctx.fillRect(w / 2 - 8, y, 5, 70); ctx.fillRect(w / 2 + 3, y, 5, 70); }
      ctx.fillStyle = 'rgba(200,200,190,0.7)';
      ctx.fillRect(10, 0, 6, w); ctx.fillRect(w - 16, 0, 6, w);
      cracks(ctx, w, w, 10, 'rgba(10,10,10,0.9)', 2);
      blotches(ctx, w, w, 8, ['30,26,20'], 20, 60, 0.4);
    },
    grass(ctx, w) {
      ctx.fillStyle = '#4a4a2c'; ctx.fillRect(0, 0, w, w);
      blotches(ctx, w, w, 50, ['80,76,40', '50,58,30', '90,80,50', '40,36,24'], 15, 60, 0.5);
      for (let i = 0; i < 4000; i++) {
        const x = rnd() * w, y = rnd() * w, g = rr(50, 110);
        ctx.strokeStyle = `rgba(${g + 20},${g + 10},${g * 0.5},0.5)`;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rr(-2, 2), y - rr(3, 8)); ctx.stroke();
      }
      noise(ctx, w, w, 20);
    },
    dirt(ctx, w) {
      ctx.fillStyle = '#5a4a36'; ctx.fillRect(0, 0, w, w);
      blotches(ctx, w, w, 60, ['80,64,44', '60,48,34', '100,84,60', '40,32,24'], 8, 40, 0.5);
      for (let i = 0; i < 600; i++) { ctx.fillStyle = `rgba(${rr(60, 140)},${rr(50, 110)},${rr(40, 80)},0.8)`; ctx.fillRect(rnd() * w, rnd() * w, rr(1, 4), rr(1, 3)); }
      noise(ctx, w, w, 25);
    },
    rubble(ctx, w) {
      ctx.fillStyle = '#4c4844'; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < 260; i++) {
        const g = rr(50, 130); ctx.fillStyle = `rgb(${g},${g * 0.95},${g * 0.9})`;
        ctx.beginPath(); const x = rnd() * w, y = rnd() * w, r = rr(3, 14);
        ctx.moveTo(x + r, y); for (let a = 0; a < 6.28; a += 1.2) ctx.lineTo(x + Math.cos(a) * r * rr(0.6, 1.2), y + Math.sin(a) * r * rr(0.6, 1.2));
        ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.stroke();
      }
      noise(ctx, w, w, 30);
    },
    concrete(ctx, w) {
      ctx.fillStyle = '#7a7672'; ctx.fillRect(0, 0, w, w);
      noise(ctx, w, w, 30);
      blotches(ctx, w, w, 30, ['50,48,44', '110,106,100'], 10, 50, 0.3);
      ctx.strokeStyle = 'rgba(40,40,40,0.5)'; ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, w); ctx.beginPath(); ctx.moveTo(0, w / 2); ctx.lineTo(w, w / 2); ctx.stroke();
      cracks(ctx, w, w, 6, 'rgba(30,30,30,0.6)', 1);
      // grime streaks down
      for (let i = 0; i < 20; i++) { ctx.fillStyle = 'rgba(30,26,20,0.12)'; ctx.fillRect(rnd() * w, 0, rr(4, 14), rr(w * 0.3, w)); }
    },
    brick(ctx, w) {
      ctx.fillStyle = '#4a3a30'; ctx.fillRect(0, 0, w, w);
      const bh = w / 16, bw = w / 6;
      for (let r = 0; r < 16; r++) for (let c = -1; c < 7; c++) {
        const x = c * bw + (r % 2) * bw / 2, y = r * bh;
        const g = rr(0.75, 1.15);
        ctx.fillStyle = `rgb(${120 * g | 0},${54 * g | 0},${40 * g | 0})`;
        ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      }
      noise(ctx, w, w, 30);
      blotches(ctx, w, w, 14, ['20,18,16'], 20, 60, 0.35);
    },
    siding(ctx, w, col) {
      const [r, g, b] = col || [150, 140, 120];
      ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, w, w);
      const n = 16, h = w / n;
      for (let i = 0; i < n; i++) {
        const y = i * h;
        const gr = ctx.createLinearGradient(0, y, 0, y + h);
        gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
        ctx.fillStyle = gr; ctx.fillRect(0, y, w, h);
      }
      noise(ctx, w, w, 22);
      // peeling paint + water stains
      blotches(ctx, w, w, 16, ['70,60,48', '40,36,30'], 10, 40, 0.4);
      for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(30,24,18,0.15)'; ctx.fillRect(rnd() * w, rnd() * w * 0.5, rr(3, 10), rr(40, 200)); }
    },
    roof(ctx, w) {
      ctx.fillStyle = '#2c2a2a'; ctx.fillRect(0, 0, w, w);
      const rh = w / 12, sw = w / 8;
      for (let r = 0; r < 12; r++) for (let c = -1; c < 9; c++) {
        const g = rr(30, 60); ctx.fillStyle = `rgb(${g},${g * 0.95},${g * 0.92})`;
        ctx.fillRect(c * sw + (r % 2) * sw / 2 + 1, r * rh + 1, sw - 2, rh - 2);
      }
      noise(ctx, w, w, 20);
      blotches(ctx, w, w, 10, ['60,70,40'], 15, 40, 0.35);
    },
    wood(ctx, w) {
      ctx.fillStyle = '#5a4026'; ctx.fillRect(0, 0, w, w);
      const n = 6, pw = w / n;
      for (let i = 0; i < n; i++) {
        const g = rr(0.7, 1.1);
        ctx.fillStyle = `rgb(${100 * g | 0},${70 * g | 0},${42 * g | 0})`; ctx.fillRect(i * pw + 1, 0, pw - 2, w);
        for (let j = 0; j < 30; j++) { ctx.strokeStyle = 'rgba(40,24,10,0.3)'; ctx.beginPath(); const x = i * pw + rnd() * pw; ctx.moveTo(x, 0); ctx.bezierCurveTo(x + rr(-4, 4), w / 3, x + rr(-4, 4), w * 0.66, x, w); ctx.stroke(); }
      }
      noise(ctx, w, w, 20);
    },
    rust(ctx, w) {
      ctx.fillStyle = '#5a3420'; ctx.fillRect(0, 0, w, w);
      blotches(ctx, w, w, 60, ['130,60,24', '80,40,20', '60,50,40', '150,90,40'], 8, 40, 0.6);
      noise(ctx, w, w, 40);
    },
    metal(ctx, w) {
      ctx.fillStyle = '#6c7074'; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < w; i += 2) { ctx.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`; ctx.fillRect(0, i, w, 1); }
      blotches(ctx, w, w, 20, ['120,60,30', '40,40,40'], 8, 30, 0.4);
      noise(ctx, w, w, 15);
    },
    paint(ctx, w, col) {
      const [r, g, b] = col || [120, 30, 30];
      ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, w, w);
      noise(ctx, w, w, 12);
      blotches(ctx, w, w, 26, ['110,56,24', '70,40,24', '40,34,30'], 5, 26, 0.7); // rust spots
      blotches(ctx, w, w, 10, ['60,55,45'], 20, 70, 0.4); // dust
      cracks(ctx, w, w, 4, 'rgba(20,20,20,0.6)', 1);
    },
    windows(ctx, w, opts) {
      // a city building wall: 4 x 8 windows per tile, some broken or lit
      const base = opts && opts.col || [90, 86, 80];
      ctx.fillStyle = `rgb(${base})`; ctx.fillRect(0, 0, w, w);
      noise(ctx, w, w, 26);
      const cols = 4, rows = 4, cw = w / cols, rh = w / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.18, y = r * rh + rh * 0.2, ww = cw * 0.64, wh = rh * 0.55;
        ctx.fillStyle = 'rgba(20,20,20,0.6)'; ctx.fillRect(x - 3, y - 3, ww + 6, wh + 6);
        const k = rnd();
        if (k < 0.12) ctx.fillStyle = '#0a0a0a';
        else if (k < 0.16) ctx.fillStyle = '#a08850';
        else { const g = rr(30, 70); ctx.fillStyle = `rgb(${g * 0.8},${g},${g * 1.15})`; }
        ctx.fillRect(x, y, ww, wh);
        if (k >= 0.16) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x, y, ww * 0.4, wh); }
        if (k < 0.12) { ctx.strokeStyle = 'rgba(160,170,180,0.6)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ww * 0.4, y + wh * 0.5); ctx.lineTo(x + ww * 0.2, y + wh); ctx.stroke(); }
      }
      for (let i = 0; i < 18; i++) { ctx.fillStyle = 'rgba(20,16,12,0.18)'; ctx.fillRect(rnd() * w, rnd() * w * 0.3, rr(4, 16), rr(60, 260)); }
      blotches(ctx, w, w, 6, ['10,10,10'], 20, 60, 0.45); // scorch marks
    },
    bark(ctx, w) {
      ctx.fillStyle = '#3a2e24'; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < 80; i++) { ctx.strokeStyle = `rgba(${rr(20, 70)},${rr(16, 50)},${rr(10, 36)},0.8)`; ctx.lineWidth = rr(1, 4); const x = rnd() * w; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + rr(-6, 6), w); ctx.stroke(); }
      noise(ctx, w, w, 20);
    },
    pine(ctx, w) {
      ctx.fillStyle = '#1e2a1e'; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < 2500; i++) { const g = rr(30, 80); ctx.strokeStyle = `rgba(${g * 0.6},${g},${g * 0.6},0.7)`; const x = rnd() * w, y = rnd() * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rr(-5, 5), y + rr(2, 7)); ctx.stroke(); }
    },
    canvasTent(ctx, w) {
      ctx.fillStyle = '#6a6448'; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < w; i += 3) { ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(i, 0, 1, w); ctx.fillRect(0, i, w, 1); }
      blotches(ctx, w, w, 20, ['40,36,24', '90,84,60'], 15, 50, 0.4);
      noise(ctx, w, w, 15);
    },
    skin(ctx, w, opts) {
      // zombie skin: dark green, mottled, with veins (veins are bright in the glow map)
      const [r, g, b] = opts.col;
      ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, w, w);
      blotches(ctx, w, w, 40, [`${r * 0.6 | 0},${g * 0.6 | 0},${b * 0.5 | 0}`, `${r * 1.3 | 0},${g * 1.2 | 0},${b | 0}`, '50,40,30'], 6, 30, 0.5);
      noise(ctx, w, w, 20);
    },
    veins(ctx, w, opts) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, w);
      ctx.strokeStyle = opts.glow || '#5f6'; ctx.shadowColor = opts.glow || '#5f6'; ctx.shadowBlur = 4;
      for (let i = 0; i < (opts.n || 14); i++) {
        let x = rnd() * w, y = rnd() * w, a = rnd() * 6.28, lw = rr(1.5, 3);
        for (let j = 0; j < 24; j++) {
          ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y);
          a += rr(-0.6, 0.6); x += Math.cos(a) * 5; y += Math.sin(a) * 5; ctx.lineTo(x, y); ctx.stroke();
          lw *= 0.96;
          if (rnd() < 0.12) { const bx = x, by = y; let ba = a + rr(-1.5, 1.5); ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ba) * 14, by + Math.sin(ba) * 14); ctx.stroke(); }
        }
      }
      ctx.shadowBlur = 0;
    },
    cloth(ctx, w, opts) {
      // scrappy clothes: fabric weave, dirt, dark stains, and torn holes showing skin
      const [r, g, b] = opts.col;
      ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < w; i += 2) { ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(i, 0, 1, w); }
      if (opts.plaid) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < w; i += 32) { ctx.fillRect(i, 0, 10, w); ctx.fillRect(0, i, w, 10); } }
      if (opts.stripes) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < w; i += 24) ctx.fillRect(0, i, w, 8); }
      noise(ctx, w, w, 18);
      blotches(ctx, w, w, 18, ['40,32,22', '30,26,20', '70,60,40'], 10, 40, 0.5);
      blotches(ctx, w, w, opts.stains || 5, ['50,14,10'], 6, 22, 0.55); // old dark stains
      if (opts.torn) {
        for (let i = 0; i < opts.torn; i++) {
          const x = rnd() * w, y = rnd() * w, rw = rr(10, 30), rh = rr(6, 22);
          ctx.fillStyle = `rgb(${opts.skin})`;
          ctx.beginPath(); ctx.moveTo(x, y);
          for (let a = 0; a < 6.28; a += 0.5) ctx.lineTo(x + Math.cos(a) * rw * rr(0.5, 1.1), y + Math.sin(a) * rh * rr(0.5, 1.1));
          ctx.fill();
          ctx.strokeStyle = 'rgba(20,16,10,0.8)'; ctx.lineWidth = 2; ctx.stroke();
        }
      }
    },
    hair(ctx, w, opts) {
      const [r, g, b] = opts.col;
      ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, w, w);
      for (let i = 0; i < 1500; i++) { const k = rr(0.6, 1.4); ctx.strokeStyle = `rgba(${r * k | 0},${g * k | 0},${b * k | 0},0.6)`; const x = rnd() * w; const y = rnd() * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rr(-2, 2), y + rr(8, 20)); ctx.stroke(); }
    },
    crate(ctx, w) {
      ctx.fillStyle = '#3e4a2a'; ctx.fillRect(0, 0, w, w);
      noise(ctx, w, w, 18);
      ctx.strokeStyle = '#26301a'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, w - 10);
      ctx.fillStyle = '#d8d0a0'; ctx.font = `bold ${w / 7}px Arial`; ctx.textAlign = 'center'; ctx.fillText('AMMO', w / 2, w / 2 + w / 20);
      ctx.font = `${w / 14}px Arial`; ctx.fillText('7.62 / 12GA / 9MM', w / 2, w * 0.68);
    },
    medkit(ctx, w) {
      ctx.fillStyle = '#d8d6d0'; ctx.fillRect(0, 0, w, w); noise(ctx, w, w, 14);
      ctx.fillStyle = '#b01818'; ctx.fillRect(w * 0.4, w * 0.18, w * 0.2, w * 0.64); ctx.fillRect(w * 0.18, w * 0.4, w * 0.64, w * 0.2);
      blotches(ctx, w, w, 6, ['80,70,50'], 10, 30, 0.4);
    },
    sign(ctx, w, opts) {
      ctx.fillStyle = opts.bg || '#1f5a32'; ctx.fillRect(0, 0, w, w / 2);
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, w - 16, w / 2 - 16);
      ctx.fillStyle = '#eee'; ctx.font = `bold ${opts.size || 44}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = opts.text.split('\n');
      lines.forEach((l, i) => ctx.fillText(l, w / 2, w / 4 + (i - (lines.length - 1) / 2) * (opts.size || 44) * 1.1));
      blotches(ctx, w, w / 2, 10, ['60,40,20', '20,20,20'], 8, 30, 0.5);
    },
    graffiti(ctx, w, opts) {
      ctx.clearRect(0, 0, w, w / 2);
      ctx.font = `bold ${opts.size || 40}px Impact, Arial Black, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.col || '#c22'; ctx.globalAlpha = 0.85;
      const lines = opts.text.split('\n');
      lines.forEach((l, i) => ctx.fillText(l, w / 2, w / 4 + (i - (lines.length - 1) / 2) * (opts.size || 40)));
      ctx.globalAlpha = 1;
    },
  };

  function make(name, opts = {}, size = 256) {
    const key = name + JSON.stringify(opts) + size;
    if (cache[key]) return cache[key];
    seed = opts.seed || (name.length * 7919 + size);
    const c = canvas(size, (name === 'sign' || name === 'graffiti') ? size / 2 : size);
    const ctx = c.getContext('2d');
    painters[name](ctx, size, (name === 'siding' || name === 'paint') ? opts.col : opts);
    const out = { canvas: c, map: tex(c, opts.rep), bump: opts.bump === false ? null : tex(toBump(c), opts.rep, false) };
    cache[key] = out;
    return out;
  }
  function mat(name, opts = {}, size = 256) {
    const t = make(name, opts, size);
    const m = new THREE.MeshPhongMaterial({
      map: t.map, bumpMap: t.bump, bumpScale: opts.bumpScale != null ? opts.bumpScale : 0.04,
      shininess: opts.shine != null ? opts.shine : 8, specular: new THREE.Color(opts.spec != null ? opts.spec : 0x222222),
      transparent: !!opts.transparent, side: opts.side || THREE.FrontSide,
    });
    if (opts.color) m.color.set(opts.color);
    return m;
  }
  return { make, mat, rnd, setSeed: s => (seed = s), canvas };
})();
