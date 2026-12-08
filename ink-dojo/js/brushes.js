// Ink Dojo — brush packs, brush tips and screentone patterns.
//
// A brush is a plain object. Every field is optional except id, name and pack:
//   size        width in page pixels at full pressure
//   minSize     width at zero pressure, as a fraction of size (1 = no pressure change)
//   curve       pressure curve; <1 gets thick sooner, >1 stays thin longer
//   opacity     whole-stroke opacity (overlaps inside one stroke never get darker)
//   flow        how much each dab adds (low = airbrush build-up)
//   pressOpacity  pressure also changes opacity
//   spacing     distance between dabs, as a fraction of the dab width
//   tip         round | soft | grain | bristle | chisel | splatter | star | heart | sparkle | flower | pencil
//   angleFollow turn the tip with the stroke direction;  angle  fixed tip angle in degrees
//   jitterSize, jitterAngle (0..1), scatter (fraction of size)
//   taperIn, taperOut   length of the thin start and end, in page pixels
//   taperFrac   taper as a fraction of the whole line (speed lines)
//   tool        paint | erase
//   color       null = the current color, or a fixed color such as '#ffffff' (white-out)
//   tone        {kind:'dots'|'lines'|'diag'|'cross'|'noise', cell, value}  paints a screentone pattern
//   halftone    {cell}  soft build-up that turns into a dot screentone when you lift the pen
//   straight    always a straight line from where you start to where you lift (speed lines)
//   magnet      suggested Ink Magnet setting for this brush (true/false)

export const PACKS = [
  {id:'basics',  name:'Basics',            icon:'✒️', blurb:'Everyday inking, white-out and erasers'},
  {id:'shonen',  name:'Shōnen Action',     icon:'🔥', blurb:'Bold G-pen lines, heavy blacks, speed and impact'},
  {id:'shojo',   name:'Shōjo Romance',     icon:'🌸', blurb:'Delicate maru-pen lines, long hair strokes, sparkles and soft tone'},
  {id:'seinen',  name:'Seinen Grit',       icon:'🗡️', blurb:'Scratchy dip pen, dry brush and crosshatching'},
  {id:'gekiga',  name:'Gekiga Classic',    icon:'🖌️', blurb:'Swelling fude brush and sumi ink like classic dramatic manga'},
  {id:'chibi',   name:'Chibi & Kodomo',    icon:'⭐', blurb:'Round even lines and cute stamps'},
  {id:'webtoon', name:'Webtoon Clean',     icon:'📱', blurb:'Clean digital liners, cel shading and airbrush for color'},
  {id:'tones',   name:'Screentones',       icon:'▦',  blurb:'Dot, line, hatch, sand and gradient tones'},
  {id:'mine',    name:'My Brushes',        icon:'💾', blurb:'Brushes you saved or imported'},
];

const B = (pack, id, name, o) => ({pack, id, name, size:8, minSize:.2, curve:1, opacity:1, flow:1, spacing:.08, tip:'round', taperIn:12, taperOut:20, ...o});

