// Ink Dojo — background scenes for imported scripts. A tiny perspective line renderer: rooms, shop and café
// interiors, shopping streets, storefronts, views through windows and doorways, and close-up props (clocks,
// shutters, bags, sandwiches, mugs). Everything is drawn as thin black ink lines with white-filled solids
// (far → near, so nearer things cover farther ones) into the panel's rectangle.

const rng = s => { s = (s*9301 + 49297) % 233280 || 7; return () => (s = (s*16807) % 2147483647)/2147483647; };

// ---------------------------------------------------------------- which setting a panel shows
const has = (d, re) => re.test(d);
export function sceneFor(desc, prev){
  const d = ' ' + desc.toLowerCase() + ' ';
  const time = (desc.match(/\b(\d{1,2}):(\d{2})\b/) || []).slice(1).map(Number);
  if (has(d, /^\s*(close on |close-up of |closeup of |close up on )?(the )?(wall |café |cafe )?clock\b|close on the clock/)) return {kind: 'clock', time, prev};
  const close = d.match(/\b(close|closeup|close-up|detail) (on|of) (the |a |an |her |his )?([\w-]+(?: [\w-]+)?)/);
  if (close){
    const t = close[4];
    if (/shutter/.test(t)) return {kind: 'obj', obj: 'shutter', prev};
    if (/handle|bag|tote|repair|patch/.test(t + d)) return {kind: 'obj', obj: 'tote', prev};
    if (/sandwich|plate|food/.test(t)) return {kind: 'obj', obj: 'sandwich', prev};
    if (/mug|cup|coffee/.test(t)) return {kind: 'obj', obj: 'mug', prev};
  }
  if (has(d, /\bthrough the (café|cafe) window\b/)) return {kind: 'cafe', time, street: true};
  if (has(d, /\b(through the (shop )?window|passes the window|past the window|same (view|composition)|montage)/)) return {kind: 'window', prev: prev?.kind === 'window' ? prev.prev : prev};
  if (has(d, /\b(doorway|door opens|at the door|café door|cafe door|open door|reaches the (café |cafe )?door)/) && !has(d, /\b(above the doorway|sewing|workbench)\b/)) return {kind: 'door', inside: /café|cafe|coffee/.test(d) ? 'cafe' : prev?.kind === 'cafe' ? 'cafe' : 'shop'};
  if (has(d, /\b(stands outside|outside the shop|storefront|shop front|shopfront|introduction to)\b/) || /alterations\. /.test(d)) return {kind: 'storefront'};
  if (has(d, /\b(outside|street|pavement|sidewalk|establishing|shopping street|delivery truck|corner café|corner cafe|walks? to|passes)\b/) && !has(d, /\b(inside|interior|sewing|workbench|machine)\b/)) return {kind: 'street', truck: /truck/.test(d)};
  if (has(d, /\b(inside the flower shop|in the flower shop|florist's|flower shop interior|among the flowers)\b/)) return {kind: 'florist', time};
  if (has(d, /\b(bedroom|apartment|his room|her room|living room|at home|futon|in bed)\b/)) return {kind: 'home', time};
  if (has(d, /\b(park|bench|riverbank|river|bridge|playground|garden)\b/)) return {kind: 'park'};
  if (has(d, /\b(café|cafe|coffee|takeaway counter)\b/) && has(d, /\b(inside|interior|table|counter|window|seat|chair|stool)\b/)) return {kind: 'cafe', time};
  if (has(d, /\b(inside the shop|in the shop|workbench|sewing|behind the counter|display cushion|cash drawer|tickets|shop interior|buttons|thread|desk|counter|clock)\b/)) return {kind: prev?.kind === 'cafe' && /counter|clock/.test(d) && !/shop|sewing|workbench/.test(d) ? 'cafe' : 'shop', time};
  if (has(d, /\b(table|chair|sandwich|eating|lunch|glass of water|bite)\b/) && prev?.kind === 'cafe') return {kind: 'cafe'};
  if (prev && ['shop', 'cafe', 'street', 'room', 'florist', 'home', 'park', 'storefront'].includes(prev.kind)) return {kind: prev.kind === 'storefront' ? 'street' : prev.kind, time};
  if (prev && prev.kind === 'window') return prev;
  if (prev && (prev.kind === 'clock' || prev.kind === 'obj')) return prev.prev ? {kind: prev.prev.kind} : {kind: 'room'};
  return {kind: 'room'};
}

// ---------------------------------------------------------------- camera + primitives
function camera(rect, o){
  const [x, y, w, h] = rect, H = y + h*o.hz, V = x + w*o.vx, F = Math.max(w, h*.8)*o.f, eye = o.eye ?? 1.55;
  return {x, y, w, h, H, V, F, eye, P: (X, Y, Z) => [V + F*X/Z, H - F*(Y - eye)/Z]};
}
function Pen(g, c, base){
  const lw = Z => Math.max(base*.55, Math.min(base*2.4, base*3.2/Math.max(.4, Z)));
  const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); };
  const api = {
    g, c, base, lw,
    line(a, b, w){ g.lineWidth = w ?? lw((a[2] + b[2])/2); path([c.P(...a), c.P(...b)]); g.stroke(); },
    poly(pts, fill = '#fff', w){ const Z = pts.reduce((s, p) => s + p[2], 0)/pts.length; g.lineWidth = w ?? lw(Z); path(pts.map(p => c.P(...p))); g.closePath(); if (fill){ g.fillStyle = fill; g.fill(); } g.stroke(); },
    // a solid box: x0<x1, y0<y1, z0 (near) < z1 (far)
    box(x0, y0, z0, x1, y1, z1, fill = '#fff'){
      const e = c.eye;
      if (y1 < e) api.poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], fill);
      if (y0 > e) api.poly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], fill);
      if (x0 > 0) api.poly([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], fill);
      if (x1 < 0) api.poly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], fill);
      api.poly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], fill);
    },
    // a flat rectangle in a plane: 'z' = facing the camera at depth k, 'x' = side wall at x = k
    rect(plane, k, a0, a1, y0, y1, fill = '#fff'){
      if (plane === 'z') api.poly([[a0, y0, k], [a1, y0, k], [a1, y1, k], [a0, y1, k]], fill);
      else api.poly([[k, y0, a0], [k, y0, a1], [k, y1, a1], [k, y1, a0]], fill);
    },
    circle(X, Y, Z, r, fill = '#fff', w){ const [px, py] = c.P(X, Y, Z), pr = c.F*r/Z; g.lineWidth = w ?? lw(Z); g.beginPath(); g.arc(px, py, pr, 0, 7); if (fill){ g.fillStyle = fill; g.fill(); } g.stroke(); return [px, py, pr]; },
    // a vertical cylinder (pots, buckets, stools)
    cyl(X, Z, r, y0, y1, fill = '#fff'){
      const N = 20, ring = Y => Array.from({length: N}, (_, i) => { const a = i/N*Math.PI*2; return c.P(X + Math.cos(a)*r, Y, Z + Math.sin(a)*r); });
      const top = ring(y1), bot = ring(y0), xs = [...top, ...bot].map(p => p[0]), l = Math.min(...xs), rr = Math.max(...xs);
      g.lineWidth = lw(Z); g.fillStyle = fill;
      g.beginPath(); bot.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke();
      const mid = (Y => c.P(X, Y, Z))((y0 + y1)/2);
      g.beginPath(); g.moveTo(l, c.P(X, y0, Z)[1]); g.lineTo(l, c.P(X, y1, Z)[1]); g.lineTo(rr, c.P(X, y1, Z)[1]); g.lineTo(rr, c.P(X, y0, Z)[1]); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(l, c.P(X, y0, Z)[1]); g.lineTo(l, c.P(X, y1, Z)[1]); g.moveTo(rr, c.P(X, y0, Z)[1]); g.lineTo(rr, c.P(X, y1, Z)[1]); g.stroke();
      g.beginPath(); bot.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.save(); g.clip(); g.restore();
      g.beginPath(); top.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke();
      return mid;
    },
    text(t, X, Y, Z, size, font = 'bold', align = 'center'){ const [px, py] = c.P(X, Y, Z); g.save(); g.fillStyle = '#000'; g.font = `${font} ${Math.max(6, c.F*size/Z)}px "Comic Neue", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, px, py); g.restore(); },
  };
  return api;
}

// ---------------------------------------------------------------- props (world units = metres; floor y = 0)
function table(p, x, z, w = .8, d = .8, h = .72, R){
  const t = .04, l = .045;
  for (const [lx, lz] of [[x - w/2 + .05, z + d/2 - .05], [x + w/2 - .05, z + d/2 - .05]]) p.box(lx - l/2, 0, lz - l/2, lx + l/2, h - t, lz + l/2);
  p.box(x - w/2, h - t, z - d/2, x + w/2, h, z + d/2);
  for (const [lx, lz] of [[x - w/2 + .05, z - d/2 + .05], [x + w/2 - .05, z - d/2 + .05]]) p.box(lx - l/2, 0, lz - l/2, lx + l/2, h - t, lz + l/2);
}
function chair(p, x, z, backFar = true){
  const s = .42, sh = .45, l = .035, bz = backFar ? z + s/2 - .03 : z - s/2 + .03;
  if (backFar) p.box(x - s/2, sh, bz - .015, x + s/2, sh + .45, bz + .015);
  for (const [lx, lz] of [[x - s/2 + .03, z + s/2 - .03], [x + s/2 - .03, z + s/2 - .03], [x - s/2 + .03, z - s/2 + .03], [x + s/2 - .03, z - s/2 + .03]]) p.box(lx - l/2, 0, lz - l/2, lx + l/2, sh, lz + l/2);
  p.box(x - s/2, sh - .04, z - s/2, x + s/2, sh, z + s/2);
  if (!backFar){ p.box(x - s/2, sh, bz - .015, x + s/2, sh + .45, bz + .015); }
  const [a, b] = [p.c.P(x - s/2 + .04, sh + .35, bz), p.c.P(x + s/2 - .04, sh + .35, bz)]; p.g.lineWidth = p.lw(z)*.6; p.g.beginPath(); p.g.moveTo(...a); p.g.lineTo(...b); p.g.stroke();
}
function stool(p, x, z){ const r = .17; for (const a of [0, 2.1, 4.2]) p.box(x + Math.cos(a)*r*.7 - .015, 0, z + Math.sin(a)*r*.7 - .015, x + Math.cos(a)*r*.7 + .015, .66, z + Math.sin(a)*r*.7 + .015); p.cyl(x, z, r, .66, .72); }
function counter(p, x0, x1, z0, z1, h = 1, R, panels = true){
  p.box(x0 + .03, 0, z0 + .04, x1 - .03, h - .05, z1);
  if (panels){ const n = Math.max(2, Math.round((x1 - x0)/.7)); for (let i = 1; i < n; i++){ const X = x0 + (x1 - x0)*i/n; p.line([X, .08, z0 + .04], [X, h - .12, z0 + .04], p.lw(z0)*.6); } p.line([x0 + .03, .1, z0 + .04], [x1 - .03, .1, z0 + .04], p.lw(z0)*.6); }
  p.box(x0 - .03, h - .05, z0 - .03, x1 + .03, h, z1 + .02);
}
function register(p, x, y, z){ p.box(x - .17, y, z - .15, x + .17, y + .12, z + .15); p.box(x - .14, y + .12, z + .02, x + .14, y + .3, z + .06); }
function sewingMachine(p, x, y, z){
  p.box(x - .24, y, z - .1, x + .24, y + .05, z + .1);
  p.box(x + .12, y + .05, z - .07, x + .22, y + .28, z + .07);
  p.box(x - .2, y + .2, z - .06, x + .22, y + .3, z + .06);
  p.box(x - .24, y + .08, z - .06, x - .14, y + .3, z + .06);
  p.line([x - .19, y + .08, z - .07], [x - .19, y + .02, z - .07]);
  p.cyl(x + .05, z, .025, y + .3, y + .36);
}
function shelves(p, x0, x1, z, h, depth, R, stock = 'books'){
  const n = Math.max(3, Math.round(h/.45));
  p.box(x0, 0, z - depth, x1, h, z);
  for (let i = 1; i < n; i++){
    const Y = h*i/n;
    p.line([x0 + .02, Y, z - depth], [x1 - .02, Y, z - depth]);
    // things on each shelf
    let X = x0 + .05;
    while (X < x1 - .12){
      const kind = stock === 'mixed' ? ['books', 'rolls', 'folded', 'jars'][Math.floor(R()*4)] : stock;
      if (kind === 'rolls'){ const r = .06 + R()*.03; if (X + r*2 > x1 - .05) break; p.circle(X + r, Y + r + .01, z - depth + .01, r); p.circle(X + r, Y + r + .01, z - depth + .01, r*.35, null); X += r*2 + .01; }
      else if (kind === 'folded'){ const w = .22 + R()*.06; if (X + w > x1 - .05) break; const k = 2 + Math.floor(R()*3); for (let j = 0; j < k; j++) p.rect('z', z - depth + .01, X, X + w, Y + j*.045, Y + (j + 1)*.045); X += w + .03; }
      else if (kind === 'jars'){ const w = .08; if (X + w > x1 - .05) break; p.rect('z', z - depth + .01, X, X + w, Y, Y + .1 + R()*.06); X += w + .03; }
      else { const w = .03 + R()*.04, hh = h/n*(.55 + R()*.3); if (X + w > x1 - .05) break; p.rect('z', z - depth + .01, X, X + w, Y, Y + hh); X += w + .004; }
    }
  }
}
function windowZ(p, x0, x1, y0, y1, z, R, opts = {}){
  p.rect('z', z, x0 - .06, x1 + .06, y0 - .06, y1 + .06);
  p.rect('z', z, x0, x1, y0, y1);
  const n = opts.panes ?? 2; for (let i = 1; i < n; i++){ const X = x0 + (x1 - x0)*i/n; p.line([X, y0, z], [X, y1, z]); }
  if (opts.bar) p.line([x0, (y0 + y1)*.55, z], [x1, (y0 + y1)*.55, z]);
  for (let i = 0; i < 3; i++){ const a = x0 + (x1 - x0)*(.15 + i*.3); p.line([a, y1 - .1, z], [a + .25, y1 - .35, z], p.lw(z)*.5); }       // glass shine
  if (opts.curtain){ p.poly([[x0, y1, z - .02], [x0 + (x1 - x0)*.22, y1, z - .02], [x0 + (x1 - x0)*.15, y0, z - .02], [x0, y0, z - .02]]); p.poly([[x1, y1, z - .02], [x1 - (x1 - x0)*.22, y1, z - .02], [x1 - (x1 - x0)*.15, y0, z - .02], [x1, y0, z - .02]]); }
}
function windowX(p, x, z0, z1, y0, y1, n = 3){
  p.rect('x', x, z0 - .06, z1 + .06, y0 - .06, y1 + .06); p.rect('x', x, z0, z1, y0, y1);
  for (let i = 1; i < n; i++){ const Z = z0 + (z1 - z0)*i/n; p.line([x, y0, Z], [x, y1, Z]); }
}
function doorZ(p, x0, x1, z, h = 2.05, opts = {}){
  p.rect('z', z, x0 - .07, x1 + .07, 0, h + .07); p.rect('z', z, x0, x1, 0, h);
  if (opts.noren){ const n = 3; for (let i = 0; i < n; i++){ const a = x0 + (x1 - x0)*i/n, b = x0 + (x1 - x0)*(i + 1)/n - .01; p.rect('z', z - .03, a, b, h - .6, h); } }
  else if (opts.glass){ p.rect('z', z - .005, x0 + .1, x1 - .1, .9, h - .12); p.line([x0 + .18, 1.2, z], [x0 + .4, 1.5, z]); }
  else { p.rect('z', z - .005, x0 + .1, x1 - .1, h*.55, h - .12); p.rect('z', z - .005, x0 + .1, x1 - .1, .12, h*.5); }
  p.circle(x1 - .09, 1.0, z - .02, .025);
}
function clockZ(p, X, Y, Z, r, time){
  const [cx, cy, pr] = p.circle(X, Y, Z, r); p.circle(X, Y, Z - .005, r*.86, null, p.lw(Z)*.6);
  const g = p.g; g.lineWidth = Math.max(.8, pr*.05);
  for (let i = 0; i < 12; i++){ const a = i/12*Math.PI*2; g.beginPath(); g.moveTo(cx + Math.sin(a)*pr*.72, cy - Math.cos(a)*pr*.72); g.lineTo(cx + Math.sin(a)*pr*.82, cy - Math.cos(a)*pr*.82); g.stroke(); }
  const [hh = 10, mm = 10] = time || [];
  const ha = ((hh % 12) + mm/60)/12*Math.PI*2, ma = mm/60*Math.PI*2;
  g.lineWidth = Math.max(1, pr*.07); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha)*pr*.45, cy - Math.cos(ha)*pr*.45); g.stroke();
  g.lineWidth = Math.max(1, pr*.045); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma)*pr*.7, cy - Math.cos(ma)*pr*.7); g.stroke();
}
function pendant(p, x, z, ceil, drop = .7){ p.line([x, ceil, z], [x, ceil - drop, z]); const y = ceil - drop; p.poly([[x - .04, y, z], [x + .04, y, z], [x + .2, y - .2, z], [x - .2, y - .2, z]]); }
function tubeLight(p, x0, x1, z, ceil){ p.box(x0, ceil - .06, z - .08, x1, ceil, z + .08); }
function plant(p, x, z, size = 1, R){
  p.cyl(x, z, .16*size, 0, .32*size);
  const [bx, by] = p.c.P(x, .32*size, z), s = p.c.F*size/z, g = p.g; g.lineWidth = p.lw(z)*.8;
  for (let i = 0; i < 9; i++){
    const a = -Math.PI/2 + (R() - .5)*2.2, L = s*(.35 + R()*.4), ex = bx + Math.cos(a)*L, ey = by + Math.sin(a)*L, n = [-Math.sin(a), Math.cos(a)], wv = L*.16;
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex)/2 + n[0]*wv, (by + ey)/2 + n[1]*wv, ex, ey); g.quadraticCurveTo((bx + ex)/2 - n[0]*wv, (by + ey)/2 - n[1]*wv, bx, by); g.fillStyle = '#fff'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (ex - bx)*.8, by + (ey - by)*.8); g.lineWidth = p.lw(z)*.4; g.stroke(); g.lineWidth = p.lw(z)*.8;
  }
}
function flowerBucket(p, x, z, R){
  const [bx, by] = p.c.P(x, .4, z), s = p.c.F/z, g = p.g;
  g.lineWidth = p.lw(z)*.6;
  for (let i = 0; i < 7; i++){ const fx = bx + (R() - .5)*s*.3, fy = by - s*(.15 + R()*.3); g.beginPath(); g.moveTo(bx + (R() - .5)*s*.1, by); g.lineTo(fx, fy); g.stroke();
    const r = s*(.035 + R()*.02); g.beginPath(); for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2; g.moveTo(fx + Math.cos(a)*r*.4, fy + Math.sin(a)*r*.4); g.arc(fx + Math.cos(a)*r*.6, fy + Math.sin(a)*r*.6, r*.5, 0, 7); } g.fillStyle = '#fff'; g.fill(); g.stroke(); }
  p.cyl(x, z, .15, 0, .4);
}
function rack(p, x0, x1, z, R){
  p.box(x0, 0, z - .03, x0 + .04, 1.65, z + .03); p.box(x1 - .04, 0, z - .03, x1, 1.65, z + .03); p.box(x0, 1.6, z - .02, x1, 1.64, z + .02);
  let X = x0 + .12;
  while (X < x1 - .2){
    const w = .28 + R()*.12, L = .6 + R()*.5;
    p.line([X + w/2, 1.62, z], [X + w/2, 1.55, z]);
    p.poly([[X + w/2, 1.55, z], [X + w, 1.45, z], [X + w*.92, 1.45 - L, z], [X + w*.08, 1.45 - L, z], [X, 1.45, z]]);
    X += w*.55;
  }
}
function bicycle(p, x, z, len = 1.6){
  // side view in the plane x = const, wheels as ellipses
  const r = .33, w1 = z - len*.35, w2 = z + len*.35, g = p.g;
  const wheel = Z => { g.lineWidth = p.lw(Z); g.beginPath(); for (let i = 0; i <= 36; i++){ const a = i/36*Math.PI*2, pt = p.c.P(x, r + Math.sin(a)*r, Z + Math.cos(a)*r); i ? g.lineTo(...pt) : g.moveTo(...pt); } g.stroke(); };
  wheel(w1); wheel(w2);
  const P = (y, Z) => [x, y, Z];
  p.line(P(r, w1), P(.62, z - .05)); p.line(P(.62, z - .05), P(.95, z - .02)); p.line(P(r, w2), P(.9, w2 - .1)); p.line(P(.62, z - .05), P(r, z + .05)); p.line(P(r, z + .05), P(r, w2));
  p.line(P(.9, w2 - .1), P(1.05, w2 - .12)); p.line(P(.95, z - .02), P(.88, z - .2)); p.line(P(.98, z - .1), P(.98, z + .1)); p.line(P(.88, z - .26), P(.88, z - .14));
  p.box(x - .14, .82, w2 - .1, x + .14, 1.0, w2 + .15);                          // basket
}
function aBoard(p, x, z, text = 'OPEN'){
  p.poly([[x - .25, 0, z], [x + .25, 0, z], [x + .2, .85, z], [x - .2, .85, z]]);
  p.text(text, x, .6, z - .01, .1); p.line([x - .14, .4, z - .01], [x + .14, .4, z - .01], p.lw(z)*.5); p.line([x - .12, .3, z - .01], [x + .12, .3, z - .01], p.lw(z)*.5);
}
function coffeeMachine(p, x, y, z){ p.box(x - .3, y, z - .2, x + .3, y + .45, z + .2); p.box(x - .2, y + .22, z - .24, x - .08, y + .3, z - .2); p.box(x + .08, y + .22, z - .24, x + .2, y + .3, z - .2); p.rect('z', z - .205, x - .25, x + .25, y + .33, y + .42); for (const X of [x - .14, x + .14]) p.cyl(X, z - .12, .035, y, y + .07); }
function menuBoard(p, x0, x1, y0, y1, z, title = 'MENU'){
  p.rect('z', z, x0, x1, y0, y1); p.rect('z', z - .005, x0 + .04, x1 - .04, y0 + .04, y1 - .04);
  p.text(title, (x0 + x1)/2, y1 - .1, z - .01, .08);
  for (let i = 0; i < 5; i++){ const Y = y1 - .22 - i*(y1 - y0 - .3)/5; p.line([x0 + .1, Y, z - .01], [x0 + (x1 - x0)*.62, Y, z - .01], p.lw(z)*.45); p.line([x1 - .22, Y, z - .01], [x1 - .1, Y, z - .01], p.lw(z)*.45); }
}
function cups(p, x0, x1, y, z, R){ for (let X = x0; X < x1; X += .14 + R()*.05) p.cyl(X, z, .04, y, y + .09); }
function notice(p, plane, k, a, y, w = .25, hgt = .32){ p.rect(plane, k, a, a + w, y, y + hgt); for (let i = 0; i < 3; i++){ const Y = y + hgt*.75 - i*hgt*.2; if (plane === 'z') p.line([a + .04, Y, k - .005], [a + w - .05, Y, k - .005], p.lw(k)*.4); else p.line([k, Y, a + .04], [k, Y, a + w - .05], p.lw(a)*.4); } }

// ---------------------------------------------------------------- rooms
function roomShell(p, RW, D, CH, floor = 'planks', R){
  const L = -RW/2 + (p.c.shift || 0), Rr = RW/2 + (p.c.shift || 0), near = .35;
  p.rect('z', D, L, Rr, 0, CH, '#fff');
  for (const [a, b] of [[[L, 0, D], [L, 0, near]], [[Rr, 0, D], [Rr, 0, near]], [[L, CH, D], [L, CH, near]], [[Rr, CH, D], [Rr, CH, near]]]) p.line(a, b);
  // skirting + wainscot lines
  p.line([L, .1, D], [Rr, .1, D], p.lw(D)*.6); p.line([L, .1, D], [L, .1, near], p.lw(3)*.5); p.line([Rr, .1, D], [Rr, .1, near], p.lw(3)*.5);
  const lw = p.lw(D)*.45;
  if (floor === 'planks') for (let X = L + .2; X < Rr; X += .2) p.line([X, 0, D], [X, 0, near], lw);
  if (floor === 'tiles'){ for (let X = L + .4; X < Rr; X += .4) p.line([X, 0, D], [X, 0, near], lw); for (let Z = D - .4; Z > .8; Z -= .4) p.line([L, 0, Z], [Rr, 0, Z], lw); }
  return {L, R: Rr, D, CH};
}

function shopInterior(p, R, o){
  const RW = 7, D = 7, CH = 2.7, s = roomShell(p, RW, D, CH, 'planks', R);
  for (const z of [2.5, 4.5, 6.5]) tubeLight(p, s.L + 2.5, s.L + 4.2, z, CH);
  // back wall: fabric shelves, back-room door with a noren curtain, clock
  shelves(p, s.L + .25, s.L + 2.6, D, 2.2, .35, R, 'mixed');
  doorZ(p, s.L + 3.1, s.L + 4.0, D, 2.0, {noren: true});
  clockZ(p, s.L + 3.55, 2.38, D - .01, .17, o.time);
  notice(p, 'z', D, s.L + 4.3, 1.4); notice(p, 'z', D, s.L + 4.65, 1.25, .2, .26);
  rack(p, s.L + 4.3, s.R - .3, D - .6, R);
  // left wall: shop window onto the street; right wall: mirror
  windowX(p, s.L, 1.2, 4.2, .8, 2.3, 3);
  p.rect('x', s.R, 3.2, 4.0, .4, 2.0); p.line([s.R, 1.6, 3.3], [s.R, 1.9, 3.6], p.lw(3.5)*.5);
  // sewing table with machine + chair, counter with register, plant
  table(p, s.L + 1.5, 5.2, 1.3, .6, .75, R); sewingMachine(p, s.L + 1.45, .75, 5.15); chair(p, s.L + 1.5, 4.55, false);
  plant(p, s.R - .5, 6.2, 1.1, R);
  counter(p, s.L + 3.8, s.R - .2, 2.6, 3.2, 1.0, R);
  register(p, s.R - .8, 1.0, 2.9); p.box(s.L + 4.3, 1.0, 2.75, s.L + 4.6, 1.08, 3.0);                                         // pin cushion box
  for (let i = 0; i < 3; i++) p.box(s.L + 4.8 + i*.05, 1.0 + i*.05, 2.75 + i*.01, s.L + 5.3 + i*.05, 1.05 + i*.05, 3.05);       // folded trousers
}

function cafeInterior(p, R, o){
  const RW = 8, D = 7.5, CH = 2.8, s = roomShell(p, RW, D, CH, 'tiles', R);
  // back counter with coffee machine, cups, shelves, menu, pendant lamps
  counter(p, s.L + 1.4, s.R - 1.6, D - 1.1, D - .5, 1.0, R);
  coffeeMachine(p, s.L + 2.4, 1.0, D - .8); cups(p, s.L + 3.2, s.L + 4.3, 1.0, D - .8, R);
  p.box(s.L + 4.6, 1.0, D - .95, s.L + 5.2, 1.2, D - .65);                                                                    // pastry case
  shelves(p, s.L + 1.5, s.L + 3.6, D, 2.4, .25, R, 'jars'); menuBoard(p, s.L + 3.9, s.L + 5.6, 1.5, 2.45, D - .01, o.name || 'MENU');
  for (const X of [s.L + 2, s.L + 3.6, s.L + 5.2]) pendant(p, X, D - .8, CH, .65);
  clockZ(p, s.L + 6.2, 2.35, D - .01, .16, o.time);
  // left wall: big window with the window table; right wall: door
  windowX(p, s.L, 1.0, 5.0, .85, 2.4, 4);
  doorZ(p, s.R - 1.3, s.R - .4, D, 2.05, {glass: true});
  plant(p, s.R - .5, D - .6, 1.2, R);
  // tables and chairs
  table(p, s.R - 1.6, 4.6, .7, .7); chair(p, s.R - 1.6, 5.15); chair(p, s.R - 1.6, 4.05, false);
  stool(p, s.L + 2.6, D - 1.45); stool(p, s.L + 3.4, D - 1.45); stool(p, s.L + 4.2, D - 1.45);
  table(p, s.L + .75, 3.2, .7, .8); chair(p, s.L + .75, 3.85); chair(p, s.L + .75, 2.55, false);
  p.cyl(s.L + .65, 3.1, .1, .74, .76); p.cyl(s.L + .9, 3.3, .035, .74, .86);                                                 // plate + glass
}

function floristInterior(p, R, o){
  const s = roomShell(p, 7, 6.5, 2.6, 'tiles', R);
  // tiered flower stands along the back and left, buckets on the floor, hanging plants, counter with wrapping paper
  for (let t = 0; t < 3; t++){ const y = .35 + t*.45, z = s.D - .3 - (2 - t)*.35; p.box(s.L + .4, 0, z - .3, s.L + 4.6, y, z + .05); for (let X = s.L + .7; X < s.L + 4.4; X += .45) flowerBucket(p, X + (R() - .5)*.05, z - .1, R); }
  windowX(p, s.L, 1.2, 3.8, .9, 2.2, 3);
  for (let Z = 2.2; Z < 4.4; Z += .55) flowerBucket(p, s.L + .55, Z, R);
  for (const X of [s.L + 1.5, s.L + 3.2, s.L + 5]){ p.line([X, s.CH, 4], [X, s.CH - .5, 4]); plant(p, X, 4, .8, R); }
  counter(p, s.R - 2.6, s.R - .3, 2.4, 3.0, .95, R);
  p.cyl(s.R - 2, 2.55, .08, .95, 1.3); p.line([s.R - 2, 1.3, 2.55], [s.R - 1.6, .98, 2.55]);                 // wrapping paper roll
  register(p, s.R - .8, .95, 2.7); doorZ(p, s.R - 1.4, s.R - .5, s.D, 2.05, {glass: true});
  plant(p, s.R - .5, 4.8, 1.3, R);
  p.cyl(s.L + 3, 3.6, .12, 0, .22); p.line([s.L + 3.12, .18, 3.6], [s.L + 3.4, .26, 3.6]);                    // watering can
}
function homeRoom(p, R, o){
  const s = roomShell(p, 6.5, 6, 2.45, 'planks', R);
  windowZ(p, s.L + 1.2, s.L + 3.2, 1.0, 2.1, s.D, R, {panes: 2, curtain: true});
  doorZ(p, s.R - 1.3, s.R - .45, s.D, 2.0);
  // bed along the left wall, desk with lamp on the right, bookshelf, low table + cushions
  p.box(s.L + .05, 0, 2.6, s.L + 1.05, .45, 4.7); p.box(s.L + .1, .45, 4.15, s.L + 1.0, .58, 4.65);
  p.poly([[s.L + .05, .47, 2.5], [s.L + 1.12, .47, 2.5], [s.L + 1.12, .1, 2.5], [s.L + .05, .1, 2.5]]);
  table(p, s.R - .6, 4.2, .6, 1.1, .72); chair(p, s.R - 1.15, 4.2, false);
  p.line([s.R - .45, .72, 4.5], [s.R - .45, 1.05, 4.5]); p.poly([[s.R - .55, 1.05, 4.5], [s.R - .35, 1.05, 4.5], [s.R - .3, 1.18, 4.5], [s.R - .6, 1.18, 4.5]]);
  shelves(p, s.R - 2.6, s.R - 1.6, s.D, 1.8, .3, R, 'books');
  p.box(-.5, 0, 3.4, .5, .35, 4.0); p.box(-.3, 0, 2.85, .1, .08, 3.2);
  p.line([s.L + 2, s.CH, 3.5], [s.L + 2, s.CH - .3, 3.5]); p.circle(s.L + 2, s.CH - .4, 3.5, .1);
  plant(p, s.L + 3.6, s.D - .4, .9, R);
}
function park(p, R, o){
  const far = 60;
  p.line([-30, 0, far], [30, 0, far]);
  // distant buildings and tree line
  let X = -30; while (X < 30){ const w = 2 + R()*4, H = 4 + R()*10; p.rect('z', far, X, X + w, 0, H); X += w + R()*2; }
  const tree = (x, z, s) => { const [bx, by] = p.c.P(x, 0, z), [, ty] = p.c.P(x, 2.2*s, z), r = p.c.F*1.3*s/z, g = p.g; g.lineWidth = p.lw(z);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(bx - r*.1, by); g.lineTo(bx - r*.08, ty); g.lineTo(bx + r*.08, ty); g.lineTo(bx + r*.1, by); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); for (let i = 0; i < 9; i++){ const a = i/9*Math.PI*2, cx = bx + Math.cos(a)*r*.55, cy = ty - r*.55 + Math.sin(a)*r*.4; g.moveTo(cx + r*.38, cy); g.arc(cx, cy, r*.38, 0, 7); } g.fill(); g.stroke();
    g.beginPath(); g.arc(bx, ty - r*.55, r*.55, 0, 7); g.fill(); g.lineWidth = p.lw(z)*.5; for (let i = 0; i < 6; i++){ const a = R()*7, rr = r*.4*R(); g.beginPath(); g.arc(bx + Math.cos(a)*rr, ty - r*.55 + Math.sin(a)*rr, r*.12, 3.6, 5.8); g.stroke(); } };
  // path to the vanishing point, trees, benches, lamps, fence
  p.line([-1.4, 0, 1.5], [-1.4, 0, far]); p.line([1.4, 0, 1.5], [1.4, 0, far]);
  const items = []; for (let Z = 6; Z < far; Z += 4 + R()*4) items.push(['tree', -4 - R()*4, Z], ['tree', 4 + R()*4, Z + 2]);
  for (let Z = 5; Z < 40; Z += 12) items.push(['lamp', -1.8, Z], ['bench', 2.3, Z + 3]);
  items.sort((a, b) => b[2] - a[2]);
  for (const [k, x, z] of items){
    if (k === 'tree') tree(x, z, .9 + R()*.5);
    else if (k === 'lamp'){ p.box(x - .05, 0, z - .05, x + .05, 3.6, z + .05); p.box(x - .2, 3.6, z - .2, x + .2, 3.9, z + .2); }
    else { p.box(x - .9, .42, z - .25, x + .9, .47, z + .2); p.box(x - .9, .47, z + .15, x + .9, .9, z + .2); for (const lx of [x - .8, x + .8]) p.box(lx - .03, 0, z - .2, lx + .03, .42, z + .15); }
  }
  for (let Z = 2; Z < 30; Z += 1.2) p.line([-6, 0, Z], [-6, .9, Z], p.lw(Z)*.5); p.line([-6, .9, 2], [-6, .9, 30]); p.line([-6, .5, 2], [-6, .5, 30], p.lw(5)*.5);
}
function genericRoom(p, R, o){
  const s = roomShell(p, 7, 7, 2.6, 'planks', R);
  windowZ(p, s.L + 1, s.L + 3, 1, 2.2, 7, R, {panes: 2, curtain: true});
  doorZ(p, s.R - 1.6, s.R - .7, 7); table(p, 0, 4.5, 1.2, .8); chair(p, -.5, 5.1); chair(p, .5, 5.1); plant(p, s.L + .5, 6.3, 1, R);
}

// ---------------------------------------------------------------- outside
function facade(p, side, z0, z1, R, o){
  // a shop on one side of the street (plane x = ±W), seen in perspective
  const W = 4, x = side*W, H = 5.5 + R()*4, gf = 3.1, g = p.g;
  p.rect('x', x, z0, z1, 0, H);
  // roof edge / balcony line
  p.box(Math.min(x, x - side*.3), H - .2, z0, Math.max(x, x - side*.3), H, z1);
  // upper windows
  const n = Math.max(1, Math.floor((z1 - z0)/2.2));
  for (let i = 0; i < n; i++){ const a = z0 + (z1 - z0)*(i + .5)/n - .6, b = a + 1.2; for (let fl = 0; fl < Math.floor((H - gf - .6)/2.4); fl++){ const y0 = gf + .7 + fl*2.4; p.rect('x', x, a, b, y0, y0 + 1.2); p.line([x, y0 + .6, a], [x, y0 + .6, b], p.lw(a)*.5); if (R() < .3) p.box(Math.min(x, x - side*.25), y0 - .05, a - .1, Math.max(x, x - side*.25), y0 + .05, b + .1); } }
  // sign band + name
  p.rect('x', x, z0 + .15, z1 - .15, gf - .05, gf + .5);
  const name = o.names?.length ? o.names[Math.floor(R()*o.names.length)] : null;
  if (name && z1 - z0 > 3){ const [ax, ay] = p.c.P(x, gf + .22, (z0 + z1)/2); g.save(); g.fillStyle = '#000'; g.font = `bold ${Math.max(6, p.c.F*.28/((z0 + z1)/2))}px "Comic Neue", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const sx = Math.abs(p.c.P(x, 0, z0)[0] - p.c.P(x, 0, z1)[0])/((z1 - z0)*p.c.F/((z0 + z1)/2)); g.translate(ax, ay); g.scale(Math.max(.15, sx), 1); g.fillText(name.toUpperCase(), 0, 0); g.restore(); }
  // ground floor: shop opening with glass panes, door, awning
  p.rect('x', x, z0 + .3, z1 - .3, 0, 2.5);
  const panes = Math.max(2, Math.round((z1 - z0)/1.1)); for (let i = 1; i < panes; i++){ const Z = z0 + .3 + (z1 - z0 - .6)*i/panes; p.line([x, 0, Z], [x, 2.5, Z]); }
  p.line([x, .5, z0 + .3], [x, .5, z1 - .3], p.lw(z0)*.6);
  // awning (striped) sloping toward the street
  const ax0 = x, ax1 = x - side*1.1, ay0 = gf - .1, ay1 = gf - .55;
  p.poly([[ax0, ay0, z0 + .2], [ax0, ay0, z1 - .2], [ax1, ay1, z1 - .2], [ax1, ay1, z0 + .2]]);
  const st = Math.max(3, Math.round((z1 - z0)/.45)); for (let i = 1; i < st; i++){ const Z = z0 + .2 + (z1 - z0 - .4)*i/st; p.line([ax0, ay0, Z], [ax1, ay1, Z], p.lw(Z)*.55); }
  p.poly([[ax1, ay1, z0 + .2], [ax1, ay1, z1 - .2], [ax1, ay1 - .22, z1 - .2], [ax1, ay1 - .22, z0 + .2]]);
  if (R() < .6) notice(p, 'x', x, z0 + .45, 1.2, .3, .38);
  return H;
}
function pole(p, x, z, top = 8){
  p.box(x - .1, 0, z - .1, x + .1, top, z + .1);
  p.box(x - .6, top - .6, z - .04, x + .6, top - .52, z + .04); p.box(x - .45, top - 1.3, z - .04, x + .45, top - 1.24, z + .04);
  p.cyl(x + .2, z, .14, top - 2.2, top - 1.6);
}
function wires(p, poles, top){
  const g = p.g;
  for (let k = 0; k < poles.length - 1; k++){
    const [x1, z1] = poles[k], [x2, z2] = poles[k + 1];
    for (const dy of [-.56, -1.27]) for (const dx of [-.5, 0, .5]){
      const a = p.c.P(x1 + dx, top + dy, z1), b = p.c.P(x2 + dx, top + dy, z2), m = p.c.P((x1 + x2)/2 + dx, top + dy - .45, (z1 + z2)/2);
      g.lineWidth = p.lw((z1 + z2)/2)*.45; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(2*m[0] - (a[0] + b[0])/2, 2*m[1] - (a[1] + b[1])/2, ...b); g.stroke();
    }
  }
}
function truck(p, x, z){ p.box(x - 1.05, .35, z + 1.4, x + 1.05, 3, z + 6); p.box(x - 1, .35, z, x + 1, 2.3, z + 1.4); p.rect('z', z - .01, x - .85, x + .85, 1.4, 2.1);
  for (const Z of [z + .8, z + 4.8]) for (const X of [x - 1.05, x + 1.05]) p.cyl(X, Z, .3, .05, .35); p.text('DELIVERY', x, 2.6, z + 1.39, .3); }

