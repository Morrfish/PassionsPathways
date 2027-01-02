/* Friday Night Thunder: teams, rosters, coaches and saving.
   Everything the player can edit lives in one save object (FNT.save) kept in this browser's localStorage. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {};

/* ---------- small helpers ---------- */
FNT.rng = function (seed) {            // seeded random numbers, so the built-in rosters are the same on every computer
  let a = seed >>> 0;
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
};
FNT.hash = function (s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
FNT.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
FNT.uid = () => 'x' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
FNT.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- player stats ---------- */
FNT.STATS = [
  ['spd', 'Speed'], ['str', 'Strength'], ['agi', 'Agility'], ['thp', 'Throw Power'], ['tha', 'Throw Accuracy'],
  ['cat', 'Catching'], ['tck', 'Tackling'], ['blk', 'Blocking'], ['kic', 'Kicking'], ['awr', 'Awareness']
];
// special powers a created player can be given
FNT.POWERS = [['hands', 'Sure Hands', 'Catches every pass that reaches him'], ['tank', 'Hard to Tackle', 'Shrugs off more than half of all tackles'], ['hammer', 'Big Hitter', 'Every tackle he makes is a big hit'], ['rocket', 'Lightning Speed', 'Faster than anyone on the field']];
FNT.POSITIONS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'K'];
FNT.POS_NAMES = { QB: 'Quarterback', RB: 'Running Back', WR: 'Wide Receiver', TE: 'Tight End', OL: 'Offensive Line', DL: 'Defensive Line', LB: 'Linebacker', DB: 'Defensive Back', K: 'Kicker' };
// the typical player at each spot:  spd str agi thp tha cat tck blk kic awr
const BASE = {
  QB: [60, 55, 62, 80, 78, 40, 30, 30, 35, 75], RB: [82, 68, 82, 40, 35, 65, 40, 50, 30, 68], WR: [85, 52, 80, 35, 30, 82, 35, 40, 30, 68],
  TE: [68, 75, 65, 35, 30, 72, 45, 70, 30, 68], OL: [48, 85, 45, 25, 20, 30, 40, 84, 20, 68], DL: [58, 84, 55, 25, 20, 30, 78, 60, 20, 68],
  LB: [70, 76, 68, 30, 25, 50, 82, 55, 25, 70], DB: [84, 55, 80, 30, 25, 66, 70, 40, 25, 70], K: [55, 50, 50, 45, 40, 35, 30, 30, 84, 68]
};
// how much each stat counts toward a player's overall at his spot
const WEIGHT = {
  QB: { thp: 3, tha: 4, awr: 2, spd: 1, agi: 1 }, RB: { spd: 4, agi: 3, str: 2, cat: 1, awr: 1 }, WR: { spd: 3, cat: 4, agi: 2, awr: 1 },
  TE: { cat: 3, blk: 3, str: 2, spd: 1, awr: 1 }, OL: { blk: 5, str: 4, awr: 1 }, DL: { tck: 4, str: 4, spd: 1, awr: 1 },
  LB: { tck: 4, str: 2, spd: 2, awr: 2 }, DB: { spd: 4, agi: 2, tck: 2, cat: 1, awr: 2 }, K: { kic: 8, awr: 1 }
};
FNT.ovr = function (p) {
  const w = WEIGHT[p.pos] || WEIGHT.WR; let s = 0, n = 0;
  for (const k in w) { s += (p.stats[k] || 0) * w[k]; n += w[k]; }
  let pw = 0; if (p.pow) for (const k in p.pow) if (p.pow[k]) pw++;
  return Math.min(99, Math.round(s / n) + pw * 4);
};
FNT.baseStats = function (pos) { const o = {}; FNT.STATS.forEach((s, i) => o[s[0]] = BASE[pos][i]); return o; };

const FIRST = 'Jake,Cole,Mason,Eli,Wyatt,Luke,Owen,Caleb,Gavin,Carter,Hunter,Logan,Brady,Tyler,Austin,Blake,Chase,Dylan,Ethan,Garrett,Trent,Isaac,Jaxon,Kaden,Landon,Max,Nolan,Parker,Reid,Seth,Tanner,Wade,Zane,Colt,Drew,Grant,Jace,Levi,Micah,Noah,Bryce,Cody,Dalton,Evan,Griffin,Hayden,Ian,Jonah,Kyle,Marcus,Nate,Riley,Sam,Trey,Will,Xavier,Andre,Darius,Malik,Devin'.split(',');
const LAST = 'Miller,Baker,Hartman,Schroeder,Crawford,Dillon,Fisher,Gibson,Hoffman,Jenkins,Keller,Lambert,Marshall,Nichols,Osborne,Palmer,Quinn,Reynolds,Stover,Tucker,Underwood,Vance,Walker,Yoder,Zimmerman,Bishop,Carver,Dawson,Ellis,Foster,Graham,Hale,Ingram,Jordan,Knight,Lowe,Mercer,Nash,Ortiz,Price,Rhodes,Sawyer,Tate,Webb,York,Abbott,Barnes,Cross,Drake,Frost,Greer,Holt,Kemp,Lang,Moss,Pruitt,Rowe,Shaw,Thorne,West'.split(',');
const COACH_LAST = 'Anderson,Bennett,Callahan,Dunn,Ferris,Gallagher,Hensley,Kirkland,Lawson,McBride,Norris,Paxton,Radcliff,Sutter,Tolliver,Wheeler'.split(',');
const NUMS = { QB: [1, 19], RB: [20, 49], WR: [1, 19, 80, 89], TE: [80, 89], OL: [50, 79], DL: [50, 79, 90, 99], LB: [40, 59], DB: [20, 49], K: [1, 19] };

