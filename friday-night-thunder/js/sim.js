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
    if (res === 'td') { S.td++; pts = 6 + (R() < .55 + o.kic / 250 ? 1 : R() < .15 ? 2 : 0); }
    else if (res === 'fg') pts = R() < .35 + o.kic / 200 ? 3 : 0;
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
  return { id: FNT.uid(), name, mode: o.mode || 'arcade', quarter: o.quarter, teams: teamIds.slice(), weeks, week: 0, playoffs: null, champ: null, playoffSize: (() => { let want = o.playoffs == null ? 4 : o.playoffs, n = teamIds.length; while (want > n) want /= 2; return want < 2 ? 0 : want; })(), state: !!o.state, pstats: {} };
};
FNT.standings = function (s) {
  const m = {}; s.teams.forEach(id => m[id] = { id, w: 0, l: 0, pf: 0, pa: 0 });
  for (const wk of s.weeks) for (const g of wk) if (g.score) { const H = m[g.h], A = m[g.a]; if (!H || !A) continue; H.pf += g.score[0]; H.pa += g.score[1]; A.pf += g.score[1]; A.pa += g.score[0]; if (g.score[0] > g.score[1]) { H.w++; A.l++; } else { A.w++; H.l++; } }
  return Object.values(m).sort((a, b) => (b.w - b.l) - (a.w - a.l) || (b.pf - b.pa) - (a.pf - a.pa) || b.pf - a.pf);
};
FNT.recordGame = function (s, g, res) {
  g.score = res.score.slice(); g.ot = res.ot; g.sim = !!res.sim;
  for (const p of res.players || []) { const t = s.pstats[p.id] || (s.pstats[p.id] = { id: p.id, name: p.name, team: p.team === 0 ? g.h : g.a, pos: p.pos, g: 0 }); t.g++; for (const k in p) if (typeof p[k] === 'number' && k !== 'team') t[k] = (t[k] || 0) + p[k]; }
  FNT.advanceSeason(s); FNT.store();
};
FNT.seasonGames = function (s) { if (s.champ) return []; if (s.playoffs) return s.playoffs[s.playoffs.length - 1]; return s.weeks[s.week] || []; };
FNT.advanceSeason = function (s) {
  if (s.champ) return;
  if (!s.playoffs) {
    while (s.week < s.weeks.length && s.weeks[s.week].every(g => g.score)) s.week++;
    if (s.week < s.weeks.length) return;
    const st = FNT.standings(s);
    if (s.playoffSize < 2) { s.champ = st[0].id; return; }
    // seed 1 hosts the last seed, 2 hosts the next to last, and so on; winners then meet so the top seeds stay apart
    const n = s.playoffSize, rd = []; for (let i = 0; i < n / 2; i++) rd.push({ h: st[i].id, a: st[n - 1 - i].id, seed: [i + 1, n - i] }); s.playoffs = [rd]; return;
  }
  const rd = s.playoffs[s.playoffs.length - 1]; if (!rd.every(g => g.score)) return;
  const win = rd.map(g => g.score[0] > g.score[1] ? g.h : g.a);
  if (win.length === 1) s.champ = win[0]; else { const nx = []; for (let i = 0; i < win.length / 2; i++) nx.push({ h: win[i], a: win[win.length - 1 - i] }); s.playoffs.push(nx); }
};
// what a playoff round is called, by how many games it has
FNT.roundName = function (s, games) { const n = games.length; return s.state ? (n === 1 ? 'State Championship' : n === 2 ? 'State Semifinals' : n === 4 ? 'Regional Finals' : 'Regional Semifinals') : (n === 1 ? 'Championship game' : n === 2 ? 'Semifinals' : n === 4 ? 'Quarterfinals' : 'First round'); };
FNT.simSeasonGame = function (s, g) { const h = FNT.team(g.h), a = FNT.team(g.a); if (!h || !a) { g.score = h ? [2, 0] : [0, 2]; FNT.advanceSeason(s); return; } FNT.recordGame(s, g, FNT.simGame(h, a, s.mode)); };
})();
