// Who, where and what: players, venues, the shop, and the story
(function () {
  "use strict";
  var KG = window.KG;

  KG.LANE_COLORS = ["#27d3c3", "#ff3f9a", "#ffc928", "#9a4dff", "#ff8a1f"];
  KG.DIFFS = [
    { name: "Easy", lanes: 3, look: 2.5, win: 0.17, note: "3 lanes, slow and friendly" },
    { name: "Medium", lanes: 4, look: 2.1, win: 0.14, note: "4 lanes, more notes" },
    { name: "Hard", lanes: 5, look: 1.7, win: 0.12, note: "5 lanes, every note" },
    { name: "Expert", lanes: 5, look: 1.3, win: 0.1, note: "5 lanes, fast, double notes" }
  ];

  // part: which band part the player plays. fx: the Star Power show.
  KG.CHARS = [
    { id: "karah", name: "Karah", inst: "Bass", part: "bass", fx: "fx-fireworks", blurb: "The star of the show. Low notes, big smile.", model: 1 },
    { id: "felix", name: "Felix", inst: "Lightning Bolt Guitar", part: "lead", fx: "fx-bolt", blurb: "Tiny guitar. Giant zaps.", model: 1, unlock: 0, prop: "inst-felix" },
    { id: "oliver", name: "Oliver", inst: "Dragon Guitar", part: "lead", fx: "fx-flame", blurb: "His guitar growls. He says that is normal.", model: 1, unlock: 1, prop: "inst-oliver" },
    { id: "eli", name: "Eli", inst: "Wing Guitar", part: "rhythm", fx: "fx-confetti", blurb: "Fastest strumming hand in the family.", model: 1, unlock: 3, prop: "inst-eli" },
    { id: "laurel", name: "Laurel", inst: "Heart Guitar", part: "rhythm", fx: "fx-notes", blurb: "Mom keeps the whole band in time.", model: 1, unlock: 4, prop: "inst-laurel" },
    { id: "rick", name: "Rick", inst: "Double-Neck Guitar", part: "lead", fx: "fx-flash", blurb: "Two necks. Twice the dad solos.", model: 1, unlock: 5, prop: "inst-rick", drums: 1 },
    { id: "courtnee", name: "Uncle Courtnee", inst: "Keytar", part: "lead", fx: "fx-fog", blurb: "A keyboard you wear like a guitar. Of course he has one.", model: 1, unlock: 6, prop: "inst-courtnee", keys: 1 },
    { id: "gremlin", name: "Gus the Gremlin", inst: "Taped-Up Bass", part: "bass", fx: "fx-string", blurb: "Beat him at the pizza place to play as him.", rival: 1, unlock: 2 },
    { id: "yeti", name: "DJ Yeti", inst: "Snow Bass", part: "bass", fx: "fx-fog", blurb: "Big, fluffy, and very into bass.", rival: 1, unlock: 4 },
    { id: "alien", name: "Zib Four-Arms", inst: "Curly Two-Neck Bass", part: "bass", fx: "fx-notes", blurb: "Four arms. Still only two ears.", rival: 1, unlock: 6 },
    { id: "feedback", name: "Lord Feedback", inst: "Bat Wing Bass", part: "bass", fx: "fx-bolt", blurb: "Very loud. Secretly very nice.", rival: 1, unlock: 7 }
  ];
  KG.char = function (id) { for (var i = 0; i < KG.CHARS.length; i++) if (KG.CHARS[i].id === id) return KG.CHARS[i]; return KG.CHARS[0]; };

  // spot: where the stop is on the map picture (percent). light: stage light colours. songs: indexes into the song list,
  // the last one is the encore (or the bass duel).
  KG.VENUES = [
    { name: "The Mack Garage", sub: "The neighbors can hear everything.", spot: [21.9, 91], songs: [0, 1, 2, 3], light: [0xffd27a, 0xff7ad0], floor: 0x5a4a6a },
    { name: "School Talent Show", sub: "Red curtains and wobbly knees.", spot: [54.9, 83.1], songs: [4, 5, 6, 7], light: [0xff5c7a, 0xffd84a], floor: 0x7a4a2a },
    { name: "Pizza Party Stage", sub: "Extra cheese. Extra loud.", spot: [77.9, 70.3], songs: [8, 9, 10, 11, 12], light: [0xff8a3a, 0x4ad0ff], floor: 0x4a2a3a },
    { name: "County Fair", sub: "Hay bales, sunset, corn dogs.", spot: [22.7, 55.4], songs: [13, 14, 15, 16], light: [0xffb04a, 0xff5ca8], floor: 0x6a4a2a },
    { name: "The Big City Club", sub: "Neon lights and a line outside.", spot: [49.3, 46.6], songs: [17, 18, 19, 20, 21], light: [0x9a4dff, 0x27d3c3], floor: 0x2a2440 },
    { name: "Rock Arena", sub: "Ten thousand tiny lights.", spot: [26.9, 35.3], songs: [22, 23, 24, 25], light: [0x4a8aff, 0xff3f9a], floor: 0x22203a },
    { name: "Moon Base Amphitheater", sub: "Low gravity, high notes.", spot: [49.3, 15], songs: [26, 27, 28, 29, 30], light: [0x27d3c3, 0xb0e8ff], floor: 0x3a4250 },
    { name: "The Galactic Bowl", sub: "The whole galaxy is watching.", spot: [78.1, 20.5], songs: [31, 32, 33, 34, 35], light: [0xff3f9a, 0x9a4dff], floor: 0x2a1a4a },
    // the secret album (Smash Mode, js/smash.js): not a tour stop. It is open only while Smash Mode is unlocked, every
    // song at once, and it has no story, no encore and nothing to unlock.
    { name: "Smash Hits", sub: "The secret album: six giant purple and green stompers.", spot: [88, 86], songs: [36, 37, 38, 39, 40, 41], light: [0x8a3ffc, 0x3ddc4a], floor: 0x2a1648, smash: 1 }
  ];
  KG.TOUR_VENUES = 8;
  KG.venueOf = function (songId) { for (var v = 0; v < KG.VENUES.length; v++) if (KG.VENUES[v].songs.indexOf(songId) >= 0) return v; return 0; };

  // ---- the merch table
  KG.BASSES = [
    { name: "Starter Bass", cost: 0, say: "Sunburst wood. Where it all begins." }, { name: "Sparkle Purple", cost: 60, say: "Bright and sparkly. Karah's favorite." },
    { name: "Flame Bass", cost: 90, say: "Growls like a tiny motorcycle." }, { name: "Galaxy Swirl", cost: 120, say: "A wide, swirly sound." },
    { name: "See-Through Bass", cost: 150, say: "Round and smooth, with glowing insides." }, { name: "Golden Five-String", cost: 180, say: "One extra string. Extra deep." },
    { name: "Rocket Bass", cost: 220, say: "Every note goes pew." }, { name: "Lightning Bass", cost: 260, say: "Zappy and sharp." },
    { name: "Sticker Bass", cost: 300, say: "Bouncy. Covered in stickers." }, { name: "Ice Crystal Bass", cost: 350, say: "Cool and glassy." },
    { name: "Hot Pink Heart", cost: 400, say: "Warm and sweet." }, { name: "Mighty Double-Neck", cost: 500, say: "Two necks. Huge sound." }
  ];
  KG.OUTFITS = [
    { name: "Purple Star Jacket", cost: 0, c: { Shirt: "#7b3fc4", Pants: "#1f1f29", Shoes: "#2aa39a", Accent: "#f2c12e" } },
    { name: "Punk Plaid", cost: 80, c: { Shirt: "#2a2430", Pants: "#8a3fa0", Shoes: "#18161c", Accent: "#d8d8e0" } },
    { name: "Sparkly Gold Jumpsuit", cost: 140, c: { Shirt: "#e9b52a", Pants: "#d9a51e", Shoes: "#f4f1ea", Accent: "#fff1b8" } },
    { name: "Cozy Hoodie and Beanie", cost: 100, c: { Shirt: "#8a5fd0", Pants: "#2a2a36", Shoes: "#f4f1ea", Accent: "#b89aee" } },
    { name: "Space Suit", cost: 220, c: { Shirt: "#eef0f6", Pants: "#e2e4ee", Shoes: "#8a5fd0", Accent: "#8a5fd0" } },
    { name: "Fancy Dress and Sneakers", cost: 160, c: { Shirt: "#1a181e", Pants: "#1a181e", Shoes: "#f4f1ea", Accent: "#f2c12e" } },
    { name: "Neon Eighties", cost: 180, c: { Shirt: "#ff3f9a", Pants: "#1a181e", Shoes: "#b8f02a", Accent: "#27d3c3" } },
    { name: "Super Bassist Cape", cost: 260, c: { Shirt: "#6a2fb0", Pants: "#3a1a70", Shoes: "#f2c12e", Accent: "#f2c12e" } }
  ];
  KG.HAIRS = [
    { name: "Karah Brown", cost: 0, c: "#6b4226" }, { name: "Electric Purple", cost: 50, c: "#8a3fe0" }, { name: "Hot Pink", cost: 50, c: "#ff4fa0" },
    { name: "Teal Wave", cost: 50, c: "#22b8aa" }, { name: "Sunny Gold", cost: 50, c: "#e9b52a" }, { name: "Midnight Blue", cost: 50, c: "#27357a" }
  ];
  KG.SKINS = [
    { name: "Purple Neck", cost: 0, tex: "tex/highway", tint: 0xffffff }, { name: "Golden Keys", cost: 80, tex: "tex/highway-keys", tint: 0xffffff },
    { name: "Teal Neck", cost: 60, tex: "tex/highway", tint: 0x66ffe8 }, { name: "Midnight Neck", cost: 60, tex: "tex/highway", tint: 0x6a7aff }
  ];
  KG.STAGEFX = [
    { id: "fog", name: "Fog Machine", cost: 70, pic: "gear-fog", say: "Puffs of fog roll across the stage." },
    { id: "lasers", name: "Laser Lights", cost: 120, pic: "gear-spot", say: "Extra beams of light that sweep the room." },
    { id: "confetti", name: "Confetti Cannon", cost: 150, pic: "ico-gift", say: "Confetti flies every time you fill Star Power." }
  ];
  KG.BANDS = ["The Low Enders", "Mack Attack", "Karah and the Hum", "The Garage Door Openers", "Four Strings and a Family", "The Cosmic Rumble", "Loud Relatives"];

  // ---- the story. Every screen has its own picture.
  KG.STORY = {
    start: [
      { pic: "story-01", who: "karah", text: "Karah saved up all year for a purple bass guitar. Today she plugs it in for the very first time. Felix covers his ears, just in case." },
      { pic: "story-02", who: "felix", text: "One low note shakes the whole garage. Soon the whole family wants to join in. The neighbor is not so sure about it." }
    ],
    v1in: [{ pic: "story-03", who: "courtnee", text: "First real show: the school talent show. Karah's knees feel wobbly. Uncle Courtnee, with a keytar on his back, gives her two thumbs up." }],
    v1out: [{ pic: "story-04", who: "karah", text: "The whole gym is on its feet! The wobbly knees are gone. Karah wants to play everywhere." }],
    v2in: [{ pic: "story-05", who: "gremlin", text: "The band gets a real job: the stage at the pizza place. But a little green gremlin named Gus glares from a corner table. He has a bass too." }],
    v2duel: [{ pic: "story-06", who: "gremlin", text: "\"This is MY pizza place,\" says Gus. \"Bass duel. Right now.\" He plays a part, then you play it back. Out-play him to win!" }],
    v3out: [
      { pic: "story-07", who: "karah", text: "A blue ribbon at the county fair! And a surprise: the family bought an old purple bus. The band is going on tour." },
      { pic: "story-08", who: "karah", text: "Everybody falls asleep on the bus in funny positions. Karah stays up and writes a new song by the window. City lights are coming." }
    ],
    v4in: [{ pic: "story-09", who: "yeti", text: "The Big City Club has a line around the block. By the back door, a huge fluffy yeti in headphones watches the band carry in their gear." }],
    v4duel: [{ pic: "story-10", who: "yeti", text: "DJ Yeti owns the low notes in this town. He is friendly about it, but he wants a bass battle. Listen to his part, then play yours!" }],
    v5in: [{ pic: "story-11", who: "karah", text: "A giant arena. Thousands of tiny lights in the dark. Karah takes one deep breath. Her family is right behind her." }],
    v5out: [{ pic: "story-12", who: "alien", text: "After the show a shiny spaceship lands next to the bus. A friendly alien with four arms hands Karah a golden ticket. \"The galaxy wants to hear you.\"" }],
    v6in: [{ pic: "story-13", who: "courtnee", text: "Uncle Courtnee bolts rocket boosters onto the bus. Next stop: the Moon! Everybody presses their noses against the windows." }],
    v6duel: [{ pic: "story-14", who: "alien", text: "Zib Four-Arms wants a duet under the dome. Four arms against four strings. Play it back better than Zib plays it!" }],
    v7in: [{ pic: "story-15", who: "feedback", text: "The Galactic Bowl, the biggest stage in space. But Lord Feedback is here first, and his sound waves blow the band's instruments away. Karah hangs on to her bass." }],
    v7duel: [{ pic: "story-16", who: "feedback", text: "\"Nobody is louder than Lord Feedback!\" Karah steps up. One last bass battle, with the whole galaxy watching." }],
    end: [
      { pic: "story-17", who: "feedback", text: "Lord Feedback's amp is smoking. His foot is tapping. \"That was... actually really good,\" he says. Karah hands him a spare pick." },
      { pic: "story-18", who: "courtnee", text: "Encore! The whole family, Uncle Courtnee on keytar, DJ Yeti, Zib and Lord Feedback all play together. It is very, very loud." },
      { pic: "ending", who: "karah", text: "Karah and the family win the Galaxy Bass Trophy. Not bad for a band that started in a garage. The End... until the next tour!" }
    ]
  };
  // which story plays before a venue opens (in), before its duel (duel) and after its last song (out)
  KG.STORYMAP = [
    { in: "start" }, { in: "v1in", out: "v1out" }, { in: "v2in", duel: "v2duel" }, { out: "v3out" },
    { in: "v4in", duel: "v4duel" }, { in: "v5in", out: "v5out" }, { in: "v6in", duel: "v6duel" }, { in: "v7in", duel: "v7duel", out: "end" }
  ];
  KG.RIVAL_SAY = { gremlin: "Gus", yeti: "DJ Yeti", alien: "Zib", feedback: "Lord Feedback" };

  // ---- progress helpers
  KG.bestOf = function (songId) {            // best result over all levels: { stars, gold }
    var b = KG.save.best[songId], out = { stars: 0, gold: false, score: 0 };
    if (b) for (var d in b) { if (b[d].stars > out.stars) out.stars = b[d].stars; if (b[d].gold) out.gold = true; if (b[d].score > out.score) out.score = b[d].score; }
    return out;
  };
  KG.songOpen = function (songId) {
    var v = KG.venueOf(songId), V = KG.VENUES[v];
    if (!KG.venueOpen(v)) return false;
    if (V.smash) return true;
    if (songId !== V.songs[V.songs.length - 1]) return true;
    for (var i = 0; i < V.songs.length - 1; i++) if (!KG.bestOf(V.songs[i]).stars) return false;   // the encore needs the other songs first
    return true;
  };
  KG.venueDone = function (v) { var s = KG.VENUES[v].songs; return KG.bestOf(s[s.length - 1]).stars > 0; };
  KG.venueOpen = function (v) { if (KG.VENUES[v].smash) return KG.smashOn(); return v === 0 || KG.venueDone(v - 1) || !!KG.Q.all; };
  KG.totalStars = function () { var n = 0; for (var i = 0; i < KG.Songs.TOUR; i++) n += KG.bestOf(i).stars; return n; };
  KG.charOpen = function (c) { return c.id === "karah" || !!KG.save.chars[c.id] || !!KG.Q.all; };
  // Rick plays the drums in real life: until he is unlocked as a player he is the band's drummer (behind the kit,
  // not in the line of guitars). Once he is unlocked he steps out front with his guitar and Gus takes the sticks.
  // (playerId: who is playing; in Band Mode the list of everybody who is playing)
  KG.rickDrums = function (playerId) { var ids = [].concat(playerId); return ids.indexOf("rick") < 0 && !KG.charOpen(KG.char("rick")); };
  // Band Mode: who can be picked. Everybody who is unlocked, and on a new saved game the family is lent to the band
  // (in the order they join the tour) until there are four to pick from, so four people can always play together.
  // Lending unlocks nothing: alone, a lent player is still locked. Rivals are never lent.
  KG.bandChars = function () {
    var open = KG.CHARS.filter(KG.charOpen), fam = KG.CHARS.filter(function (c) { return !c.rival && !KG.charOpen(c); }).sort(function (a, b) { return (a.unlock || 0) - (b.unlock || 0); });
    while (open.length < 4 && fam.length) open.push(fam.shift());
    return KG.CHARS.filter(function (c) { return open.indexOf(c) >= 0; });
  };
  KG.bandBestOf = function (songId) { var b = KG.save.bandBest[songId]; return b || { stars: 0, gold: false, score: 0, n: 0 }; };
})();
