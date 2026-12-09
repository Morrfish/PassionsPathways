// Ink Dojo — Perspective Pattern: fill a 4-corner wall or floor with windows, bricks, tiles, planks…
// The pattern is made of straight segments in a unit square; a homography maps the square onto the four
// clicked corners, and straight lines stay straight under it, so every line lands in true perspective.

export const PP_KINDS = [
  ['windows', 'Windows (office / apartment)'], ['shopfront', 'Shop windows'], ['bricks', 'Bricks'], ['blocks', 'Concrete blocks'],
  ['tiles', 'Tiles / grid'], ['planks', 'Floor planks'], ['siding', 'Vertical siding'], ['shoji', 'Shoji screen'],
  ['rooftiles', 'Roof tiles'], ['stairs', 'Stair steps'], ['hatch', 'Shadow hatching'],
];

// unit square (0,0)(1,0)(1,1)(0,1) → p0 p1 p2 p3 (Heckbert's square-to-quad)
export function squareToQuad([p0, p1, p2, p3]){
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dy1 = p1.y - p2.y, dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x, sy = p0.y - p1.y + p2.y - p3.y;
  let g = 0, h = 0;
  if (Math.abs(sx) > 1e-9 || Math.abs(sy) > 1e-9){ const den = dx1*dy2 - dx2*dy1 || 1e-9; g = (sx*dy2 - dx2*sy)/den; h = (dx1*sy - sx*dy1)/den; }
  const a = p1.x - p0.x + g*p1.x, b = p3.x - p0.x + h*p3.x, c = p0.x, d = p1.y - p0.y + g*p1.y, e = p3.y - p0.y + h*p3.y, f = p0.y;
  return (u, v) => { const w = g*u + h*v + 1; return {x: (a*u + b*v + c)/w, y: (d*u + e*v + f)/w}; };
}

// returns {lines: [[u0,v0,u1,v1, weight]], fills: [[u,v,…]]}; weight multiplies the line width
export function patternSegments(kind, rows, cols, seed = 1){
  let s = seed >>> 0 || 1; const R = () => (s = (s*1664525 + 1013904223) >>> 0)/4294967296;
  const L = [], F = [], H = (v, w = 1, u0 = 0, u1 = 1) => L.push([u0, v, u1, v, w]), Vt = (u, w = 1, v0 = 0, v1 = 1) => L.push([u, v0, u, v1, w]);
  const rect = (u0, v0, u1, v1, w = 1) => { H(v0, w, u0, u1); H(v1, w, u0, u1); Vt(u0, w, v0, v1); Vt(u1, w, v0, v1); };
  const cw = 1/cols, rh = 1/rows;
  switch (kind){
    case 'windows':
      for (let r = 0; r < rows; r++){
        H(r*rh, .6); if (r) H(r*rh + rh*.06, .35);
        for (let c = 0; c < cols; c++){
          const u0 = c*cw + cw*.17, u1 = (c + 1)*cw - cw*.17, v0 = r*rh + rh*.22, v1 = (r + 1)*rh - rh*.26;
          rect(u0, v0, u1, v1, .8); rect(u0 + cw*.04, v0 + rh*.05, u1 - cw*.04, v1 - rh*.04, .4);
          Vt((u0 + u1)/2, .45, v0, v1); H(v1 + rh*.07, .7, u0 - cw*.04, u1 + cw*.04);
        }
      }
      H(1, .6); break;
    case 'shopfront':
      rect(0, .08, 1, .22, .8); H(.3, .6);
      for (let c = 0; c < cols; c++){ const u0 = c*cw + cw*.05, u1 = (c + 1)*cw - cw*.05; rect(u0, .32, u1, .96, .8); Vt((u0 + u1)/2, .4, .32, .96); H(.6, .35, u0, u1); }
      break;
    case 'bricks':
      for (let r = 0; r <= rows; r++) H(r*rh, .7);
      for (let r = 0; r < rows; r++){ const off = r % 2 ? cw/2 : 0; for (let u = off; u < 1; u += cw) if (u > 0) Vt(u, .7, r*rh, (r + 1)*rh); }
      break;
    case 'blocks':
      for (let r = 0; r <= rows; r++) H(r*rh, .8);
      for (let r = 0; r < rows; r++){ const off = r % 2 ? cw/2 : 0; for (let u = off; u < 1; u += cw) if (u > 0) Vt(u, .8, r*rh, (r + 1)*rh); H(r*rh + rh*.12, .3); }
      break;
    case 'tiles':
      for (let r = 0; r <= rows; r++) H(r*rh, .7); for (let c = 0; c <= cols; c++) Vt(c*cw, .7); break;
    case 'planks':
      for (let r = 0; r <= rows; r++) H(r*rh, .7);
      for (let r = 0; r < rows; r++){ let u = R()*cw; while (u < 1){ if (u > .02 && u < .98) Vt(u, .6, r*rh, (r + 1)*rh); u += cw*(1.4 + R()*1.4); } }
      break;
    case 'siding':
      for (let c = 0; c <= cols; c++){ Vt(c*cw, .7); if (c < cols) Vt(c*cw + cw*.12, .3); } break;
    case 'shoji':
      rect(0, 0, 1, 1, 1.6); for (let r = 1; r < rows; r++) H(r*rh, .5); for (let c = 1; c < cols; c++) Vt(c*cw, .5);
      if (rows > 3) rect(0, 1 - rh, 1, 1, 1); break;
    case 'rooftiles':
      for (let c = 0; c <= cols; c++) Vt(c*cw, .6);
      for (let r = 1; r <= rows; r++) for (let c = 0; c < cols; c++){ const v = r*rh; L.push([c*cw, v - rh*.12, c*cw + cw/2, v, .6], [c*cw + cw/2, v, (c + 1)*cw, v - rh*.12, .6]); }
      break;
    case 'stairs':
      for (let r = 0; r <= rows; r++){ H(r*rh, .9); if (r < rows) H(r*rh + rh*.18, .4); } Vt(0, .9); Vt(1, .9); break;
    case 'hatch':
      for (let k = 0; k <= rows*5; k++) H(k/(rows*5), .45); break;
  }
  return {lines: L, fills: F};
}

// draw the pattern into ctx; quad = 4 points in page pixels
export function drawPattern(ctx, quad, {kind, rows, cols, width, color, seed}){
  const M = squareToQuad(quad), {lines} = patternSegments(kind, rows, cols, seed);
  ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (const [u0, v0, u1, v1, w] of lines){
    const a = M(u0, v0), b = M(u1, v1);
    ctx.lineWidth = Math.max(.6, width*w*1.6); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.restore();
}
