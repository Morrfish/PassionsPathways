/* the picture on each game's rules screen: art/game-<name>.webp, in the same order as GAMES */
const GAME_ART = ['museum', 'franken', 'squiggle', 'clueless', 'sounds-fake', 'smart-mouths', 'show-tell', 'raise-hand', 'split-decision', 'word-salad', 'inventions', 'worst-shirt', 'doodle-dome', 'whisper-doodle', 'not-a-word', 'wrong-question', 'close-enough', 'line-em-up', 'blame-game', 'spoiled-rotten'];
/* ================= SHARED PIECES FOR THE OTHER GAMES ================= */
const card = (big, ...small) => h('div.say', null, big && h('h1', null, big), ...small);
const names = l => some(l.map(p => p.name), 4);
const faceOpt = (p, i) => ({ i, label: p.name, ...(p.ch ? { ch: p.ch } : { d: p.av || { h: 1000, s: [] } }) });
const same = (a, b) => norm(a).replace(/s$/, '') === norm(b).replace(/s$/, '');
const count = (v, i) => [...v.values()].filter(x => x === i).length;
const blanks = (q, t) => q.replace(/_____/, t);
function notesOf(list, cls = '') { return h('div.notes' + (cls || (list.length < 5 ? '.one' : list.length > 10 ? '.four' : '')), null, list); }

/* Everyone writes a lie, then everyone hunts for the truth. Used by Museum of Lies and Sounds Fake.
   o: ps, truth, author (gets points when the truth is found), pic(w) or q (a question), title, label, pool, fill, what */
