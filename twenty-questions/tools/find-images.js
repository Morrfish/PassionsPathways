#!/usr/bin/env node
/*
 * Finds a picture for every character and writes data/images.js.
 *   node tools/find-images.js            (all categories, keeps links already found)
 *   node tools/find-images.js --fresh    (look everything up again)
 * Pokémon art comes from the PokeAPI sprite collection on GitHub; everything
 * else from the category's Fandom wiki. To fix a wrong picture, put the
 * character in tools/image-overrides.json:
 *   { "pixar": { "Bo Peep": "https://...", "Slinky Dog": "Page title on the wiki" },
 *     "marvel": { "Hawkeye": "wp:Hawkeye (Clint Barton)" } }      (wp: = a Wikipedia article)
 * The game links to the pictures; it does not copy them.
 */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var dir = path.join(__dirname, '..');
vm.runInThisContext(fs.readFileSync(path.join(dir, 'js/engine.js'), 'utf8'));
fs.readdirSync(path.join(dir, 'data')).filter(function (f) { return /\.js$/.test(f) && f !== 'images.js'; })
  .forEach(function (f) { vm.runInThisContext(fs.readFileSync(path.join(dir, 'data', f), 'utf8')); });

var WIKI = {
  skylanders: 'skylanders', disney: 'disney', pixar: 'pixar',
  marvel: 'marvel', 'marvel-villains': 'marvel', dc: 'dc', 'dc-villains': 'dc',
  'harry-potter': 'harrypotter', 'star-wars': 'starwars'
};
var outFile = path.join(dir, 'data/images.js');
var overridesFile = path.join(__dirname, 'image-overrides.json');
var overrides = fs.existsSync(overridesFile) ? JSON.parse(fs.readFileSync(overridesFile, 'utf8')) : {};
var old = {};
if (fs.existsSync(outFile) && process.argv.indexOf('--fresh') < 0) {
  var ctx = { TQ: { images: {} } };
  vm.runInNewContext(fs.readFileSync(outFile, 'utf8'), ctx);
  old = ctx.TQ.images;
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function getJSON(url) {
  for (var i = 0; i < 7; i++) {
    try {
      var res = await fetch(url, { headers: { 'User-Agent': 'MindReader20Q/1.0 (school game)' } });
      if (res.ok) return await res.json();
    } catch (e) { /* retry */ }
    await sleep(4000 * (i + 1));
  }
  throw new Error('failed: ' + url);
}
async function getText(url) { var r = await fetch(url); return r.text(); }

// Clean up a Fandom thumbnail link to a ~400px version.
function fandomThumb(src) {
  return src.replace(/\/scale-to-width-down\/\d+/, '/scale-to-width-down/400');
}

async function wikiLookup(wiki, titles) {
  // found[t].profile is true when the page's picture is a "Profile" shot
  var api = 'https://' + wiki + '.fandom.com/api.php?format=json&action=query&prop=pageimages|pageprops&ppprop=disambiguation&pithumbsize=400&redirects=1&titles=';
  var found = {};
  for (var i = 0; i < titles.length; i += 40) {
    var batch = titles.slice(i, i + 40);
    var j = await getJSON(api + encodeURIComponent(batch.join('|')));
    var q = j.query || {};
    var map = {};
    batch.forEach(function (t) { map[t] = t; });
    (q.normalized || []).forEach(function (n) { Object.keys(map).forEach(function (k) { if (map[k] === n.from) map[k] = n.to; }); });
    (q.redirects || []).forEach(function (n) { Object.keys(map).forEach(function (k) { if (map[k] === n.from) map[k] = n.to; }); });
    var byTitle = {};
    Object.values(q.pages || {}).forEach(function (p) { byTitle[p.title] = p; });
    batch.forEach(function (t) {
      var p = byTitle[map[t]];
      if (p && p.thumbnail && !(p.pageprops && 'disambiguation' in p.pageprops)) {
        found[t] = { url: fandomThumb(p.thumbnail.source), page: p.title, profile: /profile/i.test(p.pageimage || '') };
      }
    });
    await sleep(300);
  }
  return found;
}

// On the Marvel and DC comics wikis, prefer the main comic-book version of a character.
var MAIN = { marvel: /\(Earth-616\)$/, dc: /\((New Earth|Prime Earth)\)$/ };

async function wikiSearch(wiki, query) {
  var api = 'https://' + wiki + '.fandom.com/api.php?format=json&action=query&generator=search&gsrnamespace=0&gsrlimit=10&prop=pageimages|pageprops&ppprop=disambiguation&pithumbsize=400&gsrsearch=';
  var j = await getJSON(api + encodeURIComponent(query));
  var pages = Object.values((j.query || {}).pages || {}).sort(function (a, b) { return a.index - b.index; });
  pages = pages.filter(function (p) { return p.thumbnail && !(p.pageprops && 'disambiguation' in p.pageprops); });
  var p = (MAIN[wiki] && pages.filter(function (p) { return MAIN[wiki].test(p.title); })[0]) || pages[0];
  await sleep(300);
  return p ? { url: fandomThumb(p.thumbnail.source), page: p.title } : null;
}

// Wikipedia: the picture at the top of the character's article.
var PUBLISHER = { marvel: 'Marvel Comics', dc: 'DC Comics' };
async function wikipediaLookup(titles) {
  var api = 'https://en.wikipedia.org/w/api.php?format=json&action=query&prop=pageimages|pageprops&ppprop=disambiguation|wikibase-shortdesc&pithumbsize=400&pilicense=any&redirects=1&titles=';
  var found = {};
  for (var i = 0; i < titles.length; i += 20) {
    var batch = titles.slice(i, i + 20);
    var j;
    try { j = await getJSON(api + encodeURIComponent(batch.join('|'))); }
    catch (e) { console.log('  Wikipedia busy; skipping ' + batch.length + ' lookups'); continue; }
    var q = j.query || {}, map = {};
    batch.forEach(function (t) { map[t] = t; });
    (q.normalized || []).concat(q.redirects || []).forEach(function (n) {
      Object.keys(map).forEach(function (k) { if (map[k] === n.from) map[k] = n.to; });
    });
    var byTitle = {};
    Object.values(q.pages || {}).forEach(function (p) { byTitle[p.title] = p; });
    batch.forEach(function (t) {
      var p = byTitle[map[t]];
      if (p && p.thumbnail && !(p.pageprops && 'disambiguation' in p.pageprops)) {
        // Only articles about a comics character (so "Rocket" isn't a space rocket).
        var desc = (p.pageprops && p.pageprops['wikibase-shortdesc']) || '';
        if (!/comic|fictional|character|superhero|supervillain|villain/i.test(desc)) return;
        // thumb.wikimedia.org/.../commons/thumb/a/ab/File/500px-File -> upload.wikimedia.org/.../commons/a/ab/File
        var src = p.thumbnail.source.replace(/\?utm_.*$/, '')
          .replace(/^https:\/\/thumb\.wikimedia\.org\/wikipedia\/(\w+)\/thumb\/(\w\/\w\w\/[^/]+)\/.*$/, 'https://upload.wikimedia.org/wikipedia/$1/$2');
        found[t] = { url: src, page: p.title };
      }
    });
    await sleep(2500);
  }
  return found;
}

// "Nightwing (Dick Grayson)" -> ["Nightwing (Dick Grayson)", "Dick Grayson", "Nightwing"]
function candidates(name) {
  var out = [name];
  var m = name.match(/^(.*?)\s*\((.*)\)$/);
  if (m) out.push(m[2], m[1]);
  if (/^The /.test(name)) out.push(name.slice(4));
  return out;
}

async function pokemon(cat) {
  var csv = await getText('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon_species.csv');
  var ids = {};
  csv.split('\n').slice(1).forEach(function (line) {
    var c = line.split(','); if (c[1]) ids[c[1]] = c[0];
  });
  var slug = function (n) {
    return n.toLowerCase().replace(/♀/g, '-f').replace(/♂/g, '-m').replace(/é/g, 'e')
      .replace(/[.'’:]/g, '').replace(/\s+/g, '-');
  };
  var out = {}, missing = [];
  cat.list.forEach(function (c) {
    var id = ids[slug(c.name)];
    if (id) out[c.name] = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + id + '.png';
    else missing.push(c.name);
  });
  return { out: out, missing: missing, pages: {} };
}

async function fandom(cat) {
  var wiki = WIKI[cat.id];
  var prev = old[cat.id] || {};
  var ov = overrides[cat.id] || {};
  var out = {}, pages = {}, todo = [];
  cat.list.forEach(function (c) {
    var o = ov[c.name];
    if (o && /^https?:/.test(o)) out[c.name] = o;
    else if (!o && prev[c.name]) out[c.name] = prev[c.name];
    else todo.push(c.name);
  });
  // Pinned Wikipedia articles
  var pinned = todo.filter(function (n) { return /^wp:/.test(ov[n] || ''); });
  if (pinned.length) {
    var pf = await wikipediaLookup(pinned.map(function (n) { return ov[n].slice(3); }));
    pinned.forEach(function (n) { var f = pf[ov[n].slice(3)]; if (f) { out[n] = f.url; pages[n] = 'Wikipedia: ' + f.page; } });
  }
  // 0a. Marvel: the Disney wiki has clean profile pictures from the movies and cartoons.
  if (wiki === 'marvel') {
    var dleft = todo.filter(function (n) { return !out[n] && !ov[n]; });
    var dfound = await wikiLookup('disney', dleft, true);
    dleft.forEach(function (n) {
      var f = dfound[n];
      if (f && f.profile && f.page.toLowerCase().indexOf(n.toLowerCase().replace(/^the /, '')) >= 0) { out[n] = f.url; pages[n] = 'Disney wiki: ' + f.page; }
    });
  }
  // 0. Marvel and DC: Wikipedia first (clean, classic pictures)
  if (PUBLISHER[wiki]) {
    var wtries = {};
    todo.forEach(function (n) {
      if (ov[n] || out[n]) { wtries[n] = []; return; }
      var c = candidates(n), core = c.length > 1 ? c[1] : n;
      wtries[n] = [core + ' (character)', core + ' (' + PUBLISHER[wiki] + ')', core + ' (comics)', core];
    });
    for (var wr = 0; wr < 4; wr++) {
      var wleft = todo.filter(function (n) { return !out[n] && wtries[n][wr]; });
      if (!wleft.length) break;
      var wfound = await wikipediaLookup(wleft.map(function (n) { return wtries[n][wr]; }));
      wleft.forEach(function (n) {
        var f = wfound[wtries[n][wr]];
        if (f) { out[n] = f.url; pages[n] = 'Wikipedia: ' + f.page; }
      });
    }
  }
  // 1. exact page titles (override title first, then name variants)
  var tries = {};
  todo.forEach(function (n) { tries[n] = /^wp:/.test(ov[n] || '') ? [] : ov[n] ? [ov[n]] : MAIN[wiki] ? [] : candidates(n); });
  for (var round = 0; round < 3; round++) {
    var left = todo.filter(function (n) { return !out[n] && tries[n][round]; });
    if (!left.length) break;
    var titles = left.map(function (n) { return tries[n][round]; });
    var found = await wikiLookup(wiki, titles);
    left.forEach(function (n) {
      var f = found[tries[n][round]];
      if (f) { out[n] = f.url; pages[n] = f.page; }
    });
  }
  // 2. search
  for (var i = 0; i < todo.length; i++) {
    var n = todo[i];
    if (out[n]) continue;
    var core = candidates(n).length > 1 ? candidates(n)[1] : n;
    var f = await wikiSearch(wiki, core);
    if (f) { out[n] = f.url; pages[n] = f.page + ' (search)'; }
  }
  var missing = cat.list.map(function (c) { return c.name; }).filter(function (n) { return !out[n]; });
  return { out: out, missing: missing, pages: pages };
}

(async function () {
  var all = {}, report = [];
  for (var k = 0; k < TQ.categories.length; k++) {
    var cat = TQ.categories[k];
    var r = cat.id === 'pokemon' ? await pokemon(cat) : WIKI[cat.id] ? await fandom(cat) : { out: old[cat.id] || {}, missing: [], pages: {} };
    all[cat.id] = r.out;
    console.log(cat.name + ': ' + Object.keys(r.out).length + '/' + cat.list.length + ' pictures' + (r.missing.length ? '; none for: ' + r.missing.join(', ') : ''));
    Object.keys(r.pages).forEach(function (n) { if (r.pages[n] !== n) report.push(cat.id + '\t' + n + '\t-> ' + r.pages[n]); });
  }
  var js = '// Character pictures for Mind Reader 20 Questions. Made by tools/find-images.js; edit tools/image-overrides.json to fix one.\n' +
    'TQ.images = ' + JSON.stringify(all, null, 1) + ';\n';
  fs.writeFileSync(outFile, js);
  report.forEach(function (l) { console.log('  ' + l); });
  console.log('Wrote data/images.js.');
})();
