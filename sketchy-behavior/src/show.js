/* ================= THE ART SHOW: teams play 5 to 10 games, then Awards Night ================= */
const TEAMS = [{ name: 'The Cubists', art: 'team-cubists', color: '#2c5fe0' }, { name: 'The Splatterers', art: 'team-splatterers', color: '#d92b2b' }, { name: 'The Still Lifes', art: 'team-still-lifes', color: '#2f7a1c' }, { name: 'The Finger Painters', art: 'team-finger-painters', color: '#8a3fb0' }];
const teamOf = p => (H.show || H.mode === 'show') && p.team != null ? TEAMS[p.team] : null;
const squad = t => H.players.filter(p => p.team === t);
function teamUp(p) { if (H.mode !== 'show' && !H.show) return; if (p.team != null && p.team < H.nteams) return; const n = [...Array(H.nteams).keys()].map(t => squad(t).filter(x => x !== p).length); p.team = n.indexOf(Math.min(...n)); }
function mixTeams() { if (H.game) return; shuffle(H.players).forEach((p, i) => p.team = i % H.nteams); sfx.pop(); lobby(); }
function moreTeams() { if (H.game) return; H.nteams = H.nteams >= Math.min(4, Math.max(2, Math.floor(H.players.length / 2))) ? 2 : H.nteams + 1; mixTeams(); }
function endShow() { if (H.show) { H.quit = true; endGame(); } }
/* add_art.py lines up every ribbon picture so its round middle is in the same place */
const rosette = (kid, color, n) => HAVE.has('ribbon-' + n) ? h('div.rib', { style: { backgroundImage: `url(art/ribbon-${n}.webp)` } }, kid) : h('div.rosette', { style: { '--c': color } }, kid);