async function bluff(o) {
  const { ps, truth, author } = o; music(true);
  const lies = await ask(ps, () => ({ k: 'text', title: o.title, sub: o.q, d: o.d, fields: [{ label: o.label, max: 45, pool: o.pool }], btn: 'Lie to everyone' }), 50, { idle: 'That\'s your art up there. Keep a straight face.', check: (p, t) => same(t[0], truth) ? 'That\'s the REAL one! Think of a lie.' : !norm(t[0]) && 'Use some letters.' }); music(false);
  let made = [];
  for (const [p, t] of lies) if (t) { const x = made.find(x => same(x.t, t[0])); if (x) x.by.push(p); else made.push({ t: t[0], by: [p] }); }
  if (made.length > 8) { made = shuffle(made).sort((a, b) => Math.min(...a.by.map(p => p.aired || 0)) - Math.min(...b.by.map(p => p.aired || 0))).slice(0, 8); }   // a full wall: whoever was shown least goes first
  made.forEach(x => x.by.forEach(p => p.aired = (p.aired || 0) + 1));
  const opts = [{ t: truth, by: [], real: true }, ...made];
  for (const t of o.fill) { if (opts.length >= 4) break; if (!opts.some(x => same(x.t, t))) opts.push({ t, by: [] }); }
  const mix = shuffle(opts).map((x, i) => ({ ...x, i, votes: [] })), notes = mix.map(x => h('div.note', mix.length > 6 ? { style: { minHeight: '5.4rem', padding: '.7rem 1.2rem', fontSize: '1.7rem' } } : null, x.t));
  const pic = o.pic ? o.pic(mix.length > 6 ? 24 : 28) : h('div.say', { style: { maxWidth: '36rem' } }, o.q);
  head('Which one is the real ' + o.what + '?'); body(pic, h('div.notes' + (mix.length < 5 ? '.one' : ''), null, notes)); sfx.good();
  const v = await ask(ps, p => ({ k: 'pick', title: 'Which one is real?', sub: o.q, opts: mix.filter(x => !x.by.includes(p)).map(x => ({ i: x.i, label: x.t })) }), 30, { idle: 'They\'re voting on your art. Reveal nothing.' });
  for (const [p, i] of v) if (i != null) mix[i].votes.push(p);
  allWait('Time to find out who fell for what.'); head('Who fell for what?');
  for (const x of shuffle(mix.filter(x => x.votes.length && !x.real))) {
    const n = notes[x.i]; n.classList.add('up'); n.append(h('small', null, 'Picked by ' + names(x.votes))); sfx.roll(); await sleep(2.6);
    n.classList.add('lie'); n.classList.remove('up'); n.append(h('small', null, x.by.length ? 'A lie by ' + names(x.by) + ', +' + x.votes.length * 500 : 'The fridge made this one up')); x.by.forEach(p => p.score += x.votes.length * 500); sfx.bad(); await sleep(2.4);
  }
  const t = mix.find(x => x.real), n = notes[t.i]; n.classList.add('true'); n.append(h('small', null, 'The truth! ' + (t.votes.length ? 'Found by ' + names(t.votes) : 'Nobody got it.')));
  t.votes.forEach(p => { p.score += 1000; if (author) author.score += 500; }); t.votes.length ? sfx.good() : sfx.bad(); await readTime('It was: ' + truth, 3);
}
/* Vote for the best line of text. Big groups vote in heats so everything fits on the TV. items = [{t, by:[players]}] */
async function bestOf(ps, title, items, pts, sub) {
  const heats = Math.ceil(items.length / 8), all = shuffle(items);
  for (let k = 0; k < heats; k++) {
    const it = all.filter((x, i) => i % heats === k), els = it.map(x => h('div.note', null, x.t));
    head(title, heats > 1 ? 'Group ' + (k + 1) + ' of ' + heats + '. Vote on your phone.' : 'Vote on your phone'); body(notesOf(els)); sfx.pop();
    const optsFor = p => it.map((x, i) => ({ i, label: x.t, own: x.by.includes(p) })).filter(x => !x.own).map(({ i, label }) => ({ i, label })), can = ps.filter(p => optsFor(p).length);
    const v = await ask(can, p => ({ k: 'pick', title, sub, opts: optsFor(p) }), 15 + it.length * 3);
    els.forEach((e, i) => e.append(h('small', null, 'by ' + it[i].by.map(p => p.name).join(', '))));
    it.forEach((x, i) => x.n = count(v, i)); await tally(els, it.map(x => ({ by: x.by, n: x.n, name: names(x.by) })), pts);
  }
  return all.reduce((a, b) => (b.n || 0) > (a.n || 0) ? b : a);
}
/* The winner stays on and meets the next challenger. items = [{by, name, el(rem), opt:{d,label}}] */
async function gauntlet(ps, items, question) {
  const per = items.length > 8 ? 4 : 2, pool = shuffle(items); let cur = pool.splice(0, per);
  while (true) {
    const q = question(), w = cur.length > 2 ? 21 : 35, els = cur.map(x => x.el(w)); head(q, 'Vote on your phone'); body(els); sfx.slap();
    let judges = ps.filter(p => !cur.some(x => x.by.includes(p))); if (!judges.length) judges = ps;
    const v = await ask(judges, () => ({ k: 'pick', title: q, opts: cur.map((x, i) => ({ i, ...x.opt })) }), 18, { idle: 'Yours is up there. Look innocent.' }), n = cur.map((x, i) => count(v, i)), top = Math.max(...n);
    let wi = n.indexOf(top); if (n.filter(x => x === top).length > 1 && !cur[0].champ) wi = pick(n.map((x, i) => i).filter(i => n[i] === top));
    cur.forEach((x, i) => { x.by.forEach(p => p.score += n[i] * 200); els[i].append(h('div.n', null, n[i])); }); els[wi].classList.add('win'); const win = cur[wi]; win.champ = true;
    head(win.name + ' wins!', pool.length ? 'Next!' : ''); allWait(pool.length ? 'Who dares go next?' : 'We have a champion.'); sfx.good(); await sleep(3.5);
    if (!pool.length) { win.by.forEach(p => p.score += 1000); head('The champion: ' + win.name, 'By ' + win.by.map(p => p.name).join(', ')); body(win.el(35)); sfx.win(); await sleep(5); return win; }
    cur = [win, ...pool.splice(0, per - 1)];
  }
}
const TEES = [['#f2412e', '#fff'], ['#2c5fe0', '#fff'], ['#ffd02f', '#1d1a2b'], ['#58b531', '#1d1a2b'], ['#ff8fb8', '#1d1a2b'], ['#fffdf7', '#1d1a2b'], ['#7a5bb5', '#fff']];
/* trims the blank space off a drawing and blows it up to fill a print that is 1000 wide and `tall` high */
function blowUp(d, tall) {
  let a = 1e9, b = -1e9, t = 1e9, u = -1e9; for (const s of d.s) if (s.c !== '#fffdf7') for (let i = 0; i < s.p.length; i += 2) { const r = s.w / 2; a = Math.min(a, s.p[i] - r); b = Math.max(b, s.p[i] + r); t = Math.min(t, s.p[i + 1] - r); u = Math.max(u, s.p[i + 1] + r); }
  if (a > b) return { h: tall, s: [] };
  const k = Math.min(940 / (b - a), (tall - 60) / (u - t), 5), dx = 500 - (a + b) / 2 * k, dy = tall / 2 - (t + u) / 2 * k;
  return { h: tall, s: d.s.map(s => ({ c: s.c, w: s.w * k, p: s.p.map((v, i) => Math.round(v * k + (i % 2 ? dy : dx))) })) };
}
function tee(d, slogan, [c, tx], w) {
  const art = sheet(blowUp(d, 1000), rem(w * .56)); art.getContext('2d').cut = true; art._draw();      // printed straight on the shirt, no white box
  return h('div.tee', { style: { width: w + 'rem', height: w + 'rem', '--tx': tx } }, svg(`<svg viewBox="0 0 100 100"><path d="M32 4q18 11 36 0l29 15-7 21-8-4v60H18V36l-8 4L3 19z" fill="${c}" stroke="#1d1a2b" stroke-width="2" stroke-linejoin="round"/></svg>`), art, h('p', { style: { fontSize: Math.min(w / 15, w * .95 / Math.max(12, slogan.length) + w / 40) + 'rem' } }, slogan));
}

