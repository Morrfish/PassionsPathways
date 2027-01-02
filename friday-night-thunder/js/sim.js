/* Friday Night Thunder: simulated games and seasons. A simulated game is played drive by drive from the two teams'
   ratings (built from the players' stats and the coaching staff), so editing a roster changes how a team does. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {};
FNT.simGame = function (home, away, mode) {
  const R = Math.random, rt = [FNT.teamRating(home, mode), FNT.teamRating(away, mode)], teams = [home, away];
  const score = [0, 0], byQ = [[0, 0, 0, 0], [0, 0, 0, 0]], stats = [0, 1].map(() => ({ plays: 0, pass: 0, rush: 0, att: 0, comp: 0, td: 0, to: 0, sacks: 0, hits: 0, first: 0, pen: 0 })), P = {};
  const ps = (t, p) => P[p.id] || (P[p.id] = { id: p.id, name: p.name, team: t, pos: p.pos, pYd: 0, pAtt: 0, pCmp: 0, pTD: 0, int: 0, rYd: 0, rAtt: 0, cYd: 0, rec: 0, td: 0, tk: 0, sk: 0, pick: 0, bigHit: 0, ff: 0 });
  const top = (t, pos, n) => teams[t].roster.filter(p => p.pos === pos).sort((a, b) => FNT.ovr(b) - FNT.ovr(a)).slice(0, n);
  const drives = mode === 'classic' ? 11 : 9;
  function drive(t, q) {
    const o = rt[t], d = rt[1 - t], edge = (o.off - d.def) / 100 + (t === 0 ? .015 : 0), oc = FNT.coach(teams[t], 'Offensive Coordinator'), S = stats[t];
    const qb = top(t, 'QB', 1)[0], rbs = top(t, 'RB', 2), wrs = top(t, 'WR', 3).concat(top(t, 'TE', 1)), def = teams[1 - t].roster.filter(p => 'DLLBDB'.includes(p.pos));
    let yards = 20 + Math.floor(R() * 15), plays = 0, res = null;
    while (!res && plays < 14) {
      plays++; S.plays++; const pass = R() < oc.pass / 100 * .7 + .15, tk = def[Math.floor(R() * def.length)]; if (tk) ps(1 - t, tk).tk++;
      if (pass && qb) {
        S.att++; ps(t, qb).pAtt++;
        const x = R();
        if (x < .035 - edge * .05) { S.to++; res = 'to'; ps(t, qb).int++; const dbs = top(1 - t, 'DB', 4); if (dbs.length) ps(1 - t, dbs[Math.floor(R() * dbs.length)]).pick++; break; }
        if (x < .09 - edge * .05) { stats[1 - t].sacks++; if (tk) ps(1 - t, tk).sk++; yards -= 6; continue; }
        if (R() < .56 + edge * .5) { const g = Math.round(4 + R() * R() * 34 * (1 + edge)), w = wrs[Math.floor(R() * R() * wrs.length)] || qb; yards += g; S.pass += g; S.comp++; ps(t, qb).pCmp++; ps(t, qb).pYd += g; ps(t, w).rec++; ps(t, w).cYd += g; if (yards >= 100) { ps(t, qb).pTD++; ps(t, w).td++; } }
      } else {
        const r = rbs[Math.floor(R() * R() * rbs.length)] || qb, g = Math.round(-2 + R() * 7 * (1 + edge) + (R() < .08 ? R() * 30 : 0)); yards += g; S.rush += g; if (r) { ps(t, r).rAtt++; ps(t, r).rYd += g; if (yards >= 100) ps(t, r).td++; }
        if (R() < .012) { S.to++; res = 'to'; break; }
      }
      if (yards >= 100) { res = 'td'; break; }
      if (plays % 3 === 0) { if (R() > (mode === 'classic' ? .7 : .8) + edge * .9) res = yards > 62 ? 'fg' : 'punt'; else S.first++; }
    }
    if (!res) res = yards > 62 ? 'fg' : 'punt';
    let pts = 0;
    const k = top(t, 'K', 1)[0], add = key => { if (k) { const e = ps(t, k); e[key] = (e[key] || 0) + 1; } };
    if (res === 'td') { S.td++; if (R() < .55 + o.kic / 250) { pts = 7; add('xpA'); add('xpM'); } else if (R() < .5) { pts = 6; add('xpA'); } else pts = 6 + (R() < .3 ? 2 : 0); }
    else if (res === 'fg') { add('fgA'); if (R() < .35 + o.kic / 200) { pts = 3; add('fgM'); } }
    score[t] += pts; byQ[t][q] += pts;
  }
  for (let i = 0; i < drives; i++) { const q = Math.min(3, Math.floor(i * 4 / drives)); drive(i % 2, q); drive(1 - i % 2, q); }
  let ot = false; while (score[0] === score[1]) { ot = true; drive(0, 3); drive(1, 3); }
  for (const s of stats) { s.pass = Math.max(0, s.pass); }
  return { score, byQ, stats, players: Object.values(P), ot, sim: true };
};

/* ---------- seasons ---------- */
// round-robin: every team plays every other team once (weeks = teams - 1, or one more with a bye for an odd count)
FNT.newSeason = function (name, teamIds, o) {
  const ids = teamIds.slice(); if (ids.length % 2) ids.push(null);
  const n = ids.length, weeks = [], maxW = Math.min(o.weeks || n - 1, n - 1);
  for (let w = 0; w < maxW; w++) {
    const games = [];
    for (let i = 0; i < n / 2; i++) { const a = ids[i], b = ids[n - 1 - i]; if (a && b) games.push((w + i) % 2 ? { h: a, a: b } : { h: b, a: a }); }
    weeks.push(games); ids.splice(1, 0, ids.pop());
  }
  return { id: FNT.uid(), name, mode: o.mode || 'arcade', quarter: o.quarter, teams: teamIds.slice(), weeks, week: 0, playoffs: null, champ: null, playoffSize: o.region ? FNT.REGION.spots : (() => { let want = o.playoffs == null ? 4 : o.playoffs, n = teamIds.length; while (want > n) want /= 2; return want < 2 ? 0 : want; })(), state: !!o.state, region: !!o.region, pstats: {} };
};
FNT.standings = function (s) {
  const m = {}; s.teams.forEach(id => m[id] = { id, w: 0, l: 0, pf: 0, pa: 0 });
  for (const wk of s.weeks) for (const g of wk) if (g.score) { const H = m[g.h], A = m[g.a]; if (!H || !A) continue; H.pf += g.score[0]; H.pa += g.score[1]; A.pf += g.score[1]; A.pa += g.score[0]; if (g.score[0] > g.score[1]) { H.w++; A.l++; } else { A.w++; H.l++; } }
  return Object.values(m).sort((a, b) => (b.w - b.l) - (a.w - a.l) || (b.pf - b.pa) - (a.pf - a.pa) || b.pf - a.pf);
};
FNT.recordGame = function (s, g, res) {
  g.score = res.score.slice(); g.ot = res.ot; g.sim = !!res.sim;
  /* season totals for every player, plus one short line per game so a player's game log can be shown */
  const wk = s.playoffs ? FNT.roundName(s, s.playoffs[s.playoffs.length - 1]) : 'Week ' + (s.week + 1), log = s.glog || (s.glog = {});
  for (const p of res.players || []) {
    const t = s.pstats[p.id] || (s.pstats[p.id] = { id: p.id, name: p.name, team: p.team === 0 ? g.h : g.a, pos: p.pos, g: 0 }); t.g++;
    const line = { w: wk, o: p.team === 0 ? g.a : g.h, at: p.team === 0 ? 0 : 1, r: res.score[p.team] + '-' + res.score[1 - p.team] };
    for (const k in p) if (typeof p[k] === 'number' && k !== 'team') { t[k] = (t[k] || 0) + p[k]; if (p[k]) line[k] = p[k]; }
    (log[p.id] || (log[p.id] = [])).push(line);
  }
  FNT.advanceSeason(s); FNT.store();
};
FNT.seasonGames = function (s) { if (s.champ) return []; if (s.playoffs) return s.playoffs[s.playoffs.length - 1]; return s.weeks[s.week] || []; };
FNT.advanceSeason = function (s) {
  if (s.champ) return;
  if (!s.playoffs) {
    while (s.week < s.weeks.length && s.weeks[s.week].every(g => g.score)) s.week++;
    if (s.week < s.weeks.length) return;
    if (s.region) return FNT.regionBracket(s);
    const st = FNT.standings(s);
    if (s.playoffSize < 2) { s.champ = st[0].id; return; }
    // seed 1 hosts the last seed, 2 hosts the next to last, and so on; winners then meet so the top seeds stay apart
    const n = s.playoffSize, rd = []; for (let i = 0; i < n / 2; i++) rd.push({ h: st[i].id, a: st[n - 1 - i].id, seed: [i + 1, n - i] }); s.playoffs = [rd]; return;
  }
  const rd = s.playoffs[s.playoffs.length - 1]; if (!rd.every(g => g.score)) return;
  const win = rd.map(g => g.score[0] > g.score[1] ? g.h : g.a);
  /* the four top seeds sat out the first round; now each one hosts a first-round winner */
  if (s.byes && s.playoffs.length === 1) { s.playoffs.push(s.byes.map((id, i) => ({ h: id, a: win[i], seed: [i + 1, 0] }))); return; }
  if (win.length === 1) s.champ = win[0]; else { const nx = []; for (let i = 0; i < win.length / 2; i++) nx.push({ h: win[i], a: win[win.length - 1 - i] }); s.playoffs.push(nx); }
};
// Regional playoffs: every school in Hardin Northern's region is ranked, whether it is in this league or not.
// League teams bring the record they earned; the other schools get a ten-game season simmed against each other.
FNT.regionBracket = function (s) {
  const all = FNT.REGION.ids.filter(id => FNT.team(id)), mine = {}, T = {};
  FNT.standings(s).forEach(r => mine[r.id] = r);
  const out = all.filter(id => !mine[id]);
  out.forEach(id => T[id] = { id, w: 0, l: 0, pf: 0, pa: 0, sim: true });
  if (out.length > 1) for (let wk = 0; wk < 10; wk++) {
    const o = out.slice().sort(() => Math.random() - .5);
    for (let i = 0; i + 1 < o.length; i += 2) { const h = T[o[i]], a = T[o[i + 1]], sc = FNT.simGame(FNT.team(h.id), FNT.team(a.id), s.mode).score; h.pf += sc[0]; h.pa += sc[1]; a.pf += sc[1]; a.pa += sc[0]; if (sc[0] > sc[1]) { h.w++; a.l++; } else { a.w++; h.l++; } }
  }
  all.forEach(id => { if (mine[id]) T[id] = Object.assign({}, mine[id]); });
  const pct = r => r.w / Math.max(1, r.w + r.l), per = r => (r.pf - r.pa) / Math.max(1, r.w + r.l);
  const tab = Object.values(T).sort((a, b) => pct(b) - pct(a) || per(b) - per(a));
  s.regionTable = tab;
  if (tab.length < 2) { s.champ = tab.length ? tab[0].id : FNT.standings(s)[0].id; return; }
  if (tab.length >= 12) {
    s.byes = tab.slice(0, 4).map(r => r.id);
    s.playoffs = [[[8, 9], [7, 10], [6, 11], [5, 12]].map(p => ({ h: tab[p[0] - 1].id, a: tab[p[1] - 1].id, seed: p }))]; return;
  }
  let n = 2; while (n * 2 <= tab.length) n *= 2;
  const rd = []; for (let i = 0; i < n / 2; i++) rd.push({ h: tab[i].id, a: tab[n - 1 - i].id, seed: [i + 1, n - i] }); s.playoffs = [rd];
};
// what a playoff round is called, by how many games it has
FNT.roundName = function (s, games) { const n = games.length; if (s.region) return n === 1 ? 'Regional Final' : n === 2 ? 'Regional Semifinals' : s.byes && s.playoffs && games === s.playoffs[0] ? 'Regional First Round' : n === 4 ? 'Regional Quarterfinals' : 'Regional First Round'; return s.state ? (n === 1 ? 'State Championship' : n === 2 ? 'State Semifinals' : n === 4 ? 'Regional Finals' : 'Regional Semifinals') : (n === 1 ? 'Championship game' : n === 2 ? 'Semifinals' : n === 4 ? 'Quarterfinals' : 'First round'); };
FNT.simSeasonGame = function (s, g) { const h = FNT.team(g.h), a = FNT.team(g.a); if (!h || !a) { g.score = h ? [2, 0] : [0, 2]; FNT.advanceSeason(s); return; } FNT.recordGame(s, g, FNT.simGame(h, a, s.mode)); };
})();