function street(p, R, o){
  const W = 4, far = 70, c = p.c;
  // road, kerbs, paving
  for (const s of [-1, 1]){ p.line([s*2.9, 0, 1], [s*2.9, 0, far]); p.line([s*2.9, .12, 1], [s*2.9, .12, far], p.lw(5)*.5); for (let Z = 2; Z < far; Z *= 1.25) p.line([s*2.9, .12, Z], [s*W, .12, Z], p.lw(Z)*.4); }
  for (let Z = 2; Z < far; Z *= 1.35) p.line([-.05, 0, Z], [.05, 0, Z*1.1], p.lw(Z)*.5);
  // far end: a row of frontal buildings
  let X = -W; while (X < W){ const w = 1.2 + R()*2.4, H = 5 + R()*7; p.rect('z', far, X, Math.min(W, X + w), 0, H); for (let y = 2.5; y < H - 1; y += 2.4) p.rect('z', far, X + .3, Math.min(W, X + w) - .3, y, y + 1); X += w; }
  // shops on both sides, far to near
  for (const side of [-1, 1]){
    const segs = []; let z = 1.2; while (z < far){ const L = 3.8 + R()*3.2; segs.push([z, Math.min(far, z + L)]); z += L; }
    for (const [z0, z1] of segs.reverse()) facade(p, side, z0, z1, R, o);
  }
  // street furniture
  const poles = [-1, 1].map(s => [2.9*s*0 + s*3.2, 0]);
  const top = 8.2, pl = []; for (let Z = 6; Z < far; Z += 11) pl.push([-3.2, Z]);
  for (const [x, z] of [...pl].reverse()) pole(p, x, z, top);
  wires(p, pl, top);
  if (o.truck) truck(p, 1.2, 7);
  flowerBucket(p, 3.5, 5.2, R); flowerBucket(p, 3.3, 5.8, R); flowerBucket(p, 3.55, 6.4, R);
  bicycle(p, -3.6, 9.5); bicycle(p, -3.5, 4.2);
  aBoard(p, 3.3, 11, 'OPEN'); plant(p, -3.6, 7.2, 1, R);
  void poles; void c;
}