async function artShow(list) {
  const T = [...Array(H.nteams).keys()], pts = T.map(() => 0), used = () => T.filter(t => squad(t).length); H.players.forEach(p => { p.total = 0; p.hi = 0; p.firsts = 0; p.thrown = {}; p.play = true; teamUp(p); });
  H.game = { name: 'Art Show' }; H.show = { pts }; $('#quit').classList.remove('hide');
  const oneTeam = (t, big) => h('div.team', { style: { '--c': TEAMS[t].color } }, pic(TEAMS[t].art, '.crest'), h('h2', null, TEAMS[t].name), big != null && h('p.big', null, big), h('div', null, squad(t).map(p => face(p, squad(t).length > 6 || used().length > 2 ? 4 : 6))));
  head('Welcome to the Art Show', list.length + ' games, then Awards Night'); allWait('Find your team on the TV. High-five optional.'); who(); sfx.win(); body(h('div.teams', null, used().map(t => oneTeam(t)))); await sleep(10);
  for (const [k, g] of list.entries()) {
    try { await playGame(g, 'Game ' + (k + 1) + ' of ' + list.length); } catch (e) { if (e !== STOP) console.error(e); if (H.quit) throw STOP; H.stop = false; H.wait = null; }
    music(false); $('#timer').className = 'hide'; const ps = active(), top = Math.max(0, ...ps.map(p => p.score));
    if (top) { ps.forEach(p => { const s = Math.max(0, p.score) / top; p.total = (p.total || 0) + s * 1000; p.hi = Math.max(p.hi || 0, s); if (s === 1) p.firsts = (p.firsts || 0) + 1; }); }
    const got = T.map(t => { const m = ps.filter(p => p.team === t); return top && m.length ? Math.round(m.reduce((a, p) => a + Math.max(0, p.score) / top * 1000, 0) / m.length) : 0; });   // the team's average, so a small team has a fair shot
    got.forEach((x, t) => pts[t] += x); const mvp = top ? ps.filter(p => p.score === top) : [];
    allWait('Check the team scores on the TV.'); head(mvp.length ? names(mvp.slice(0, 3)) + ' won ' + g.name : 'Nobody won ' + g.name, 'Team scores after game ' + (k + 1) + ' of ' + list.length);
    body(h('div.teams', null, used().sort((a, b) => pts[b] - pts[a]).map(t => h('div.team', { style: { '--c': TEAMS[t].color } }, pic(TEAMS[t].art, '.crest'), h('h2', null, TEAMS[t].name), h('p.big', null, pts[t]), h('p', null, '+' + got[t] + ' this game'))))); sfx.good(); await sleep(8);
  }
  await awards(pts, used, oneTeam);
}
async function awards(pts, used, oneTeam) {
  const ps = active(), give = (t, n) => { if (t != null) pts[t] += n; }; H.game = { name: 'Awards Night' }; ps.forEach(p => p.score = Math.round(p.total || 0));
  head('Best of Show', 'One last masterpiece'); allWait('One last masterpiece. Make it count.'); body(card('The final masterpiece', 'Everyone paints one more picture. The best one wins Best of Show, and 1000 points for the team.')); sfx.win(); await sleep(7);
  const th = deal('final', FINALE, 1)[0]; head('Your final masterpiece', th); body(card('', th)); music(true);
  const a = await ask(ps, () => ({ k: 'draw', title: th, sub: 'This one goes on the wall forever.' }), 100), art = p => a.get(p) || { h: 1000, s: [] };
  head('Every masterpiece needs a title'); const t = await ask(ps, p => ({ k: 'text', title: 'Name your masterpiece', d: art(p), fields: [{ label: 'Title', max: 36, pool: SQUIGGLE_TITLES }], btn: 'Hang it up' }), 35); music(false); const ti = p => t.get(p)?.[0] || 'Untitled';
  const won = [];
  for (const [q, n, col, rb] of [['Best of Show', 1000, '#c99700', 0], ['Most Likely to Confuse a Museum', 300, '#7a3fc0', 1]]) {
    head(q, 'Vote on your phone'); const it = ps.filter(p => !won.includes(p)), els = hang(it.map(p => ({ d: art(p), title: ti(p) })), { text: true });
    const v = await ask(ps, p => ({ k: 'pick', title: q, sub: 'You can\'t vote for your own.', opts: it.map((x, i) => ({ i, d: art(x), label: ti(x), x })).filter(o => o.x !== p).map(({ i, d, label }) => ({ i, d, label })) }), 35), c = it.map((_, i) => count(v, i)), top = Math.max(...c);
    allWait('The envelope, please…'); sfx.roll(); await sleep(2.2); if (!top) { head('Nobody voted', 'The museum is closed'); await sleep(3); continue; }
    const w = pick(it.filter((_, i) => c[i] === top)); won.push(w); give(w.team, n); head(q, '+' + n + ' for ' + TEAMS[w.team].name); const votes = top + (top === 1 ? ' vote' : ' votes');
    if (!rb && HAVE.has('best-of-show')) { body(h('div.wall', null, h('h1', null, q), h('div.hung', null, sheet(art(w), rem(21))), rosette(portrait(w, 11), col, rb), h('div.plaque', null, h('b', null, ti(w)), h('span', null, w.name + ', ' + votes), h('span', null, '+' + n + ' for ' + TEAMS[w.team].name)))); confetti(); sfx.win(); await sleep(11); continue; }
    body(pap(art(w), 29, { title: ti(w), by: w.name }), h('div.ribbon', null, rosette(portrait(w, 11), col, rb), h('h1', null, w.name), h('p', null, votes))); sfx.win(); await sleep(8);
  }
  const best = (f, min = 0) => { const m = Math.max(...ps.map(f)); return m > min ? ps.find(p => f(p) === m) : null; }, low = [...ps].sort((x, y) => x.total - y.total)[0], thr = k => p => p.thrown?.[k] || 0;
  const list = [['The Old Master', 'Most points of the whole show', best(p => p.total), '#c99700', 0], ['The Art Critic', 'Threw the most tomatoes', best(thr('tomato')), '#d92b2b', 2], ['Patron of the Arts', 'Threw the most hearts', best(thr('heart')), '#ff7fae', 3],
    ['One-Hit Wonder', 'Won exactly one game, and won\'t stop talking about it', pick(ps.filter(p => p.firsts === 1)) || null, '#2c5fe0', 4], ['The Starving Artist', 'Fewest points. Please buy them a sandwich.', low, '#7a4a2a', 5]];
  for (const [n, why, p, col, rb] of list) if (p) { give(p.team, 100); head('And the award goes to…', '+100 for ' + TEAMS[p.team].name); body(h('div.ribbon', null, rosette(portrait(p, 12), col, rb), h('h1', null, n), h('p', null, p.name + '. ' + why))); allWait('Applause! Or fruit.'); sfx.good(); await sleep(6); }
  head('And the show goes to…'); body(pic('winner', '.cup')); allWait('This is it.'); sfx.roll(); await sleep(2.5); const top = Math.max(...used().map(t => pts[t])), win = used().filter(t => pts[t] === top);
  win.forEach(t => squad(t).forEach(p => p.stars++)); head(win.map(t => TEAMS[t].name).join(' and ') + ' win the Art Show!', used().filter(t => !win.includes(t)).sort((x, y) => pts[y] - pts[x]).map(t => TEAMS[t].name + ': ' + pts[t]).join('   '));
  body(h('div.teams', null, win.map(t => oneTeam(t, pts[t])))); confetti(); sfx.win(); allWait('What a show. Throw something at the winners.'); await sleep(14);
}
const FINALE = ['Draw how tonight felt', 'Draw the winner\'s victory parade', 'Draw your team as superheroes', 'Draw a portrait of someone in this room', 'Draw the last thing a dinosaur saw', 'Draw your dream vacation, but something is wrong'];
function confetti() { if (!still) for (let i = 0; i < 90; i++) $('#fx').append(h('div.conf', { onanimationend() { this.remove(); }, style: { left: rnd(100) + 'rem', background: pick(MAGS), '--t': 2.5 + Math.random() * 3 + 's', '--d': Math.random() * 2 + 's' } })); }

if (/^#[a-z]{4}$/i.test(location.hash)) joinForm(); else door();