FNT.newPlayer = function (pos, rnd, used, boost) {
  rnd = rnd || Math.random; used = used || {}; boost = boost || 0;
  const stats = {};
  FNT.STATS.forEach((s, i) => { stats[s[0]] = Math.round(FNT.clamp(BASE[pos][i] + boost + (rnd() + rnd() + rnd() - 1.5) * 12, 15, 99)); });
  const r = NUMS[pos]; let num = 0;
  for (let t = 0; t < 60; t++) { const k = Math.floor(rnd() * r.length / 2) * 2; num = r[k] + Math.floor(rnd() * (r[k + 1] - r[k] + 1)); if (!used[num]) break; }
  used[num] = 1;
  return {
    id: FNT.uid() + Math.floor(rnd() * 1e5), name: FIRST[Math.floor(rnd() * FIRST.length)] + ' ' + LAST[Math.floor(rnd() * LAST.length)], num, pos,
    skin: Math.floor(rnd() * 6), size: 1, stats,
    acc: { neckRoll: pos === 'LB' && rnd() < .5 || pos === 'DL' && rnd() < .3, ribPads: pos === 'QB' || rnd() < .15, visor: rnd() < .18, towel: rnd() < .25, bands: rnd() < .4, shirt: rnd() < .5 ? 'tee' : 'none' }
  };
};
// a full roster: enough players for 11-on-11 on both sides of the ball
const ROSTER_SHAPE = { QB: 2, RB: 3, WR: 4, TE: 2, OL: 6, DL: 5, LB: 4, DB: 5, K: 1 };
FNT.makeRoster = function (seed, boost) {
  const rnd = FNT.rng(seed), used = {}, out = [];
  for (const pos of FNT.POSITIONS) for (let i = 0; i < ROSTER_SHAPE[pos]; i++) out.push(FNT.newPlayer(pos, rnd, used, (boost || 0) - i * 3));
  return out;
};
FNT.makeCoaches = function (seed) {
  const rnd = FNT.rng(seed + 77), nm = () => 'Coach ' + COACH_LAST[Math.floor(rnd() * COACH_LAST.length)];
  return [
    { role: 'Head Coach', name: nm(), rating: 65 + Math.floor(rnd() * 20), pass: 50, aggr: 40 + Math.floor(rnd() * 30) },
    { role: 'Offensive Coordinator', name: nm(), rating: 60 + Math.floor(rnd() * 25), pass: 35 + Math.floor(rnd() * 40), aggr: 50 },
    { role: 'Defensive Coordinator', name: nm(), rating: 60 + Math.floor(rnd() * 25), pass: 50, aggr: 30 + Math.floor(rnd() * 45) }
  ];
};
FNT.COACH_ROLES = ['Head Coach', 'Offensive Coordinator', 'Defensive Coordinator', 'Special Teams Coach', 'Line Coach', 'Receivers Coach', 'Strength Coach', 'Assistant Coach'];
FNT.coach = (team, role) => (team.coaches || []).find(c => c.role === role) || { rating: 60, pass: 50, aggr: 50, name: 'Coach' };

/* ---------- the built-in schools ----------
   colors: [main, second, third].  conf = the league the team plays in (it can be changed in the team editor). */