function storefront(p, R, o){
  const Z = 9, g = p.g;
  // sidewalk + kerb
  p.line([-12, 0, Z], [12, 0, Z], p.lw(Z)); p.line([-12, 0, 2.2], [12, 0, 2.2]); p.line([-12, .12, 2.2], [12, .12, 2.2]);
  for (let X = -10; X <= 10; X += 1) p.line([X, 0, Z], [X*.7, 0, 2.3], p.lw(5)*.4);
  // neighbours left and right
  for (const [x0, x1, kind] of [[-12, -4.2, 'cafe'], [4.2, 12, 'flowers']]){
    const H = 7 + R()*2; p.rect('z', Z + .4, x0, x1, 0, H);
    for (let y = 3.6; y < H - 1; y += 2.4) for (let x = x0 + .6; x < x1 - 1; x += 1.8) p.rect('z', Z + .4, x, x + 1.1, y, y + 1.2);
    p.rect('z', Z + .4, x0 + .3, x1 - .3, 0, 2.6); p.rect('z', Z + .4, x0 + .3, x1 - .3, 2.75, 3.3);
    p.text(kind === 'cafe' ? (o.cafe || 'COFFEE') : 'FLOWERS', (x0 + x1)/2, 3.02, Z + .39, .3);
    p.poly([[x0 + .2, 2.7, Z + .4], [x1 - .2, 2.7, Z + .4], [x1 - .2, 2.2, Z - .7], [x0 + .2, 2.2, Z - .7]]);
  }
  // the shop itself: facade, sign, rolled shutter box, glass front with hanging clothes, door, awning
  const x0 = -4.2, x1 = 4.2, H = 8.2;
  p.rect('z', Z, x0, x1, 0, H);
  for (let x = x0 + .7; x < x1 - 1; x += 2.6){ windowZ(p, x, x + 1.4, 4.4, 5.8, Z, R, {panes: 2}); windowZ(p, x, x + 1.4, 6.6, 7.8, Z, R, {panes: 2}); }
  p.rect('z', Z - .01, x0 + .3, x1 - .3, 3.2, 3.95); p.text(o.shop || 'ALTERATIONS', 0, 3.57, Z - .02, .42);
  p.box(x0 + .3, 2.75, Z - .25, x1 - .3, 3.15, Z); for (let y = 2.82; y < 3.12; y += .07) p.line([x0 + .3, y, Z - .25], [x1 - .3, y, Z - .25], p.lw(Z)*.4);
  p.rect('z', Z - .01, x0 + .3, x1 - .3, 0, 2.75);
  for (let x = x0 + .3; x < x1 - .5; x += 1.6) p.line([x, 0, Z - .02], [x, 2.75, Z - .02]);
  doorZ(p, 1.2, 2.2, Z - .03, 2.3, {glass: true});
  for (let x = x0 + .8; x < 0.6; x += .55){ const L = .7 + R()*.5; p.line([x, 2.55, Z - .04], [x, 2.45, Z - .04]); p.poly([[x, 2.45, Z - .04], [x + .22, 2.38, Z - .04], [x + .2, 2.38 - L, Z - .04], [x - .2, 2.38 - L, Z - .04], [x - .22, 2.38, Z - .04]]); }
  plant(p, x1 - .5, Z - .4, 1.1, R); bicycle(p, x0 + .9, Z - .9, 1.5);
  void g;
}