export const BUILTIN_BRUSHES = [
  // ---- basics
  B('basics', 'ink-pen', 'Ink Pen', {size:6, minSize:.15, taperIn:20, taperOut:30, magnet:true, desc:'All-round inking pen with a gentle taper'}),
  B('basics', 'whiteout', 'White-out Pen', {size:10, minSize:.35, color:'#ffffff', taperIn:4, taperOut:8, desc:'Paints white to fix lines, add hair shine or gaps'}),
  B('basics', 'beta', 'Black Fill Marker', {size:40, minSize:.85, taperIn:0, taperOut:0, spacing:.05, desc:'Fill in big black areas (beta)'}),
  B('basics', 'eraser', 'Hard Eraser', {tool:'erase', size:24, minSize:.6, taperIn:0, taperOut:0, desc:'Erases cleanly'}),
  B('basics', 'eraser-soft', 'Soft Eraser', {tool:'erase', tip:'soft', size:80, minSize:.6, flow:.5, taperIn:0, taperOut:0, spacing:.12}),
  B('basics', 'pencil', 'Sketch Pencil', {tip:'pencil', size:5, minSize:.5, opacity:.85, flow:.6, pressOpacity:true, taperIn:0, taperOut:0, spacing:.15, desc:'Rough pencil for sketching before you ink'}),

  // ---- shonen
  B('shonen', 'g-pen', 'G-Pen (Bold)', {size:10, minSize:.06, curve:.85, taperIn:28, taperOut:50, spacing:.06, magnet:true, desc:'The classic shōnen pen: thin to thick with pressure'}),
  B('shonen', 'kabura', 'Kabura Pen', {size:5, minSize:.5, taperIn:10, taperOut:16, magnet:true, desc:'Steady, even weight for backgrounds and machines'}),
  B('shonen', 'brush-pen', 'Thick Brush Pen', {size:26, minSize:.04, curve:1.1, taperIn:40, taperOut:90, spacing:.05, magnet:true, desc:'Big confident outer contours and hair'}),
  B('shonen', 'speed-line', 'Speed Line', {size:5, minSize:.6, straight:true, taperFrac:.45, taperIn:0, taperOut:0, desc:'Always straight, tapered both ends; drag fast for action lines'}),
  B('shonen', 'impact', 'Impact Splatter', {tip:'splatter', size:70, minSize:.6, spacing:1.1, jitterSize:.6, jitterAngle:1, scatter:.8, taperIn:0, taperOut:0, desc:'Ink splats for hits and explosions'}),
  B('shonen', 'rough-ink', 'Rough Ink Edge', {tip:'grain', size:12, minSize:.2, taperIn:15, taperOut:30, spacing:.05, angleFollow:true, magnet:true}),

  // ---- shojo
  B('shojo', 'maru', 'Maru Pen', {size:3.2, minSize:.18, taperIn:16, taperOut:28, spacing:.05, magnet:true, desc:'Fine, delicate faces and eyes'}),
  B('shojo', 'saji', 'Saji Pen', {size:5, minSize:.35, taperIn:10, taperOut:20, magnet:true}),
  B('shojo', 'hair', 'Hair Strand', {magnet:true, size:4, minSize:.02, curve:1.4, taperIn:10, taperOut:140, spacing:.05, desc:'Long flowing hair strands with a needle-thin end'}),
  B('shojo', 'sparkle', 'Sparkle Stamp', {tip:'sparkle', size:56, minSize:.4, spacing:2.4, jitterSize:.7, jitterAngle:.25, scatter:.9, taperIn:0, taperOut:0}),
  B('shojo', 'flower', 'Flower Bokeh', {tip:'flower', size:90, minSize:.5, spacing:1.8, jitterSize:.5, jitterAngle:1, scatter:1, opacity:.9, taperIn:0, taperOut:0}),
  B('shojo', 'glow-tone', 'Soft Glow Tone', {tip:'soft', size:180, minSize:.7, flow:.07, spacing:.1, halftone:{cell:7}, taperIn:0, taperOut:0, desc:'Airbrush that turns into dot screentone when you lift the pen'}),
  B('shojo', 'fine-tone', 'Fine Dot Tone 10%', {size:60, minSize:.8, tone:{kind:'dots', cell:6, value:.1}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- seinen
  B('seinen', 'dip', 'Scratchy Dip Pen', {tip:'grain', size:7, minSize:.1, taperIn:15, taperOut:40, jitterSize:.08, spacing:.05, angleFollow:true, magnet:true}),
  B('seinen', 'dry-brush', 'Dry Brush', {tip:'bristle', size:34, minSize:.3, angleFollow:true, spacing:.04, flow:.8, taperIn:20, taperOut:60}),
  B('seinen', 'hatch-tone', 'Crosshatch Shade', {size:70, minSize:.8, tone:{kind:'cross', cell:8, value:.14}, taperIn:0, taperOut:0, spacing:.1}),
  B('seinen', 'hatch-lines', 'Hatching Lines', {size:70, minSize:.8, tone:{kind:'diag', cell:7, value:.16}, taperIn:0, taperOut:0, spacing:.1}),
  B('seinen', 'wash', 'Ink Wash', {tip:'soft', size:60, minSize:.5, flow:.25, opacity:.45, pressOpacity:true, taperIn:0, taperOut:0, spacing:.1}),
  B('seinen', 'grit', 'Grit Noise Tone', {size:80, minSize:.8, tone:{kind:'noise', cell:64, value:.22}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- gekiga
  B('gekiga', 'fude', 'Fude Brush', {size:20, minSize:.03, curve:1.6, taperIn:30, taperOut:80, spacing:.05, magnet:true, desc:'Big swell in the middle of the stroke'}),
  B('gekiga', 'sumi', 'Sumi Chisel Brush', {tip:'chisel', size:22, minSize:.25, angle:35, spacing:.04, taperIn:15, taperOut:40}),
  B('gekiga', 'contour', 'Heavy Contour', {size:12, minSize:.6, taperIn:8, taperOut:14, magnet:true}),
  B('gekiga', 'tone30', 'Dot Tone 30%', {size:80, minSize:.8, tone:{kind:'dots', cell:8, value:.3}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- chibi
  B('chibi', 'mono', 'Mono Line', {size:6, minSize:1, taperIn:0, taperOut:0, magnet:true, desc:'Perfectly even line'}),
  B('chibi', 'bubbly', 'Bubbly Outline', {size:10, minSize:.7, taperIn:5, taperOut:6, magnet:true}),
  B('chibi', 'star', 'Star Stamp', {tip:'star', size:50, minSize:.5, spacing:2, jitterSize:.5, jitterAngle:1, scatter:.7, taperIn:0, taperOut:0}),
  B('chibi', 'heart', 'Heart Stamp', {tip:'heart', size:50, minSize:.5, spacing:2, jitterSize:.5, jitterAngle:.2, scatter:.7, taperIn:0, taperOut:0}),
  B('chibi', 'pastel-tone', 'Pastel Dot Tone 20%', {size:80, minSize:.8, tone:{kind:'dots', cell:11, value:.2}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- webtoon
  B('webtoon', 'tech', 'Tech Pen', {size:3, minSize:1, taperIn:0, taperOut:0, magnet:true}),
  B('webtoon', 'liner', 'Smooth Liner', {size:5, minSize:.25, taperIn:12, taperOut:22, magnet:true}),
  B('webtoon', 'cel', 'Cel Shade Brush', {size:34, minSize:.8, taperIn:0, taperOut:0, spacing:.05}),
  B('webtoon', 'airbrush', 'Soft Airbrush', {tip:'soft', size:140, minSize:.6, flow:.08, spacing:.1, taperIn:0, taperOut:0}),

  // ---- screentones
  B('tones', 'dot10', 'Dot Tone 10%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.1}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot20', 'Dot Tone 20%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.2}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot40', 'Dot Tone 40%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.4}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot60', 'Dark Tone 60%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.6}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'lines', 'Line Tone', {size:80, minSize:.8, tone:{kind:'lines', cell:6, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'diag', 'Diagonal Lines', {size:80, minSize:.8, tone:{kind:'diag', cell:7, value:.18}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'cross', 'Crosshatch', {size:80, minSize:.8, tone:{kind:'cross', cell:8, value:.14}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'sand', 'Sand / Noise', {size:80, minSize:.8, tone:{kind:'noise', cell:64, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'gradient', 'Gradient Tone (airbrush)', {tip:'soft', size:200, minSize:.7, flow:.06, spacing:.1, halftone:{cell:7}, taperIn:0, taperOut:0, desc:'Spray softly; lifts into a real dot gradient'}),
  B('tones', 'tone-erase', 'Tone Scraper', {tool:'erase', tip:'soft', size:60, minSize:.5, flow:.35, spacing:.1, taperIn:0, taperOut:0, desc:'Soft eraser for fading tones out'}),
];

// ---------------------------------------------------------------- tips
const TIP = 128;
const tipCache = new Map();
function rng(seed){ let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

function drawTip(name){
  const c = document.createElement('canvas'); c.width = c.height = TIP;
  const g = c.getContext('2d'), r = TIP/2, R = rng(name.length * 7919 + name.charCodeAt(0));
  g.fillStyle = '#000';
  const star = (pts, inner, rot = -Math.PI/2) => {
    g.beginPath();
    for (let i = 0; i < pts*2; i++){ const a = rot + i*Math.PI/pts, rr = i % 2 ? r*inner : r*.96; g.lineTo(r + Math.cos(a)*rr, r + Math.sin(a)*rr); }
    g.closePath(); g.fill();
  };
  switch (name){
    case 'soft': {
      const gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, TIP, TIP); break;
    }
    case 'grain': {
      g.beginPath(); g.arc(r, r, r*.92, 0, 7); g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 260; i++){ const a = R()*7, d = r*(.55 + R()*.5); g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, 1 + R()*4, 0, 7); g.fill(); }
      for (let i = 0; i < 25; i++){ g.beginPath(); g.arc(R()*TIP, R()*TIP, R()*2.2, 0, 7); g.fill(); }
      break;
    }
    case 'pencil': {
      for (let i = 0; i < 900; i++){ const a = R()*7, d = Math.sqrt(R())*r*.95; g.globalAlpha = .3 + R()*.7; g.fillRect(r + Math.cos(a)*d, r + Math.sin(a)*d, 2, 2); }
      break;
    }
    case 'bristle': {
      for (let i = 0; i < 46; i++){ const y = (R()*2 - 1)*r*.9, w = 2 + R()*5; g.globalAlpha = .55 + R()*.45; g.beginPath(); g.ellipse(r + (R()-.5)*r*.4, r + y, r*.22, w/2, 0, 0, 7); g.fill(); }
      break;
    }
    case 'chisel': g.beginPath(); g.ellipse(r, r, r*.95, r*.28, 0, 0, 7); g.fill(); break;
    case 'splatter': {
      g.beginPath(); g.arc(r, r, r*.38, 0, 7); g.fill();
      for (let i = 0; i < 18; i++){ const a = R()*7, d = r*(.3 + R()*.6), s = 2 + R()*r*.16; g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, s, 0, 7); g.fill();
        g.lineWidth = s*.8; g.beginPath(); g.moveTo(r, r); g.lineTo(r + Math.cos(a)*d, r + Math.sin(a)*d); g.stroke(); }
      for (let i = 0; i < 30; i++){ const a = R()*7, d = r*(.6 + R()*.38); g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, 1 + R()*3, 0, 7); g.fill(); }
      break;
    }
    case 'star': star(5, .45); break;
    case 'sparkle': {
      star(4, .12);
      g.globalAlpha = .9; g.beginPath(); g.arc(r, r, r*.12, 0, 7); g.fill();
      break;
    }
    case 'heart': {
      g.beginPath(); g.moveTo(r, TIP*.88);
      g.bezierCurveTo(TIP*.02, TIP*.52, TIP*.12, TIP*.08, r, TIP*.3);
      g.bezierCurveTo(TIP*.88, TIP*.08, TIP*.98, TIP*.52, r, TIP*.88); g.fill(); break;
    }
    case 'flower': {
      g.globalAlpha = .9;
      for (let i = 0; i < 5; i++){ const a = i*Math.PI*2/5 - Math.PI/2; g.beginPath(); g.ellipse(r + Math.cos(a)*r*.45, r + Math.sin(a)*r*.45, r*.42, r*.3, a, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
      g.beginPath(); g.arc(r, r, r*.16, 0, 7); g.fill();
      for (let i = 0; i < 5; i++){ const a = i*Math.PI*2/5 - Math.PI/2; g.beginPath(); g.ellipse(r + Math.cos(a)*r*.48, r + Math.sin(a)*r*.48, r*.26, r*.14, a, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      break;
    }
    default: g.beginPath(); g.arc(r, r, r, 0, 7); g.fill();
  }
  return c;
}
export function tipCanvas(name, color){
  const key = name + '|' + color;
  let c = tipCache.get(key);
  if (c) return c;
  const base = tipCache.get(name + '|mask') || (() => { const m = drawTip(name); tipCache.set(name + '|mask', m); return m; })();
  if (color === 'mask') return base;
  c = document.createElement('canvas'); c.width = c.height = TIP;
  const g = c.getContext('2d'); g.drawImage(base, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, TIP, TIP);
  tipCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- screentones
const patCache = new Map();
export function toneTile(tone, color){
  const key = JSON.stringify(tone) + color;
  if (patCache.has(key)) return patCache.get(key);
  const cell = Math.max(3, tone.cell || 7), v = Math.max(.01, Math.min(.95, tone.value ?? .2));
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.fillStyle = color; g.strokeStyle = color;
  switch (tone.kind){
    case 'lines': {
      c.width = 4; c.height = cell; g.fillRect(0, 0, 4, Math.max(1, v*cell)); break;
    }
    case 'diag': case 'cross': {
      c.width = c.height = cell; g.lineWidth = Math.max(1, v*cell*1.2); g.lineCap = 'square';
      const L = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
      L(-1, cell + 1, cell + 1, -1); L(-cell - 1, cell + 1, 1, -1 - 0); L(cell - 1, 2*cell + 1, 2*cell + 1, cell - 1);
      if (tone.kind === 'cross'){ L(-1, -1, cell + 1, cell + 1); L(-cell - 1, -1, 1, cell + 1); L(cell - 1, -1, 2*cell + 1, cell + 1); }
      break;
    }
    case 'noise': {
      c.width = c.height = 96; const R = rng(99);
      const n = Math.round(96*96*v/4);
      for (let i = 0; i < n; i++) g.fillRect(Math.floor(R()*96), Math.floor(R()*96), 2, 2);
      break;
    }
    default: { // 45° dot screen
      const t = Math.max(4, Math.round(cell*Math.SQRT2)); c.width = c.height = t;
      const rad = Math.sqrt(v*t*t/(2*Math.PI));
      for (const [x, y] of [[0,0],[t,0],[0,t],[t,t],[t/2,t/2]]){ g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
    }
  }
  patCache.set(key, c);
  return c;
}

// halftone: turn a soft grey mask (alpha) into a 45° dot screen. Works in place on a region of ctx.
export function halftoneRegion(ctx, x, y, w, h, cell, color){
  if (w <= 0 || h <= 0) return;
  const src = ctx.getImageData(x, y, w, h), d = src.data;
  ctx.clearRect(x, y, w, h);
  ctx.save(); ctx.fillStyle = color;
  const s = cell, cos = Math.SQRT1_2, sin = Math.SQRT1_2;
  // walk a rotated grid that covers the region
  const cx = x + w/2, cy = y + h/2, ext = Math.hypot(w, h)/2 + s;
  for (let u = -ext; u <= ext; u += s){
    for (let v = -ext; v <= ext; v += s){
      // grid anchored to page origin so neighbouring strokes line up
      const gx0 = cx + u*cos - v*sin, gy0 = cy + u*sin + v*cos;
      const ru = Math.round((gx0*cos + gy0*sin)/s)*s, rv = Math.round((-gx0*sin + gy0*cos)/s)*s;
      const gx = ru*cos - rv*sin, gy = ru*sin + rv*cos;
      const px = Math.round(gx - x), py = Math.round(gy - y);
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const a = d[(py*w + px)*4 + 3]/255;
      if (a < .03) continue;
      const rad = Math.sqrt(a*s*s/Math.PI)*.98;
      ctx.beginPath(); ctx.arc(gx, gy, rad, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

export function allBrushes(custom = []){ return [...BUILTIN_BRUSHES, ...custom.map(b => ({...b, pack:'mine'}))]; }