const BVC = 'Blanchard Valley Conference';
FNT.SCHOOLS = [
  { id: 'hardin-northern', name: 'Hardin Northern', mascot: 'Polar Bears', abbr: 'HN', town: 'Dola', county: 'Hardin', conf: BVC, colors: ['#030606', '#ffc638', '#ffffff'] },
  { id: 'ada', name: 'Ada', mascot: 'Bulldogs', abbr: 'ADA', town: 'Ada', county: 'Hardin', conf: 'Northwest Conference', colors: ['#4b2e83', '#b7a57a', '#ffffff'] },
  { id: 'arlington', name: 'Arlington', mascot: 'Red Devils', abbr: 'ARL', town: 'Arlington', county: 'Hancock', conf: BVC, colors: ['#c8102e', '#111111', '#ffffff'] },
  { id: 'cory-rawson', name: 'Cory-Rawson', mascot: 'Hornets', abbr: 'CR', town: 'Rawson', county: 'Hancock', conf: BVC, colors: ['#008000', '#f7cd08', '#ffffff'] },
  { id: 'arcadia', name: 'Arcadia', mascot: 'Redskins', abbr: 'ARC', town: 'Arcadia', county: 'Hancock', conf: BVC, colors: ['#a6192e', '#ffffff', '#9aa0a6'] },
  { id: 'mccomb', name: 'McComb', mascot: 'Panthers', abbr: 'MCC', town: 'McComb', county: 'Hancock', conf: BVC, colors: ['#c8102e', '#111111', '#ffffff'] },
  { id: 'leipsic', name: 'Leipsic', mascot: 'Vikings', abbr: 'LEI', town: 'Leipsic', county: 'Putnam', conf: BVC, colors: ['#4f2683', '#ffc62f', '#ffffff'] },
  { id: 'vanlue', name: 'Vanlue', mascot: 'Wildcats', abbr: 'VAN', town: 'Vanlue', county: 'Hancock', conf: BVC, colors: ['#a51c24', '#a7a9ac', '#ffffff'] },
  { id: 'liberty-benton', name: 'Liberty-Benton', mascot: 'Eagles', abbr: 'LB', town: 'Findlay', county: 'Hancock', conf: BVC, colors: ['#003da5', '#ffffff', '#c8102e'] },
  { id: 'van-buren', name: 'Van Buren', mascot: 'Black Knights', abbr: 'VB', town: 'Van Buren', county: 'Hancock', conf: BVC, colors: ['#111111', '#f78429', '#ffffff'] },
  { id: 'usv', name: 'Upper Scioto Valley', mascot: 'Rams', abbr: 'USV', town: 'McGuffey', county: 'Hardin', conf: 'Northwest Central Conference', colors: ['#c82128', '#111111', '#ffffff'] },
  { id: 'riverdale', name: 'Riverdale', mascot: 'Falcons', abbr: 'RIV', town: 'Mount Blanchard', county: 'Hancock', conf: BVC, colors: ['#004687', '#ffffff', '#b8c4ca'] },
  { id: 'kenton', name: 'Kenton', mascot: 'Wildcats', abbr: 'KEN', town: 'Kenton', county: 'Hardin', conf: 'Western Buckeye League', colors: ['#ed1d25', '#ffffff', '#111111'] },
  // more schools from the surrounding area
  { id: 'bluffton', name: 'Bluffton', mascot: 'Pirates', abbr: 'BLU', town: 'Bluffton', county: 'Allen', conf: 'Northwest Conference', colors: ['#cc0a00', '#ffffff', '#111111'] },
  { id: 'pandora-gilboa', name: 'Pandora-Gilboa', mascot: 'Rockets', abbr: 'PG', town: 'Pandora', county: 'Putnam', conf: BVC, colors: ['#bb0000', '#a6a6a6', '#ffffff'] },
  { id: 'elmwood', name: 'Elmwood', mascot: 'Royals', abbr: 'ELM', town: 'Bloomdale', county: 'Wood', conf: BVC, colors: ['#1d3fa5', '#ffffff', '#c0c4cc'] },
  { id: 'north-baltimore', name: 'North Baltimore', mascot: 'Tigers', abbr: 'NB', town: 'North Baltimore', county: 'Wood', conf: 'Northwest Central Conference', colors: ['#f47b20', '#111111', '#ffffff'] },
  { id: 'ridgemont', name: 'Ridgemont', mascot: 'Golden Gophers', abbr: 'RMT', town: 'Mount Victory', county: 'Hardin', conf: 'Northwest Central Conference', colors: ['#3f6b1f', '#e8b923', '#ffffff'] },
  { id: 'perry', name: 'Perry', mascot: 'Commodores', abbr: 'PER', town: 'Lima', county: 'Allen', conf: 'Northwest Central Conference', colors: ['#cc0000', '#ffffff', '#111111'] },
  { id: 'waynesfield-goshen', name: 'Waynesfield-Goshen', mascot: 'Tigers', abbr: 'WG', town: 'Waynesfield', county: 'Auglaize', conf: 'Northwest Central Conference', colors: ['#1d4fb5', '#f2c230', '#ffffff'] },
  { id: 'elgin', name: 'Elgin', mascot: 'Comets', abbr: 'ELG', town: 'Marion', county: 'Marion', conf: 'Northwest Central Conference', colors: ['#c8102e', '#8a8d8f', '#ffffff'] },
  { id: 'ridgedale', name: 'Ridgedale', mascot: 'Rockets', abbr: 'RDG', town: 'Morral', county: 'Marion', conf: 'Northwest Central Conference', colors: ['#9f2324', '#8cc4e8', '#ffffff'] },
  { id: 'lima-cc', name: 'Lima Central Catholic', mascot: 'Thunderbirds', abbr: 'LCC', town: 'Lima', county: 'Allen', conf: 'Northwest Conference', colors: ['#de333b', '#6cace4', '#ffffff'] },
  { id: 'spencerville', name: 'Spencerville', mascot: 'Bearcats', abbr: 'SPE', town: 'Spencerville', county: 'Allen', conf: 'Northwest Conference', colors: ['#111111', '#ffffff', '#c8102e'] },
  { id: 'allen-east', name: 'Allen East', mascot: 'Mustangs', abbr: 'AE', town: 'Harrod', county: 'Allen', conf: 'Northwest Conference', colors: ['#1d4fb5', '#ffffff', '#111111'] },
  { id: 'delphos-jefferson', name: 'Delphos Jefferson', mascot: 'Wildcats', abbr: 'DJ', town: 'Delphos', county: 'Allen', conf: 'Northwest Conference', colors: ['#c8102e', '#ffffff', '#111111'] },
  { id: 'columbus-grove', name: 'Columbus Grove', mascot: 'Bulldogs', abbr: 'CG', town: 'Columbus Grove', county: 'Putnam', conf: 'Northwest Conference', colors: ['#c40000', '#8a8d8f', '#ffffff'] },
  { id: 'crestview', name: 'Crestview', mascot: 'Knights', abbr: 'CV', town: 'Convoy', county: 'Van Wert', conf: 'Northwest Conference', colors: ['#1f4e9e', '#c8102e', '#ffffff'] },
  { id: 'shawnee', name: 'Shawnee', mascot: 'Indians', abbr: 'SHA', town: 'Lima', county: 'Allen', conf: 'Western Buckeye League', colors: ['#c8102e', '#111111', '#ffffff'] },
  { id: 'bath', name: 'Bath', mascot: 'Wildcats', abbr: 'BATH', town: 'Lima', county: 'Allen', conf: 'Western Buckeye League', colors: ['#6cace4', '#f2c200', '#ffffff'] },
  { id: 'elida', name: 'Elida', mascot: 'Bulldogs', abbr: 'ELI', town: 'Elida', county: 'Allen', conf: 'Western Buckeye League', colors: ['#f47b20', '#111111', '#ffffff'] },
  { id: 'ottawa-glandorf', name: 'Ottawa-Glandorf', mascot: 'Titans', abbr: 'OG', town: 'Ottawa', county: 'Putnam', conf: 'Western Buckeye League', colors: ['#00274c', '#ffcb05', '#ffffff'] },
  { id: 'wapakoneta', name: 'Wapakoneta', mascot: 'Redskins', abbr: 'WAP', town: 'Wapakoneta', county: 'Auglaize', conf: 'Western Buckeye League', colors: ['#e41b22', '#ffffff', '#111111'] },
  { id: 'celina', name: 'Celina', mascot: 'Bulldogs', abbr: 'CEL', town: 'Celina', county: 'Mercer', conf: 'Western Buckeye League', colors: ['#00843d', '#ffffff', '#111111'] },
  { id: 'st-marys', name: 'St. Marys Memorial', mascot: 'Roughriders', abbr: 'SM', town: 'St. Marys', county: 'Auglaize', conf: 'Western Buckeye League', colors: ['#0033cc', '#ffc300', '#ffffff'] },
  { id: 'van-wert', name: 'Van Wert', mascot: 'Cougars', abbr: 'VW', town: 'Van Wert', county: 'Van Wert', conf: 'Western Buckeye League', colors: ['#c8102e', '#8a8d8f', '#ffffff'] },
  { id: 'defiance', name: 'Defiance', mascot: 'Bulldogs', abbr: 'DEF', town: 'Defiance', county: 'Defiance', conf: 'Western Buckeye League', colors: ['#2f55b1', '#ffffff', '#111111'] },
  { id: 'findlay', name: 'Findlay', mascot: 'Trojans', abbr: 'FIN', town: 'Findlay', county: 'Hancock', conf: 'Northern Lakes League', colors: ['#003087', '#ffc72c', '#ffffff'] },
  { id: 'lima-senior', name: 'Lima Senior', mascot: 'Spartans', abbr: 'LS', town: 'Lima', county: 'Allen', conf: 'Independent', colors: ['#b80028', '#9a9a9a', '#ffffff'] },
  { id: 'delphos-st-johns', name: "Delphos St. John's", mascot: 'Blue Jays', abbr: 'DSJ', town: 'Delphos', county: 'Allen', conf: 'Midwest Athletic Conference', colors: ['#1d4fb5', '#f2c230', '#ffffff'] },
  { id: 'carey', name: 'Carey', mascot: 'Blue Devils', abbr: 'CAR', town: 'Carey', county: 'Wyandot', conf: 'Northern 10 Conference', colors: ['#14284b', '#ffffff', '#9aa0a6'] },
  { id: 'upper-sandusky', name: 'Upper Sandusky', mascot: 'Rams', abbr: 'US', town: 'Upper Sandusky', county: 'Wyandot', conf: 'Northern 10 Conference', colors: ['#111111', '#f47b20', '#ffffff'] },
  { id: 'hopewell-loudon', name: 'Hopewell-Loudon', mascot: 'Chieftains', abbr: 'HL', town: 'Bascom', county: 'Seneca', conf: 'Northern 10 Conference', colors: ['#c8102e', '#8a8d8f', '#ffffff'] },
  { id: 'fostoria', name: 'Fostoria', mascot: 'Redmen', abbr: 'FOS', town: 'Fostoria', county: 'Seneca', conf: 'Northern Buckeye Conference', colors: ['#e9191c', '#111111', '#ffffff'] },
  { id: 'bellefontaine', name: 'Bellefontaine', mascot: 'Chieftains', abbr: 'BEL', town: 'Bellefontaine', county: 'Logan', conf: 'Central Buckeye Conference', colors: ['#111111', '#c8102e', '#ffffff'] },
  { id: 'benjamin-logan', name: 'Benjamin Logan', mascot: 'Raiders', abbr: 'BL', town: 'Bellefontaine', county: 'Logan', conf: 'Central Buckeye Conference', colors: ['#111111', '#c79d33', '#ffffff'] },
  { id: 'indian-lake', name: 'Indian Lake', mascot: 'Lakers', abbr: 'IL', town: 'Lewistown', county: 'Logan', conf: 'Central Buckeye Conference', colors: ['#c8102e', '#ffffff', '#111111'] },
  // the rest of Hardin Northern's playoff region (Division VII, Region 28 on the state's 2026 list)
  { id: 'triad', name: 'Triad', mascot: 'Cardinals', abbr: 'TRI', town: 'North Lewisburg', county: 'Champaign', conf: 'Ohio Heritage Conference', colors: ['#cc0022', '#ffffff', '#222222'] },
  { id: 'new-bremen', name: 'New Bremen', mascot: 'Cardinals', abbr: 'NBR', town: 'New Bremen', county: 'Auglaize', conf: 'Midwest Athletic Conference', colors: ['#9b1b30', '#f2b632', '#ffffff'] },
  { id: 'manchester', name: 'Manchester', mascot: 'Greyhounds', abbr: 'MAN', town: 'Manchester', county: 'Adams', conf: 'Southern Hills Athletic Conference', colors: ['#1f4fb0', '#e0b020', '#ffffff'] },
  { id: 'ansonia', name: 'Ansonia', mascot: 'Tigers', abbr: 'ANS', town: 'Ansonia', county: 'Darke', conf: 'Western Ohio Athletic Conference', colors: ['#f26a1b', '#111111', '#ffffff'] },
  { id: 'cincinnati-country-day', name: 'Cincinnati Country Day', mascot: 'Nighthawks', abbr: 'CCD', town: 'Cincinnati', county: 'Hamilton', conf: 'Miami Valley Conference', colors: ['#022c66', '#ffffff', '#5d9be0'] },
  { id: 'twin-valley-south', name: 'Twin Valley South', mascot: 'Panthers', abbr: 'TVS', town: 'West Alexandria', county: 'Preble', conf: 'Western Ohio Athletic Conference', colors: ['#cc0022', '#8a8d8f', '#ffffff'] },
  { id: 'tri-county-north', name: 'Tri-County North', mascot: 'Panthers', abbr: 'TCN', town: 'Lewisburg', county: 'Preble', conf: 'Western Ohio Athletic Conference', colors: ['#b8102a', '#6e7174', '#ffffff'] },
  { id: 'minster', name: 'Minster', mascot: 'Wildcats', abbr: 'MIN', town: 'Minster', county: 'Auglaize', conf: 'Midwest Athletic Conference', colors: ['#f26a1b', '#111111', '#ffffff'] },
  { id: 'southeastern', name: 'Southeastern', mascot: 'Trojans', abbr: 'SE', town: 'South Charleston', county: 'Clark', conf: 'Ohio Heritage Conference', colors: ['#c8102e', '#9aa0a6', '#ffffff'] },
  { id: 'paint-valley', name: 'Paint Valley', mascot: 'Bearcats', abbr: 'PV', town: 'Bainbridge', county: 'Ross', conf: 'Scioto Valley Conference', colors: ['#111111', '#f2c200', '#ffffff'] },
  { id: 'marion-local', name: 'Marion Local', mascot: 'Flyers', abbr: 'ML', town: 'Maria Stein', county: 'Mercer', conf: 'Midwest Athletic Conference', colors: ['#1d4fb5', '#f2c230', '#ffffff'] },
  { id: 'fort-loramie', name: 'Fort Loramie', mascot: 'Redskins', abbr: 'FL', town: 'Fort Loramie', county: 'Shelby', conf: 'Western Ohio Athletic Conference', colors: ['#b8102a', '#111111', '#ffffff'] },
  { id: 'lehman-catholic', name: 'Lehman Catholic', mascot: 'Cavaliers', abbr: 'LEH', town: 'Sidney', county: 'Shelby', conf: 'Three Rivers Conference', colors: ['#1f4fb0', '#e0b020', '#ffffff'] },
  { id: 'cedarville', name: 'Cedarville', mascot: 'Indians', abbr: 'CED', town: 'Cedarville', county: 'Greene', conf: 'Ohio Heritage Conference', colors: ['#cc0022', '#ffffff', '#111111'] },
  { id: 'lockland', name: 'Lockland', mascot: 'Panthers', abbr: 'LOC', town: 'Lockland', county: 'Hamilton', conf: 'Miami Valley Conference', colors: ['#14284b', '#e0b020', '#ffffff'] },
  { id: 'fort-recovery', name: 'Fort Recovery', mascot: 'Indians', abbr: 'FR', town: 'Fort Recovery', county: 'Mercer', conf: 'Midwest Athletic Conference', colors: ['#5b2d90', '#ffffff', '#111111'] },
  { id: 'new-miami', name: 'New Miami', mascot: 'Vikings', abbr: 'NM', town: 'Hamilton', county: 'Butler', conf: 'Miami Valley Conference', colors: ['#00824b', '#ffffff', '#e0b020'] },
  { id: 'mississinawa-valley', name: 'Mississinawa Valley', mascot: 'Blackhawks', abbr: 'MV', town: 'Union City', county: 'Darke', conf: 'Western Ohio Athletic Conference', colors: ['#111111', '#ffffff', '#cc0022'] },
  { id: 'catholic-central', name: 'Catholic Central', mascot: 'Irish', abbr: 'SCC', town: 'Springfield', county: 'Clark', conf: 'Ohio Heritage Conference', colors: ['#00824b', '#e0b020', '#ffffff'] },
  { id: 'bradford', name: 'Bradford', mascot: 'Railroaders', abbr: 'BRA', town: 'Bradford', county: 'Miami', conf: 'Western Ohio Athletic Conference', colors: ['#f26a1b', '#111111', '#ffffff'] },
  { id: 'riverside', name: 'Riverside', mascot: 'Pirates', abbr: 'RSD', town: 'De Graff', county: 'Logan', conf: 'Three Rivers Conference', colors: ['#cc0022', '#14284b', '#ffffff'] },
  { id: 'jefferson-township', name: 'Jefferson Township', mascot: 'Broncos', abbr: 'JT', town: 'Dayton', county: 'Montgomery', conf: 'Independent', colors: ['#14284b', '#e0b020', '#ffffff'] }
];
// the schools that play for the same regional title as Hardin Northern, and how many of them make the playoffs
FNT.REGION = { name: 'Division VII · Region 28', short: 'Region 28', spots: 12, ids: ['hardin-northern', 'usv', 'ridgemont', 'ridgedale', 'waynesfield-goshen', 'triad', 'new-bremen', 'manchester', 'ansonia', 'cincinnati-country-day', 'twin-valley-south', 'tri-county-north', 'minster', 'southeastern', 'paint-valley', 'marion-local', 'fort-loramie', 'lehman-catholic', 'cedarville', 'lockland', 'fort-recovery', 'new-miami', 'mississinawa-valley', 'catholic-central', 'bradford', 'riverside', 'jefferson-township'] };
FNT.LOGO_FILES = window.FNT_LOGOS || {};   // school id -> picture in logos/ (filled in by logos/logos.js when the pictures are there)