function windowView(p, R, o, rect){
  // the street seen straight on through a shop window (inside → out)
  const Z = 11;
  p.line([-12, 0, Z - 3], [12, 0, Z - 3]); p.line([-12, .12, Z - 3.2], [12, .12, Z - 3.2]);
  let X = -9; while (X < 9){ const w = 3 + R()*2.5, H = 6 + R()*3; p.rect('z', Z, X, X + w, 0, H); p.rect('z', Z - .01, X + .3, X + w - .3, 0, 2.5); p.rect('z', Z - .01, X + .3, X + w - .3, 2.7, 3.2);
    for (let y = 3.8; y < H - 1; y += 2.3) p.rect('z', Z - .01, X + .6, X + w - .6, y, y + 1.1);
    p.poly([[X + .2, 2.65, Z], [X + w - .2, 2.65, Z], [X + w - .2, 2.2, Z - 1], [X + .2, 2.2, Z - 1]]); X += w; }
  pole(p, -4.5, Z - 3.6, 8);
  // window frame in the foreground (drawn flat over the panel)
  const [x, y, w, h] = rect, g = p.g, t = Math.min(w, h)*.05;
  g.fillStyle = '#fff'; g.lineWidth = p.base*1.6;
  g.beginPath(); g.rect(x, y, w, h); g.rect(x + t, y + t*1.4, w - t*2, h - t*2.8); g.fill('evenodd'); g.stroke();
  g.beginPath(); g.rect(x + w*.5 - t*.35, y + t*1.4, t*.7, h - t*2.8); g.fill(); g.stroke();
  g.lineWidth = p.base*.6; for (const k of [.1, .14, .6, .64]){ g.beginPath(); g.moveTo(x + w*k, y + h*.2); g.lineTo(x + w*(k + .12), y + h*.05 + t*1.4); g.stroke(); }
  g.font = `bold ${Math.max(8, h*.06)}px "Comic Neue", sans-serif`; g.fillStyle = '#000'; g.textAlign = 'center'; g.save(); g.translate(x + w*.27, y + h*.82); g.scale(-1, 1); g.fillText((o.shop || 'ALTERATIONS').toUpperCase(), 0, 0); g.restore();
}

