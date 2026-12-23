// Erica: Hometown Hero - the house plan: data, furniture catalogue, starter house, and the 3D house built from a plan.
(function(){
'use strict';
var E = window.E, G = E.gfx, P = E.plan = {};
P.W = 16; P.H = 12; P.LH = 2.8; P.MARGIN = 4;   // grid cells (1 m each), height of one storey
P.FLOORS = [
  {n:'Wood', mat:'wood', col:0xffffff, css:'#d98a2b'}, {n:'Dark wood', mat:'wood', col:0x9a7458, css:'#8a5a2a'},
  {n:'Carpet', mat:'carpet', col:0xffffff, css:'#e9d2ac'}, {n:'Blue carpet', mat:'carpet', col:0x8fb4e6, css:'#86a6cf'}, {n:'Pink carpet', mat:'carpet', col:0xf2a8c0, css:'#e4a0b0'},
  {n:'Green carpet', mat:'carpet', col:0xa6d69a, css:'#9cc48c'}, {n:'Gray carpet', mat:'carpet', col:0xb0b0b4, css:'#a8a49c'},
  {n:'Tile', mat:'tile', col:0xffffff, css:'#f4f4f4'}, {n:'Blue tile', mat:'tile', col:0xbfe2f4, css:'#bfe2f4'}, {n:'Sand tile', mat:'tile', col:0xf0dcb4, css:'#f0dcb4'}
];
P.EXT = [{n:'White', col:0xffffff, mat:'siding'}, {n:'Cream', col:0xf3e6c4, mat:'siding'}, {n:'Yellow', col:0xf5dc7a, mat:'siding'}, {n:'Sky blue', col:0xa8c8e8, mat:'siding'}, {n:'Sage', col:0xb5cfa8, mat:'siding'},
  {n:'Gray', col:0xb8bcc2, mat:'siding'}, {n:'Barn red', col:0xc8504a, mat:'siding'}, {n:'Navy', col:0x5a6f9a, mat:'siding'}, {n:'Pink', col:0xf0c0c8, mat:'siding'}, {n:'Brick', col:0xffffff, mat:'brick'}];
P.INT = [{n:'Cream', col:0xf5efe0}, {n:'White', col:0xffffff}, {n:'Blue', col:0xd3e4f5}, {n:'Pink', col:0xf7dce0}, {n:'Green', col:0xdcefd0}, {n:'Yellow', col:0xf8ecba}, {n:'Lilac', col:0xe2d8f0}, {n:'Gray', col:0xd4d4d4}];
P.ROOFC = [{n:'Gray shingles', col:0xffffff, mat:'shingles'}, {n:'Red', col:0xa8483c, mat:'bplain'}, {n:'Green', col:0x4f7a54, mat:'bplain'}, {n:'Brown', col:0x7a5638, mat:'bplain'}, {n:'Blue', col:0x4f6a94, mat:'bplain'}];
P.ROOFS = ['gable', 'hip', 'flat'];
// wallpaper for the inside walls (0 = plain paint). The pattern is tinted by the wall colour. need = Heart level.
P.WALLP = [{n:'Plain paint'}, {n:'Stripes', mat:'wp-stripes', uvw:1.25, need:0}, {n:'Dots', mat:'wp-dots', uvw:1.2, need:0}, {n:'Plaid', mat:'wp-plaid', uvw:1.3, need:2}, {n:'Diamonds', mat:'wp-diamonds', uvw:1.35, need:3}, {n:'Stars', mat:'wp-stars', uvw:1.1, need:4}, {n:'Vines', mat:'wp-vines', uvw:2.6, need:5}];
function hex(c){ return '#' + ('00000' + c.toString(16)).slice(-6); }
P.hex = hex;

// furniture: w x d cells when r = 0, front faces +z (toward the bottom of the plan). h = how tall it is for bumping into (0 = walk over it)
var WOOD = 0x9a6a3c, WD = 0x7a5230;
P.ITEMS = {
  couch:{n:'Couch', w:2, d:1, h:.9, b:function(b, c){ c = c || 0x5a7fb0; b.box('plain', c, 0, .25, .03, 1.9, .5, .8); b.box('plain', c, 0, .62, -.3, 1.9, .5, .25); b.box('plain', c, -.87, .5, .03, .18, .4, .8); b.box('plain', c, .87, .5, .03, .18, .4, .8); b.box('plain', 0xe8e0d0, -.4, .54, .08, .7, .1, .6); b.box('plain', 0xe8e0d0, .4, .54, .08, .7, .1, .6); }},
  armchair:{n:'Armchair', w:1, d:1, h:.9, b:function(b){ var c = 0xb0584a; b.box('plain', c, 0, .25, .03, .9, .5, .8); b.box('plain', c, 0, .62, -.3, .9, .5, .22); b.box('plain', c, -.38, .5, .03, .15, .4, .8); b.box('plain', c, .38, .5, .03, .15, .4, .8); }},
  tv:{n:'TV', w:2, d:1, h:1.2, b:function(b){ b.box('plain', WD, 0, .25, -.2, 1.7, .5, .45); b.box('plain', 0x1c1c20, 0, .95, -.25, 1.4, .8, .07); b.box('plain', 0x3a6ab0, 0, .95, -.21, 1.3, .7, .01); b.box('plain', 0x1c1c20, 0, .54, -.25, .3, .08, .2); }},
  coffee:{n:'Coffee table', w:1, d:1, h:.45, b:function(b){ b.box('plain', WOOD, 0, .4, 0, .9, .06, .6); [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]].forEach(function(p){ b.box('plain', WD, p[0], .19, p[1], .06, .38, .06); }); }},
  table:{n:'Dining table', w:2, d:1, h:.8, b:function(b){ b.box('plain', WOOD, 0, .74, 0, 1.8, .07, .9); [[-.8, -.35], [.8, -.35], [-.8, .35], [.8, .35]].forEach(function(p){ b.box('plain', WD, p[0], .36, p[1], .08, .72, .08); }); }},
  chair:{n:'Chair', w:1, d:1, h:.5, b:function(b){ b.box('plain', WOOD, 0, .45, 0, .45, .05, .45); b.box('plain', WOOD, 0, .75, -.2, .45, .55, .05); [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach(function(p){ b.box('plain', WD, p[0], .22, p[1], .05, .44, .05); }); }},
  bed:{n:'Big bed', w:2, d:2, h:.6, b:function(b){ b.box('plain', WD, 0, .2, 0, 1.8, .3, 1.95); b.box('plain', 0xf4f4f4, 0, .43, 0, 1.7, .18, 1.85); b.box('plain', 0xba0c2f, 0, .47, .3, 1.74, .16, 1.25); b.box('plain', 0xffffff, -.42, .58, -.68, .6, .12, .35); b.box('plain', 0xffffff, .42, .58, -.68, .6, .12, .35); b.box('plain', WD, 0, .6, -.96, 1.8, 1, .08); }},
  kidbed:{n:'Kid bed', w:1, d:2, h:.6, b:function(b, c){ b.box('plain', WOOD, 0, .2, 0, .9, .3, 1.95); b.box('plain', 0xf4f4f4, 0, .4, 0, .82, .14, 1.85); b.box('plain', c || 0x3a8ae0, 0, .44, .3, .86, .12, 1.25); b.box('plain', 0xffffff, 0, .52, -.68, .55, .1, .32); b.box('plain', WOOD, 0, .5, -.96, .9, .8, .07); }},
  dresser:{n:'Dresser', w:1, d:1, h:1, b:function(b){ b.box('plain', WOOD, 0, .5, -.15, .95, 1, .55); for(var i = 0; i < 3; i++){ b.box('plain', WD, 0, .2 + i*.3, .135, .85, .24, .02); b.box('plain', 0xe8c860, 0, .2 + i*.3, .15, .12, .04, .03); } }},
  shelf:{n:'Bookshelf', w:1, d:1, h:1.9, b:function(b){ b.box('plain', WD, 0, .95, -.25, .95, 1.9, .35); var cs = [0xba0c2f, 0x3a8ae0, 0xf2c400, 0x4aa04a, 0x8a4ab0]; for(var i = 0; i < 4; i++) for(var j = 0; j < 5; j++) b.box('plain', cs[(i + j) % 5], -.34 + j*.17, .32 + i*.44, -.07, .13, .3, .04); }},
  fridge:{n:'Fridge', w:1, d:1, h:1.8, b:function(b){ b.box('plain', 0xe4e8ec, 0, .9, -.1, .85, 1.8, .75); b.box('plain', 0xb0b8c0, 0, 1.25, .28, .86, .02, .02); b.box('plain', 0x8a9098, .3, 1.5, .29, .04, .3, .04); b.box('plain', 0x8a9098, .3, .8, .29, .04, .5, .04); }},
  stove:{n:'Stove', w:1, d:1, h:.95, b:function(b){ b.box('plain', 0xe4e8ec, 0, .45, -.1, .9, .9, .75); b.box('plain', 0x2a2a2e, 0, .91, -.1, .86, .03, .7); b.box('plain', 0x2a2a2e, 0, .45, .28, .6, .4, .02); b.box('plain', 0xe4e8ec, 0, 1.05, -.44, .9, .25, .06); [[-.2, -.25], [.2, -.25], [-.2, .08], [.2, .08]].forEach(function(p){ b.cyl('plain', 0x555555, p[0], .93, p[1], .12, .12, .02, 10); }); }},
  sink:{n:'Kitchen sink', w:1, d:1, h:.95, b:function(b){ b.box('plain', 0xf0e8d8, 0, .44, -.1, .98, .88, .75); b.box('plain', 0x7a8088, 0, .9, -.1, 1, .05, .78); b.box('plain', 0xc8ccd0, 0, .92, -.08, .6, .03, .45); b.cyl('plain', 0xb0b4b8, 0, 1.05, -.38, .03, .03, .26, 6); b.box('plain', 0xb0b4b8, 0, 1.17, -.28, .04, .04, .2); }},
  counter:{n:'Counter', w:1, d:1, h:.95, b:function(b){ b.box('plain', 0xf0e8d8, 0, .44, -.1, .98, .88, .75); b.box('plain', 0x7a8088, 0, .9, -.1, 1, .05, .78); b.box('plain', 0xb08a50, 0, .5, .28, .4, .5, .02); }},
  toilet:{n:'Toilet', w:1, d:1, h:.8, b:function(b){ b.box('plain', 0xffffff, 0, .55, -.32, .5, .7, .2); b.cyl('plain', 0xffffff, 0, .22, 0, .2, .16, .44, 10); b.cyl('plain', 0xf0f0f0, 0, .46, .02, .24, .22, .06, 10); }},
  tub:{n:'Bathtub', w:2, d:1, h:.6, b:function(b){ b.box('plain', 0xffffff, 0, .3, 0, 1.9, .6, .9); b.box('plain', 0x9fd8f0, 0, .56, 0, 1.7, .06, .7); b.cyl('plain', 0xb0b4b8, -.8, .75, 0, .03, .03, .3, 6); }},
  vanity:{n:'Bathroom sink', w:1, d:1, h:.9, b:function(b){ b.box('plain', 0xffffff, 0, .42, -.15, .9, .84, .6); b.box('plain', 0xc8dce8, 0, .86, -.12, .5, .03, .36); b.cyl('plain', 0xb0b4b8, 0, .95, -.36, .025, .025, .2, 6); b.box('plain', 0xbfe0f0, 0, 1.5, -.46, .7, .7, .03); }},
  desk:{n:'Desk', w:2, d:1, h:.8, b:function(b){ b.box('plain', WOOD, 0, .74, -.1, 1.7, .06, .7); b.box('plain', WD, -.75, .36, -.1, .08, .72, .65); b.box('plain', WD, .55, .36, -.1, .45, .72, .65); b.box('plain', 0x222226, -.2, 1, -.25, .6, .4, .04); b.box('plain', 0x222226, -.2, .8, -.25, .1, .08, .1); }},
  lamp:{n:'Lamp', w:1, d:1, h:1.5, b:function(b){ b.cyl('plain', 0x555555, 0, .03, 0, .18, .2, .06, 10); b.cyl('plain', 0x777777, 0, .7, 0, .025, .025, 1.3, 6); b.cyl('plain', 0xfff0b8, 0, 1.45, 0, .15, .25, .32, 10); }},
  plant:{n:'House plant', w:1, d:1, h:1, b:function(b){ b.cyl('plain', 0xb8603a, 0, .2, 0, .22, .16, .4, 10); b.sph('plain', 0x3f9a3a, 0, .75, 0, .35, 1, 1.2, 1); b.sph('plain', 0x55b048, .15, 1, .05, .2); }},
  rug:{n:'Rug', w:2, d:2, h:0, b:function(b){ b.box('plain', 0xba0c2f, 0, .025, 0, 1.9, .02, 1.9); b.box('plain', 0xf0e0c0, 0, .03, 0, 1.5, .02, 1.5); b.box('plain', 0xa7b1b7, 0, .035, 0, 1, .02, 1); }},
  washer:{n:'Washer', w:1, d:1, h:.9, b:function(b){ b.box('plain', 0xf4f4f4, 0, .45, -.1, .8, .9, .75); b.cyl('plain', 0x8ab0d0, 0, .45, .28, .25, .25, .03, 12, 0); b.box('plain', 0xc0c4c8, 0, .82, .28, .7, .1, .02); }},
  piano:{n:'Piano', w:2, d:1, h:1.2, b:function(b){ b.box('plain', 0x3a2618, 0, .6, -.2, 1.6, 1.2, .5); b.box('plain', 0x3a2618, 0, .68, .14, 1.6, .1, .3); b.box('plain', 0xffffff, 0, .74, .16, 1.45, .02, .2); b.box('plain', 0x5a3a24, 0, .25, .5, .7, .06, .3); }},
  toybox:{n:'Toy box', w:1, d:1, h:.5, b:function(b){ b.box('plain', 0xf2c400, 0, .25, 0, .85, .5, .6); b.box('plain', 0xba0c2f, 0, .52, 0, .9, .06, .65); b.sph('plain', 0x3a8ae0, .15, .62, 0, .14); b.box('plain', 0x4aa04a, -.2, .62, .1, .2, .14, .2); }},
  stairs:{n:'Stairs', w:1, d:3, h:0, stairs:1, b:function(b){ for(var i = 0; i < 10; i++){ var hh = (i + 1)*.28; b.box('plain', i % 2 ? WOOD : 0xa87848, 0, hh/2, 1.5 - (i + .5)*.3, .96, hh, .3); } b.box('plain', WD, -.47, 1.9, 0, .05, 1, 3); b.box('plain', WD, .47, 1.9, 0, .05, 1, 3); }}
};
P.ITEM_ORDER = ['couch', 'armchair', 'tv', 'coffee', 'rug', 'table', 'chair', 'fridge', 'stove', 'sink', 'counter', 'bed', 'kidbed', 'dresser', 'shelf', 'desk', 'lamp', 'plant', 'toilet', 'tub', 'vanity', 'washer', 'piano', 'toybox', 'stairs'];
P.foot = function(it){ var d = P.ITEMS[it.t]; return (it.r & 1) ? [d.d, d.w] : [d.w, d.d]; };

P.blank = function(){ return {v:1, w:P.W, h:P.H, lv:[{f:{}, e:{}, it:[]}, {f:{}, e:{}, it:[]}], roof:0, roofCol:0, ext:0, int:[0, 0]}; };
// add a room: floor + walls around it (keeps doors/windows that are already on the outline)
P.room = function(plan, l, x0, y0, x1, y1, floor){
  var L = plan.lv[l], x, y;
  for(y = y0; y <= y1; y++) for(x = x0; x <= x1; x++) L.f[x + ',' + y] = floor;
  for(x = x0; x <= x1; x++){ if(!L.e[x + ',' + y0 + ',h']) L.e[x + ',' + y0 + ',h'] = 1; if(!L.e[x + ',' + (y1 + 1) + ',h']) L.e[x + ',' + (y1 + 1) + ',h'] = 1; }
  for(y = y0; y <= y1; y++){ if(!L.e[x0 + ',' + y + ',v']) L.e[x0 + ',' + y + ',v'] = 1; if(!L.e[(x1 + 1) + ',' + y + ',v']) L.e[(x1 + 1) + ',' + y + ',v'] = 1; }
};
P.starter = function(){
  var p = P.blank(), a = p.lv[0], b = p.lv[1];
  P.room(p, 0, 3, 2, 7, 4, 3); P.room(p, 0, 8, 2, 12, 4, 1); P.room(p, 0, 3, 5, 7, 9, 1); P.room(p, 0, 8, 5, 12, 9, 8);
  [['5,10,h', 2], ['8,2,v', 2], ['8,6,v', 2], ['8,7,v', 2], ['8,5,h', 2], ['7,5,h', 2], ['13,7,v', 2],
   ['3,10,h', 3], ['7,10,h', 3], ['9,10,h', 3], ['11,10,h', 3], ['3,7,v', 3], ['3,3,v', 3], ['5,2,h', 3], ['11,2,h', 3], ['13,3,v', 3], ['13,5,v', 3], ['13,8,v', 3]].forEach(function(e){ a.e[e[0]] = e[1]; });
  a.it = [{t:'rug', x:4, y:6, r:0}, {t:'couch', x:4, y:8, r:2}, {t:'tv', x:4, y:5, r:0}, {t:'armchair', x:3, y:6, r:1}, {t:'plant', x:7, y:9, r:0}, {t:'shelf', x:3, y:9, r:1},
          {t:'fridge', x:12, y:5, r:3}, {t:'stove', x:12, y:6, r:3}, {t:'sink', x:12, y:8, r:3}, {t:'counter', x:12, y:9, r:3}, {t:'table', x:9, y:8, r:0}, {t:'chair', x:9, y:9, r:2}, {t:'chair', x:10, y:9, r:2},
          {t:'bed', x:3, y:2, r:0}, {t:'dresser', x:6, y:2, r:0}, {t:'lamp', x:5, y:2, r:0}, {t:'stairs', x:9, y:3, r:3}, {t:'washer', x:12, y:2, r:0}];
  P.room(p, 1, 3, 2, 7, 5, 5); P.room(p, 1, 3, 6, 7, 9, 4); P.room(p, 1, 8, 2, 12, 4, 1); P.room(p, 1, 8, 5, 10, 9, 9); P.room(p, 1, 11, 5, 12, 9, 6);
  [['8,4,v', 2], ['5,6,h', 2], ['9,5,h', 2], ['12,5,h', 2], ['4,2,h', 3], ['6,2,h', 3], ['3,4,v', 3], ['3,7,v', 3], ['5,10,h', 3], ['9,10,h', 3], ['12,10,h', 3], ['13,7,v', 3], ['13,3,v', 3], ['11,2,h', 3]].forEach(function(e){ b.e[e[0]] = e[1]; });
  b.it = [{t:'kidbed', x:3, y:2, r:0}, {t:'desk', x:5, y:2, r:0}, {t:'dresser', x:7, y:5, r:3}, {t:'kidbed', x:3, y:8, r:1}, {t:'kidbed', x:6, y:8, r:1}, {t:'toybox', x:3, y:6, r:1}, {t:'shelf', x:7, y:6, r:3},
          {t:'tub', x:8, y:9, r:2}, {t:'toilet', x:10, y:7, r:3}, {t:'vanity', x:8, y:5, r:1}, {t:'couch', x:11, y:9, r:2}, {t:'toybox', x:12, y:6, r:3}, {t:'plant', x:12, y:2, r:0}];
  return p;
};
P.get = function(){ if(!P.cur){ var s = E.store.get('house', null); P.cur = s && s.lv ? s : P.starter(); } return P.cur; };
P.save = function(){ E.store.set('house', P.cur); };
P.stairCells = function(plan){ var s = {}; plan.lv[0].it.forEach(function(it){ if(it.t === 'stairs'){ var f = P.foot(it); for(var y = 0; y < f[1]; y++) for(var x = 0; x < f[0]; x++) s[(it.x + x) + ',' + (it.y + y)] = 1; } }); return s; };

// ---------- 3D ----------
// Builds the house centred on world (ox, oz). Front of the plan (bottom edge) faces +z.
P.build = function(plan, ox, oz){
  var T = THREE, LH = P.LH, g = [new G.GB().at(ox, 0, oz), new G.GB().at(ox, 0, oz)], gr = new G.GB().at(ox, 0, oz);
  var hw = plan.w/2, hh = plan.h/2, solids = [], plates = [], out = {items:{}, cells:[], solids:solids, plates:plates};
  var well = P.stairCells(plan), has2 = Object.keys(plan.lv[1].f).length > 0, ext = P.EXT[plan.ext] || P.EXT[0];
  function fl(l, x, y){ return !!plan.lv[l].f[x + ',' + y] || (l === 1 && has2 && well[x + ',' + y]); }
  function wx(x){ return ox + x - hw; } function wz(y){ return oz + y - hh; }
  var minx = 99, miny = 99, maxx = -1, maxy = -1, tl = has2 ? 1 : 0;
  for(var l = 0; l < 2; l++){
    var L = plan.lv[l], b = g[l], Y = l*LH, ic = (P.INT[plan.int[l]] || P.INT[0]).col, wp = P.WALLP[(plan.wp || [])[l] | 0] || P.WALLP[0], k, pr, x, y;
    for(k in L.f){
      pr = k.split(','); x = +pr[0]; y = +pr[1]; var F = P.FLOORS[L.f[k] - 1] || P.FLOORS[0];
      if(l === 1 && well[k]) continue;
      b.quad(F.mat, F.col, x - hw, y - hh, x + 1 - hw, y + 1 - hh, Y + .02, F.mat === 'wood' ? 3 : 2);
      if(l === 1){ b.box('wall', 0xf4f4f4, x + .5 - hw, Y - .04, y + .5 - hh, 1, .08, 1); plates.push({x0:wx(x), z0:wz(y), x1:wx(x + 1), z1:wz(y + 1), y:Y}); }
      else out.cells.push({x:wx(x + .5), z:wz(y + .5), cx:x, cy:y});
    }
    for(k in L.e){
      pr = k.split(','); x = +pr[0]; y = +pr[1]; var hz = pr[2] === 'h', t = L.e[k];
      var inA = hz ? fl(l, x, y - 1) : fl(l, x - 1, y), inB = fl(l, x, y);
      var segs = t === 1 ? [[0, 2.7]] : t === 2 ? [[2.1, 2.7]] : [[0, .9], [2.1, 2.7]];
      for(var s = 0; s < segs.length; s++){
        var y0 = Y + segs[s][0], y1 = Y + segs[s][1], cy = (y0 + y1)/2, sh = y1 - y0;
        for(var side = 0; side < 2; side++){
          var inn = side ? inB : inA, m = inn ? (wp.mat || 'wall') : ext.mat, c = inn ? ic : ext.col, o = side ? .04 : -.04, uw = inn ? (wp.mat ? wp.uvw : 0) : 2;
          if(hz) b.box(m, c, x + .5 - hw, cy, y - hh + o, 1.16, sh, .08, uw); else b.box(m, c, x - hw + o, cy, y + .5 - hh, .08, sh, 1.16, uw);
        }
      }
      if(t === 3){ if(hz){ b.box('glass', 0, x + .5 - hw, Y + 1.5, y - hh, 1, 1.2, .03); b.box('plain', 0xffffff, x + .5 - hw, Y + 1.5, y - hh, 1, .05, .2); b.box('plain', 0xffffff, x + .5 - hw, Y + .92, y - hh, 1.04, .05, .24); b.box('plain', 0xffffff, x + .5 - hw, Y + 1.5, y - hh, .05, 1.2, .2); }
                   else { b.box('glass', 0, x - hw, Y + 1.5, y + .5 - hh, .03, 1.2, 1); b.box('plain', 0xffffff, x - hw, Y + 1.5, y + .5 - hh, .2, .05, 1); b.box('plain', 0xffffff, x - hw, Y + .92, y + .5 - hh, .24, .05, 1.04); b.box('plain', 0xffffff, x - hw, Y + 1.5, y + .5 - hh, .2, 1.2, .05); } }
      if(t === 2){ var dc = (inA !== inB) ? 0xba0c2f : 0xffffff;
        if(hz){ b.box('plain', 0xffffff, x + .04 - hw, Y + 1.05, y - hh, .08, 2.1, .2); b.box('plain', 0xffffff, x + .96 - hw, Y + 1.05, y - hh, .08, 2.1, .2); if(inA !== inB){ b.box('plain', dc, x + .12 - hw, Y + 1.05, y - hh + (inB ? .45 : -.45), .06, 2.05, .9); if(l === 0) out.door = {x:wx(x + .5), z:wz(y) + (inB ? -1.2 : 1.2), ix:wx(x + .5), iz:wz(y) + (inB ? 1 : -1)}; } }
        else { b.box('plain', 0xffffff, x - hw, Y + 1.05, y + .04 - hh, .2, 2.1, .08); b.box('plain', 0xffffff, x - hw, Y + 1.05, y + .96 - hh, .2, 2.1, .08); if(inA !== inB){ b.box('plain', dc, x - hw + (inB ? .45 : -.45), Y + 1.05, y + .12 - hh, .9, 2.05, .06); if(l === 0 && !out.door) out.door = {x:wx(x) + (inB ? -1.2 : 1.2), z:wz(y + .5), ix:wx(x) + (inB ? 1 : -1), iz:wz(y + .5)}; } }
      } else {
        if(hz) solids.push({x0:wx(x), x1:wx(x + 1), z0:wz(y) - .1, z1:wz(y) + .1, y0:Y, y1:Y + 2.7, home:1});
        else solids.push({x0:wx(x) - .1, x1:wx(x) + .1, z0:wz(y), z1:wz(y + 1), y0:Y, y1:Y + 2.7, home:1});
      }
    }
    L.it.forEach(function(it){
      var d = P.ITEMS[it.t]; if(!d) return; var f = P.foot(it), cx = it.x + f[0]/2, cz = it.y + f[1]/2;
      b.at(ox + cx - hw, Y, oz + cz - hh, it.r*Math.PI/2); d.b(b); b.at(ox, 0, oz);
      var wxc = wx(cx), wzc = wz(cz);
      (out.items[it.t] = out.items[it.t] || []).push({x:wxc, y:Y, z:wzc, l:l, r:it.r, fw:f[0], fd:f[1]});
      if(d.stairs && l === 0){
        var X0 = wx(it.x), X1 = wx(it.x + f[0]), Z0 = wz(it.y), Z1 = wz(it.y + f[1]), rp = it.r === 0 ? {ax:'z', a:Z1, b:Z0} : it.r === 1 ? {ax:'x', a:X1, b:X0} : it.r === 2 ? {ax:'z', a:Z0, b:Z1} : {ax:'x', a:X0, b:X1};
        plates.push({x0:X0, z0:Z0, x1:X1, z1:Z1, y:LH, ramp:rp});
        if(rp.ax === 'z'){ solids.push({x0:X0 - .06, x1:X0 + .04, z0:Z0, z1:Z1, y0:0, y1:LH + 1, home:1}); solids.push({x0:X1 - .04, x1:X1 + .06, z0:Z0, z1:Z1, y0:0, y1:LH + 1, home:1}); }
        else { solids.push({x0:X0, x1:X1, z0:Z0 - .06, z1:Z0 + .04, y0:0, y1:LH + 1, home:1}); solids.push({x0:X0, x1:X1, z0:Z1 - .04, z1:Z1 + .06, y0:0, y1:LH + 1, home:1}); }
      } else if(d.h > 0){ solids.push({x0:wx(it.x) + .08, x1:wx(it.x + f[0]) - .08, z0:wz(it.y) + .08, z1:wz(it.y + f[1]) - .08, y0:Y, y1:Y + d.h, home:1, item:1}); }
    });
  }
  // roof and ceilings
  var rc = P.ROOFC[plan.roofCol] || P.ROOFC[0], cols = {}, key;
  for(key in plan.lv[0].f) cols[key] = 0;
  for(key in plan.lv[1].f) cols[key] = 1;
  if(has2) for(key in well) cols[key] = 1;
  for(key in cols){
    var q = key.split(','), cx2 = +q[0], cy2 = +q[1], top = cols[key];
    if(top === tl){ minx = Math.min(minx, cx2); maxx = Math.max(maxx, cx2); miny = Math.min(miny, cy2); maxy = Math.max(maxy, cy2); gr.box('wall', 0xf4f4f4, cx2 + .5 - hw, tl*LH + 2.73, cy2 + .5 - hh, 1, .06, 1); }
    else { gr.box(rc.mat, rc.col, cx2 + .5 - hw, 2.78, cy2 + .5 - hh, 1.14, .14, 1.14, 2); }
    if(!(well[key] && !has2)) plates.push({x0:wx(cx2), z0:wz(cy2), x1:wx(cx2 + 1), z1:wz(cy2 + 1), y:(top + 1)*LH, roof:1});
    if(top === 0 && has2) { /* single-storey wing under a flat roof */ }
  }
  out.empty = maxx < 0;
  if(!out.empty){
    var rx = (minx + maxx + 1)/2 - hw, rz = (miny + maxy + 1)/2 - hh, sx = maxx - minx + 1.8, sz = maxy - miny + 1.8, ry = tl*LH + 2.7, style = P.ROOFS[plan.roof] || 'gable';
    if(style === 'gable'){ var along = sx >= sz ? 'x' : 'z', span = Math.min(sx, sz); gr.prism(rc.mat, rc.col, rx, ry, rz, sx, Math.min(2.6, span*.32), sz, along, 2); out.roofTop = ry + Math.min(2.6, span*.32); }
    else if(style === 'hip'){ gr.pyr(rc.mat, rc.col, rx, ry, rz, sx, Math.min(2.8, Math.min(sx, sz)*.34), sz, 2); out.roofTop = ry + 2; }
    else { gr.box(rc.mat, rc.col, rx, ry + .12, rz, sx - .6, .24, sz - .6, 2); gr.box('plain', 0xf4f4f4, rx, ry + .3, rz, sx - .5, .12, sz - .5); out.roofTop = ry + .4; }
    out.bbox = {x0:wx(minx), z0:wz(miny), x1:wx(maxx + 1), z1:wz(maxy + 1)};
  }
  if(!out.door){ out.door = {x:ox, z:oz + hh + 1, ix:ox, iz:oz}; if(out.cells.length){ out.door.ix = out.cells[0].x; out.door.iz = out.cells[0].z; } }
  out.l1 = g[0].build(); out.l2 = g[1].build(); out.roof = gr.build(); out.has2 = has2; out.ox = ox; out.oz = oz; out.plan = plan;
  // free floor cells on the ground floor (not under furniture) for family wandering and for placing problems
  var blocked = {}; plan.lv[0].it.forEach(function(it){ var d = P.ITEMS[it.t]; if(d.h > 0 || d.stairs){ var f = P.foot(it); for(var yy = 0; yy < f[1]; yy++) for(var xx = 0; xx < f[0]; xx++) blocked[(it.x + xx) + ',' + (it.y + yy)] = 1; } });
  out.free = out.cells.filter(function(c){ return !blocked[c.cx + ',' + c.cy]; }); out.blocked = blocked;
  // the same for upstairs, and where each staircase starts and ends, so the family can use the whole house
  var blocked2 = {}; plan.lv[1].it.forEach(function(it){ var d = P.ITEMS[it.t]; if(d && d.h > 0){ var f = P.foot(it); for(var yy = 0; yy < f[1]; yy++) for(var xx = 0; xx < f[0]; xx++) blocked2[(it.x + xx) + ',' + (it.y + yy)] = 1; } });
  out.blocked2 = blocked2; out.free2 = []; out.stairs = [];
  if(has2){
    for(var k2 in plan.lv[1].f){ if(well[k2] || blocked2[k2]) continue; var q2 = k2.split(','); out.free2.push({x:wx(+q2[0] + .5), z:wz(+q2[1] + .5), cx:+q2[0], cy:+q2[1], l:1}); }
    plan.lv[0].it.forEach(function(it){ if(it.t !== 'stairs') return;
      var bot, top, bs, ts;   // bottom / top cells just off the stairs, and the stair cells they touch
      if(it.r === 0){ bot = [it.x, it.y + 3]; bs = [it.x, it.y + 2]; top = [it.x, it.y - 1]; ts = [it.x, it.y]; }
      else if(it.r === 2){ bot = [it.x, it.y - 1]; bs = [it.x, it.y]; top = [it.x, it.y + 3]; ts = [it.x, it.y + 2]; }
      else if(it.r === 1){ bot = [it.x + 3, it.y]; bs = [it.x + 2, it.y]; top = [it.x - 1, it.y]; ts = [it.x, it.y]; }
      else { bot = [it.x - 1, it.y]; bs = [it.x, it.y]; top = [it.x + 3, it.y]; ts = [it.x + 2, it.y]; }
      function wall(e, a, b){ var k3 = a[0] !== b[0] ? Math.max(a[0], b[0]) + ',' + a[1] + ',v' : a[0] + ',' + Math.max(a[1], b[1]) + ',h', t = e[k3]; return t === 1 || t === 3; }
      var tk = top[0] + ',' + top[1], bk = bot[0] + ',' + bot[1];
      if(!plan.lv[1].f[tk] || well[tk] || blocked2[tk] || blocked[bk] || wall(plan.lv[0].e, bot, bs) || wall(plan.lv[1].e, top, ts)) return;
      out.stairs.push({bot:bot, top:top});
    });
  }
  return out;
};
// which storeys have a floor at this world spot: returns -1 (outside), or bit mask
P.insideAt = function(home, x, z){
  if(!home || home.empty) return 0; var cx = Math.floor(x - home.ox + home.plan.w/2), cy = Math.floor(z - home.oz + home.plan.h/2), k = cx + ',' + cy;
  return (home.plan.lv[0].f[k] ? 1 : 0) | (home.plan.lv[1].f[k] ? 2 : 0);
};
// breadth-first path through the whole house: the ground floor and the yard cells around the plan (l 0), upstairs (l 1), joined by the stairs.
// from / to: {x, z, l}. Returns world points {x, z, l}, or null.
P.path3 = function(home, from, to){
  var M = P.MARGIN, plan = home.plan, W = plan.w + M*2, H = plan.h + M*2, N = W*H, f1 = plan.lv[1].f, well = P.stairCells(plan);
  function cell(p){ return (p.l ? N : 0) + E.clamp(Math.floor(p.z - home.oz + plan.h/2) + M, 0, H - 1)*W + E.clamp(Math.floor(p.x - home.ox + plan.w/2) + M, 0, W - 1); }
  function id(l, c){ return (l ? N : 0) + (c[1] + M)*W + c[0] + M; }
  var a = cell(from), goal = cell(to), prev = new Int16Array(N*2).fill(-1), q = [a], qi = 0, link = {}; prev[a] = a;
  (home.stairs || []).forEach(function(s){ var b = id(0, s.bot), t = id(1, s.top); (link[b] = link[b] || []).push(t); (link[t] = link[t] || []).push(b); });
  function open(l, x, y, nx, ny){
    var px = x - M, py = y - M, qx = nx - M, qy = ny - M, k = nx !== x ? Math.max(px, qx) + ',' + py + ',v' : px + ',' + Math.max(py, qy) + ',h', t = plan.lv[l].e[k], qk = qx + ',' + qy;
    if(t === 1 || t === 3) return false;
    if(l) return !!f1[qk] && !well[qk] && !home.blocked2[qk];
    return !home.blocked[qk];
  }
  while(qi < q.length){
    var c = q[qi++]; if(c === goal) break; var l = c >= N ? 1 : 0, r = c - l*N, x = r % W, y = (r - x)/W;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nx = x + d[0], ny = y + d[1]; if(nx < 0 || ny < 0 || nx >= W || ny >= H) return; var n = l*N + ny*W + nx; if(prev[n] >= 0) return; if(!open(l, x, y, nx, ny)) return; prev[n] = c; q.push(n); });
    (link[c] || []).forEach(function(n){ if(prev[n] < 0){ prev[n] = c; q.push(n); } });
  }
  if(prev[goal] < 0) return null;
  var pts = [], c2 = goal; while(c2 !== prev[c2]){ var l2 = c2 >= N ? 1 : 0, r2 = c2 - l2*N, x2 = r2 % W, y2 = (r2 - x2)/W; pts.unshift({x:home.ox + x2 - M - plan.w/2 + .5, z:home.oz + y2 - M - plan.h/2 + .5, l:l2}); c2 = prev[c2]; }
  return pts;
};
// breadth-first path on the ground floor (and the yard cells around the plan). Returns world points.
P.path = function(home, ax, az, bx, bz){
  var M = P.MARGIN, plan = home.plan, W = plan.w + M*2, H = plan.h + M*2, L = plan.lv[0], e = L.e, blk = home.blocked;
  function cell(x, z){ return [E.clamp(Math.floor(x - home.ox + plan.w/2) + M, 0, W - 1), E.clamp(Math.floor(z - home.oz + plan.h/2) + M, 0, H - 1)]; }
  var a = cell(ax, az), b = cell(bx, bz), prev = new Int16Array(W*H).fill(-1), q = [a[1]*W + a[0]], qi = 0, goal = b[1]*W + b[0]; prev[q[0]] = q[0];
  function open(x, y, nx, ny){
    var px = x - M, py = y - M, qx = nx - M, qy = ny - M, k;
    if(nx !== x) k = Math.max(px, qx) + ',' + py + ',v'; else k = px + ',' + Math.max(py, qy) + ',h';
    var t = e[k]; if(t === 1 || t === 3) return false; if(blk[qx + ',' + qy]) return false; return true;
  }
  while(qi < q.length){
    var c = q[qi++]; if(c === goal) break; var x = c % W, y = (c - x)/W;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nx = x + d[0], ny = y + d[1]; if(nx < 0 || ny < 0 || nx >= W || ny >= H) return; var n = ny*W + nx; if(prev[n] >= 0) return; if(!open(x, y, nx, ny)) return; prev[n] = c; q.push(n); });
  }
  if(prev[goal] < 0) return null;
  var pts = [], c2 = goal; while(c2 !== prev[c2]){ var x2 = c2 % W, y2 = (c2 - x2)/W; pts.unshift({x:home.ox + x2 - M - plan.w/2 + .5, z:home.oz + y2 - M - plan.h/2 + .5}); c2 = prev[c2]; }
  return pts;
};
})();