FNT.lum = function (hex) { const c = parseInt(hex.slice(1), 16); return (0.299 * (c >> 16 & 255) + 0.587 * (c >> 8 & 255) + 0.114 * (c & 255)) / 255; };
FNT.defaultUniform = function (colors) {
  const [a, b, c] = colors, light = FNT.lum(a) > .6, onA = FNT.lum(b) > .45 !== light ? b : (light ? '#111111' : '#ffffff');
  return {
    home: { jersey: a, number: onA, pants: FNT.lum(b) > .8 ? b : (c || '#ffffff'), pantStripe: a, sock: a, shoe: '#111111', undershirt: '#ffffff' },
    away: { jersey: '#ffffff', number: a, pants: a === '#ffffff' ? b : a, pantStripe: FNT.lum(b) > .8 ? (c || b) : b, sock: '#ffffff', shoe: '#111111', undershirt: a },
    helmet: { shell: a, facemask: FNT.lum(b) > .8 ? '#d8dbe0' : b, stripe: true, stripeColor: onA, decal: 'logo', decalSize: 1 }
  };
};
FNT.makeTeam = function (s) {
  const seed = FNT.hash(s.id);
  return {
    id: s.id, name: s.name, mascot: s.mascot, abbr: s.abbr, town: s.town || '', county: s.county || '', conf: s.conf || 'Independent',
    colors: s.colors.slice(), uniform: FNT.defaultUniform(s.colors), logo: null, builtin: !!s.builtin,
    roster: FNT.makeRoster(seed, 0), coaches: FNT.makeCoaches(seed), book: { off: [], def: [] }
  };
};
FNT.blankTeam = function () {
  const t = FNT.makeTeam({ id: FNT.uid(), name: 'New Team', mascot: 'Thunder', abbr: 'NEW', conf: 'Independent', colors: ['#20407a', '#f2c230', '#ffffff'] });
  t.roster = FNT.makeRoster(Math.floor(Math.random() * 1e9), 0); return t;
};