function doorway(p, R, o, rect){
  const [x, y, w, h] = rect, g = p.g;
  // outside, seen through the open door: draw the street first, then the wall and frame over it
  street(p, R, {...o, truck: false});
  const dx0 = x + w*.28, dx1 = x + w*.72, dy0 = y + h*.08;
  g.fillStyle = '#fff'; g.lineWidth = p.base*1.4;
  g.beginPath(); g.rect(x, y, w, h); g.rect(dx0, dy0, dx1 - dx0, y + h - dy0); g.fill('evenodd');
  g.beginPath(); g.rect(dx0, dy0, dx1 - dx0, y + h - dy0); g.stroke();
  g.beginPath(); g.rect(dx0 - w*.02, dy0 - w*.02, dx1 - dx0 + w*.04, y + h - dy0 + w*.02); g.stroke();
  // the door swung open toward us on the right
  g.beginPath(); g.moveTo(dx1, dy0); g.lineTo(dx1 + w*.16, dy0 - h*.04); g.lineTo(dx1 + w*.16, y + h); g.lineTo(dx1, y + h); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(dx1 + w*.03, dy0 + h*.12); g.lineTo(dx1 + w*.13, dy0 + h*.09); g.lineTo(dx1 + w*.13, dy0 + h*.55); g.lineTo(dx1 + w*.03, dy0 + h*.56); g.closePath(); g.stroke();
  // shop bell above the door
  const bx = dx0 + (dx1 - dx0)*.82, by = dy0 + h*.03; g.beginPath(); g.moveTo(bx, dy0); g.lineTo(bx, by); g.stroke(); g.beginPath(); g.arc(bx, by + h*.025, h*.022, Math.PI, 0); g.lineTo(bx + h*.026, by + h*.05); g.lineTo(bx - h*.026, by + h*.05); g.closePath(); g.fill(); g.stroke();
  // inside walls: a shelf on the left, a plant on the right
  g.lineWidth = p.base; for (let k = 0; k < 4; k++){ const yy = y + h*(.25 + k*.15); g.beginPath(); g.moveTo(x, yy); g.lineTo(dx0 - w*.06, yy); g.stroke(); }
  void R; void o;
}

