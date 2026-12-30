// The song book: 36 original tunes written as chords, a style and a shape. The band parts (drums, bass, chords, lead)
// are worked out from those here, the same way every time, and the note chart is made from the part the player plays.
(function () {
  "use strict";
  var KG = window.KG;
  var S = KG.Songs = {};

  // ---- styles. Each string is one bar of 16 steps.
  // drums: x hit, X loud, g soft, o open hi-hat.  bass: r root, 5 fifth, 8 octave, 3 third, 7 flat seven, 6 sixth,
  // a a step into the next chord, - keep holding, . rest.  comp (chords): x strum, - hold.
  var E8 = "x.x.x.x.x.x.x.x.";
  S.STYLES = {
    rock: { name: "Rock", drums: { A: ["x.......x.x.....", "....x.......x...", E8], B: ["x.....x.x.....x.", "....x.......x...", "o.x.x.x.o.x.x.x."] },
      bass: { A: ["r-r-r-r-r-r-r-r-", "r-..r-r-5-..r-a-"], B: ["r-r-8-r-r-r-5-a-", "r---r-r-5---5-a-"] },
      comp: { type: "power", A: "x-x-..x-x-x-..x-", B: "x---x---x-x-x---" }, lead: ["E", "L"], chord: "crunch", leadS: "lead" },
    punk: { name: "Punk", drums: { A: ["x.....x.x.....x.", "....x.......x...", E8], B: ["x.x...x.x.x...x.", "....x.......x...", "o.o.o.o.o.o.o.o."] },
      bass: { A: ["r-r-r-r-r-r-r-r-"], B: ["r-r-r-r-5-5-5-5-", "r-r-r-r-r-r-a-a-"] },
      comp: { type: "power", A: "x-x-x-x-x-x-x-x-", B: "x-x-x-x-x-x-x-x-" }, lead: ["E"], chord: "crunch", leadS: "lead" },
    funk: { name: "Funk", drums: { A: ["x..x..x...x..x..", "....x..g.g..x...", "xxxxxxxxxxxxxxxx"], B: ["x..x......x.x...", "....x..g....x..g", "x.xxx.xxx.xxx.xo"] },
      bass: { A: ["r..r..8.r.7.r...", "r.r...8...7.5.a."], B: ["r..8r...7.r..58.", "r..r..8.5.7.8.a."] },
      comp: { type: "stab", A: "..x..x....x..x..", B: "x..x..x...x..x.." }, lead: ["S", "E"], chord: "clean", leadS: "clav" },
    shuffle: { name: "Shuffle", sw: 0.16, drums: { A: ["x...x...x...x...", "....x.......x...", "x.x.x.x.x.x.x.x."], B: ["x...x...x...x.x.", "....x.......x...", "x.x.x.x.x.x.x.x."] },
      bass: { A: ["r---3---5---6---", "8---6---5---3---"], B: ["r---3---5---6---", "r---5---6---5---"], C: ["r---5---r---a---", "r---3---5---a---"] },
      comp: { type: "stab", A: "x-x-....x-x-....", B: "x-x-..x-x-x-..x-" }, lead: ["E", "L"], chord: "clean", leadS: "lead" },
    pop: { name: "Pop", drums: { A: ["x.....x.x.......", "....x.......x...", E8], B: ["x.....x.x.....x.", "....x.......x...", "x.x.x.x.x.x.x.o."] },
      bass: { A: ["r---r-r-r---5-r-", "r-----r-5-----5-"], B: ["r-r-r-r-r-r-5-a-", "r---r-8-r---5-a-"] },
      comp: { type: "strum", A: "x---x-x-..x-x-x-", B: "x-x-x-x-x-x-x-x-" }, lead: ["E", "L"], chord: "clean", leadS: "bell" },
    polka: { name: "Party", drums: { A: ["x...x...x...x...", "....x.......x...", "..x...x...x...x."], B: ["x...x...x...x...", "....x.......x.x.", "..o...o...o...o."] },
      bass: { A: ["r---5---r---5---"], B: ["r---5---r-5-a---", "r---5---r---5---"] },
      comp: { type: "stab", A: "..x-..x-..x-..x-", B: "..x-..x-..x-..x-" }, lead: ["E"], chord: "clean", leadS: "bell" },
    ballad: { name: "Slow Song", drums: { A: ["x.........x.....", "........x.......", "x...x...x...x..."], B: ["x.....x...x.....", "........x.......", "x.x.x.x.x.x.x.x."] },
      bass: { A: ["r-------5---r---", "r-----------5-a-"], B: ["r-----r-5---r---", "r-------r---5-a-"] },
      comp: { type: "arp", A: "x", B: "x" }, lead: ["L"], chord: "soft", leadS: "bell" },
    latin: { name: "Cha-Cha", drums: { A: ["x.....x.x.....x.", "..g...x...g.x...", "c...c...c...c..."], B: ["x.....x.x.....x.", "..g...x...g.x.x.", "c.c.c...c.c.c..."] },
      bass: { A: ["r-----5---8-----", "r--.5-..8-5-..a-"], B: ["r-----5---8---a-", "r-..5-..8-..5-a-"] },
      comp: { type: "stab", A: "x..x..x...x.x...", B: "x..x..x.x..x..x." }, lead: ["S", "E"], chord: "clean", leadS: "bell" },
    heavy: { name: "Heavy", drums: { A: ["x.x...x.x.x...x.", "....x.......x...", E8], B: ["x.xxx.xxx.xxx.xx", "....x.......x...", "o...o...o...o..."] },
      bass: { A: ["r.rrr.rrr.rrr.r3", "rrr.rrr.rr3.r5a."], B: ["r-r-r-r-3-3-5-a-", "r.rrr.rr8.rrr.a."] },
      comp: { type: "power", A: "x.xxx.xxx.xxx.x.", B: "x---x---x-x-x---" }, lead: ["E", "L"], chord: "crunch", leadS: "lead" },
    country: { name: "Country", drums: { A: ["x.......x.......", "....x.......x...", "x.xxx.xxx.xxx.xx"], B: ["x.......x.....x.", "....x.......x...", "x.xxx.xxx.xxx.xx"] },
      bass: { A: ["r---....5---....", "r---..r-5---..5-"], B: ["r---..r-5---a-a-", "r---5---r---5---"] },
      comp: { type: "strum", A: "....x.x.....x.x.", B: "x...x.x.x...x.x." }, lead: ["E"], chord: "twang", leadS: "twang" },
    disco: { name: "Disco", drums: { A: ["x...x...x...x...", "....x.......x...", "..o...o...o...o."], B: ["x...x...x...x...", "....x.......x..g", "x.o.x.o.x.o.x.o."] },
      bass: { A: ["r.8.r.8.r.8.r.8.", "r.8.r.8.5.8.7.8."], B: ["r.8.r.8.7.8.5.a.", "r.r.8.r.r.8.7.8."] },
      comp: { type: "stab", A: "..x..x....x..x..", B: "x.....x...x....." }, lead: ["E", "S"], chord: "clean", leadS: "bell", pad: true },
    anthem: { name: "Big Anthem", drums: { A: ["x.......x.x.....", "....x.......x...", E8], B: ["x.....x.x.x.....", "....x.......x...", "o.x.x.x.o.x.x.x."] },
      bass: { A: ["r-r-r-r-r-r-r-r-", "r---r---r-r-r-r-"], B: ["r---8---r-5-r-a-", "r-r-r-r-5-5-a-a-"] },
      comp: { type: "power", A: "x---------------", B: "x-------x---x---" }, lead: ["L", "E"], chord: "crunch", leadS: "lead", pad: true },
    surf: { name: "Surf", drums: { A: ["x.....x.x.......", "....x.x.....x.x.", E8], B: ["x.....x.x.....x.", "....x.x.....x.x.", "o.x.x.x.o.x.x.x."] },
      bass: { A: ["r-r-5-r-r-r-5-a-", "r-r-r-r-5-5-r-r-"], B: ["r-8-r-8-5-8-5-a-", "r-r-5-r-r-r-5-a-"] },
      comp: { type: "strum", A: "x-x-x-x-x-x-x-x-", B: "x-x-x-x-x-x-x-x-" }, lead: ["T", "E"], chord: "twang", leadS: "twang" },
    synth: { name: "Space Rock", drums: { A: ["x...x...x...x...", "....x.......x...", "xxxxxxxxxxxxxxxx"], B: ["x...x...x...x.x.", "....x.......x...", "x.o.x.o.x.o.x.o."] },
      bass: { A: ["r.r.8.r.r.r.8.5.", "r.r.r.8.r.r.5.a."], B: ["r-r-8-r-7-r-5-a-", "r.8.r.8.r.8.5.a."] },
      comp: { type: "arp", A: "x", B: "x" }, lead: ["E", "L"], chord: "soft", leadS: "lead", pad: true },
    space: { name: "Space Lullaby", drums: { A: ["x...............", "........x.......", "x...x...x...x..."], B: ["x.........x.....", "........x.......", "x.x.x.x.x.x.x.x."] },
      bass: { A: ["r-----------5---", "r-------5-------"], B: ["r-------5---r---", "r-----r-5-----a-"] },
      comp: { type: "arp", A: "x", B: "x" }, lead: ["L"], chord: "soft", leadS: "bell", pad: true },
    // ---- the Smash Hits album (Smash Mode). Its drums have more in them: in the kick row B is a big floor stomp, in the
    // snare row c is a clap and C a clap with the snare, and a fourth row has the toms (t low, T middle, h high).
    stomp: { name: "Stomp", drums: { A: ["B..B..B.........", "........C...C...", "x...x...x...x...", "..............t."], B: ["B..B..B...B.....", "........C...C.c.", "o.x.x.x.o.x.x.x.", "................"] },
      bass: { A: ["r--r--r-....5-a-", "r--r--r-....r-3-"], B: ["r--r--r-8-r-5-a-", "r--r--r-..r-7-a-"] },
      comp: { type: "power", A: "x--x--x-........", B: "x--x--x-..x-x-x-" }, lead: ["E", "L"], chord: "crunch", leadS: "lead" },
    bigstomp: { name: "Giant Stomp", drums: { A: ["B.......B.B.....", "....C.......C...", "x...x...x...x...", "..............tt"], B: ["B.....B.B.B.....", "....C.......C...", "o...x...o...x...", "......T.......tt"] },
      bass: { A: ["r-------r-r-3---", "r-------r-r-5-a-"], B: ["r---r---8---5-a-", "r-------7---5-a-"] },
      comp: { type: "power", A: "x-------x-x-----", B: "x---x---x-------" }, lead: ["L", "E"], chord: "crunch", leadS: "lead", pad: true },
    boogie: { name: "Boogie", sw: 0.16, drums: { A: ["B...x...B...x...", "....x.......x...", "x.x.x.x.x.x.x.x."], B: ["B...x...B...x.x.", "....x.......C...", "x.x.x.x.x.x.x.x."] },
      bass: { A: ["r-r-3-3-5-5-6-5-", "r-r-3-3-5-5-7-5-"], B: ["r-r-3-3-5-5-6-5-", "8-8-6-6-5-5-3-a-"], C: ["r-r-5-5-r-r-5-a-", "r-r-3-3-5-5-6-a-"] },
      comp: { type: "power", A: "x-x-..x-x-x-..x-", B: "x-x-x-x-x-x-..x-" }, lead: ["E", "S"], chord: "crunch", leadS: "twang" },
    mash: { name: "Monster Mash-Up", drums: { A: ["x.xxx.xxx.xxx.xx", "....x.......x...", "o...o...o...o..."], B: ["B.x.B.x.B.x.B.xx", "....C.......C...", "x.x.x.x.x.x.x.x.", "..............hT"] },
      bass: { A: ["r.rrr.rrr.rrr.rr", "r.rrr.rrr.r3r5a."], B: ["r-r-r-r-8-8-5-a-", "r.rrr.rr8.rr5.a."] },
      comp: { type: "power", A: "x.xxx.xxx.xxx.x.", B: "x---x---x-x-x---" }, lead: ["E", "T"], chord: "crunch", leadS: "lead" },
    thunder: { name: "Thunder", drums: { A: ["B.....B...B.....", "....c.c.....c.c.", "................", "..tt....T.....tt"], B: ["B...B.B...B.B...", "....C.c.....C.c.", "x...x...x...x...", "..............ht"] },
      bass: { A: ["r-----r-..r-5---", "r-----r-..r-a---"], B: ["r---r-r-8---5-a-", "r-----r-7-5-3-a-"] },
      comp: { type: "power", A: "x-----x-..x-----", B: "x---x-x-..x-x---" }, lead: ["L", "E"], chord: "crunch", leadS: "lead", pad: true },
    smashall: { name: "Grand Smash", drums: { A: ["B.x...B.x.x...x.", "....C.......C...", "o.x.x.x.o.x.x.x."], B: ["B.x.x.B.x.x.B.x.", "....C.......C.c.", "o.o.o.o.o.o.o.o.", "..............tt"] },
      bass: { A: ["r-r-r-r-8-r-5-a-", "r-rrr-r-8-r-3-5-"], B: ["r-r-8-8-7-7-5-a-", "r.rrr.rr8.rr5.a."] },
      comp: { type: "power", A: "x-x-..x-x-x-..x-", B: "x-x-x-x-x-x-x-x-" }, lead: ["E", "L"], chord: "crunch", leadS: "lead", pad: true }
  };
  // two-bar lead rhythms (32 steps): x start a note, - hold it, . rest
  var LEADR = {
    E: ["x-x-x---x-x-x---x-x-x-x-x-------", "x---x-x-x---..x-x-x-x---x-------", "..x-x-x-x---x---..x-x-x-x-------", "x-----x-x-----x-x-x-x-x-x---...."],
    S: ["x..x..x.x-..x-..x..x..x.x---....", "..x.x-.x..x-x-....x.x-.x.x--....", "x.x...x.x-x-..x.x.x...x.x---...."],
    L: ["x-------x---x---x-----------....", "x---x---x-------x---x-x-x-------", "x-----x-x-------x-----x-x-------"],
    T: ["xxxxxxxxx-x-x---xxxxxxxxx-------", "x-x-xxxxx-x-x---x-x-xxxxx-------"]
  };

  // ---- the songs. key: 0 = C ... 11 = B. form: the order of the parts (an intro and an ending are added).
  function sg(t, st, bpm, key, mode, A, B, C, form, extra) {
    var o = { t: t, st: st, bpm: bpm, key: key, mode: mode, A: A, B: B, C: C || B, form: form };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  var DUEL = "AABBAABB";
  S.LIST = [
    // 1 The Mack Garage
    sg("Plug It In", "rock", 100, 4, "min", "i i bVII i", "bVI bVII i i", null, "AABABAB"),
    sg("The Neighbor Says Turn It Down", "punk", 132, 9, "maj", "I IV I V", "IV V I I", "vi IV I V", "AABABCBB"),
    sg("Felix Covers His Ears", "funk", 96, 2, "min", "i i iv i", "bVII bVII i i", null, "AABABB"),
    sg("Garage Door Boogie", "shuffle", 116, 7, "maj", "I I I I", "IV IV I I", "V IV I V", "ABCABCABC"),
    // 2 School Talent Show
    sg("Butterflies in My Amp", "pop", 108, 0, "maj", "I V vi IV", "IV V I vi", "vi IV V V", "AABABCB"),
    sg("Paper Star Parade", "polka", 116, 5, "maj", "I I V V", "IV I V I", null, "AABABAB"),
    sg("Curtain Peek", "ballad", 84, 9, "min", "i bVI bIII bVII", "iv i bVII bVII", null, "AABAB"),
    sg("Standing Ovation Stomp", "rock", 126, 2, "maj", "I bVII IV I", "IV IV I V", "vi IV I V", "AABABCBB"),
    // 3 Pizza Party Stage
    sg("Extra Cheese Please", "polka", 138, 7, "maj", "I I IV V", "IV V I I", "vi ii V V", "AABABCBAB"),
    sg("Pepperoni Pogo", "punk", 148, 4, "maj", "I I IV IV", "V IV I I", "bVII IV I I", "AABABCBABB"),
    sg("Breadstick Blues", "shuffle", 92, 9, "maj", "I I I I", "IV IV I I", "V IV I V", "ABCABC"),
    sg("Checkered Tablecloth Cha-Cha", "latin", 118, 2, "min", "i iv V i", "bVI bVII i i", "iv i V V", "AABABCBB"),
    sg("Gremlin Garage Grudge", "heavy", 126, 4, "min", "i i bVI bVII", "i bIII bVII i", null, DUEL, { duel: "gremlin" }),
    // 4 County Fair
    sg("Ferris Wheel Feeling", "country", 110, 7, "maj", "I IV I V", "IV I V I", "vi IV V V", "AABABCB"),
    sg("Corn Dog Hoedown", "country", 150, 2, "maj", "I I IV I", "V IV I I", "IV IV I V", "AABABCBABB"),
    sg("Blue Ribbon Bass", "funk", 104, 4, "min", "i i i iv", "bVI bVII i i", null, "AABABAB"),
    sg("Sunset on the Midway", "pop", 92, 0, "maj", "I iii IV V", "vi IV I V", "IV V iii vi", "AABACB"),
    // 5 The Big City Club
    sg("Neon Sneakers", "disco", 120, 9, "min", "i bVII bVI bVII", "iv bVII i i", "bVI bVI bVII bVII", "AABABCBB"),
    sg("Taxi Cab Shuffle", "shuffle", 132, 5, "maj", "I vi ii V", "IV IV I I", "ii V I I", "AABABCBAB"),
    sg("Late Night Notebook", "ballad", 80, 2, "maj", "I V vi IV", "IV I ii V", null, "AABAB"),
    sg("Line Around the Block", "rock", 136, 4, "min", "i bVII bVI bVII", "bIII bVII i i", "iv iv V V", "AABABCBAB"),
    sg("Yeti, Set, Go!", "disco", 124, 7, "min", "i i bVII bVI", "iv V i i", null, DUEL, { duel: "yeti" }),
    // 6 Rock Arena
    sg("Ten Thousand Tiny Lights", "anthem", 112, 2, "maj", "I V vi IV", "IV I V V", "vi V IV IV", "AABABCB"),
    sg("Deep Breath, Big Sound", "heavy", 140, 4, "min", "i i bVI bVII", "bIII bVII i i", "iv bVI V V", "AABABCBABB"),
    sg("Dad's Double Neck", "rock", 128, 9, "maj", "I I bVII IV", "IV bVII I I", "V IV I V", "AABABCBB"),
    sg("Louder Than the Rafters", "anthem", 144, 11, "min", "i bVI bIII bVII", "bVI bVII i i", "iv i bVII bVII", "AABABCBABB"),
    // 7 Moon Base Amphitheater
    sg("Low Gravity Groove", "funk", 100, 0, "min", "i i iv iv", "bVI bVII i i", "bIII iv i i", "AABABCB"),
    sg("Crater Skater", "surf", 152, 4, "min", "i i iv i", "bVI V i i", "iv iv V V", "AABABCBABB"),
    sg("Earthrise Lullaby", "space", 78, 5, "maj", "I iii vi IV", "IV V I I", null, "AABAB"),
    sg("Moon Boots Boogie", "disco", 124, 2, "min", "i iv bVII bIII", "bVI bVII i i", "iv iv V V", "AABABCBB"),
    sg("Four Arms, One Groove", "funk", 112, 9, "min", "i iv i bVII", "bVI bVII i i", null, DUEL, { duel: "alien" }),
    // 8 The Galactic Bowl
    sg("Parking Lot of Spaceships", "synth", 130, 4, "min", "i bVI bIII bVII", "iv bVI bVII i", "bVI bVI bVII bVII", "AABABCBAB"),
    sg("Ring Around the Planet", "pop", 122, 7, "maj", "I vi IV V", "IV V I vi", "ii IV V V", "AABABCBB"),
    sg("Feedback Loop", "heavy", 150, 2, "min", "i i bVII bVI", "iv bVI bVII i", "bIII bVII bVI V", "AABABCBABB"),
    sg("The Whole Galaxy Is Watching", "anthem", 108, 0, "maj", "I V vi IV", "IV V vi I", "vi IV I V", "AABABCB"),
    sg("The Cosmic Low End", "synth", 138, 4, "min", "i bVI bIII bVII", "iv V i i", null, "AABBAABBAABB", { duel: "feedback" })
  ];
  S.TOUR = S.LIST.length;       // the tour's songs. The Smash Hits album comes after them and never counts toward the tour.
  // 9 Smash Hits: the secret album (Smash Mode, js/smash.js). Six original stompers.
  S.LIST.push(
    sg("Smash and Smash and Smash", "stomp", 100, 4, "min", "i i bVII i", "bVI bVII i i", "iv iv V V", "AABABCBB", { smash: 1 }),
    sg("Big Green Stomp", "bigstomp", 84, 2, "min", "i i bVI bVII", "i bIII bVII i", null, "AABABAB", { smash: 1 }),
    sg("Purple Pants Boogie", "boogie", 126, 9, "maj", "I I I I", "IV IV I I", "V IV I V", "ABCABCABC", { smash: 1 }),
    sg("Mega Mash", "mash", 152, 4, "min", "i i bVI bVII", "bIII bVII i i", "iv bVI V V", "AABABCBABB", { smash: 1 }),
    sg("Thunder Clap", "thunder", 112, 7, "min", "i bVI bIII bVII", "iv bVI bVII i", "bVI bVI bVII bVII", "AABABCBB", { smash: 1 }),
    sg("Smash Them All", "smashall", 140, 6, "min", "i bVII bVI V", "bVI bVII i i", "iv i bVII V", "AABABCBABB", { smash: 1 })
  );
  S.LIST.forEach(function (s, i) { s.id = i; });

  var ROMAN = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 };
  function parseProg(str) {
    return str.split(" ").map(function (tok) {
      var m = /^(b?)([ivIV]+)$/.exec(tok), low = m[2].toLowerCase();
      return { root: (ROMAN[low] - (m[1] ? 1 : 0) + 12) % 12, minor: m[2] === low };
    });
  }
  function notesOf(pat) {       // "r-r-..5-" -> [{s, len, tok}]
    var out = [];
    for (var i = 0; i < pat.length; i++) {
      var c = pat[i];
      if (c === "." || c === "-") continue;
      var len = 1; while (pat[i + len] === "-") len++;
      out.push({ s: i, len: len, tok: c });
    }
    return out;
  }

  // Build the whole song. Returns { spb, beats, sections, ev (band sounds, by beat), parts: { bass, lead, rhythm }, bars (the chord of every bar) }
  S.build = function (song, opts) {
    opts = opts || {};
    var st = S.STYLES[song.st], rng = KG.rng(song.id * 7 + 13), sw = st.sw || 0;
    var progs = { A: parseProg(song.A), B: parseProg(song.B), C: parseProg(song.C) };
    var tonic = { root: 0, minor: song.mode === "min" };
    var seq = [{ L: "I", chords: [progs.A[0], progs.A[0]] }];
    song.form.split("").forEach(function (L) { seq.push({ L: L, chords: progs[L] }); });
    seq.push({ L: "O", chords: [tonic] });
    var pick = {}, key = song.key;
    ["A", "B", "C"].forEach(function (L) {
      var bl = st.bass[L] || st.bass[L === "C" ? "A" : "B"] || st.bass.A, dr = st.drums[L] || st.drums[L === "C" ? "A" : "B"];
      pick[L] = { bass: bl[rng.int(bl.length)], bass2: bl[rng.int(bl.length)], drums: dr, comp: st.comp[L] || st.comp.A };
    });
    pick.I = pick.A; pick.O = pick.A;
    var ev = [], bass = [], lead = [], rhythm = [], sections = [], bar = 0, bars = [];
    var compType = opts.strum ? (st.comp.type === "power" ? "power" : "strum") : st.comp.type;
    function bassRoot(c) { return 28 + ((key + c.root - 4 + 24) % 12); }
    function at(b, s) { return b * 4 + s * 0.25 + (s % 4 === 2 ? sw : 0); }

    // lead tunes, one per part of the song, made once and repeated so they become hooks
    var pent = song.mode === "min" ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
    var pool = []; for (var m = 57; m <= 84; m++) if (pent.indexOf(((m - key) % 12 + 12) % 12) >= 0) pool.push(m);
    function chordTone(c, near) {
      var pcs = [c.root, c.root + (c.minor ? 3 : 4), c.root + 7].map(function (x) { return (x + key) % 12; }), best = near, bd = 99;
      for (var m = near - 6; m <= near + 6; m++) if (pcs.indexOf(m % 12) >= 0 && Math.abs(m - near) < bd) { bd = Math.abs(m - near); best = m; }
      return best;
    }
    function nearestPool(m) { var bi = 0; for (var i = 0; i < pool.length; i++) if (Math.abs(pool[i] - m) < Math.abs(pool[bi] - m)) bi = i; return bi; }
    var tunes = {};
    ["A", "B", "C"].forEach(function (L, li) {
      var kind = st.lead[Math.min(st.lead.length - 1, li === 1 ? 0 : (li === 0 ? st.lead.length - 1 : 0))];
      if (li === 1 && st.lead.length > 1) kind = st.lead[0]; else if (li === 0 && st.lead.length > 1) kind = st.lead[1];
      var rh = notesOf(rng.pick(LEADR[kind])), ch = progs[L], idx = nearestPool(64 + (li === 1 ? 7 : li === 2 ? 3 : 0) + rng.int(5)), deltas = [];
      var out = [];
      for (var half = 0; half < 2; half++) {
        rh.forEach(function (n, ni) {
          var b = half * 2 + Math.floor(n.s / 16), c = ch[b % ch.length], p;
          if (half === 0) deltas[ni] = rng.pick([-2, -1, -1, 1, 1, 2, 0]);
          idx = KG.clamp(idx + deltas[ni], 1, pool.length - 2);
          p = pool[idx];
          if (n.s % 16 === 0 || n.len >= 4) { p = chordTone(c, p); idx = nearestPool(p); }
          if (half === 1 && ni === rh.length - 1) p = chordTone(c, p);
          out.push({ b: b * 4 + (n.s % 16) * 0.25 + ((n.s % 4 === 2) ? sw : 0), d: n.len * 0.25 * 0.9, p: p });
        });
      }
      tunes[L] = out;
    });

    seq.forEach(function (sec, si) {
      var P = pick[sec.L], nb = sec.chords.length;
      sections.push({ L: sec.L, b0: bar * 4, b1: (bar + nb) * 4, idx: si });
      for (var b = 0; b < nb; b++) {
        var c = sec.chords[b], next = b + 1 < nb ? sec.chords[b + 1] : (seq[si + 1] ? seq[si + 1].chords[0] : c), B0 = bar + b;
        var last = b === nb - 1 && sec.L !== "O" && sec.L !== "I";
        bars[B0] = { root: (key + c.root) % 12, minor: c.minor, L: sec.L, i: b, n: nb, last: last };
        if (sec.L === "O") {
          ev.push({ b: B0 * 4, k: "kick", v: 1 }, { b: B0 * 4, k: "crash", v: 1 });
          bass.push({ b: B0 * 4, d: 3, p: bassRoot(c) });
          rhythm.push({ b: B0 * 4, d: 3, p: 40 + ((key + c.root - 4 + 24) % 12), ch: voicing(c, compType === "power" ? "power" : "strum") });
          lead.push({ b: B0 * 4, d: 3, p: chordTone(c, 69) });
          continue;
        }
        // drums
        var D = P.drums, intro1 = sec.L === "I" && b === 0;
        for (var s = 0; s < 16; s++) {
          var t = at(B0, s), fill = last && s >= 12;
          if (D[0][s] !== "." && !fill) ev.push({ b: t, k: D[0][s] === "B" ? "stomp" : "kick", v: D[0][s] === "X" ? 1 : 0.9 });
          if (!intro1 && D[1][s] !== "." && !fill) {
            if (D[1][s] === "c" || D[1][s] === "C") ev.push({ b: t, k: "claps", v: 0.9 });
            if (D[1][s] !== "c") ev.push({ b: t, k: "snare", v: D[1][s] === "g" ? 0.3 : 0.9 });
          }
          if (D[3] && D[3][s] !== "." && !fill) ev.push({ b: t, k: "tom", v: 0.85, f: D[3][s] === "h" ? 165 : D[3][s] === "T" ? 120 : 85 });
          if (D[2][s] !== ".") ev.push({ b: t, k: D[2][s] === "o" ? "ohat" : D[2][s] === "c" ? "cow" : "hat", v: s % 4 === 0 ? 0.7 : 0.45 });
          if (fill && (s % 2 === 0 || song.bpm < 125)) ev.push({ b: t, k: s < 14 ? "snare" : "tom", v: 0.6 + (s - 12) * 0.1, f: s === 15 ? 90 : 130 });
        }
        if (b === 0 && (sec.L === "B" || (sec.L !== "I" && si === 1))) ev.push({ b: B0 * 4, k: "crash", v: 0.8 });
        // bass
        var pat = (b % 2 === 1 ? P.bass2 : P.bass), root = bassRoot(c), nroot = bassRoot(next);
        notesOf(pat).forEach(function (n) {
          var p = root, slap = false;
          if (n.tok === "5") p = root + 7 <= 43 ? root + 7 : root - 5;
          else if (n.tok === "8") { p = root + 12; slap = song.st === "funk" || song.st === "disco"; }
          else if (n.tok === "3") p = root + (c.minor ? 3 : 4);
          else if (n.tok === "7") p = root + 10;
          else if (n.tok === "6") p = root + 9;
          else if (n.tok === "a") p = nroot === root ? (root + 7 <= 43 ? root + 7 : root - 5) : nroot + (nroot > root ? -1 : 1);
          bass.push({ b: at(B0, n.s), d: n.len > 1 ? n.len * 0.25 * 0.92 : 0.22, p: p, slap: slap });
        });
        // chords
        var V = voicing(c, compType), rp = 40 + ((key + c.root - 4 + 24) % 12);
        if (!intro1) {
          if (compType === "arp" && !opts.strum) {
            var order = [0, 1, 2, 1, 3, 1, 2, 1], tones = [V[0], V[1], V[2], V[0] + 12];
            for (var a = 0; a < 8; a++) ev.push({ b: at(B0, a * 2), k: "comp", ch: [tones[order[a]]], d: 0.5, v: 0.8 });
          } else {
            var cp = opts.strum && st.comp.type === "arp" ? "x---x-x-..x-x-x-" : P.comp;
            notesOf(cp).forEach(function (n) { rhythm.push({ b: at(B0, n.s), d: n.len > 1 ? n.len * 0.25 * 0.9 : 0.2, p: rp, ch: V }); });
          }
          if (st.pad) ev.push({ b: B0 * 4, k: "pad", ch: voicing(c, "strum"), d: 3.9, v: 0.5 });
        }
      }
      // lead
      if (tunes[sec.L]) tunes[sec.L].forEach(function (n) { lead.push({ b: bar * 4 + n.b, d: n.d, p: n.p }); });
      bar += nb;
    });
    function voicing(c, type) {
      var r;
      if (type === "power") { r = 40 + ((key + c.root - 4 + 24) % 12); return [r, r + 7, r + 12]; }
      r = 52 + ((key + c.root - 4 + 24) % 12); return [r, r + (c.minor ? 3 : 4), r + 7];
    }
    [bass, lead, rhythm].forEach(function (a) { a.sort(function (x, y) { return x.b - y.b; }); });
    ev.sort(function (x, y) { return x.b - y.b; });
    // duels: after the intro the rival and the player take turns, part by part
    if (song.duel) { var turn = 0; sections.forEach(function (s) { if (s.L !== "I" && s.L !== "O") { s.turn = turn % 2 === 0 ? "rival" : "you"; turn++; } else s.turn = s.L === "O" ? "you" : "none"; }); }
    return { spb: 60 / song.bpm, beats: bar * 4, sections: sections, ev: ev, parts: { bass: bass, lead: lead, rhythm: rhythm }, compType: compType, style: st, bars: bars, key: key };
  };

  // ---- Band Mode: who plays what. Everybody asks for the part they play alone (Karah the bass line, Felix the tune,
  // Eli the chords...). When that part is already taken by a band-mate earlier in the family list, they get a part of
  // their own, worked out from the song's chords, bass and drums with a different rhythm (S.derive).
  S.OWN = { karah: "bass", felix: "lead", oliver: "harmony", eli: "rhythm", laurel: "pick", rick: "riff", courtnee: "keys", gremlin: "low1", yeti: "low2", alien: "low3", feedback: "low4" };
  S.PARTNAME = { bass: "the bass line", lead: "the lead tune", rhythm: "the chords", harmony: "the harmony tune", pick: "finger-picking", riff: "the power riff", keys: "the keytar chords", low1: "the stomp line", low2: "the deep notes", low3: "the pop notes", low4: "the gallop line" };
  // ids: the characters in the band (any order). Returns the part of each, in the same order.
  S.roles = function (ids) {
    var taken = {}, out = [], order = ids.map(function (id, i) { return i; });
    order.sort(function (a, b) { return KG.CHARS.indexOf(KG.char(ids[a])) - KG.CHARS.indexOf(KG.char(ids[b])); });
    order.forEach(function (i) { var c = KG.char(ids[i]), want = c.part; if (taken[want]) want = S.OWN[c.id] || want; taken[want] = 1; out[i] = want; });
    return out;
  };
  // Makes one of the extra parts and puts it in built.parts[role]. Every note is a chord tone, so it always fits.
  S.derive = function (built, role) {
    if (built.parts[role]) return built.parts[role];
    var bars = built.bars, key = built.key, out = [], B, i;
    function tones(c, lo, n) {            // the first n notes of chord c from midi note lo upward
      var pcs = [c.root, (c.root + (c.minor ? 3 : 4)) % 12, (c.root + 7) % 12], r = [];
      for (var m = lo; r.length < n && m < lo + 40; m++) if (pcs.indexOf(m % 12) >= 0) r.push(m);
      return r;
    }
    function rootFrom(c, lo) { var m = lo; while (m % 12 !== c.root) m++; return m; }
    function steps(pat, fn) { for (var s = 0; s < pat.length; s++) if (pat[s] !== "." && pat[s] !== "-") { var len = 1; while (pat[s + len] === "-") len++; fn(s, len, pat[s]); } }
    function ending(B, c, lo, ch) { var t = tones(c, lo, 3); out.push(ch ? { b: B * 4, d: 3, p: t[2], ch: t } : { b: B * 4, d: 3, p: t[0] }); }
    for (B = 0; B < bars.length; B++) {
      var c = bars[B]; if (!c) continue;
      if (c.L === "O") { ending(B, c, role === "keys" ? 64 : role === "pick" ? 52 : role === "riff" ? 45 : role === "harmony" ? 67 : 38, role === "keys" || role === "riff"); continue; }
      if (c.L === "I" && c.i === 0) continue;                       // the first bar of the intro is the drummer's
      var v = (c.L === "B" ? 1 : c.L === "C" ? 2 : 0), t;
      if (role === "pick") {
        t = tones(c, 52, 4);
        steps(["x.xxx.xx", "xxx.xxx.", "x.x.xxxx"][v], function (s) { out.push({ b: B * 4 + s * 0.5, d: 0.45, p: t[[0, 1, 2, 3, 2, 1, 2, 1][s]] }); });
      } else if (role === "keys") {
        steps(["x---x.x.", "x.x---x.", "x--x--x."][v], function (s, len) { var u = tones(c, 60 + ((B + s) % 3) * 3, 3); out.push({ b: B * 4 + s * 0.5, d: len > 1 ? len * 0.5 * 0.9 : 0.4, p: u[2], ch: u }); });
      } else if (role === "riff") {
        t = tones(c, rootFrom(c, 40), 6);                            // root, third, fifth, octave...
        if (c.last) [0, 1, 2, 3].forEach(function (k) { out.push({ b: B * 4 + 2 + k * 0.5, d: 0.4, p: t[k + 1] }); });
        steps(c.last ? "x-x." : ["x-.xx-x.", "xx.x.xx-", "x-x-.xxx"][v], function (s, len) { var p = t[s % 4 === 3 ? 2 : s >= 4 ? 3 : 0]; out.push({ b: B * 4 + s * 0.5, d: len > 1 ? 0.9 : 0.4, p: p, ch: [p, p + 7] }); });
      } else if (role === "low1" || role === "low2" || role === "low3" || role === "low4") {
        t = tones(c, rootFrom(c, 38), 6);
        var pat = { low1: ["x..x..x.", "x..x.x.x", "x.x..x.."], low2: ["x---x---", "x-----x-", "x---..x-"], low3: [".x.x.x.x", ".xx..x.x", ".x.xx.x."], low4: ["xx.xxx.x", "x.xxx.xx", "xxx.x.xx"] }[role][v];
        steps(pat, function (s, len) { var k = role === "low3" ? (s % 4 === 3 ? 2 : 3) : role === "low2" ? (s >= 4 ? 2 : 0) : (s % 3 === 0 ? 0 : s % 3 === 1 ? 2 : 1); out.push({ b: B * 4 + s * 0.5, d: len > 1 ? len * 0.5 * 0.92 : 0.3, p: t[k], slap: role === "low3" }); });
      }
    }
    if (role === "harmony") {
      // the tune's long notes sung a chord tone higher, with little answers where the tune rests
      var lead = built.parts.lead, busy = {};
      lead.forEach(function (n) {
        var Bn = Math.floor(n.b / 4), cc = bars[Bn]; busy[Math.floor(n.b)] = 1;
        if (!cc || cc.L === "O") return;
        if (n.d >= 0.4 || Math.abs(n.b - Math.round(n.b)) < 0.02) out.push({ b: n.b, d: n.d, p: tones(cc, n.p + 3, 1)[0] });
      });
      for (B = 0; B < bars.length; B++) {
        var c2 = bars[B]; if (!c2 || c2.L === "O" || (c2.L === "I" && c2.i === 0)) continue;
        for (i = 0; i < 4; i++) if (!busy[B * 4 + i]) { var u2 = tones(c2, 64, 3); out.push({ b: B * 4 + i, d: 0.4, p: u2[i % 3] }, { b: B * 4 + i + 0.5, d: 0.4, p: u2[(i + 1) % 3] }); }
      }
    }
    out.sort(function (x, y) { return x.b - y.b; });
    // one note at a time
    var clean = []; out.forEach(function (n) { if (!clean.length || n.b - clean[clean.length - 1].b > 0.05) clean.push(n); });
    built.parts[role] = clean;
    return clean;
  };

  // ---- the chart: which of the part's notes the player has to hit, and in which lane
  // diff 0 easy (3 lanes) .. 3 expert. Marks part notes with .chart = true and returns the list of chart notes.
  S.chart = function (built, partName, diff, lanes) {
    var part = built.parts[partName], spb = built.spb, grid = [1, 0.5, 0.25, 0.25][diff], gap = [0.55, 0.33, 0.18, 0.12][diff];
    var on = {}; part.forEach(function (n) { var q = n.b / grid; if (Math.abs(q - Math.round(q)) < 0.02) on[Math.round(q)] = true; });
    var chart = [], lastT = -9, secs = built.sections;
    part.forEach(function (n) { n.chart = false; });
    secs.forEach(function (sec, si) {
      if (sec.turn === "rival" || sec.turn === "none") return;
      var kept = [];
      part.forEach(function (n, i) {
        if (n.b < sec.b0 - 0.001 || n.b >= sec.b1 - 0.001) return;
        var q = n.b / grid, onGrid = Math.abs(q - Math.round(q)) < 0.02, t = n.b * spb;
        // a part that only plays off the beat (party stabs, funk chops) still gets notes on the easier levels
        if (!onGrid && diff < 2) { var h = q * 2; onGrid = Math.abs(h - Math.round(h)) < 0.04 && !on[Math.floor(q)] && !on[Math.ceil(q)]; }
        if (!onGrid || t - lastT < gap - 0.001) return;
        lastT = t; kept.push(i);
      });
      if (!kept.length) return;
      var ps = []; kept.forEach(function (i) { if (ps.indexOf(part[i].p) < 0) ps.push(part[i].p); });
      ps.sort(function (a, b) { return a - b; });
      kept.forEach(function (i, k) {
        var n = part[i], rank = ps.indexOf(n.p), lane = ps.length === 1 ? Math.floor(lanes / 2) : Math.round(rank * (lanes - 1) / (ps.length - 1));
        var nextB = k + 1 < kept.length ? part[kept[k + 1]].b : sec.b1, sus = Math.min(n.d, nextB - n.b - 0.3);
        // on the easier levels a long gap after a note that rings on becomes a hold too
        if (diff < 2 && n.d >= 0.45 && nextB - n.b >= 2 && n.b % 4 < 0.01 && Math.floor(n.b / 4) % 2 === 1) sus = Math.max(sus, Math.min(nextB - n.b - 0.5, 3));
        n.chart = true;
        var c = { t: n.b * spb, lane: lane, dur: sus >= 1 ? sus * spb : 0, pi: i, slap: !!n.slap && diff > 0, sec: si, b: n.b };
        chart.push(c);
        if (diff === 3 && Math.abs(n.b % 4) < 0.01 && lanes >= 5) chart.push({ t: c.t, lane: lane >= 2 ? lane - 2 : lane + 2, dur: c.dur, pi: i, twin: true, sec: si, b: n.b });
      });
    });
    chart.sort(function (a, b) { return a.t - b.t || a.lane - b.lane; });
    // star power runs: the first eight or so notes of every third playable part
    var count = 0, phrase = 0;
    secs.forEach(function (sec, si) {
      if (sec.L === "I" || sec.L === "O" || sec.turn === "rival") return;
      if (count++ % 3 !== 1) return;
      var ns = chart.filter(function (c) { return c.sec === si; }).slice(0, [6, 8, 10, 12][diff]);
      if (ns.length < 4) return;
      phrase++; ns.forEach(function (c, i) { c.star = phrase; c.starEnd = i === ns.length - 1; });
    });
    return chart;
  };
})();