/* ---------- the save ---------- */
const KEY = 'friday-night-thunder-v1';
FNT.defaultSave = function () {
  return { v: 1, teams: FNT.SCHOOLS.map(s => FNT.makeTeam(Object.assign({ builtin: true }, s))), plays: [], seasons: [], settings: { mode: 'arcade', quarter: 5, qv: 2, difficulty: 1, camera: 'behind', sound: true, music: true, crowd3d: 'full' } };
};
FNT.load = function () {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  if (!s || !s.teams) s = FNT.defaultSave();
  for (const sc of FNT.SCHOOLS) if (!s.teams.find(t => t.id === sc.id) && !(s.removed || []).includes(sc.id)) s.teams.push(FNT.makeTeam(Object.assign({ builtin: true }, sc)));
  s.settings = Object.assign(FNT.defaultSave().settings, s.settings || {});
  s.plays = s.plays || []; s.seasons = s.seasons || []; s.stadiums = s.stadiums || [];
  FNT.save = s; return s;
};
FNT.store = function () {
  try { localStorage.setItem(KEY, JSON.stringify(FNT.save)); return true; }
  catch (e) { FNT.toast && FNT.toast('Could not save: this browser is out of storage space. Try a smaller logo picture.'); return false; }
};
// a stadium: every part can be changed in the stadium editor. A team without one of its own gets this.
FNT.defaultStadium = function (name) {
  return { name: name || 'Home Field', time: 'night', turfOn: false, turf: '#2e7d32', stripes: true, midLogo: true, ezOwn: false, ez: '#1d4fb5', ezText: '', lines: '#ffffff',
    track: true, trackColor: '#8f3a2c', stands: '#9aa3ad', accentOwn: false, accent: '#1d4fb5', crowd: 'full', cheer: true, mascots: true, awayStands: true, pressBox: true, fieldHouse: true, scoreboard: true, lights: true, trees: true, fence: true };
};
// the Backyard field: worn grass, chalk lines, no stands, daylight
// the touchdown celebrations a player can be given (player editor), or picked with the buttons right after scoring
FNT.CELEBS = [['celebrate', 'Jump for joy'], ['c_spike', 'Spike it'], ['c_flex', 'Muscle flex'], ['dance', 'Shuffle dance'], ['c_salute', 'Salute'], ['c_bow', 'Take a bow'], ['c_pushup', 'Push-ups'], ['c_robot', 'The robot'],
  ['c_chicken', 'Chicken dance'], ['c_point', 'Kneel and point to the sky'], ['c_statue', 'Trophy pose'], ['c_guitar', 'Air guitar'], ['c_spin', 'Helicopter spin'], ['c_worm', 'The worm'], ['wave', 'Wave to the crowd']];