GAMES.push(
{ name: 'Sounds Fake', kind: 'Bluffing', tag: 'A true fact is missing a piece. Fill it in with a lie and see who believes you.',
  rules: ['We show you a weird fact with a blank in it. The fact is real.', 'Fill in the blank with a lie people will believe.', 'Find the truth, and score when people fall for your lie.'],
  async run(ps) {
    const n = 5;
    for (const [r, f] of deal('facts', FACTS, n).entries()) {
      head('Fact ' + (r + 1) + ' of ' + n, 'This is real, except for the blank'); body(card('', f.q)); allWait('Look at the TV. Somebody is about to lie to you.'); sfx.pop(); await sleep(4);
      await bluff({ ps, truth: f.a, q: f.q, title: 'Fill in the blank with a lie', label: 'Your lie', pool: DECOYS, fill: shuffle(f.no), what: 'answer' });
      if (r === 2) await scores();
    }
  } },
{ name: 'Smart Mouths', kind: 'Writing', tag: 'Two players answer the same silly prompt. Everyone else picks the funnier one.',
  rules: ['You get silly prompts. Write the funniest answer you can.', 'Each prompt goes to two players. Everyone else votes for the better answer.', 'In the last round, everybody answers the same prompt.'],
  async run(ps) {
    const big = ps.length > 9, L = shuffle(ps), n = ps.length, duels = [];                 // small groups answer two prompts each, big groups one
    if (big) for (let i = 0; i < n; i += 2) duels.push([L[i], L[(i + 1) % n]]); else L.forEach((p, i) => duels.push([p, L[(i + 1) % n]]));
    const pr = deal('mouth', MOUTHS, duels.length + 1), last = pr.pop();
    head('Get funny. Quickly.', 'Your prompts are on your phone'); body(card('Shh.', 'Two of you have the same prompt. You don\'t know who.')); music(true);
    const mine = p => duels.map((d, i) => i).filter(i => duels[i].includes(p)), a = await ask(ps, p => ({ k: 'text', title: 'Finish these with something funny', fields: mine(p).map(i => ({ label: pr[i], max: 60, pool: MOUTH_BOTS })) }), big ? 60 : 90); music(false);
    for (const [i, d] of duels.entries()) {
      const txt = d.map(p => a.get(p)?.[mine(p).indexOf(i)] || '(stared at the wall)'), els = txt.map(t => h('div.note', { style: { fontSize: '3rem', minHeight: '14rem' } }, t)), judges = ps.filter(p => !d.includes(p));
      head(pr[i], 'Which one is funnier? Vote on your phone'); body(notesOf(els, '.two')); sfx.slap();
      const v = await ask(judges, () => ({ k: 'pick', title: pr[i], opts: txt.map((label, i) => ({ i, label })) }), 20, { idle: 'One of those is yours. Act natural.' }), c = [count(v, 0), count(v, 1)], tot = c[0] + c[1] || 1;
      d.forEach((p, k) => { const got = Math.round(c[k] / tot * 1000) + (c[k] && !c[1 - k] ? 250 : 0); p.score += got; els[k].append(h('small', null, p.name + ', +' + got), h('div.n', null, c[k])); if (c[k] > c[1 - k]) els[k].classList.add('win'); });
      if (c[0] && !c[1] || c[1] && !c[0]) head('Clean sweep!', 'Total domination. Somebody call their mom.'); allWait('Ouch. Next one coming up.'); sfx.good(); await sleep(5);
    }
    await scores('One round left'); head('Last one. Everybody answers.', last); body(card('', last)); music(true);
    const f = await ask(ps, () => ({ k: 'text', title: last, fields: [{ label: 'Your answer', max: 60, pool: MOUTH_BOTS }] }), 45); music(false);
    await bestOf(ps, last, ps.map(p => ({ t: f.get(p)?.[0] || '(stared at the wall)', by: [p] })), 400);
  } },
{ name: 'Show and Tell', kind: 'Drawing', tag: 'Give a speech you have never seen, with slides somebody else drew.',
  rules: ['Everyone draws two quick, strange pictures.', 'Then you give a speech. The topic is a surprise, and so are the slides.', 'The audience can vote for more time, or to move on. Then they rate you from 1 to 5.'],
  async run(ps) {
    const pics = []; music(true);
    for (let r = 0; r < 2; r++) {
      const pr = shuffle([...deal('slides', SLIDES, SLIDES.length), ...SLIDES]); head('Quick! Draw this.', 'Picture ' + (r + 1) + ' of 2'); body(card('Draw fast', 'Someone else has to explain it later.'));
      const a = await ask(ps, p => ({ k: 'draw', title: 'Draw: ' + pr[ps.indexOf(p)] }), 45); ps.forEach(p => { if (a.get(p)?.s.length) pics.push({ d: a.get(p), p }); });
    } music(false);
    const people = ps.filter(p => !p.bot), line = shuffle(people.length ? people : ps).slice(0, 8), talks = deal('talks', TALKS, line.length); let deck = shuffle(pics);
    for (const [k, p] of line.entries()) {
      const t = talks[k]; deck = deck.length < 3 ? [...deck, ...shuffle(pics)] : deck; const mine = []; for (let i = 0; i < deck.length && mine.length < 3;) deck[i].p !== p && !mine.includes(deck[i]) ? mine.push(deck.splice(i, 1)[0]) : i++;
      H.players.forEach(x => setView(x, waitView(x === p ? 'Stand up! You\'re giving this speech: ' + t : p.name + ' is about to speak. Be polite. Or don\'t.'))); head('Please welcome ' + p.name); body(card(t, 'A speech by ' + p.name)); sfx.win(); await sleep(7);
      for (const [i, s] of mine.entries()) { head(t, 'Slide ' + (i + 1) + ' of ' + mine.length); body(pap(s.d, 32)); if (await spotlight(p, 14, x => x === p ? 'Slide ' + (i + 1) + ' of ' + mine.length + '. Explain it with confidence!' : 'Slide by ' + s.p.name + '. Throw hearts. Or tomatoes.', i < mine.length - 1 ? 'Next slide' : 'I\'m done') === 'skip') break; }
      head('Big finish, ' + p.name + '!', 'Then rate the speech on your phone'); body(card('Thank you. Any questions?', 'No? Good.'));
      const v = await ask(ps.filter(x => x !== p), () => ({ k: 'pick', title: 'How was ' + p.name + '\'s speech?', opts: ['5: I cried and I\'d vote for them', '4: Very convincing', '3: I learned something, maybe', '2: I have concerns', '1: Please sit down'].map((label, i) => ({ i: 5 - i, label })) }), 20, { idle: 'They\'re rating you. Look humble.' });
      const l = [...v.values()].filter(x => x != null), avg = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; p.score += Math.round(avg * 300); mine.forEach(s => s.p.score += Math.round(avg * 40));
      head(p.name + ' scored ' + avg.toFixed(1) + ' out of 5', '+' + Math.round(avg * 300)); body(card(avg.toFixed(1), avg >= 4 ? 'A star is born.' : avg >= 2.5 ? 'Solid. Mostly.' : 'The slides were hard to work with.')); allWait('Give them a hand.'); avg >= 3 ? sfx.good() : sfx.bad(); await sleep(4);
    }
  } },
{ name: 'Raise Your Hand', kind: 'Guessing', tag: 'Answer a yes or no question in secret, then guess how many people said yes.',
  rules: ['Answer yes or no on your phone. Nobody sees who said what.', 'Then guess how many people in the room said yes.', 'Guess it exactly for 1000 points. Be off by one for 400.'],
  async run(ps) {
    for (const [r, q] of deal('hands', HANDS, 7).entries()) {
      head('Be honest', 'Question ' + (r + 1) + ' of 7. Answers stay secret.'); body(card('', q)); sfx.pop();
      const a = await ask(ps, () => ({ k: 'pick', title: q, sub: 'Nobody will see your answer.', opts: [{ i: 1, label: 'Yes' }, { i: 0, label: 'No' }] }), 20), said = [...a.values()].filter(x => x != null).length, yes = count(a, 1);
      head('How many people said yes?', said + ' people answered'); music(true);
      const g = await ask(ps, () => ({ k: 'num', title: 'How many said yes?', sub: q, min: 0, max: ps.length }), 20); music(false); allWait('Counting hands…'); head('How many said yes?'); sfx.roll(); await sleep(1.8);
      const hit = ps.filter(p => g.get(p) === yes), near = ps.filter(p => Math.abs((g.get(p) ?? 99) - yes) === 1); hit.forEach(p => p.score += 1000); near.forEach(p => p.score += 400);
      head(yes === 1 ? '1 person said yes' : yes + ' people said yes', 'You know who you are'); body(card(yes + ' of ' + said, h('p', null, q), h('p', { style: { marginTop: '1.4rem', fontSize: '2rem' } }, hit.length ? 'Exactly right: ' + names(hit) : 'Nobody got it exactly. You don\'t know each other at all.'))); hit.length ? sfx.good() : sfx.bad(); await sleep(6);
      if (r === 3) await scores();
    }
  } },
{ name: 'Split Decision', kind: 'Writing', tag: 'Finish an impossible choice. You score when the room splits down the middle.',
  rules: ['You get a deal with a blank in it, like a million dollars with a catch.', 'Fill in the blank. Not too easy, not too awful.', 'Everyone votes yes or no. The closer it is to a tie, the more you score.'],
  async run(ps) {
    const pr = deal('split', SPLITS, ps.length), at = p => pr[ps.indexOf(p)]; head('Make it a hard choice', 'Fill in the blank on your phone'); body(card('Aim for a tie', 'If everyone agrees, you get nothing.')); music(true);
    const a = await ask(ps, p => ({ k: 'text', title: at(p).q, sub: at(p).ask, fields: [{ label: 'Fill in the blank', max: 50, pool: SPLIT_BOTS }] }), 60); music(false);
    for (const p of shuffle(ps).slice(0, 10)) {
      const x = at(p), t = blanks(x.q, a.get(p)?.[0] || pick(SPLIT_BOTS)); head(x.ask, 'A terrible deal by ' + p.name); body(card('', t)); sfx.pop();
      const v = await ask(ps.filter(q => q !== p), () => ({ k: 'pick', title: x.ask, sub: t, opts: [{ i: 1, label: 'Yes' }, { i: 0, label: 'No' }] }), 25, { idle: 'This one is yours. Hope for a fight.' }), y = count(v, 1), n = count(v, 0), tot = y + n, pts = tot ? Math.round((1 - Math.abs(y - n) / tot) * 1000) : 0;
      p.score += pts; allWait('Turn to someone who voted wrong and stare at them.'); head(!tot ? 'Nobody voted' : pts === 1000 ? 'A perfect split!' : pts > 550 ? 'Nice and messy' : 'Too easy', p.name + ' gets ' + pts); const who = i => [...v].filter(e => e[1] === i).map(e => e[0].name).join(', ') || 'Nobody';
      body(h('div', { style: { width: '100%', display: 'grid', gap: '2rem' } }, h('div.say', { style: { maxWidth: 'none', padding: '1.6rem 2.4rem', fontSize: '2.2rem' } }, t), notesOf([h('div.note.true', null, 'Yes: ' + y, h('small', null, who(1))), h('div.note.lie', null, 'No: ' + n, h('small', null, who(0)))], '.two'))); pts > 550 ? sfx.good() : sfx.bad(); await sleep(6);
    }
  } },
{ name: 'Word Salad', kind: 'Writing', tag: 'Give us some words. Then build the dumbest headline out of everybody else\'s.',
  rules: ['Answer a few harmless questions. Don\'t ask why.', 'Everybody\'s answers get tossed together. Use them to finish a news headline.', 'Vote for the best headline. If your words get used, you score too.'],
  async run(ps) {
    head('Just a few questions', 'Totally normal ones'); body(card('Nothing suspicious here', 'Answer on your phone.')); music(true);
    const A = SALAD_ASKS.slice(0, 3), B = SALAD_ASKS.slice(3), a = await ask(ps, p => ({ k: 'text', title: 'Fill these in', fields: (ps.indexOf(p) % 2 ? A : B).map(f => ({ ...f, max: 24 })) }), 75), words = [];
    ps.forEach(p => (ps.indexOf(p) % 2 ? A : B).forEach((f, i) => words.push({ t: a.get(p)?.[i] || pick(f.pool), p })));
    for (let r = 0; r < 2; r++) {
      const hl = shuffle([...deal('news', HEADLINES, HEADLINES.length), ...HEADLINES]), my = p => hl[ps.indexOf(p)], bowl = new Map(ps.map(p => [p, shuffle(words.filter(w => w.p !== p)).slice(0, 12)])), got = new Map();
      for (const k of [0, 1]) {
        head('Breaking news, round ' + (r + 1), k ? 'Now the second word' : 'Pick your first word'); body(card('Finish your headline', 'All of these words came from people in this room.'));
        const v = await ask(ps, p => ({ k: 'pick', title: my(p).replace('{a}', k ? bowl.get(p)[got.get(p)[0]].t : '(pick this)').replace('{b}', k ? '(pick this)' : '_____'), opts: bowl.get(p).slice(k * 6, k * 6 + 6).map((w, i) => ({ i: i + k * 6, label: w.t })) }), 35);
        ps.forEach(p => { const g = got.get(p) || [], n = bowl.get(p).length, d = Math.min(k * 6 + rnd(Math.min(6, n - k * 6) || 1), n - 1); g[k] = v.get(p) ?? d; got.set(p, g); });
      }
      const items = ps.map(p => { const w = got.get(p).map(i => bowl.get(p)[i]), up = s => s[0].toUpperCase() + s.slice(1); return { t: up(my(p).replace('{a}', () => w[0].t).replace('{b}', () => w[1].t)), by: [p], w }; });
      await bestOf(ps, 'Best headline', items, 400, 'Which one would you read?'); items.forEach(x => x.w.forEach(w => w.p.score += (x.n || 0) * 100)); if (!r) await scores(); else music(false);
    }
  } },
{ name: 'Terrible Inventions', kind: 'Drawing', tag: 'Get a dumb problem. Draw the dumb machine that fixes it. Sell it.',
  rules: ['You get a very small problem.', 'Draw an invention that solves it, badly. Then name it and write a slogan.', 'Pitch it to the room. Everyone votes for the best one, and the one that gets recalled first.'],
  async run(ps) {
    const pr = deal('prob', PROBLEMS, ps.length), at = p => pr[ps.indexOf(p)]; head('Invent something', 'Your problem is on your phone'); body(card('To the workshop!', 'Safety is optional.')); music(true);
    const a = await ask(ps, p => ({ k: 'draw', title: 'The problem: ' + at(p), sub: 'Draw an invention that fixes it.' }), 90), art = p => a.get(p) || { h: 1000, s: [] };
    head('Now sell it', 'It needs a name and a slogan'); body(card('Marketing time', 'Say anything. That\'s how it works.'));
    const t = await ask(ps, p => ({ k: 'text', title: 'Your invention', sub: 'It fixes: ' + at(p), d: art(p), fields: [{ label: 'It\'s called…', max: 26, pool: INVENTION_NAMES }, { label: 'Slogan', max: 50, pool: INVENTION_SLOGANS }] }), 50); music(false);
    const it = ps.map(p => ({ p, d: art(p), name: t.get(p)?.[0] || pick(INVENTION_NAMES), slo: t.get(p)?.[1] || pick(INVENTION_SLOGANS) }));
    for (const x of shuffle(it)) { head('The problem: ' + at(x.p), 'Pitched by ' + x.p.name); body(pap(x.d, 30, { anim: 1.5 }), h('div.say', { style: { maxWidth: '46rem' } }, h('h1', { style: { fontSize: '4.4rem' } }, x.name), x.slo)); sfx.pop(); await spotlight(x.p, x.p.bot ? 7 : ps.length > 10 ? 9 : 14, y => y === x.p ? 'You have the floor. Sell it!' : x.p.name + ' has the floor.', 'I\'m done'); }
    for (const [q, pts] of [['Which one would you buy?', 500], ['Which one gets recalled first?', 300]]) {
      head(q, 'Vote on your phone'); const els = hang(it.map(x => ({ d: x.d, title: x.name })), { text: true });
      const v = await ask(ps, p => ({ k: 'pick', title: q, opts: it.map((x, i) => ({ i, d: x.d, label: x.name, p: x.p })).filter(o => o.p !== p).map(({ i, d, label }) => ({ i, d, label })) }), 30); await tally(els, it.map((x, i) => ({ by: [x.p], n: count(v, i), name: x.name })), pts);
    }
  } },
{ name: 'Worst Shirt Ever', kind: 'Drawing', tag: 'Draw a design, write a slogan, and build a shirt out of other people\'s mistakes.',
  rules: ['Draw a picture for a T-shirt. Then write two slogans.', 'Mix them up: put someone\'s picture with someone\'s slogan.', 'The shirts battle until one is left. Everyone who helped make it scores.'],
  async run(ps) {
    head('Design a shirt', 'Draw something people would regret wearing'); body(card('Fashion!', 'Just the picture. Words come next.')); music(true);
    const idea = shuffle([...SHIRT_IDEAS, ...SHIRT_IDEAS]), a = await ask(ps, p => ({ k: 'draw', title: 'Draw a shirt picture', sub: 'Stuck? Try: ' + idea[ps.indexOf(p) % idea.length] }), 75), pics = ps.filter(p => a.get(p)?.s.length).map(p => ({ p, d: a.get(p) })); if (!pics.length) pics.push({ p: ps[0], d: doodle(1000) });
    head('Now write two slogans', 'They go on somebody\'s chest'); body(card('Say something', 'It doesn\'t need to match any picture.'));
    const t = await ask(ps, () => ({ k: 'text', title: 'Write two shirt slogans', fields: [0, 1].map(i => ({ label: 'Slogan ' + (i + 1), max: 32, pool: SLOGANS })) }), 50), slo = ps.flatMap(p => [0, 1].map(i => ({ p, t: t.get(p)?.[i] || pick(SLOGANS) })));
    const hp = new Map(ps.map(p => { const o = shuffle(pics.filter(x => x.p !== p)); return [p, (o.length ? o : pics).slice(0, 4)]; })), hs = new Map(ps.map(p => [p, shuffle(slo.filter(x => x.p !== p)).slice(0, 5)]));
    head('Build your shirt', 'First, pick a picture'); body(card('Step 1', 'Pick a picture somebody else drew.')); const v1 = await ask(ps, p => ({ k: 'pick', title: 'Pick a picture', opts: hp.get(p).map((x, i) => ({ i, d: x.d, label: '' })) }), 30);
    head('Build your shirt', 'Now pick a slogan'); body(card('Step 2', 'Pick the slogan that makes it worse.')); const v2 = await ask(ps, p => ({ k: 'pick', title: 'Pick a slogan', opts: hs.get(p).map((x, i) => ({ i, label: x.t })) }), 30); music(false);
    await gauntlet(ps, ps.map((p, i) => { const x = hp.get(p)[v1.get(p) ?? 0], s = hs.get(p)[v2.get(p) ?? 0], c = TEES[i % TEES.length]; return { by: [...new Set([p, x.p, s.p])], name: '“' + s.t + '”', el: w => tee(x.d, s.t, c, w), opt: { d: blowUp(x.d, 1000), label: s.t } }; }), () => 'Which shirt would you rather wear?');
  } },
{ name: 'Doodle Dome', kind: 'Drawing', tag: 'Draw a fighter. Send it into the ring. The crowd decides who survives.',
  rules: ['Everyone draws the same kind of fighter and gives it a name.', 'Fighters meet in the ring. The question changes every match, so be ready for anything.', 'Winner stays on. Last one standing is the champion.'],
  async run(ps) {
    const f = deal('fight', FIGHTERS, 1)[0]; head('Draw your fighter', 'Tonight: ' + f); body(card('', 'Everybody draws ', h('b', null, f), '.')); music(true);
    const a = await ask(ps, () => ({ k: 'draw', title: 'Draw ' + f }), 90), art = p => a.get(p) || { h: 1000, s: [] }; head('Name your fighter', 'Something the crowd can yell'); body(card('Who is this?', 'Every champion needs a name.'));
    const t = await ask(ps, p => ({ k: 'text', title: 'Name your fighter', d: art(p), fields: [{ label: 'Fighter name', max: 24, pool: FIGHTER_NAMES }], btn: 'Let\'s fight' }), 35); music(false); let q = [];
    await gauntlet(ps, ps.map((p, i) => { const name = t.get(p)?.[0] || pick(FIGHTER_NAMES); return { by: [p], name, el: w => pap(art(p), w > 30 ? 30 : 19, { title: name, i }), opt: { d: art(p), label: name } }; }), () => (q = q.length ? q : shuffle(MATCHES)).pop());
  } },
{ name: 'Whisper Doodle', kind: 'Drawing', tag: 'Write it, draw it, describe it, draw it again. Watch it fall apart.',
  rules: ['Write a silly sentence and pass it on.', 'Draw the sentence you get. The next person describes your drawing without seeing the sentence.', 'At the end, we look at what happened. Vote for the best part of the disaster.'],
  async run(ps) {
    const n = ps.length, steps = Math.min(5, n), ch = ps.map(() => []); music(true);
    for (let k = 0; k < steps; k++) {
      const at = p => ch[(ps.indexOf(p) + n - k % n) % n], prev = p => at(p)[k - 1], draw = k % 2 === 1;
      head(!k ? 'Write something silly' : draw ? 'Draw what you got' : 'What is this supposed to be?', 'Step ' + (k + 1) + ' of ' + steps); body(card(!k ? 'Start a whisper' : draw ? 'Draw it' : 'Describe it', !k ? 'One short sentence. Somebody has to draw it.' : draw ? 'No words in the picture.' : 'Say what you see. Be brave.'));
      const a = await ask(ps, p => draw ? { k: 'draw', title: 'Draw: ' + prev(p).t } : { k: 'text', title: k ? 'What is going on here?' : 'Write something for someone to draw', d: k ? prev(p).d : undefined, fields: [{ label: k ? 'It looks like…' : 'Like “a cow at the dentist”', max: 50, pool: WHISPERS }] }, draw ? 70 : 40);
      ps.forEach(p => at(p)[k] = draw ? { p, d: a.get(p) || { h: 1000, s: [] } } : { p, t: a.get(p)?.[0] || pick(WHISPERS) });
    } music(false);
    for (const c of shuffle(ch).slice(0, 6)) {
      allWait('Watch the TV. Look for the exact moment it went wrong.'); const els = [], w = Math.min(17, 88 / steps - 3), row = h('div.link5'); body(row);
      for (const [k, x] of c.entries()) { head(k ? (x.d ? x.p.name + ' drew this' : x.p.name + ' saw this') : x.p.name + ' wrote this'); const e = x.d ? pap(x.d, w, { title: x.p.name, anim: 1.2 }) : h('div.say.note', { style: { width: w + 'rem', background: 'var(--paper)' } }, x.t, h('small', null, x.p.name)); els.push(e); row.append(e); sfx.pop(); await sleep(x.d ? 4 : 3.4); }
      head('What was the best part?', 'Vote on your phone'); const v = await ask(ps, p => ({ k: 'pick', title: 'What was the best part?', opts: c.map((x, i) => ({ i, d: x.d, label: x.d ? x.p.name + '\'s drawing' : '“' + x.t + '”', own: x.p === p })).filter(o => !o.own).map(({ i, d, label }) => ({ i, d, label })) }), 20);
      await tally(els, c.map((x, i) => ({ by: [x.p], n: count(v, i), name: x.p.name })), 300);
    }
  } },
{ name: 'Not a Real Word', kind: 'Writing', tag: 'We make up a word. You decide what it means. The best one goes in the dictionary.',
  rules: ['The TV shows a word that does not exist.', 'Write what it means. Vote for the best meaning.', 'Then everybody uses the word in a sentence, and we vote again.'],
  async run(ps) {
    for (const [r, w] of deal('words', FAKE_WORDS, 2).entries()) {
      head('Word ' + (r + 1) + ' of 2', 'What does it mean?'); body(card(w, 'Write the meaning on your phone.')); music(true);
      const a = await ask(ps, () => ({ k: 'text', title: 'What does “' + w + '” mean?', fields: [{ label: 'It means…', max: 60, pool: FAKE_DEFS }] }), 45); music(false);
      const win = await bestOf(ps, 'What does “' + w + '” mean?', ps.map(p => ({ t: a.get(p)?.[0] || pick(FAKE_DEFS), by: [p] })), 400);
      head('It\'s official', 'Now use it in a sentence'); body(card(w, win.t)); music(true);
      const s = await ask(ps, () => ({ k: 'text', title: 'Use “' + w + '” in a sentence', sub: 'It means: ' + win.t, fields: [{ label: 'Your sentence', max: 60, pool: FAKE_USES }] }), 45); music(false);
      await bestOf(ps, 'Best use of “' + w + '”', ps.map(p => ({ t: s.get(p)?.[0] || pick(FAKE_USES), by: [p] })), 400, 'It means: ' + win.t); if (!r) await scores();
    }
  } },
{ name: 'Wrong Question', kind: 'Faker', tag: 'Everyone answers the same question, except one person who got a different one.',
  rules: ['Everyone answers a question. One person secretly gets a different question.', 'We show the answers first, then the real question.', 'Find the person whose answer doesn\'t fit. If it was you, start explaining.'],
  async run(ps) {
    const order = shuffle(ps);
    for (const [r, [q, odd]] of deal('wrong', WRONG_QS, 3).entries()) {
      const f = order[r % order.length], fi = ps.indexOf(f); head('Round ' + (r + 1) + ' of 3', 'Answer on your phone. Don\'t say it out loud.'); body(card('Shhh.', 'One person has a different question, and they don\'t know it.')); music(true);
      const a = await ask(ps, p => ({ k: 'text', title: p === f ? odd : q, fields: [{ label: 'Your answer', max: 30, pool: WRONG_BOTS }] }), 40); music(false);
      const els = ps.map(p => h('div.note', null, a.get(p)?.[0] || '(no answer)', h('small', null, p.name))); allWait('Look at the answers on the TV.'); head('Here are the answers', 'Does anything seem off?'); body(notesOf(els)); sfx.pop(); await sleep(7);
      head(q, 'That was the real question. Argue!'); allWait('The real question was: ' + q); sfx.slap(); await sleep(18);
      head('Who had the wrong question?', q); const v = await ask(ps, p => ({ k: 'pick', title: 'Who had the wrong question?', sub: 'The real one: ' + q, opts: ps.map(faceOpt).filter(o => ps[o.i] !== p) }), 30);
      const n = ps.map((_, i) => count(v, i)), top = Math.max(...n), caught = top > 0 && n[fi] === top; els.forEach((e, i) => n[i] && e.append(h('div.n', null, n[i]))); allWait('Drumroll…'); head('The wrong question went to…'); sfx.roll(); await sleep(3);
      els[fi].classList.add('win'); for (const [p, i] of v) if (i === fi) p.score += 500; if (!caught) f.score += 1000; head(f.name + '! ' + (caught ? 'Caught.' : 'And they got away with it.'), 'They were asked: ' + odd); caught ? sfx.good() : sfx.bad(); await readTime(odd, 5); if (r < 2) await scores();
    }
  } },
{ name: 'Close Enough', kind: 'Trivia', tag: 'Every answer is a number. You don\'t have to know it. You just have to be close.',
  rules: ['Every answer is a number.', 'Slide to your best guess.', 'The closest guess wins 1000. Second gets 600, third gets 300. A perfect guess gets 500 extra.'],
  async run(ps) {
    for (const [r, q] of deal('nums', NUMBERS, 7).entries()) {
      head('Question ' + (r + 1) + ' of 7', 'Guess on your phone'); body(card('', q.q)); music(true); const g = await ask(ps, () => ({ k: 'num', title: q.q, min: q.min, max: q.max }), 30); music(false);
      const l = ps.filter(p => g.get(p) != null).map(p => ({ p, v: g.get(p), off: Math.abs(g.get(p) - q.a) })).sort((a, b) => a.off - b.off), tiers = [...new Set(l.map(x => x.off))]; allWait('Somebody is about to be very smug.'); head(q.q); sfx.roll(); await sleep(1.6);
      l.forEach(x => { x.pts = ([1000, 600, 300][tiers.indexOf(x.off)] || 0) + (x.off ? 0 : 500); x.p.score += x.pts; });
      head('The answer: ' + q.a, q.q); body(card(String(q.a)), notesOf(l.slice(0, 4).map(x => h('div.note' + (x.off ? '' : '.true'), null, x.p.name + ': ' + x.v, h('small', null, (x.off ? 'Off by ' + x.off : 'Perfect!') + ', +' + x.pts))), '.one')); sfx.good(); await sleep(6); if (r === 3) await scores();
    }
  } },
{ name: 'Line \'Em Up', kind: 'Trivia', tag: 'Five things, all out of order. Put them back before the clock runs out.',
  rules: ['You get five things in the wrong order.', 'Tap them on your phone from first to last.', 'Score 200 for each one in the right spot, and 500 more if you get them all.'],
  async run(ps) {
    for (const [r, q] of deal('line', LINEUPS, 6).entries()) {
      let mix; do mix = shuffle(q.l.map((label, i) => ({ i, label }))); while (mix.every((x, i) => x.i === i)); head(q.q, 'Round ' + (r + 1) + ' of 6'); body(notesOf(mix.map(x => h('div.note', null, x.label)), '.one')); music(true);
      const g = await ask(ps, () => ({ k: 'order', title: q.q, items: mix }), 35); music(false); allWait('Here comes the right order.'); const els = q.l.map((t, i) => h('div.note', { style: { visibility: 'hidden' } }, i + 1 + '. ' + t)); body(notesOf(els, '.one'));
      for (const [i, e] of els.entries()) { e.style.visibility = ''; const ok = ps.filter(p => g.get(p)?.[i] === i); ok.forEach(p => p.score += 200); e.append(h('small', null, ok.length ? (ok.length > 6 ? ok.length + ' people' : ok.map(p => p.name).join(', ')) + ' got it' : 'Nobody got this one')); sfx.pop(); await sleep(1.5); }
      const all = ps.filter(p => g.get(p)?.every((v, i) => v === i)); all.forEach(p => p.score += 500); head(q.q, all.length ? 'Perfect: ' + names(all) : 'Nobody got them all'); all.length ? sfx.good() : sfx.bad(); await sleep(4); if (r === 2) await scores();
    }
  } },
{ name: 'The Blame Game', kind: 'Voting', tag: 'Who in this room would get lost in their own house? Point fingers. Match the crowd.',
  rules: ['The TV asks who in the room is most likely to do something dumb.', 'Pick a person. You can pick yourself.', 'Score 500 if you agree with the most people. Whoever gets blamed scores 300 for their trouble.'],
  async run(ps) {
    for (const [r, q] of deal('blame', BLAMES, 7).entries()) {
      const w = Math.min(9, 88 / Math.ceil(ps.length / (ps.length > 9 ? 2 : 1)) - 3), els = ps.map(p => { const f = face(p, w); f.style.fontSize = '1.7rem'; return f; }); head(q, 'Question ' + (r + 1) + ' of 7'); body(h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '2.4rem', justifyContent: 'center' } }, els)); sfx.pop();
      const v = await ask(ps, () => ({ k: 'pick', title: q, opts: ps.map(faceOpt) }), 25), n = ps.map((_, i) => count(v, i)), top = Math.max(...n); allWait('Counting fingers…'); sfx.roll(); await sleep(1.8); if (!top) { head('Nobody blamed anybody', 'How sweet'); await sleep(3); continue; }
      const bad = ps.filter((_, i) => n[i] === top); els.forEach((e, i) => { if (n[i]) e.append(h('div.n', null, n[i])); if (n[i] < top) e.style.opacity = .5; }); for (const [p, i] of v) if (n[i] === top) p.score += 500; bad.forEach(p => p.score += 300);
      head('It\'s ' + names(bad.slice(0, 3)) + (bad.length > 3 ? ' and more' : ''), q); sfx.bad(); await sleep(5.5); if (r === 3) await scores();
    }
  } },
{ name: 'Spoiled Rotten', kind: 'Trivia', tag: 'Trivia inside a refrigerator. Wrong answers make you go bad.',
  rules: ['You start fresh, with three freshness points.', 'Right answers score more when you\'re fresh. Wrong answers spoil you a little.', 'If you go moldy, one right answer brings you back. The last question is worth triple.'],
  async run(ps) {
    const fresh = new Map(ps.map(p => [p, 3])), Q = deal('triv', TRIVIA, 9);
    for (const [r, q] of Q.entries()) {
      const last = r === Q.length - 1, opts = shuffle([0, 1, 2, 3]).map(i => ({ i, label: q[i + 1] })), els = opts.map(o => h('div.note', null, o.label)); head(q[0], last ? 'Last question. Triple points!' : 'Question ' + (r + 1) + ' of ' + Q.length); body(notesOf(els, '.two')); music(true);
      const v = await ask(ps, p => ({ k: 'pick', title: q[0], sub: fresh.get(p) ? 'Freshness: ' + fresh.get(p) + ' of 3' : 'You\'re moldy. Get this right to come back.', opts }), 20); music(false); allWait('Checking the expiration dates…'); sfx.roll(); await sleep(1.5);
      opts.forEach((o, i) => { const l = ps.filter(p => v.get(p) === o.i); els[i].classList.add(o.i ? 'x' : 'true'); if (l.length) els[i].append(h('small', null, l.length > 8 ? l.length + ' people' : l.map(p => p.name).join(', '))); if (o.i) els[i].style.opacity = .55; });
      ps.forEach(p => { const f = fresh.get(p), ok = v.get(p) === 0; if (ok) { p.score += (200 + 100 * f) * (last ? 3 : 1); if (!f) fresh.set(p, 1); } else fresh.set(p, Math.max(0, f - 1)); });
      const mold = ps.filter(p => !fresh.get(p)); head('It\'s ' + q[1], mold.length ? 'Moldy: ' + names(mold) : 'Everybody is still fresh'); ps.some(p => v.get(p) === 0) ? sfx.good() : sfx.bad(); await sleep(5); if (r === 4) await scores();
    }
  } }
);
