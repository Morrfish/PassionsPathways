// Erica: Hometown Hero - what is really there. Reads the finished 3D models once and works out two things from them:
//   top:  how high the highest roof, shelter, awning or tree is over every spot (rain and snow stop there)
//   obs:  every spot where something stands on the ground (posts, fences, poles, benches...), with how tall it is
// so the weather and the things that bump into the world agree with what you can see, also in towns the player built.
(function(){
'use strict';
var E = window.E, C = E.cover = {};
var RS = .5, OS = .25;   // grid sizes in metres: weather, obstacles

// scan(meshes, box): meshes = list of THREE objects (their world matrices must be current); box = {x0,z0,x1,z1}
C.scan = function(roots, box, opt){
  opt = opt || {};
  var nx = Math.ceil((box.x1 - box.x0)/RS), nz = Math.ceil((box.z1 - box.z0)/RS), top = new Float32Array(nx*nz), obs = {}, OW = Math.ceil((box.x1 - box.x0)/OS) + 2;
  var minY = opt.minY === undefined ? .3 : opt.minY, lowY = opt.lowY === undefined ? 1 : opt.lowY, bx0 = box.x0, bz0 = box.z0, bx1 = box.x1, bz1 = box.z1;
  function put(x, y, z, low, mx){
    if(x <= bx0 || x >= bx1 || z <= bz0 || z >= bz1) return;
    var i = ((z - bz0)/RS | 0)*nx + ((x - bx0)/RS | 0); if(y > top[i]) top[i] = y;
    if(low){ var k = ((z - bz0)/OS | 0)*OW + ((x - bx0)/OS | 0), o = obs[k]; if(o === undefined || mx > o) obs[k] = mx; }
  }
  function edge(ax, ay, az, bx, by, bz, low, mx){ var L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L/.12)), i, t; for(i = 0; i <= n; i++){ t = i/n; put(ax + (bx - ax)*t, ay + (by - ay)*t, az + (bz - az)*t, low, mx); } }
  function tri(ax, ay, az, bx, by, bz, cx, cy, cz){
    var mx = Math.max(ay, by, cy); if(mx < minY) return;
    var mn = Math.min(ay, by, cy), low = mn < lowY;
    var x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
    if(x1 < bx0 || x0 > bx1 || z1 < bz0 || z0 > bz1 || (x1 - x0)*(z1 - z0) > 4000) return;
    edge(ax, ay, az, bx, by, bz, low, mx); edge(bx, by, bz, cx, cy, cz, low, mx); edge(cx, cy, cz, ax, ay, az, low, mx);
    var den = (bz - cz)*(ax - cx) + (cx - bx)*(az - cz); if(Math.abs(den) < 1e-4) return;   // seen edge-on from above: the edges were enough
    var gx0 = Math.floor(x0/OS), gx1 = Math.ceil(x1/OS), gz0 = Math.floor(z0/OS), gz1 = Math.ceil(z1/OS), gx, gz, px, pz, u, v, w;
    for(gz = gz0; gz < gz1; gz++) for(gx = gx0; gx < gx1; gx++){
      px = (gx + .5)*OS; pz = (gz + .5)*OS; u = ((bz - cz)*(px - cx) + (cx - bx)*(pz - cz))/den; v = ((cz - az)*(px - cx) + (ax - cx)*(pz - cz))/den; w = 1 - u - v;
      if(u < -.01 || v < -.01 || w < -.01) continue; put(px, u*ay + v*by + w*cy, pz, low, mx);
    }
  }
  roots.forEach(function(root){ if(!root) return; root.updateMatrixWorld(true);
    root.traverse(function(m){
      if(!m.isMesh || !m.geometry || !m.geometry.attributes.position || m.userData.noCover) return;
      var p = m.geometry.attributes.position.array, ix = m.geometry.index ? m.geometry.index.array : null, e = m.matrixWorld.elements, n = ix ? ix.length : p.length/3, i, a, b, c;
      var X = function(j){ return e[0]*p[j] + e[4]*p[j + 1] + e[8]*p[j + 2] + e[12]; }, Y = function(j){ return e[1]*p[j] + e[5]*p[j + 1] + e[9]*p[j + 2] + e[13]; }, Z = function(j){ return e[2]*p[j] + e[6]*p[j + 1] + e[10]*p[j + 2] + e[14]; };
      for(i = 0; i < n; i += 3){ a = (ix ? ix[i] : i)*3; b = (ix ? ix[i + 1] : i + 1)*3; c = (ix ? ix[i + 2] : i + 2)*3; tri(X(a), Y(a), Z(a), X(b), Y(b), Z(b), X(c), Y(c), Z(c)); }
    });
  });
  return {x0:bx0, z0:bz0, nx:nx, nz:nz, top:top, obs:obs, OW:OW, RS:RS, OS:OS};
};
// height of the cover over a spot (0 = open sky)
C.topAt = function(m, x, z){ var i = (x - m.x0)/RS | 0, j = (z - m.z0)/RS | 0; if(x < m.x0 || z < m.z0 || i >= m.nx || j >= m.nz) return 0; return m.top[j*m.nx + i]; };
// is there cover over this point? Looks at the cell and, when r is given, asks that every cell around it within r is covered too (a spot well under a roof)
C.under = function(m, x, y, z){ return C.topAt(m, x, z) > y; };
// obstacles -> a short list of boxes. skip(x, z, h) = true where something solid is known already; keep(x, z) = false leaves a cell out.
// Each clump of touching cells is looked at as one thing:
//   tall things (posts, fences, bushes, benches)        -> solid for everybody
//   low flat things big enough to stand on (a deck)     -> solid, and low enough to step up onto
//   little low things (a flower, a kerb stone)          -> only wheels are stopped by them (vo), people walk through as they always did
C.boxes = function(m, skip, keep){
  var cells = {}, k, out = [], STEP = .55, OW = m.OW, n = 0;
  for(k in m.obs){ var h = m.obs[k], gz = Math.floor(k/OW), gx = k - gz*OW, x = m.x0 + (gx + .5)*OS, z = m.z0 + (gz + .5)*OS; if(h < .3 || (skip && skip(x, z, h)) || (keep && !keep(x, z))) continue; cells[k] = h; n++; }
  var cls = {}, stack = [], comp, i, c, d, mx, D = [-OW - 1, -OW, -OW + 1, -1, 1, OW - 1, OW, OW + 1];
  for(k in cells){ if(cls[k] !== undefined) continue; comp = [+k]; cls[k] = -1; stack.push(+k); mx = 0;
    while(stack.length){ c = stack.pop(); if(cells[c] > mx) mx = cells[c]; for(i = 0; i < 8; i++){ d = c + D[i]; if(cells[d] !== undefined && cls[d] === undefined){ cls[d] = -1; comp.push(d); stack.push(d); } } }
    var kind = mx <= STEP ? (comp.length >= 12 ? 1 : 2) : (mx < 1 && comp.length <= 4 ? 2 : -1);
    for(i = 0; i < comp.length; i++) cls[comp[i]] = kind >= 0 ? kind : (cells[comp[i]] <= STEP ? 1 : 0); }
  var rows = {}; for(k in cells){ gz = Math.floor(k/OW); (rows[gz] = rows[gz] || []).push([k - gz*OW, cells[k], cls[k]]); }
  var open = {};   // runs still growing down the rows, by "gx0,gx1,kind"
  Object.keys(rows).map(Number).sort(function(a, b){ return a - b; }).forEach(function(gz){
    var r = rows[gz].sort(function(a, b){ return a[0] - b[0]; }), i = 0;
    while(i < r.length){ var j = i, hi = r[i][1], kd = r[i][2]; while(j + 1 < r.length && r[j + 1][0] === r[j][0] + 1 && r[j + 1][2] === kd){ j++; if(r[j][1] > hi) hi = r[j][1]; }
      var key = r[i][0] + ',' + r[j][0] + ',' + kd, o = open[key];
      if(o && o.gz1 === gz - 1){ o.gz1 = gz; if(hi > o.h) o.h = hi; } else { o = open[key] = {gx0:r[i][0], gx1:r[j][0], gz0:gz, gz1:gz, h:hi, kd:kd}; out.push(o); }
      i = j + 1; }
  });
  return out.map(function(o){ var b = {x0:m.x0 + o.gx0*OS, x1:m.x0 + (o.gx1 + 1)*OS, z0:m.z0 + o.gz0*OS, z1:m.z0 + (o.gz1 + 1)*OS, y0:0, y1:o.h, auto:1, soft:1}; if(o.kd === 2){ b.cam = 1; b.vo = 1; } return b; });
};
})();