FNT.YARDS = {
  yard: { name: 'The Backyard', walls: [0, 0], time: 'day', trees: true, fence: true, props: [] },
  school: { name: 'School Yard', walls: [1, 0], wall: 'WALL', time: 'day', trees: true, fence: true, props: [{ t: 'bus', side: -1, z: 24, len: 11 }, { t: 'dumpster', side: -1, z: -30, len: 3 }] },
  alley: { name: 'The Alleyway', walls: [1, 1], wall: 'WALL', time: 'dusk', trees: false, fence: false, ground: '#2c2e33',
    props: [{ t: 'car', side: -1, z: -34, len: 5, c: '#b3261e' }, { t: 'dumpster', side: -1, z: -12, len: 3 }, { t: 'car', side: -1, z: 9, len: 5, c: '#1f4f9c' }, { t: 'car', side: -1, z: 36, len: 5, c: '#d9d9d9' },
      { t: 'car', side: 1, z: -40, len: 5, c: '#e0a81c' }, { t: 'car', side: 1, z: -18, len: 5, c: '#2d2d2d' }, { t: 'dumpster', side: 1, z: 4, len: 3 }, { t: 'car', side: 1, z: 24, len: 5, c: '#2e7d4f' }, { t: 'dumpster', side: 1, z: 44, len: 3 }] },
  court: { name: 'The Cage (blacktop court)', walls: [1, 1], wall: 'FENCE', time: 'day', trees: false, fence: false, ground: '#4a4d52', props: [] }
};
// a Backyard field: no stands, and on some of them walls or a fence instead of a sideline
FNT.backyard = kind => { const y = FNT.YARDS[kind] || FNT.YARDS.yard; return Object.assign(FNT.defaultStadium(y.name), { yard: FNT.YARDS[kind] ? kind : 'yard', walls: y.walls, wallName: y.wall, props: y.props, ground: y.ground, time: y.time, stripes: false, midLogo: false, track: false, crowd: 'none', cheer: false, mascots: false, awayStands: false, pressBox: false, fieldHouse: false, scoreboard: false, lights: false, trees: y.trees, fence: y.fence }); };
// what a runner next to the wall at (x, z) would jump off: a car, a dumpster, the bus, or the wall or fence itself
FNT.yardSpot = (st, x, z) => { const pr = (st.props || []).find(q => q.side === (x < 0 ? -1 : 1) && Math.abs(z - q.z) < q.len / 2 + 1); return (pr ? pr.t : st.wallName || 'wall').toUpperCase(); };
// which costume a team's mascot wears, worked out from the mascot's name unless the team picked one
FNT.MASCOT_TYPES = [['bear', 'Bear'], ['dog', 'Bulldog'], ['cat', 'Wildcat / Panther'], ['tiger', 'Tiger'], ['devil', 'Devil'], ['hornet', 'Hornet'], ['viking', 'Viking'], ['bird', 'Eagle / Falcon'], ['knight', 'Knight / Trojan'], ['ram', 'Ram'], ['pirate', 'Pirate'], ['rocket', 'Rocket'], ['gopher', 'Gopher'], ['horse', 'Mustang'], ['cowboy', 'Cowboy'], ['lion', 'Lion / Royal'], ['star', 'Comet / Star'], ['ball', 'Football Head']];
const MASCOT_WORDS = [[/tiger/, 'tiger'], [/bearcat|wildcat|panther|cougar|jaguar|lynx|cat\b|cats\b/, 'cat'], [/bear/, 'bear'], [/dog|hound|husk|wol[fv]/, 'dog'], [/devil|demon/, 'devil'], [/hornet|bee\b|bees\b|wasp|jacket/, 'hornet'], [/viking|norse/, 'viking'],
  [/eagle|falcon|hawk|bird|jay|cardinal|owl/, 'bird'], [/knight|trojan|spartan|titan|warrior|crusader|lancer|gladiator|cavalier/, 'knight'], [/\brams?\b/, 'ram'], [/pirate|commodore|raider|buccaneer|laker|sailor|admiral/, 'pirate'], [/rocket|jet\b|jets\b/, 'rocket'],
  [/gopher|beaver/, 'gopher'], [/mustang|horse|bronco|colt|stallion/, 'horse'], [/roughrider|cowboy|ranger|wrangler/, 'cowboy'], [/royal|lion|king/, 'lion'], [/comet|star|meteor/, 'star']];
