// Erica: Hometown Hero - towns: tile maps, the building catalogue, the four starting towns, and the 3D town built from a map.
// The towns are made up, in the spirit of small northwest Ohio farm villages; no real layouts or businesses.
(function(){
'use strict';
var E = window.E, G = E.gfx, TW = E.towns = {};
var C = TW.CELL = 8;
// tiles
TW.TILES = [{n:'Lawn', css:'#58b030'}, {n:'Road', css:'#44464c'}, {n:'Corn field', css:'#8a9a3a'}, {n:'Water', css:'#22a8b0'}, {n:'Sidewalk', css:'#c8c4be'}, {n:'Railroad', css:'#7a6a5a'}, {n:'Dirt', css:'#b08a58'}];
var HOUSE_COLS = [0xffffff, 0xf3e6c4, 0xa8c8e8, 0xb5cfa8, 0xf5dc7a, 0xd8d8dc, 0xe8b8a8, 0xc8d8f0];
var BRICKS = [0xffffff, 0xe8c8a8, 0xd0d0d0, 0xf0e0b0, 0xc8a890];
var AWN = [0xba0c2f, 0x2f7a4a, 0x2f5a9a, 0xd89a20, 0x7a3f9a];
var WIN = 0x3f5f80, WHITE = 0xf6f6f6, ROOF = 0xffffff;
// a window: dark glass in a white frame (the frame is a slightly bigger, thinner box behind the glass)
function win(b, x, y, z, w, h, side){
  if(b.fit && w >= .7 && h >= .7 && G.model('rest', 'u_win') && G.model('rest', 'u_glass') && G.model('rest', 'u_shopwin')){   // the smooth frame from models/rest.js: casing, glazing bars and a sill
    var ry = side ? (x < 0 ? -Math.PI/2 : Math.PI/2) : 0, big = w > 2;
    b.fit('rest', 'u_glass', null, x, y, z, w, h, 'bplain', ry); b.fit('rest', big ? 'u_shopwin' : 'u_win', null, x, y, z, w, h, 'plain', ry); return; }
  if(side){ b.box('bplain', WIN, x, y, z, .1, h, w); b.box('plain', WHITE, x, y - .03, z, .06, h + .26, w + .2); } else { b.box('bplain', WIN, x, y, z, w, h, .1); b.box('plain', WHITE, x, y - .03, z, w + .2, h + .26, .06); } }
// a front door (panels, casing, knob), a garage door and a porch post from models/rest.js; each returns false when the model is missing
function shadeC(c, f){ return (Math.round(((c >> 16) & 255)*f) << 16) | (Math.round(((c >> 8) & 255)*f) << 8) | Math.round((c & 255)*f); }
function door(b, col, x, y, z, w, h){ if(b.fit && b.fit('rest', 'u_door', {c:col, c2:shadeC(col, .8)}, x, y, z, w, h, 'bplain', 0)) return b; return b.box('bplain', col, x, y, z, w, h, .08); }
function gdoor(b, col, x, y, z, w, h, t){ if(b.fit && b.fit('rest', 'u_garage', {c:col, c2:shadeC(col, .82)}, x, y, z, w, h, 'bplain', 0)) return b; return b.box('bplain', col, x, y, z, w, h, t); }
function post(b, col, x, y, z, w, h){ if(b.fit && b.fit('rest', 'u_post', {c:col}, x, y, z, null, h, 'bplain', 0, w/.22)) return b; return b.box('bplain', col, x, y, z, w, h, w); }
var SHING = {mat:'shingles', col:ROOF, uvw:2};
function roof(b, x0, z0, x1, z1, y, along, slope, wall, o){ o = o || SHING; return E.arch.roofBox(b, x0, z0, x1, z1, y, {along:along, slope:slope, mat:o.mat, col:o.col, uvw:o.uvw, wall:wall, ov:o.ov, shape:o.shape}); }
function found(b, cx, cz, sx, sz){ b.box('kblock', 0xffffff, cx, .2, cz, sx + .1, .4, sz + .1, 1.6); }
// brick fronts for Main Street: Keystone's brick patterns, plus two tints of the painted brick picture
var FRONTS = [['kbrick', 0xffffff, 1.2], ['kbrickTan', 0xffffff, 1.2], ['kbrickWhite', 0xffffff, 1.2], ['brick', 0xf0e0b0, 2.4], ['kbrick', 0xd8c8c0, 1.2]];
function winrow(b, n, x0, x1, y, z, w, h){ for(var i = 0; i < n; i++) win(b, x0 + (x1 - x0)*(n === 1 ? .5 : i/(n - 1)), y, z, w, h); }
// smooth props from models/town.js (made in Blender); when the file is missing each one is built from the boxes that follow
function mdl(b, name, x, z, mat, cols, s){ return !!(b.bl && b.bl('town', name, cols, x, 0, z, s === undefined ? 1 : s, undefined, undefined, mat)); }
TW.mdl = mdl;
function mdl2(b, name, x, z, mat, cols, s, y){ return !!(b.bl && b.bl('rest', name, cols, x, y || 0, z, s === undefined ? 1 : s, undefined, undefined, mat)); }   // the same, from models/rest.js
function lamp(b, x, z){ if(mdl(b, 'lamp', x, z)) return; b.cyl('plain', 0x2a2a2e, x, 1.8, z, .07, .11, 3.6, 6); b.sph('plain', 0xfff0b0, x, 3.75, z, .24); b.box('plain', 0x2a2a2e, x + .35, 3, z, .7, .05, .05); b.sph('plain', 0xe85a9a, x + .65, 2.72, z, .26, 1, .7, 1); b.sph('plain', 0x4aa040, x + .65, 2.6, z, .2, 1, .6, 1); }
function bush(b, x, z, s){ if(mdl(b, 'bush', x, z, 'plain', null, s)) return; b.sph('plain', 0x3f9a34, x, .4*s, z, .7*s, 1, .7, 1); }
// catalogue. Local space: footprint centred on 0,0; front faces +z. solids: [x0,z0,x1,z1,top,(bottom)]
// which sign a Main Street shop gets (an index into E.arch.SIGNS), mixed so that a street does not repeat
TW.shopSign = function(c){ return [0, 1, 2, 3, 4, 5, 6, 7, 11][(Math.floor(c/3)*4 + c) % 9]; };
var B = TW.B = {
  home:{n:"Erica's house", fw:3, fd:3, h:6, cat:'Homes', unique:1, build:function(){}, solids:[]},
  farmhouse:{n:'Farmhouse', fw:2, fd:2, h:9, cat:'Homes', thumb:'farmhouse', build:function(b, c){
    var col = HOUSE_COLS[c % HOUSE_COLS.length];
    b.box('siding', col, 0, 3, -1.5, 8, 6, 7, 2); roof(b, -4, -5, 4, 2, 6, 'x', .62, ['siding', col, 2]); found(b, 0, -1.5, 8, 7);
    b.box('brick', 0xffffff, 2.8, 7.6, -2.5, .8, 2.6, .8, 2); mdl2(b, 'chimcap', 2.8, -2.5, 'bplain', null, 1, 8.9);
    b.box('bplain', 0xd8d4cc, 0, .2, 3.4, 8, .4, 2.8); b.prism('shingles', ROOF, 0, 3.05, 2.5, 8.8, .9, 5.4, 'x', 2); b.box('bplain', WHITE, 0, 2.97, 4.6, 8.4, .2, .26);   // a porch roof that leans on the wall and sits on a beam over the posts (it was a loose flat board)
    [-3.7, -1.3, 1.3, 3.7].forEach(function(x){ post(b, WHITE, x, 1.75, 4.6, .22, 2.7); });
    door(b, 0xba0c2f, 0, 1.45, 2.03, 1, 2.1); winrow(b, 2, -2.6, 2.6, 1.7, 2.03, 1.1, 1.3); winrow(b, 3, -2.6, 2.6, 4.6, 2.03, 1, 1.2);
    win(b, -4.03, 1.7, -1.5, 1.2, 1.3, 1); win(b, 4.03, 1.7, -1.5, 1.2, 1.3, 1); win(b, -4.03, 4.6, -1.5, 1.2, 1.2, 1); win(b, 4.03, 4.6, -1.5, 1.2, 1.2, 1);
    bush(b, -3, 5.6, 1); bush(b, 3, 5.6, 1);
  }, use:[[0, 2.6, 'knock', 1.3]], solids:[[-4, -5, 4, 2, 6], [-4.2, 2, 4.2, 4.8, .4]]},
  ranch:{n:'Ranch house', fw:2, fd:2, h:5, cat:'Homes', thumb:'ranch', build:function(b, c){
    var col = HOUSE_COLS[(c + 3) % HOUSE_COLS.length];
    b.box('siding', col, -1.5, 1.6, -1, 9, 3.2, 7, 2); roof(b, -6, -4.5, 3, 2.5, 3.2, 'x', .46, ['siding', col, 2]); found(b, -1.5, -1, 9, 7);
    b.box('siding', col, 4.6, 1.5, .2, 4.4, 3, 6.4, 2); roof(b, 2.4, -3, 6.8, 3.4, 3, 'z', .56, ['siding', col, 2], {mat:'shingles', col:ROOF, uvw:2, ov:.4});
    gdoor(b, WHITE, 4.6, 1.2, 3.43, 3.4, 2.3, .08); door(b, 0xba0c2f, -.5, 1.1, 2.53, 1, 2.1);
    winrow(b, 2, -4.4, -2.2, 1.7, 2.53, 1.4, 1.2); win(b, 1.3, 1.7, 2.53, 1.1, 1.2); win(b, -6.03, 1.7, -1, 1.2, 1.2, 1);
    b.box('bplain', 0xc8c4be, 4.6, .03, 5.6, 3.6, .06, 4.2); bush(b, -3.3, 3.3, .9); bush(b, 1.6, 3.3, .8);
  }, use:[[-.5, 3.1, 'knock', 1.3], [4.6, 4, 'garageN', 1.6]], solids:[[-6, -4.5, 3, 2.5, 3.2], [2.4, -3, 6.8, 3.4, 3]]},
  shop:{n:'Main Street shop', fw:1, fd:2, h:8.6, cat:'Main Street', thumb:'shop', build:function(b, c){
    var bc = FRONTS[c % FRONTS.length], ac = AWN[(c*3 + 1) % AWN.length];
    b.box('sidewalk', 0xffffff, 0, .06, 0, 8, .12, 16, 4);
    // brick front, flat roof behind a parapet with a stone cap and a cornice, a sign board over the awning
    b.box(bc[0], bc[1], 0, 4.3, -1.6, 7.8, 8.6, 12, bc[2]); b.box('bplain', 0xe8dcc0, 0, 8.7, -1.6, 8, .22, 12.2); b.box('bplain', 0x4a4a50, 0, 8.02, -1.6, 7.3, .1, 11.5);
    b.box('bplain', 0xe8dcc0, 0, 7.75, 4.5, 8, .3, .26); b.box('bplain', 0xd8ccb0, 0, 7.45, 4.46, 7.8, .16, .16);
    b.box('bplain', 0xe8dcc0, 0, 3.6, 4.44, 7.8, .3, .1); E.arch.sign(b, TW.shopSign(c), 0, 4.25, 4.52, 4.6, .78);
    win(b, -2.1, 1.7, 4.43, 2.6, 2.2); win(b, 2.1, 1.7, 4.43, 2.6, 2.2); door(b, 0xba0c2f, 0, 1.25, 4.43, 1.1, 2.3);
    winrow(b, 3, -2.4, 2.4, 5.8, 4.43, 1.2, 1.9);
    if(!mdl2(b, 'awning6', 0, 5.2, 'bplain', {c:ac, white:WHITE}, 1, 3.04)) for(var i = 0; i < 6; i++) b.box('bplain', i % 2 ? WHITE : ac, -3.25 + i*1.3, 3.1 - .0, 5.2, 1.3, .12, 1.5).box('bplain', i % 2 ? WHITE : ac, -3.25 + i*1.3, 2.85, 5.95, 1.3, .4, .06);
    lamp(b, 3.4, 7.2); if(!mdl(b, 'planter', -3, 5.2)){ b.cyl('plain', 0x7a7a80, -3, .35, 5.2, .35, .28, .5, 8); b.sph('plain', 0xe04040, -3, .75, 5.2, .36, 1, .7, 1); }
    // something on the sidewalk out front: a bench, a mailbox or a fire hydrant, and an ice cream cart by the ice cream shop
    var sp = Math.floor(c/3) % 3, px = -1.3, pz = 7.1;
    if(mdl(b, ['bench', 'mailbox', 'hydrant'][sp], px, pz, sp ? 'plain' : 'bplain')){ }
    else if(sp === 0){ b.box('bplain', 0x9a6a3c, px, .5, pz, 1.9, .08, .5); b.box('bplain', 0x9a6a3c, px, .85, pz + .26, 1.9, .5, .07); b.box('bplain', 0x3a3a40, px - .8, .25, pz, .08, .5, .5); b.box('bplain', 0x3a3a40, px + .8, .25, pz, .08, .5, .5); }
    else if(sp === 1){ b.box('plain', 0x2f5aa8, px, .85, pz, .6, .8, .55); b.cylx('plain', 0x2f5aa8, px, 1.25, pz, .275, .6, 10); b.box('plain', 0x2a2a2e, px - .22, .22, pz, .07, .45, .07); b.box('plain', 0x2a2a2e, px + .22, .22, pz, .07, .45, .07); b.box('plain', 0xf4f4f4, px, 1.05, pz - .285, .4, .12, .02); }
    else { b.cyl('plain', 0xd02a2a, px, .35, pz, .17, .2, .7, 10); b.sph('plain', 0xd02a2a, px, .72, pz, .18); b.cylx('plain', 0xd02a2a, px, .45, pz, .08, .56, 8); b.cyl('plain', 0xb0b0b0, px, .84, pz, .06, .06, .1, 6); }
    if(TW.shopSign(c) === 7 && !mdl(b, 'icecream', 1.4, 6.9)){ b.box('plain', 0xfdf6e3, 1.4, .75, 6.9, 1.3, .8, .8); b.cyl('plain', 0x3a3a40, 1, .22, 7.3, .22, .22, .08, 10).cyl('plain', 0x3a3a40, 1.8, .22, 7.3, .22, .22, .08, 10); b.cyl('plain', 0xb0b0b0, 1.4, 1.6, 6.9, .03, .03, 1, 6); b.cyl('plain', 0xff8ab0, 1.4, 2.15, 6.9, .1, .9, .3, 10); b.sph('plain', 0xffd0e0, .95, 1.25, 6.9, .14); b.sph('plain', 0xc89060, 1.3, 1.25, 6.9, .14); }
  }, use:function(c){ var u = [[0, 5, 'shop', 1.3], [-3, 5.2, 'planter', 1.1], [3.4, 7.2, 'lamp', 1], [-1.3, 7.1, ['bench', 'mailbox', 'hydrant'][Math.floor(c/3) % 3], 1.2]]; if(TW.shopSign(c) === 7) u.push([1.4, 6.9, 'icecream', 1.3]); return u; }, solids:[[-3.9, -7.6, 3.9, 4.4, 8.3]]},
  diner:{n:'Diner', fw:2, fd:2, h:4.6, cat:'Main Street', thumb:'diner', build:function(b){
    b.box('sidewalk', 0xffffff, 0, .06, 0, 16, .12, 16, 4);
    b.box('bplain', 0xd8dce0, 0, 1.9, -1, 13, 3.8, 8); b.box('bplain', 0xba0c2f, 0, .7, -1, 13.1, .5, 8.1); b.box('bplain', 0xba0c2f, 0, 3.3, -1, 13.1, .35, 8.1);
    b.cylx('bplain', 0xc8ccd0, 0, 3.8, -1, 1.6, 13, 10); b.box('bplain', 0xba0c2f, 0, 4.9, -1, 9, .5, 2.4);
    for(var i = 0; i < 5; i++) win(b, -5 + i*2.1, 2.1, 3.03, 1.7, 1.3);
    door(b, 0xba0c2f, 5, 1.3, 3.03, 1.1, 2.3);
    if(!mdl2(b, 'awning9', 0, 3.8, 'bplain', {c:0xba0c2f, white:WHITE}, 1, 2.94)) for(i = 0; i < 9; i++) b.box('bplain', i % 2 ? WHITE : 0xba0c2f, -5.6 + i*1.4, 3, 3.8, 1.4, .12, 1.6);
    b.box('bplain', 0xc8c4be, 5, .25, 4.2, 2.2, .3, 2); bush(b, -5, 4, .9); bush(b, 0, 4, .9);
  }, use:[[5, 4, 'diner', 1.4]], solids:[[-6.5, -5, 6.5, 3, 4.4]]},
  church:{n:'Church', fw:2, fd:3, h:17, cat:'Town', thumb:'church', build:function(b){
    b.box('siding', 0xffffff, 0, 3.2, -2, 9, 6.4, 16, 2); roof(b, -4.5, -10, 4.5, 6, 6.4, 'z', .78, ['siding', 0xffffff, 2]); found(b, 0, -2, 9, 16);
    [[0, 9.24, 0], [0, 5.56, Math.PI], [1.84, 7.4, Math.PI/2], [-1.84, 7.4, -Math.PI/2]].forEach(function(q){ for(var li = 0; li < 4; li++) b.box('bplain', 0x8a9098, q[0], 9.4 + li*.34, q[1], 1.5, .1, .1, 0, q[2]); });
    b.box('siding', 0xffffff, 0, 5.5, 7.4, 3.6, 11, 3.6, 2); b.box('bplain', WHITE, 0, 11.2, 7.4, 4.1, .4, 4.1); b.pyr('shingles', ROOF, 0, 11.4, 7.4, 3.8, 5, 3.8, 2);
    b.box('plain', 0xf2c400, 0, 17.1, 7.4, .14, 1.5, .14); b.box('plain', 0xf2c400, 0, 17.3, 7.4, .9, .14, .14);
    door(b, 0xba0c2f, 0, 1.4, 9.23, 1.6, 2.8); b.box('bplain', 0x8a9aa8, 0, 8.4, 9.23, 1.2, 1.8, .08);
    for(var i = 0; i < 4; i++){ win(b, -4.53, 3, -8 + i*3.6, 1.1, 2.6, 1); win(b, 4.53, 3, -8 + i*3.6, 1.1, 2.6, 1); }
    b.box('bplain', 0xc8c4be, 0, .15, 10.2, 3, .3, 1.8); bush(b, -3.2, 6.6, 1); bush(b, 3.2, 6.6, 1);
  }, use:[[0, 10, 'bell', 1.5]], solids:[[-4.5, -10, 4.5, 6, 6.4], [-1.8, 5.6, 1.8, 9.2, 11.4]]},
  school:{n:'School', fw:4, fd:3, h:9.5, cat:'Town', thumb:'school', build:function(b){
    b.box('kbrick', 0xffffff, 0, 4.2, -3, 28, 8.4, 13, 1.2); b.box('bplain', 0xe8dcc0, 0, 8.5, -3, 28.3, .22, 13.3); b.box('bplain', 0x4a4a50, 0, 8.05, -3, 27.5, .1, 12.5); b.box('bplain', 0xe8dcc0, 0, 4.1, -3, 28.1, .25, 13.1);
    b.box('kbrick', 0xffffff, 0, 4.6, 4.3, 8, 9.2, 2.2, 1.2); b.prism('bplain', 0xe8dcc0, 0, 9.2, 4.3, 8.4, 1.6, 2.6, 'x'); E.arch.sign(b, 8, 0, 4.75, 5.46, 4.4, .8);
    door(b, 0x7a5230, 0, 1.6, 5.43, 2.4, 2.8); b.box('bplain', 0x8a9aa8, 0, 3.6, 5.43, 3, 1, .08); winrow(b, 3, -2.4, 2.4, 6.4, 5.43, 1.5, 1.8);
    for(var i = 0; i < 4; i++){ [-1, 1].forEach(function(s){ win(b, s*(5.6 + i*2.4), 2.2, 3.53, 1.7, 1.9); win(b, s*(5.6 + i*2.4), 5.8, 3.53, 1.7, 1.9); }); }
    b.box('bplain', 0xc8c4be, 0, .15, 7.4, 6, .3, 4); b.box('bplain', 0xc8c4be, 0, .03, 10.4, 3, .06, 3);
    if(!mdl(b, 'flagpole', 9, 8.5, 'plain', null, 2)){ b.cyl('plain', 0xd0d0d0, 9, 5, 8.5, .08, .1, 10, 6); b.sph('plain', 0xf2c400, 9, 10.1, 8.5, .18); b.box('plain', 0xba0c2f, 9.9, 9, 8.5, 1.7, 1.1, .05); b.box('plain', 0xffffff, 9.9, 9, 8.52, 1.7, .25, .05); b.box('plain', 0x2f4a8a, 9.4, 9.3, 8.54, .7, .5, .05); }
    bush(b, -5, 4.6, 1.1); bush(b, 5, 4.6, 1.1); bush(b, -10, 4.4, 1); bush(b, 10, 4.4, 1);
  }, use:[[0, 6.2, 'schoolbell', 1.6], [9, 8.5, 'flag', 1.3]], solids:[[-14, -9.5, 14, 3.5, 8.3], [-4, 3.5, 4, 5.4, 9.2]]},
  college:{n:'College hall', fw:4, fd:3, h:19, cat:'Town', thumb:'college', build:function(b){
    b.box('brick', 0xf0d8c0, -2, 4, -3, 22, 8, 11, 2.4); roof(b, -13, -8.5, 9, 2.5, 8, 'x', .52, ['brick', 0xf0d8c0, 2.4]);
    b.box('brick', 0xf0d8c0, 9, 7, 2, 5, 14, 5, 2.4); b.box('bplain', 0xe8dcc0, 9, 14.2, 2, 5.5, .5, 5.5);
    [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(function(p){ b.box('brick', 0xf0d8c0, 9 + p[0], 15.6, 2 + p[1], .8, 2.4, .8, 2.4); });
    b.sph('plain', 0xd8a030, 9, 15.5, 2, .8, 1, 1.1, 1); b.pyr('shingles', ROOF, 9, 16.8, 2, 5.6, 3, 5.6, 2);
    door(b, 0x7a5230, 9, 1.5, 4.53, 1.8, 2.8); win(b, 9, 6, 4.53, 1.3, 2.2); win(b, 9, 10, 4.53, 1.3, 2.2);
    for(var i = 0; i < 6; i++){ win(b, -11 + i*3, 2.2, 2.53, 1.4, 2); win(b, -11 + i*3, 5.8, 2.53, 1.4, 2); }
    b.box('bplain', 0xc8c4be, 9, .15, 6, 4, .3, 3); bush(b, -8, 3.6, 1.1); bush(b, 0, 3.6, 1.1); bush(b, 4.5, 3.6, 1);
  }, use:[[9, 5.3, 'library', 1.5]], solids:[[-13, -8.5, 9, 2.5, 8], [6.5, -.5, 11.5, 4.5, 14.4]]},
  firestation:{n:'Fire station', fw:2, fd:2, h:7, cat:'Town', thumb:'firestation', build:function(b){
    b.box('kbrick', 0xffffff, 0, 2.6, -1, 13, 5.2, 11, 1.2); roof(b, -6.5, -6.5, 6.5, 4.5, 5.2, 'z', .4, ['kbrick', 0xffffff, 1.2]);
    gdoor(b, 0xc8281e, 1.6, 2, 4.53, 6, 4, .1); b.box('bplain', WIN, 1.6, 2.6, 4.56 + (G.model('rest', 'u_garage') ? .02 : 0), 5.4, .9, .08); winrow(b, 2, -5, -3.2, 2.2, 4.53, 1.1, 1.5);
    b.box('bplain', 0xe8dcc0, 0, 6.4, -1, 1.6, 1.4, 1.6); b.pyr('shingles', ROOF, 0, 7.1, -1, 2, .9, 2);
    b.box('bplain', 0xc8c4be, 1.6, .03, 6.2, 6.4, .06, 3.4); bush(b, -4.4, 5.4, 1);
  }, use:[[1.6, 5.3, 'siren', 2]], solids:[[-6.5, -6.5, 6.5, 4.5, 5.2]]},
  elevator:{n:'Grain elevator', fw:3, fd:3, h:25, cat:'Farm', thumb:'elevator', build:function(b){
    var gc = 0xb4b8be, gd = 0x9a9ea6;
    b.box('bplain', gc, -5, 10.5, -4, 7, 21, 7); b.box('bplain', gd, -5, 23, -4, 4.4, 4, 4.4); b.prism('bplain', 0x7a7e86, -5, 25, -4, 5, 1.2, 5, 'x');
    b.box('bplain', gc, -5, 3.5, 4, 9, 7, 9); b.prism('bplain', 0x7a7e86, -5, 7, 4, 9.6, 1.8, 9.6, 'z'); b.box('bplain', 0x6a6e76, -5, 2.2, 8.53, 3.6, 4.4, .1);
    [[4, -5], [4, 1.5], [9, -1.8]].forEach(function(p){ b.cyl('bplain', 0xc4c8ce, p[0], 7, p[1], 3, 3, 14, 12); b.cyl('bplain', 0xa8acb4, p[0], 15, p[1], .4, 3.1, 2, 12); });
    b.box('bplain', 0x8a8e96, 0, 19, -4.4, 12, .5, .5); b.box('bplain', 0x8a8e96, 4, 17.6, -4.6, .4, 3.4, .4);
    [0, 1, 2, 3].forEach(function(i){ win(b, -5, 8 + i*3.6, -.47, .9, 1.1); });
  }, solids:[[-8.5, -7.5, -1.5, -.5, 21], [-7.2, -6.2, -2.8, -1.8, 25], [-9.5, -.5, -.5, 8.5, 7], [1, -8, 7, -2, 16], [1, -1.5, 7, 4.5, 16], [6, -4.8, 12, 1.2, 16]], use:[[-5, 9.3, 'elevator', 1.8]], top:[-5, 25, -4]},
  watertower:{n:'Water tower', fw:1, fd:1, h:22, cat:'Town', thumb:'watertower', build:function(b){
    if(mdl2(b, 'watertower', 0, 0, 'bplain', null, 3)){ bush(b, -3, 3, .9); bush(b, 3, -3, .9); return; }
    [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]].forEach(function(p){ b.cyl('bplain', 0x9aa0a8, p[0], 8, p[1], .22, .28, 16, 6); });
    [5, 10].forEach(function(y){ b.box('bplain', 0x8a9098, 0, y, -2.4, 5, .16, .16); b.box('bplain', 0x8a9098, 0, y, 2.4, 5, .16, .16); b.box('bplain', 0x8a9098, -2.4, y, 0, .16, .16, 5); b.box('bplain', 0x8a9098, 2.4, y, 0, .16, .16, 5); });
    b.cyl('bplain', 0x9aa0a8, 0, 8, 0, .35, .35, 16, 8); b.cyl('bplain', 0xe8ecf0, 0, 18, 0, 3.4, 3.2, 4.4, 14); b.cyl('bplain', 0xd0d6dc, 0, 15.6, 0, 3.2, 1, .8, 14);
    b.cyl('bplain', 0xb8c0c8, 0, 20.8, 0, .4, 3.5, 1.3, 14); b.cyl('bplain', 0x8a9098, 0, 16.1, 0, 3.8, 3.8, .12, 14); b.cyl('plain', 0xba0c2f, 0, 21.6, 0, .1, .1, .5, 6);
    bush(b, -3, 3, .9); bush(b, 3, -3, .9);
  }, use:[[0, 0, 'tower', 2.2]], solids:[[-.5, -.5, .5, .5, 16], [-3.3, -3.3, 3.3, 3.3, 20.4, 15.6]], top:[0, 21.4, 0]},
  barn:{n:'Barn and silo', fw:3, fd:2, h:10, cat:'Farm', thumb:'barn', build:function(b){
    b.box('barn', 0xffffff, -3, 3, -1, 13, 6, 11, 2.5); roof(b, -9.5, -6.5, 3.5, 4.5, 6, 'z', .56, ['barn', 0xffffff, 2.5], {mat:'kseam', col:0x8a9098, uvw:1.8});
    b.box('bplain', WHITE, -3, 2.1, 4.55, 4.6, 4.2, .08); b.box('barn', 0xffffff, -4.15, 2.1, 4.6, 2, 3.8, .06, 2.5); b.box('barn', 0xffffff, -1.85, 2.1, 4.6, 2, 3.8, .06, 2.5);
    b.box('bplain', WHITE, -3, 7.2, 4.55, 1.6, 1.6, .08); win(b, 1.6, 1.8, 4.55, 1, 1); win(b, -7.6, 1.8, 4.55, 1, 1);
    if(!mdl2(b, 'silo', 8, -2, 'bplain', null, 2)){ b.cyl('bplain', 0xc8c4bc, 8, 5.5, -2, 2.4, 2.4, 11, 12); b.sph('bplain', 0xa8acb4, 8, 11, -2, 2.4, 1, .7, 1); }
    bush(b, 2.6, 5.2, 1); bush(b, -9, 5, 1);
  }, use:[[-3, 5.4, 'barn', 1.8], [8, 1, 'silo', 1.6]], solids:[[-9.5, -6.5, 3.5, 4.5, 6], [5.6, -4.4, 10.4, .4, 12]], top:[8, 12.7, -2]},
  shelter:{n:'Park shelter', fw:2, fd:2, h:5, cat:'Park', thumb:'shelter', build:function(b){
    b.box('sidewalk', 0xffffff, 0, .06, 0, 12, .12, 9, 4);
    [[-5, -3.5], [5, -3.5], [-5, 3.5], [5, 3.5], [0, -3.5], [0, 3.5]].forEach(function(p){ b.box('bplain', 0xb8b0a4, p[0], .5, p[1], .7, 1, .7); post(b, 0x9a6a3c, p[0], 2, p[1], .3, 2.4); });
    [-3.5, 3.5].forEach(function(z){ b.box('bplain', 0x8a5c32, 0, 3.1, z, 10.6, .24, .26); }); [-5, 0, 5].forEach(function(x){ b.box('bplain', 0x8a5c32, x, 3.1, 0, .22, .2, 7.2); });   // beams the roof rests on
    b.prism('bplain', 0x5a6068, 0, 3.2, 0, 12.6, 1.9, 9.6, 'x');
    [-2.6, 2.6].forEach(function(x){ if(mdl(b, 'picnic', x, 0, 'bplain')) return; b.box('bplain', 0x9a6a3c, x, .8, 0, 2.2, .1, .9); b.box('bplain', 0x9a6a3c, x, .45, .8, 2.2, .08, .35); b.box('bplain', 0x9a6a3c, x, .45, -.8, 2.2, .08, .35); b.box('bplain', 0x7a5230, x - .8, .4, 0, .1, .8, 1.6); b.box('bplain', 0x7a5230, x + .8, .4, 0, .1, .8, 1.6); });
  }, use:[[-2.6, .8, 'picnic', 1.2], [2.6, .8, 'picnic', 1.2]], solids:[[-3.7, -.5, -1.5, .5, .85], [1.5, -.5, 3.7, .5, .85]]},
  playground:{n:'Playground', fw:2, fd:2, h:3, cat:'Park', build:function(b){
    b.box('bplain', 0xe0c890, 0, .04, 0, 13, .08, 13);
    if(!mdl(b, 'swingset', 0, 0)){ b.box('plain', 0x3a6ab0, -3.5, 1.5, -3, .15, 3, .15, 0, 0); b.box('plain', 0x3a6ab0, .5, 1.5, -3, .15, 3, .15); b.box('plain', 0x3a6ab0, -1.5, 3, -3, 4.3, .15, .15);
    [-2.5, -.5].forEach(function(x){ b.box('plain', 0x555555, x - .25, 1.85, -3, .03, 2.3, .03); b.box('plain', 0x555555, x + .25, 1.85, -3, .03, 2.3, .03); b.box('plain', 0xba0c2f, x, .7, -3, .6, .06, .25); }); }
    if(!mdl(b, 'slide', 0, 0)){ b.box('plain', 0xf2c400, 3.5, 1, 2.6, 1.6, 2, 1.6); b.pyr('plain', 0xba0c2f, 3.5, 2.6, 2.6, 2, 1, 2); var g = new THREE.BoxGeometry(1, .1, 3.6); g.rotateX(.5); g.translate(3.5, 1, .2); b.push(g, 'plain', 0x3a8ae0); }
    if(!mdl(b, 'spinner', 0, 0)){ b.cyl('plain', 0xd03030, -3, .3, 3, 1.5, 1.5, .12, 12); b.cyl('plain', 0x888888, -3, .35, 3, .08, .08, .7, 6); }
  }, use:[[-2.5, -3, 'swing', 1], [-.5, -3, 'swing', 1], [3.5, .2, 'slide', 1.6], [-3, 3, 'spinner', 1.9]], solids:[[2.7, 1.8, 4.3, 3.4, 2]]},
  ballfield:{n:'Ball field', fw:4, fd:4, h:4, cat:'Park', build:function(b){
    var g = new THREE.CircleGeometry(15, 4, 0, Math.PI/2); g.rotateX(-Math.PI/2); g.rotateY(Math.PI*.75); g.translate(0, .04, 12); b.push(g, 'bplain', 0xb98a55);
    b.cyl('bplain', 0xb98a55, 0, .05, 3.5, 1.4, 1.4, .06, 12);
    [[0, 12], [-8.4, 3.6], [8.4, 3.6], [0, -4.8]].forEach(function(p){ if(mdl2(b, 'base', p[0], p[1])) return; b.box('plain', WHITE, p[0], .1, p[1], .6, .08, .6); });
    if(!mdl2(b, 'backstop', 0, 14.6, 'bplain')){ b.box('bplain', 0x6a7078, 0, 1.8, 14.6, 8, 3.6, .1); b.box('bplain', 0x6a7078, -4.6, 1.8, 13.2, .1, 3.6, 3, 0, -.5); b.box('bplain', 0x6a7078, 4.6, 1.8, 13.2, .1, 3.6, 3, 0, .5); }
    [-9, 9].forEach(function(x){ if(mdl(b, 'ballbench', x, 11, 'bplain')) return; b.box('bplain', 0x9a6a3c, x, .5, 11, 4, .1, .7); b.box('bplain', 0x7a5230, x - 1.6, .25, 11, .1, .5, .6); b.box('bplain', 0x7a5230, x + 1.6, .25, 11, .1, .5, .6); });
  }, use:[[0, 12, 'bat', 1.3], [-9, 11, 'bench', 1.5], [9, 11, 'bench', 1.5], [0, 3.5, 'pitch', 1.3]], solids:[[-4, 14.4, 4, 14.8, 3.6]]},
  garden:{n:'Flower garden', fw:1, fd:1, h:1, cat:'Park', build:function(b){
    var bed = mdl2(b, 'gardenbed', 0, 0, 'bplain'); if(!bed) b.box('bplain', 0x6a4424, 0, .1, 0, 6, .2, 6); var cs = [0xff6a9a, 0xffd23a, 0xba0c2f, 0xffffff, 0x9a6ae0];
    for(var i = 0; i < 16; i++){ var x = -2.25 + (i % 4)*1.5, z = -2.25 + Math.floor(i/4)*1.5; if(mdl(b, 'flower', x, z, 'plain', {c:cs[(i*7) % 5]})) continue; b.cyl('plain', 0x3a9a3a, x, .45, z, .04, .05, .5, 5); b.sph('plain', cs[(i*7) % 5], x, .8, z, .26); }
    if(!bed) [[-3, 0, .12, 6], [3, 0, .12, 6], [0, -3, 6, .12], [0, 3, 6, .12]].forEach(function(f){ b.box('bplain', WHITE, f[0], .45, f[1], f[2], .12, f[3]); });
  }, use:[[0, 0, 'flowers', 3.4]], solids:[]},
  tree:{n:'Tree', fw:1, fd:1, h:6, cat:'Park', build:function(b, c){ G.tree(b, 0, 0, .9 + (c % 4)*.12, 0); }, use:[[0, 0, 'tree', 1.3]], solids:[[-.3, -.3, .3, .3, 5]]},
  pine:{n:'Pine tree', fw:1, fd:1, h:6, cat:'Park', build:function(b, c){ G.tree(b, 0, 0, 1 + (c % 3)*.15, 1); }, use:[[0, 0, 'pine', 1.3]], solids:[[-.3, -.3, .3, .3, 5]]},
  dock:{n:'Swimming dock', fw:1, fd:1, h:1, cat:'Park', water:1, build:function(b){ if(mdl2(b, 'dock', 0, 0, 'bplain', null, 2)) return; b.box('bplain', 0xa87848, 0, .15, 0, 4, .2, 8); [[-1.8, -3.6], [1.8, -3.6], [-1.8, 3.6], [1.8, 3.6]].forEach(function(p){ b.cyl('bplain', 0x7a5230, p[0], -.2, p[1], .15, .15, 1.2, 6); }); b.box('plain', 0xc0c4c8, 1.6, .7, -3.6, .06, 1, .06); b.box('plain', 0xc0c4c8, 1, .7, -3.6, .06, 1, .06); }, use:[[0, -2.5, 'dock', 2]], solids:[[-2, -4, 2, 4, .25, -1]]}
};
TW.ORDER = ['farmhouse', 'ranch', 'shop', 'diner', 'school', 'church', 'college', 'firestation', 'watertower', 'elevator', 'barn', 'shelter', 'playground', 'ballfield', 'garden', 'dock', 'tree', 'pine', 'home'];
TW.foot = function(b){ var d = B[b.t]; return (b.r & 1) ? [d.fd, d.fw] : [d.fw, d.fd]; };
TW.occ = function(t){ var o = new Int16Array(t.w*t.h); t.blds.forEach(function(b, i){ var f = TW.foot(b); for(var y = 0; y < f[1]; y++) for(var x = 0; x < f[0]; x++){ var cx = b.x + x, cy = b.y + y; if(cx >= 0 && cy >= 0 && cx < t.w && cy < t.h) o[cy*t.w + cx] = i + 1; } }); return o; };
TW.canPut = function(t, type, x, y, r, occ){
  var d = B[type], f = (r & 1) ? [d.fd, d.fw] : [d.fw, d.fd]; occ = occ || TW.occ(t);
  if(x < 0 || y < 0 || x + f[0] > t.w || y + f[1] > t.h) return false;
  for(var yy = 0; yy < f[1]; yy++) for(var xx = 0; xx < f[0]; xx++){ var i = (y + yy)*t.w + x + xx, tl = t.tiles[i]; if(occ[i]) return false; if(d.water ? tl !== 3 : (tl === 1 || tl === 3 || tl === 5)) return false; }
  return true;
};
function put(t, type, x, y, r, c){ if(!TW.canPut(t, type, x, y, r || 0)) return false; var d = B[type], f = ((r || 0) & 1) ? [d.fd, d.fw] : [d.fw, d.fd]; if(!d.water) for(var yy = 0; yy < f[1]; yy++) for(var xx = 0; xx < f[0]; xx++){ var i = (y + yy)*t.w + x + xx; if(t.tiles[i] === 2 || t.tiles[i] === 6) t.tiles[i] = 0; } t.blds.push({t:type, x:x, y:y, r:r || 0, c:c === undefined ? (x*7 + y*13) % 8 : c}); return true; }
TW.put = put;
function rect(t, code, x0, y0, x1, y1){ for(var y = Math.max(0, y0); y <= Math.min(t.h - 1, y1); y++) for(var x = Math.max(0, x0); x <= Math.min(t.w - 1, x1); x++) t.tiles[y*t.w + x] = code; }
function mk(id, name, w, h){ var t = {id:id, name:name, w:w, h:h, tiles:new Uint8Array(w*h), blds:[]}; t.tiles.fill(2); return t; }
function tile(t, x, y){ return x < 0 || y < 0 || x >= t.w || y >= t.h ? -1 : t.tiles[y*t.w + x]; }
TW.tile = tile;
// fill free lawn next to streets with houses, then scatter trees
function autoHouses(t, x0, y0, x1, y1, rnd, skip, treeP){
  for(var y = y0; y <= y1 - 1; y++) for(var x = x0; x <= x1 - 1; x++){
    if(rnd() < skip) continue; var occ = TW.occ(t), ok = true, i, j;
    for(j = 0; j < 2 && ok; j++) for(i = 0; i < 2; i++) if(tile(t, x + i, y + j) !== 0 || occ[(y + j)*t.w + x + i]) ok = false;
    if(!ok) continue;
    var r = -1; if(tile(t, x, y + 2) === 1 && tile(t, x + 1, y + 2) === 1) r = 0; else if(tile(t, x, y - 1) === 1 && tile(t, x + 1, y - 1) === 1) r = 2; else if(tile(t, x + 2, y) === 1 && tile(t, x + 2, y + 1) === 1) r = 1; else if(tile(t, x - 1, y) === 1 && tile(t, x - 1, y + 1) === 1) r = 3;
    if(r < 0) continue; put(t, rnd() < .55 ? 'farmhouse' : 'ranch', x, y, r, Math.floor(rnd()*8));
  }
  var oc = TW.occ(t);
  for(y = y0; y <= y1; y++) for(x = x0; x <= x1; x++) if(tile(t, x, y) === 0 && !oc[y*t.w + x] && rnd() < (treeP || .22)) t.blds.push({t:rnd() < .8 ? 'tree' : 'pine', x:x, y:y, r:0, c:Math.floor(rnd()*8)});
}
function farm(t, x, y, rnd){ rect(t, 0, x, y, x + 5, y + 5); put(t, 'barn', x, y + 1, 0); put(t, 'farmhouse', x + 3, y + 3, 0, Math.floor(rnd()*8)); t.blds.push({t:'tree', x:x + 5, y:y, r:0, c:2}); t.blds.push({t:'tree', x:x, y:y + 4, r:0, c:1}); }
function shops(t, x, y0, y1, r){ for(var y = y0; y <= y1; y++) put(t, 'shop', x, y, r, y*3 + x); }
var GEN = {
  arlington:function(){
    var t = mk('arlington', 'Arlington', 44, 40), rnd = E.rng(11);
    rect(t, 0, 8, 6, 35, 33); rect(t, 5, 0, 8, 43, 8);
    rect(t, 1, 22, 0, 22, 39); rect(t, 1, 0, 18, 43, 18); rect(t, 1, 8, 12, 35, 12); rect(t, 1, 8, 24, 35, 24); rect(t, 1, 8, 30, 35, 30); rect(t, 1, 14, 12, 14, 30); rect(t, 1, 30, 12, 30, 30);
    rect(t, 4, 20, 13, 21, 17); rect(t, 4, 23, 13, 24, 17);
    put(t, 'elevator', 24, 9, 3); shops(t, 20, 13, 17, 1); shops(t, 23, 13, 15, 3); put(t, 'diner', 23, 16, 3);
    put(t, 'watertower', 27, 14, 0); put(t, 'firestation', 23, 19, 2); put(t, 'school', 31, 19, 3); put(t, 'ballfield', 31, 25, 0); put(t, 'playground', 34, 22, 0);
    put(t, 'church', 15, 19, 3); put(t, 'home', 16, 27, 0); put(t, 'shelter', 26, 26, 0); put(t, 'garden', 28, 26, 0); put(t, 'garden', 25, 28, 0);
    farm(t, 2, 20, rnd); farm(t, 37, 26, rnd);
    autoHouses(t, 8, 6, 35, 33, rnd, .25, .2); return t;
  },
  mtcory:function(){
    var t = mk('mtcory', 'Mt. Cory', 36, 32), rnd = E.rng(23);
    rect(t, 0, 9, 8, 26, 25);
    rect(t, 1, 18, 0, 18, 31); rect(t, 1, 0, 16, 35, 16); rect(t, 1, 9, 11, 26, 11); rect(t, 1, 9, 22, 26, 22); rect(t, 1, 12, 11, 12, 22); rect(t, 1, 24, 11, 24, 22);
    rect(t, 4, 16, 12, 17, 15); rect(t, 4, 19, 12, 20, 15);
    shops(t, 16, 13, 15, 1); shops(t, 19, 14, 15, 3); put(t, 'church', 19, 17, 3); put(t, 'church', 13, 12, 1); put(t, 'watertower', 21, 12, 0);
    put(t, 'home', 13, 19, 0); put(t, 'playground', 22, 19, 0); put(t, 'shelter', 20, 20, 0); put(t, 'garden', 16, 20, 0); put(t, 'firestation', 14, 17, 2);
    farm(t, 2, 4, rnd); farm(t, 29, 20, rnd); farm(t, 28, 3, rnd);
    autoHouses(t, 9, 8, 26, 25, rnd, .55, .3); return t;
  },
  rawson:function(){
    var t = mk('rawson', 'Rawson', 50, 36), rnd = E.rng(37);
    rect(t, 0, 28, 8, 45, 27); rect(t, 5, 47, 0, 47, 35);
    rect(t, 1, 36, 0, 36, 35); rect(t, 1, 0, 18, 49, 18); rect(t, 1, 28, 12, 45, 12); rect(t, 1, 28, 24, 45, 24); rect(t, 1, 30, 12, 30, 24); rect(t, 1, 42, 12, 42, 24);
    rect(t, 4, 34, 13, 35, 17); rect(t, 4, 37, 13, 38, 17);
    shops(t, 34, 14, 17, 1); shops(t, 37, 15, 17, 3); put(t, 'diner', 37, 13, 3); put(t, 'elevator', 43, 13, 1); put(t, 'watertower', 40, 14, 0);
    put(t, 'home', 31, 21, 0); put(t, 'church', 31, 13, 1); put(t, 'ballfield', 38, 19, 0); put(t, 'shelter', 43, 19, 0); put(t, 'playground', 43, 21, 0); put(t, 'garden', 35, 20, 0); put(t, 'garden', 35, 22, 0);
    // the school out in the country, between the two villages
    rect(t, 0, 5, 11, 18, 17); put(t, 'school', 7, 14, 0); put(t, 'ballfield', 13, 13, 0); put(t, 'playground', 5, 12, 0); rect(t, 4, 9, 17, 10, 17);
    farm(t, 20, 20, rnd); farm(t, 2, 22, rnd); farm(t, 20, 3, rnd);
    autoHouses(t, 28, 8, 45, 27, rnd, .3, .22); autoHouses(t, 5, 11, 18, 13, rnd, 2, .2); return t;
  },
  bluffton:function(){
    var t = mk('bluffton', 'Bluffton', 60, 52), rnd = E.rng(51), x;
    rect(t, 0, 10, 6, 49, 46); rect(t, 5, 0, 4, 59, 4);
    for(x = 0; x < 60; x++){ var cy = 25 + Math.round(1.6*Math.sin(x/5)); rect(t, 3, x, cy, x, cy + 1); if(x > 9 && x < 50){ rect(t, 0, x, cy - 1, x, cy - 1); rect(t, 0, x, cy + 2, x, cy + 2); } }
    rect(t, 3, 40, 41, 47, 45);
    rect(t, 1, 30, 0, 30, 51); rect(t, 1, 0, 22, 59, 22); [10, 16, 29, 34, 40].forEach(function(y){ rect(t, 1, 10, y, 49, y); }); [16, 23, 37, 44].forEach(function(x2){ rect(t, 1, x2, 10, x2, 22); rect(t, 1, x2, 29, x2, 34); });
    rect(t, 1, 23, 22, 23, 29); rect(t, 1, 37, 22, 37, 29); rect(t, 1, 16, 34, 16, 40); rect(t, 1, 37, 34, 37, 40);
    rect(t, 4, 28, 11, 29, 21); rect(t, 4, 31, 11, 32, 21);
    shops(t, 28, 11, 15, 1); shops(t, 28, 17, 21, 1); shops(t, 31, 11, 13, 3); put(t, 'diner', 31, 14, 3); shops(t, 31, 17, 20, 3);
    put(t, 'elevator', 32, 5, 3); put(t, 'watertower', 35, 12, 0); put(t, 'firestation', 34, 20, 0); put(t, 'school', 38, 17, 0); put(t, 'church', 24, 17, 0); put(t, 'church', 45, 11, 1);
    // college campus
    rect(t, 4, 17, 14, 22, 14); put(t, 'college', 11, 7, 0); put(t, 'college', 17, 11, 0); put(t, 'college', 11, 12, 1); put(t, 'garden', 21, 12, 0); put(t, 'pine', 15, 8, 0); put(t, 'pine', 21, 8, 0); put(t, 'tree', 20, 9, 0);
    // big park and the quarry
    put(t, 'ballfield', 11, 41, 0); put(t, 'ballfield', 17, 41, 0); put(t, 'playground', 22, 41, 0); put(t, 'shelter', 25, 42, 0); put(t, 'garden', 22, 44, 0); put(t, 'garden', 24, 44, 0); put(t, 'garden', 26, 44, 0); put(t, 'garden', 28, 43, 0);
    put(t, 'shelter', 38, 42, 1); put(t, 'dock', 40, 42, 1); put(t, 'dock', 44, 41, 0); put(t, 'playground', 38, 44, 0);
    put(t, 'home', 18, 31, 0);
    farm(t, 2, 8, rnd); farm(t, 52, 30, rnd); farm(t, 2, 36, rnd); farm(t, 52, 9, rnd);
    autoHouses(t, 10, 6, 49, 46, rnd, .3, .2); return t;
  },
  custom:function(){
    var t = mk('custom', 'My Town', 40, 36); rect(t, 0, 12, 10, 27, 25); rect(t, 1, 20, 0, 20, 35); rect(t, 1, 0, 18, 39, 18); put(t, 'home', 16, 15, 0);
    t.blds.push({t:'tree', x:14, y:12, r:0, c:1}); t.blds.push({t:'tree', x:25, y:23, r:0, c:3}); return t;
  }
};
TW.IDS = ['arlington', 'mtcory', 'rawson', 'bluffton', 'custom'];
TW.INFO = {
  arlington:'A small village with a Main Street, a school, a grain elevator by the railroad tracks and farm fields all around.',
  mtcory:'A tiny quiet village: a few streets, churches, big yards, and cornfields at the edge of every street.',
  rawson:'A small farm village with a park, and the Cory-Rawson school out in the country to the west.',
  bluffton:'The big one: a brick downtown, a college campus, a creek, a swimming quarry and a big park.',
  custom:'An empty piece of farmland with one crossroads. Build whatever you like!'
};
// save / load
TW.pack = function(t){ return {n:t.name, w:t.w, h:t.h, t:Array.prototype.join.call(t.tiles, ''), b:t.blds.map(function(b){ return [b.t, b.x, b.y, b.r, b.c]; })}; };
TW.unpack = function(id, s){ var t = {id:id, name:s.n, w:s.w, h:s.h, tiles:new Uint8Array(s.w*s.h), blds:[]}; for(var i = 0; i < t.tiles.length; i++) t.tiles[i] = +s.t.charAt(i) || 0; s.b.forEach(function(b){ if(B[b[0]]) t.blds.push({t:b[0], x:b[1], y:b[2], r:b[3], c:b[4] || 0}); }); return t; };
var cache = {};
TW.get = function(id){ if(cache[id]) return cache[id]; var s = E.store.get('town-' + id, null), t = null; if(s && s.t && s.t.length === s.w*s.h){ try{ t = TW.unpack(id, s); }catch(e){ t = null; } } if(!t) t = GEN[id](); if(!t.blds.some(function(b){ return b.t === 'home'; })) TW.ensureHome(t); cache[id] = t; return t; };
TW.fresh = function(id){ return GEN[id](); };
TW.save = function(t){ cache[t.id] = t; E.store.set('town-' + t.id, TW.pack(t)); };
TW.reset = function(id){ delete cache[id]; E.store.del('town-' + id); return TW.get(id); };
TW.name = function(id){ return TW.get(id).name; };
TW.ensureHome = function(t){ // every town needs Erica's house somewhere
  for(var y = 1; y < t.h - 4; y++) for(var x = 1; x < t.w - 4; x++) if(put(t, 'home', x, y, 0)) return;
  t.blds = t.blds.filter(function(b){ return !(b.x < 4 && b.y < 4); }); rect(t, 0, 1, 1, 3, 3); put(t, 'home', 1, 1, 0);
};
// local (x,z) of a building -> world
TW.toWorld = function(t, b, lx, lz){ var f = TW.foot(b), cx = (b.x + f[0]/2 - t.w/2)*C, cz = (b.y + f[1]/2 - t.h/2)*C, a = b.r*Math.PI/2, c = Math.cos(a), s = Math.sin(a); return {x:cx + lx*c + lz*s, z:cz - lx*s + lz*c}; };

// ---------- 3D town ----------
TW.build = function(t){
  var b = new G.GB(), hw = t.w/2, hh = t.h/2, x, y, solids = [], anchors = {}, W = t.w, H = t.h, til = t.tiles;
  function tl(x2, y2){ return x2 < 0 || y2 < 0 || x2 >= W || y2 >= H ? -1 : til[y2*W + x2]; }
  var MATS = ['grass', 'road', 'field', 'water', 'sidewalk', 'bplain', 'bplain'], UVW = [6, 6, 8, 12, 4, 0, 0], COL = [0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff, 0x8a8078, 0xb08a58];
  for(y = 0; y < H; y++){
    // merge runs of the same tile along x to keep the vertex count down
    x = 0; while(x < W){ var c = til[y*W + x], x1 = x; while(x1 + 1 < W && til[y*W + x1 + 1] === c) x1++;
      b.quad(MATS[c], COL[c], (x - hw)*C, (y - hh)*C, (x1 + 1 - hw)*C, (y + 1 - hh)*C, c === 3 ? -.18 : 0, UVW[c]); x = x1 + 1; }
  }
  // the fields go on to the horizon
  var X0 = -hw*C, X1 = hw*C, Z0 = -hh*C, Z1 = hh*C, F = 1400;
  b.quad('field', 0xffffff, -F, -F, F, Z0, -.02, 8); b.quad('field', 0xffffff, -F, Z1, F, F, -.02, 8); b.quad('field', 0xffffff, -F, Z0, X0, Z1, -.02, 8); b.quad('field', 0xffffff, X1, Z0, F, Z1, -.02, 8);
  for(y = 0; y < H; y++) for(x = 0; x < W; x++){
    var c2 = til[y*W + x], wx = (x + .5 - hw)*C, wz = (y + .5 - hh)*C;
    if(c2 === 1){ var ew = tl(x - 1, y) === 1 || tl(x + 1, y) === 1, ns = tl(x, y - 1) === 1 || tl(x, y + 1) === 1;
      if(ew && !ns){ b.quad('plain', 0xf2d040, wx - 3, wz - .1, wx - .6, wz + .1, .025); b.quad('plain', 0xf2d040, wx + .6, wz - .1, wx + 3, wz + .1, .025); }
      else if(ns && !ew){ b.quad('plain', 0xf2d040, wx - .1, wz - 3, wx + .1, wz - .6, .025); b.quad('plain', 0xf2d040, wx - .1, wz + .6, wx + .1, wz + 3, .025); }
      // crossing signals where a road meets the tracks
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ if(tl(x + d[0], y + d[1]) === 5){ var px = wx + d[0]*3 + d[1]*3.4, pz = wz + d[1]*3 + d[0]*3.4; b.at(px, 0, pz, d[0] ? Math.PI/2 : 0); var smooth = mdl(b, 'crossing', 0, 0); b.at(0, 0, 0, 0); if(!smooth){ b.cyl('plain', 0xb0b4b8, px, 1.6, pz, .08, .1, 3.2, 6); b.box('plain', 0xf6f6f6, px, 3, pz, 1.5, .2, .06, 0, .8); b.box('plain', 0xf6f6f6, px, 3, pz, 1.5, .2, .06, 0, -.8); b.sph('plain', 0xd02020, px - .3, 2.2, pz, .16); b.sph('plain', 0xd02020, px + .3, 2.2, pz, .16); } solids.push({x0:px - .2, x1:px + .2, z0:pz - .2, z1:pz + .2, y0:0, y1:3.2}); } });
    } else if(c2 === 5){ var hz = tl(x - 1, y) === 5 || tl(x + 1, y) === 5 || !(tl(x, y - 1) === 5 || tl(x, y + 1) === 5);
      if(hz){ b.box('plain', 0x6a6e76, wx, .12, wz - .75, C, .1, .1); b.box('plain', 0x6a6e76, wx, .12, wz + .75, C, .1, .1); for(var i = 0; i < 5; i++) b.box('plain', 0x5a4028, wx - 3.2 + i*1.6, .05, wz, .3, .08, 2.4); }
      else { b.box('plain', 0x6a6e76, wx - .75, .12, wz, .1, .1, C); b.box('plain', 0x6a6e76, wx + .75, .12, wz, .1, .1, C); for(i = 0; i < 5; i++) b.box('plain', 0x5a4028, wx, .05, wz - 3.2 + i*1.6, 2.4, .08, .3); }
    } else if(c2 === 3){ // a darker bank where water meets land
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var n = tl(x + d[0], y + d[1]); if(n !== 3 && n !== -1){ if(d[0]) b.box('bplain', 0x7a6a50, wx + d[0]*3.9, -.2, wz, .25, .45, C); else b.box('bplain', 0x7a6a50, wx, -.2, wz + d[1]*3.9, C, .45, .25); } });
    }
  }
  var home = null, things = [];
  t.blds.forEach(function(bd){
    var d = B[bd.t], f = TW.foot(bd), cx = (bd.x + f[0]/2 - hw)*C, cz = (bd.y + f[1]/2 - hh)*C, a = bd.r*Math.PI/2, cs = Math.cos(a), sn = Math.sin(a);
    function w(lx, lz){ return {x:cx + lx*cs + lz*sn, z:cz - lx*sn + lz*cs}; }
    if(bd.t === 'home'){ home = {x:cx, z:cz, b:bd}; return; }
    b.at(cx, 0, cz, a); d.build(b, bd.c || 0);
    var us = typeof d.use === 'function' ? d.use(bd.c || 0) : d.use; if(us) us.forEach(function(u){ var p = w(u[0], u[1]); things.push({x:p.x, z:p.z, y:0, k:u[2], r:u[3], yaw:a, c:bd.c || 0, t:bd.t, cx:cx, cz:cz}); });
    d.solids.forEach(function(s){ var p = w(s[0], s[1]), q = w(s[2], s[3]); solids.push({x0:Math.min(p.x, q.x), x1:Math.max(p.x, q.x), z0:Math.min(p.z, q.z), z1:Math.max(p.z, q.z), y0:s[5] || 0, y1:s[4]}); });
    if(bd.t === 'tree' || bd.t === 'pine') return;
    var fr = w(0, d.fd*C/2 + 1.6), tp = d.top ? w(d.top[0], d.top[2]) : w(0, 0);
    (anchors[bd.t] = anchors[bd.t] || []).push({front:fr, top:{x:tp.x, y:d.top ? d.top[1] : (d.solids[0] ? d.solids[0][4] : 0), z:tp.z}, cx:cx, cz:cz, r:bd.r, h:d.h, dir:{x:sn, z:cs}});
  });
  b.at(0, 0, 0, 0);
  return {group:b.build(), solids:solids, anchors:anchors, home:home, things:things};
};
})();