// ---------------------------------------------------------------- close-ups of things
function clockClose(g, rect, time, base){
  const [x, y, w, h] = rect, r = Math.min(w, h)*.4, cx = x + w/2, cy = y + h*.52;
  g.lineWidth = base*.8; g.beginPath(); g.moveTo(x, y + h*.08); g.lineTo(x + w, y + h*.08); g.stroke();
  g.fillStyle = '#fff'; g.lineWidth = base*2.4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
  g.lineWidth = base; g.beginPath(); g.arc(cx, cy, r*.88, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++){ const a = i/60*Math.PI*2, L = i % 5 ? .04 : .1; g.lineWidth = i % 5 ? base*.6 : base*1.4; g.beginPath(); g.moveTo(cx + Math.sin(a)*r*.86, cy - Math.cos(a)*r*.86); g.lineTo(cx + Math.sin(a)*r*(.86 - L), cy - Math.cos(a)*r*(.86 - L)); g.stroke(); }
  g.fillStyle = '#000'; g.font = `bold ${r*.15}px "Comic Neue", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++){ const a = i/12*Math.PI*2; g.fillText(i, cx + Math.sin(a)*r*.64, cy - Math.cos(a)*r*.64); }
  const [hh = 12, mm = 0] = time || [], ha = ((hh % 12) + mm/60)/12*Math.PI*2, ma = mm/60*Math.PI*2;
  const hand = (a, L, wd) => { g.beginPath(); g.moveTo(cx - Math.sin(a)*r*.1, cy + Math.cos(a)*r*.1); g.lineTo(cx + Math.cos(a)*wd, cy + Math.sin(a)*wd); g.lineTo(cx + Math.sin(a)*L, cy - Math.cos(a)*L); g.lineTo(cx - Math.cos(a)*wd, cy - Math.sin(a)*wd); g.closePath(); g.fill(); };
  hand(ha, r*.45, r*.045); hand(ma, r*.7, r*.03); g.beginPath(); g.arc(cx, cy, r*.04, 0, 7); g.fill();
  g.lineWidth = base*.7; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma + 2.4)*r*.78, cy - Math.cos(ma + 2.4)*r*.78); g.stroke();
}
function objClose(g, rect, obj, base, R){
  const [x, y, w, h] = rect, cx = x + w/2, cy = y + h/2, s = Math.min(w, h);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = '#fff';
  if (obj === 'shutter'){
    const bottom = y + h*.62;
    for (let yy = y; yy < bottom; yy += s*.045){ g.lineWidth = base*.9; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); g.lineWidth = base*.4; g.beginPath(); g.moveTo(x, yy + s*.012); g.lineTo(x + w, yy + s*.012); g.stroke(); }
    g.lineWidth = base*2; g.beginPath(); g.rect(x - 2, bottom, w + 4, s*.05); g.fill(); g.stroke();
    g.beginPath(); g.rect(cx - s*.12, bottom + s*.05, s*.24, s*.025); g.fill(); g.stroke();
    g.lineWidth = base*.6; for (let k = 0; k < 8; k++){ const yy = bottom + s*.1 + k*s*.04; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w*(.2 + R()*.3), yy); g.stroke(); }
    return;
  }
  if (obj === 'tote'){
    const bw = s*.5, bh = s*.48, bx = cx - bw/2, by = cy - bh*.25;
    g.lineWidth = base*1.6; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by); g.lineTo(bx + bw*1.04, by + bh); g.lineTo(bx - bw*.04, by + bh); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = base*.6; g.setLineDash([base*2, base*1.6]); g.beginPath(); g.moveTo(bx + 6, by + 6); g.lineTo(bx + bw - 6, by + 6); g.stroke(); g.setLineDash([]);
    g.lineWidth = base*2.2; g.beginPath(); g.moveTo(bx + bw*.18, by); g.bezierCurveTo(bx + bw*.18, by - bh*.6, bx + bw*.42, by - bh*.6, bx + bw*.42, by); g.stroke();
    g.beginPath(); g.moveTo(bx + bw*.58, by); g.bezierCurveTo(bx + bw*.6, by - bh*.25, bx + bw*.7, by - bh*.38, bx + bw*.74, by - bh*.32); g.stroke();
    g.lineWidth = base*.7; for (let k = 0; k < 5; k++){ g.beginPath(); g.moveTo(bx + bw*.74, by - bh*.32); g.lineTo(bx + bw*(.75 + R()*.05), by - bh*(.28 - R()*.1)); g.stroke(); }
    for (const px of [bx + bw*.12, bx + bw*.52]){ g.beginPath(); g.rect(px, by + bh*.04, bw*.12, bw*.12); g.stroke(); g.beginPath(); g.moveTo(px, by + bh*.04); g.lineTo(px + bw*.12, by + bh*.04 + bw*.12); g.moveTo(px + bw*.12, by + bh*.04); g.lineTo(px, by + bh*.04 + bw*.12); g.stroke(); }
    return;
  }
  if (obj === 'sandwich' || obj === 'mug'){
    g.lineWidth = base*.6; for (let k = 0; k < 6; k++){ const yy = y + h*(.12 + k*.16); g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w*.3, yy + 6, x + w*.6, yy - 6, x + w, yy + 3); g.stroke(); }
    if (obj === 'mug'){ const mw = s*.34, mh = s*.38, mx = cx - mw/2, my = cy - mh*.4; g.lineWidth = base*1.6;
      g.beginPath(); g.ellipse(mx + mw + s*.06, my + mh*.45, s*.08, s*.11, 0, -Math.PI/2, Math.PI/2); g.stroke();
      g.beginPath(); g.moveTo(mx, my); g.lineTo(mx, my + mh); g.ellipse(cx, my + mh, mw/2, mw*.16, 0, Math.PI, 0, true); g.lineTo(mx + mw, my); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, my, mw/2, mw*.16, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = base*.6; g.beginPath(); g.ellipse(cx, my + 3, mw/2*.86, mw*.12, 0, 0, Math.PI); g.stroke(); return; }
    g.lineWidth = base*1.4; g.beginPath(); g.ellipse(cx, cy + s*.08, s*.42, s*.2, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(cx, cy + s*.08, s*.32, s*.14, 0, 0, 7); g.stroke();
    for (const [ox, flip] of [[-s*.13, 1], [s*.12, -1]]){
      const bx = cx + ox, by = cy - s*.02, L = s*.2;
      g.lineWidth = base*1.4; g.beginPath(); g.moveTo(bx - L*flip, by + L*.35); g.lineTo(bx + L*flip, by + L*.35); g.lineTo(bx, by - L*.45); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = base*.8; g.beginPath(); for (let k = 0; k <= 10; k++){ const t = k/10; g.lineTo(bx - L*flip + 2*L*flip*t, by + L*.2 + Math.sin(t*20)*2); } g.stroke();
      g.beginPath(); g.moveTo(bx - L*flip, by + L*.1); g.lineTo(bx + L*flip, by + L*.1); g.stroke();
    }
    return;
  }
}

// ---------------------------------------------------------------- entry point
// draw the panel's background; returns where the horizon is so figures can stand in the scene
export function drawScene(g, rect, sc, o = {}){
  const [x, y, w, h] = rect, seed = o.seed || 1, R = rng(seed), base = Math.max(1.1, o.W*.0011);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.lineJoin = 'round'; g.lineCap = 'round';
  const shot = o.shot || 'full';
  const cfg = {full: {hz: .4, f: .55}, wide: {hz: .5, f: .42}, mid: {hz: .45, f: .8}, cu: {hz: .45, f: 1.6}, ecu: {hz: .5, f: 2.6}}[shot] || {hz: .4, f: .55};
  let horizon = null;
  if (sc.kind === 'clock'){ clockClose(g, rect, sc.time, base); }
  else if (sc.kind === 'obj'){ objClose(g, rect, sc.obj, base, R); }
  else {
    const vx = .5 + (R() - .5)*.3;
    const cam = camera(rect, {hz: cfg.hz, vx, f: cfg.f, eye: shot === 'cu' || shot === 'ecu' ? 1.5 : 1.55});
    const p = Pen(g, cam, base);
    if (sc.kind === 'shop') shopInterior(p, R, o);
    else if (sc.kind === 'cafe') cafeInterior(p, R, o);
    else if (sc.kind === 'street') street(p, R, {...o, truck: sc.truck});
    else if (sc.kind === 'storefront') storefront(p, R, o);
    else if (sc.kind === 'window') windowView(p, R, o, rect);
    else if (sc.kind === 'door') doorway(p, R, o, rect);
    else if (sc.kind === 'florist') floristInterior(p, R, o);
    else if (sc.kind === 'home') homeRoom(p, R, o);
    else if (sc.kind === 'park') park(p, R, o);
    else genericRoom(p, R, o);
    horizon = cam.H;
  }
  g.restore();
  return {horizon, closeUp: sc.kind === 'clock' || sc.kind === 'obj'};
}