FNT.mascotType = function (t) { if (t.mascotType) return t.mascotType; const n = (t.mascot || '').toLowerCase(); for (const [re, k] of MASCOT_WORDS) if (re.test(n)) return k; return 'ball'; };
FNT.stadiumOf = t => Object.assign(FNT.defaultStadium(t ? t.name + ' Field' : ''), (t && t.stadium) || {});
FNT.team = id => FNT.save.teams.find(t => t.id === id);
FNT.resetTeam = function (id) {
  const sc = FNT.SCHOOLS.find(s => s.id === id); if (!sc) return;
  const i = FNT.save.teams.findIndex(t => t.id === id), t = FNT.makeTeam(Object.assign({ builtin: true }, sc));
  if (i >= 0) FNT.save.teams[i] = t; else FNT.save.teams.push(t);
  FNT.store();
};
// the picture to show for a team: the uploaded one, else the school's own logo, else none (a letter badge is drawn)
FNT.logoSrc = t => t.logo || (FNT.LOGO_FILES[t.id] ? 'logos/' + FNT.LOGO_FILES[t.id] : null);
FNT.teamRating = function (t, mode) {
  // offense, defense and special teams numbers from the starters, nudged by the coaching staff
  const size = mode === 'classic' ? 11 : 7, r = t.roster, best = (pos, n) => r.filter(p => p.pos === pos).map(FNT.ovr).sort((a, b) => b - a).slice(0, n);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 45;
  const off = size === 11 ? [].concat(best('QB', 1), best('QB', 1), best('RB', 1), best('WR', 3), best('TE', 1), best('OL', 5)) : [].concat(best('QB', 1), best('QB', 1), best('RB', 1), best('WR', 2), best('OL', 3));
  const def = size === 11 ? [].concat(best('DL', 4), best('LB', 3), best('DB', 4)) : [].concat(best('DL', 2), best('LB', 2), best('DB', 3));
  const hc = FNT.coach(t, 'Head Coach').rating, oc = FNT.coach(t, 'Offensive Coordinator').rating, dc = FNT.coach(t, 'Defensive Coordinator').rating;
  return { off: avg(off) + (oc - 70) * .08 + (hc - 70) * .05, def: avg(def) + (dc - 70) * .08 + (hc - 70) * .05, kic: avg(best('K', 1)) };
};
// keep uploaded pictures small so many teams fit in the save
FNT.readLogo = function (file, cb) {
  const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => {
    const m = 256, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/png'));
  }; im.onerror = () => cb(null); im.src = fr.result; };
  fr.readAsDataURL(file);
};
})();
