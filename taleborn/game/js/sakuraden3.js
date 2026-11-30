// Taleborn: Sakuraden part 3 (owner 2026-11-30: "we need to get building with all of those pieces").
// After the Gear Seal: Starfall Academy (busy landmark: hall, music room, library, gym, old club room,
// main office, tea club, the rooftop stairs), SAK-M05 "Showdown on the School Rooftop" (Sage, the
// grunts, Admin Kage, the Sovereign Bell) and Mira Starlight's Star Seal: Fill the Seats (5 clubs),
// the 4 hallway Challengers, the backup-dancer gauntlet on the stairs, the concert and Mira.
// Story source: story/02_SAKURADEN.md (SAK-M05, SAK-C3, SAK-N Starfall Academy, Section 14.6).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = 64;
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);
  function mon(n, l) {
    let id = sp(n);
    for (let i = 0; i < 4; i++) { const c = TB.CREATURES[id]; if (c && c.evoLevel && l >= c.evoLevel && c.next && !/at night|in daytime|at the|with|holding/.test(c.evoText)) id = c.next; else break; }
    return TB.makeMon(id, l);
  }
  const L = TB.LOOKS;
  Object.assign(L, {
    mira: { shirt: "#ff7ab8", hair: "#f2c232", pants: "#ffffff", hat: null },
    student: { shirt: "#2a3a6a", hair: "#2a1a1a", pants: "#3a3a5a" },
    student2: { shirt: "#2a3a6a", hair: "#7a4a2a", pants: "#d8343a" },
    student3: { shirt: "#2a3a6a", hair: "#1a1a2a", pants: "#3a3a5a", glasses: true },
    idol: { shirt: "#ff9ad0", hair: "#a040e0", pants: "#ffffff" },
    dancer: { shirt: "#2ae0c0", hair: "#ff7aa8", pants: "#2a2a3a" },
    dancer2: { shirt: "#f2c232", hair: "#3a2a1a", pants: "#2a2a3a" },
    stagehand: { shirt: "#2a2a30", hair: "#3a2a1a", pants: "#2a2a30", hat: "#2a2a30" },
    coach: { shirt: "#7a5ab0", hair: "#d8d8e0", pants: "#3a2a48" },
    sporty: { shirt: "#f05a3a", hair: "#2a1a10", pants: "#2a3a6a" },
    teacher: { shirt: "#5a6a4a", hair: "#2a2a2a", pants: "#3a3a3a", glasses: true },
    janitor: { shirt: "#6a8a9a", hair: "#9a9aa0", pants: "#4a5a6a", apron: "#4a5a6a" },
  });

  function G(w, h, fill) { return Array.from({ length: h }, () => Array(w).fill(fill)); }
  function rect(g, x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  const strs = (g) => g.map((r) => r.join(""));
  const tr = (o) => TB.trainerNpc(o);
  const beat = (id) => TB.flag("TR_" + id);
  const M05 = () => TB.flag("SAK_KAGE_1_BEATEN");
  // a room with one door in the bottom wall; more doors can be added with extra warps
  function room(id, o) {
    const w = o.w || 11, h = o.h || 8;
    const g = G(w, h, "F");
    rect(g, 0, 0, w - 1, 0, "W"); rect(g, 0, 0, 0, h - 1, "W"); rect(g, w - 1, 0, w - 1, h - 1, "W"); rect(g, 0, h - 1, w - 1, h - 1, "W");
    const door = Math.floor(w / 2);
    put(g, door, h - 1, "c"); put(g, door, h - 2, "c");
    if (o.build) o.build(g);
    TB.MAPS[id] = Object.assign({
      name: o.name, indoor: true, tiles: strs(g), floor: o.floor || "#e8dcc8", floor2: o.floor2 || "#d8c8b0", wall: o.wall || "#f4ecdc", carpet: o.carpet || "#d8343a",
      warps: [{ x: door, y: h - 1, to: o.exit.map, tx: o.exit.x, ty: o.exit.y, dir: "down" }],
      battleBg: o.battleBg || "city", realm: "Sakuraden",
    }, o.extra || {});
    return TB.MAPS[id];
  }
  const into = (id) => { const m = TB.MAPS[id]; const w = m.tiles[0].length, h = m.tiles.length; return { tx: Math.floor(w / 2), ty: h - 2 }; };

  // ======================================================================
  //  STARFALL ACADEMY: the main hall (replaces the little entrance room)
  // ======================================================================
  const HALL = "kz_starfall";
  const hallDoors = { music: 3, library: 7, stairs: 11, club: 15, gym: 19 };
  room(HALL, { name: "Starfall Academy", w: 23, h: 12, exit: { map: "kizuna", x: 43, y: 27 }, floor: "#e8dcc8", floor2: "#d8c8b0", carpet: "#d8343a",
    build: (g) => {
      Object.values(hallDoors).forEach((x) => put(g, x, 0, "c"));
      put(g, 0, 6, "c"); put(g, 22, 6, "c");
      [1, 5, 9, 13, 17, 21].forEach((x) => put(g, x, 1, "K"));
      rect(g, 11, 1, 11, 10, "c");
      rect(g, 2, 10, 3, 10, "T"); rect(g, 19, 10, 20, 10, "T");
    } });
  // the Kizuna City door now leads into the bigger hall
  (function () {
    const b = TB.MAPS.kizuna.buildings.find((x) => x.label === "Starfall Academy");
    b.door.tx = 11; b.door.ty = 10;
    const sign = TB.MAPS.kizuna.signs.find((s) => s.x === 40 && s.y === 30);
    if (sign) sign.text = ["STARFALL ACADEMY, east gate. Clubs, classes and the most dramatic rooftop in Sakuraden."];
  })();

  room("sf_music", { name: "Music Room", exit: { map: HALL, x: hallDoors.music, y: 1 }, floor: "#d8c0a0", floor2: "#c8b090", carpet: "#7a5ab0",
    build: (g) => { put(g, 2, 2, "P"); put(g, 8, 2, "P"); rect(g, 4, 2, 6, 2, "T"); } });
  room("sf_library", { name: "Library", w: 13, exit: { map: HALL, x: hallDoors.library, y: 1 }, floor: "#d8c8a8", carpet: "#3a6a4a",
    build: (g) => { [1, 2, 4, 5, 7, 8, 10, 11].forEach((x) => put(g, x, 1, "K")); [2, 3, 9, 10].forEach((x) => put(g, x, 4, "T")); } });
  room("sf_club", { name: "Old Club Room", exit: { map: HALL, x: hallDoors.club, y: 1 }, floor: "#d8b8c8", floor2: "#c8a8b8", carpet: "#ff7ab8",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); put(g, 8, 1, "B"); rect(g, 3, 4, 4, 4, "T"); } });
  room("sf_gym", { name: "Starfall Gym", w: 13, h: 10, exit: { map: HALL, x: hallDoors.gym, y: 1 }, floor: "#e0b880", floor2: "#c89c60", carpet: "#3c8ef0",
    build: (g) => { rect(g, 1, 4, 11, 4, "|"); put(g, 6, 4, "F"); put(g, 3, 4, "F"); put(g, 9, 4, "F"); } });
  room("sf_office", { name: "Main Office", exit: { map: HALL, x: 1, y: 6 }, floor: "#dfe4f0", carpet: "#2a3a5a",
    build: (g) => { rect(g, 3, 3, 7, 3, "T"); rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); } });
  room("sf_tea", { name: "Tea Club Room", exit: { map: HALL, x: 21, y: 6 }, floor: "#e8d8b8", carpet: "#4cc86a",
    build: (g) => { rect(g, 3, 3, 4, 3, "T"); rect(g, 6, 3, 7, 3, "T"); rect(g, 1, 1, 2, 1, "K"); } });

  // the rooftop stairs: a one-wide stairway with three landings (the dancer gauntlet)
  (function () {
    const W = 7, H = 15;
    const g = G(W, H, "|");
    rect(g, 3, 1, 3, H - 2, "m");
    [11, 8, 5].forEach((y) => { put(g, 2, y, "F"); put(g, 4, y, "F"); });
    rect(g, 2, 1, 4, 2, "F"); rect(g, 2, H - 2, 4, H - 2, "F");
    put(g, 3, 0, "c"); put(g, 3, H - 1, "c");
    TB.MAPS.sf_stairs = {
      name: "Rooftop Stairs", indoor: true, tiles: strs(g), floor: "#d8d0c0", floor2: "#c8c0b0", wall: "#8a8478", carpet: "#d8343a", battleBg: "city", realm: "Sakuraden",
      warps: [{ x: 3, y: H - 1, to: HALL, tx: 11, ty: 1, dir: "down" }, { x: 3, y: 0, to: "sf_roof", tx: 8, ty: 10, dir: "up" }],
      npcs: [], onEnter: async () => { TB.banner("Rooftop Stairs"); if (TB.flag("SAK_SEAL_2") && !TB.flag("SAK_M05_SAGE")) await TB.SAK3.sageStairs(); },
    };
  })();

  // the rooftop: fence, the Sovereign Bell and Mira's stage
  (function () {
    const W = 17, H = 12;
    const g = G(W, H, "=");
    rect(g, 0, 0, W - 1, 0, "f"); rect(g, 0, 0, 0, H - 1, "f"); rect(g, W - 1, 0, W - 1, H - 1, "f"); rect(g, 0, H - 1, W - 1, H - 1, "f");
    put(g, 8, H - 1, "=");
    rect(g, 2, 1, 6, 2, "x"); // the stage boards
    [[12, 2], [14, 2], [12, 8], [14, 8], [2, 8]].forEach(([x, y]) => put(g, x, y, "L"));
    TB.MAPS.sf_roof = {
      name: "Starfall Rooftop", paved: true, tiles: strs(g), grass: "#9aa0b0", grass2: "#8a90a0", path: "#b8bcc8", battleBg: "city", realm: "Sakuraden",
      warps: [{ x: 8, y: H - 1, to: "sf_stairs", tx: 3, ty: 1, dir: "down" }],
      objects: [
        { x: 9, y: 3, draw: (px, py, t) => drawBell(px, py, t), use: () => TB.SAK3.bell() },
        { x: 4, y: 1, draw: (px, py, t) => drawStage(px, py, t) },
      ],
      npcs: [],
      overlay: (cx, cy, t) => {
        if (!TB.flag("SAK_SEAL_3") && TB.SAK3 && TB.SAK3.concertNight) { ctx.fillStyle = "rgba(20,10,50,0.35)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); }
      },
      onEnter: async () => { TB.banner("Starfall Rooftop"); if (TB.flag("SAK_M05_SAGE") && !M05()) await TB.SAK3.rooftop(); },
    };
  })();
  function drawBell(px, py, t) {
    const clean = M05();
    ctx.fillStyle = "#5a3a2a"; ctx.fillRect(px - 30, py - 90, 12, 140); ctx.fillRect(px + 82, py - 90, 12, 140); ctx.fillRect(px - 30, py - 96, 124, 14);
    const sw = clean ? Math.sin(t * 2) * 4 : 0;
    TB.rr(px + 4 + sw, py - 70, 56, 76, 24, clean ? "#c89a3a" : "#2a2030", "#3a2a48", 4);
    ctx.fillStyle = clean ? "#f2d27a" : "#3a3040"; ctx.fillRect(px + 8 + sw, py - 6, 48, 10);
    if (!clean) { ctx.fillStyle = "rgba(10,8,20," + (0.6 + Math.sin(t * 3) * 0.2) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 16, 10, 0, 7); ctx.fill(); }
  }
  function drawStage(px, py, t) {
    TB.rr(px - 2 * T + 6, py - 4, 5 * T - 12, 2 * T - 8, 10, "rgba(255,122,184,0.25)", "#ff7ab8", 4);
    for (let i = 0; i < 6; i++) { const on = Math.sin(t * 3 + i) > 0; ctx.fillStyle = on ? "#fff2a0" : "#ff9ad0"; ctx.beginPath(); ctx.arc(px - 2 * T + 30 + i * 52, py + 4, 7, 0, 7); ctx.fill(); }
  }

  // ======================================================================
  //  people
  // ======================================================================
  const H = TB.MAPS[HALL];
  H.warps.push(
    { x: hallDoors.music, y: 0, to: "sf_music", ...into("sf_music"), dir: "up" },
    { x: hallDoors.library, y: 0, to: "sf_library", ...into("sf_library"), dir: "up" },
    { x: hallDoors.club, y: 0, to: "sf_club", ...into("sf_club"), dir: "up" },
    { x: hallDoors.gym, y: 0, to: "sf_gym", ...into("sf_gym"), dir: "up" },
    { x: hallDoors.stairs, y: 0, to: "sf_stairs", tx: 3, ty: 13, dir: "up", cond: () => TB.flag("SAK_SEAL_2"), blockedText: ["The rooftop stairs. A sign: CLOSED. Principal Hoshi says only Echoweavers with a Gear Seal may go up. (For safety. And for drama.)"] },
    { x: 0, y: 6, to: "sf_office", ...into("sf_office"), dir: "left" },
    { x: 22, y: 6, to: "sf_tea", ...into("sf_tea"), dir: "right" },
  );
  H.signs = [{ x: 9, y: 1, text: ["NOTICE BOARD: Light Music Club, Tea Club, Volleyball, Stats Club, Idol Club (members: 1). All clubs welcome new members!"] }];
  H.onEnter = async () => { TB.banner("Starfall Academy"); };
  H.npcs = [
    { id: "principal", x: 9, y: 9, look: L.examiner, dir: "down", talk: async () => {
      await say("PRINCIPAL HOSHI", "Welcome to Starfall Academy! Our motto: 'Shine bright, study hard, eat lunch on the roof.'");
      if (!TB.flag("SAK_SEAL_2")) await say("PRINCIPAL HOSHI", "The rooftop is closed. Earn Captain Rin's Gear Seal first. Then we'll talk about rooftops.");
      else if (!M05()) await say("PRINCIPAL HOSHI", "A Gear Seal! Very well. The rooftop stairs are open to you. The students say there's a ninja up there. Students say a lot of things.");
      else if (!TB.flag("SAK_SEAL_3")) await say("PRINCIPAL HOSHI", "Mira's concert needs a crowd. Our clubs need a reason to go. Perhaps you're the reason.");
      else await say("PRINCIPAL HOSHI", "The best concert this school has ever had. I clapped so hard I lost a cufflink.");
    } },
    { id: "sf_ai", x: 13, y: 9, look: L.idol, dir: "down", talk: async () => { await say("FAN CLUB PRESIDENT AI", "We are the Starlight Squad! Two hundred members! ...Well, eleven. But LOUD."); } },
    { id: "sf_goro", x: 20, y: 9, look: L.janitor, dir: "left", talk: async () => { await say("JANITOR GORO", TB.flag("SAK_SEAL_3") ? "Fan club member number one, reporting. I sold the most glow sticks. Don't tell Ai." : "I was at Mira's first concert. One of three people. I'm her number one fan. Officially."); } },
    // the four hallway Challengers
    tr({ id: "sf_sato", x: 6, y: 4, look: L.student3, dir: "right", trainer: { id: "sf_sato", name: "CLASS REP SATO", sight: 4, team: () => [mon("Kokorisu", 22), mon("Kekihamu", 22), mon("Mewlet", 23)],
      intro: ["No running in the halls! ...Unless it's dramatic. A battle is VERY dramatic."], winLines: ["I'll write myself up for that loss."], prize: 520, after: ["Rules are rules. Except on the roof. The roof has its own rules."] } }),
    tr({ id: "sf_yuki", x: 16, y: 4, look: L.student, dir: "left", trainer: { id: "sf_yuki", name: "TRANSFER STUDENT YUKI", sight: 4, team: () => [mon("Futapen", 22), mon("Koorine", 23)],
      intro: ["Everyone keeps saying I'm 'the start of a story.' Fine. Then the story starts with a battle."], winLines: ["...Okay. Maybe it is the start of a story."], prize: 500, after: ["I like it here. Don't tell anyone. They'll make it a whole episode."] } }),
    tr({ id: "sf_rui", x: 5, y: 8, look: L.idol, dir: "right", trainer: { id: "sf_rui", name: "IDOL TRAINEE RUI", sight: 4, team: () => [mon("Mewlet", 23), mon("Mochibun", 23)],
      intro: ["Watch my sparkle!"], winLines: ["Sparkle... dimmed. Temporarily!"], prize: 520, after: ["Mira's my idol. I'm her trainee. She doesn't know yet."] } }),
    tr({ id: "sf_tomo", x: 17, y: 8, look: L.student2, dir: "down", trainer: { id: "sf_tomo", name: "SLEEPY STUDENT TOMO", sight: 0, team: () => [mon("Mochibun", 23), mon("Kokorisu", 23), mon("Kekihamu", 24)],
      intro: ["Zzz... a training montage... huh? A battle? In my DREAM? Okay..."], winLines: ["Zzz... I lost in my dream... five more minutes..."], prize: 540, after: ["Zzz..."] }, talk: (n) => TB.trainerChallenge(n, false) }),
  ];

  TB.MAPS.sf_music.npcs = [
    { id: "hibiki", x: 3, y: 3, look: L.coach, dir: "right", talk: async () => {
      await say("VOICE COACH HIBIKI", "(ting!) Ahhh. That doorframe is an A. Lovely.");
      await say("VOICE COACH HIBIKI", M05() && !beat("sf_nao") ? "The Light Music Club will play Mira's concert only if someone outplays them first. Nao is very... competitive." : "Every Echo has a voice. Some just haven't found the right song.");
    } },
    tr({ id: "sf_nao", x: 7, y: 3, look: L.student2, dir: "down", trainer: { id: "sf_nao", name: "GUITARIST NAO", sight: 0, team: () => [mon("Kekihamu", 24), mon("Gitahamu", 24), mon("Mewlet", 24)],
      intro: ["Light Music Club! We practice twenty minutes, then eat cake for an hour. You want us at Mira's show? Battle for it!"], winLines: ["Okay, okay! We'll play the concert! I call the solo."], prize: 560,
      onWin: async () => { if (M05()) await notice("The Light Music Club will play Mira's concert! (Fill the Seats: Journal)"); },
      after: ["Our drummer Taku is also the stage manager. He's everywhere. He's the backbone. With drumsticks."] }, talk: (n) => TB.trainerChallenge(n, false) }),
  ];
  TB.MAPS.sf_library.npcs = [
    { id: "kazuha", x: 6, y: 3, look: L.teacher, dir: "down", talk: () => TB.SAK3.kazuha() },
    { id: "sf_lib_kid", x: 2, y: 5, look: L.student, dir: "up", talk: async () => { await say("BOOKWORM KID", "Shh! I'm reading about Sovereigns. Did you know one is a dragon AND a demon? I'm terrified. I love it."); } },
  ];
  TB.MAPS.sf_club.npcs = [{ id: "utako", x: 5, y: 3, look: L.idol, dir: "down", talk: () => TB.SAK3.utako() }];
  TB.MAPS.sf_gym.npcs = [
    tr({ id: "sf_takane", x: 6, y: 2, look: L.sporty, dir: "down", trainer: { id: "sf_takane", name: "VOLLEYBALL CAPTAIN TAKANE", sight: 0, team: () => [mon("Spinoose", 24), mon("Tsugibun", 24), mon("Dankuroo", 25)],
      intro: ["Two players! One net! ZERO giving up! ...It's one on one today. Still ZERO giving up!"], winLines: ["SPIKED! I got spiked! That was AMAZING!"], prize: 580,
      onWin: async () => { if (M05()) { await say("VOLLEYBALL CAPTAIN TAKANE", "The whole team's coming to Mira's concert! We'll jump the highest! We always jump the highest!"); await notice("The Volleyball Club will come to the concert! (Fill the Seats: Journal)"); } },
      after: ["Jumping high isn't about how tall you are. It's about how hard you push off!"] }, talk: (n) => TB.trainerChallenge(n, false) }),
    { id: "sf_gym_kid", x: 3, y: 7, look: L.student, dir: "up", talk: async () => { await say("VOLLEYBALL ROOKIE", "Captain Takane jumps so high she gets snow on her head. In summer."); } },
  ];
  TB.MAPS.sf_office.npcs = [{ id: "kirin", x: 5, y: 2, look: L.teacher, dir: "down", talk: () => TB.SAK3.kirin() }];
  TB.MAPS.sf_tea.npcs = [{ id: "kanoko", x: 5, y: 2, look: Object.assign({}, L.student2, { shirt: "#4cc86a" }), dir: "down", talk: () => TB.SAK3.kanoko() }];

  // the stairs: Sage, then the three backup dancers once Mira's checklist is done
  (function () {
    const m = TB.MAPS.sf_stairs;
    const gaunt = () => TB.SAK3.checklistDone() || TB.flag("SAK_SEAL_3");
    const step = (id, side) => () => beat(id) ? 3 + side : 3;
    m.npcs = [
      { id: "riko_d", x: step("sf_riko", -1), y: 11, look: L.dancer, dir: "down", cond: gaunt, trainer: { id: "sf_riko", name: "DANCER RIKO", sight: 2,
        team: () => [mon("Mewlet", 24), mon("Futapen", 24), mon("Mahoram", 24)],
        intro: ["Backup dancers, positions! Nobody goes up to Mira's stage without a dance-off!"], winLines: ["Five, six, seven, eight... I'm out!"], prize: 560, after: ["Suzune's next. She never misses a beat."] }, talk: (n) => TB.trainerChallenge(n, false) },
      { id: "suzune", x: step("sf_suzune", 1), y: 8, look: L.dancer2, dir: "down", cond: gaunt, trainer: { id: "sf_suzune", name: "DANCER SUZUNE", sight: 2,
        team: () => [mon("Mochibun", 24), mon("Koorine", 25), mon("Ribbonette", 25)],
        intro: ["Spin, step, battle! Show me your rhythm!"], winLines: ["You missed no beats. I missed all of them."], prize: 580, after: ["Taku's at the top. He runs the whole show from a clipboard."] }, talk: (n) => TB.trainerChallenge(n, false) },
      { id: "taku", x: step("sf_taku", -1), y: 5, look: L.stagehand, dir: "down", cond: gaunt, trainer: { id: "sf_taku", name: "STAGE MANAGER TAKU", sight: 2,
        team: () => [mon("Kekihamu", 25), mon("Kokorisu", 25), mon("Mortarabbit", 26)],
        intro: ["Places, everyone! (checks clipboard) You're not on my list. Battle me and I'll write you in."], winLines: ["(writes) 'Echoweaver: headliner.' ...Go. She's ready."], prize: 600, after: ["Break a leg! Not really. Please don't."] }, talk: (n) => TB.trainerChallenge(n, false) },
      { id: "sage_stairs", x: 3, y: 2, look: L.sage, dir: "down", cond: () => TB.flag("SAK_SEAL_2") && !TB.flag("SAK_M05_SAGE"), talk: () => TB.SAK3.sageStairs() },
    ];
  })();
  TB.MAPS.sf_roof.npcs = [
    { id: "kage_roof", x: 9, y: 2, look: L.kage, dir: "down", cond: () => !M05(), talk: () => TB.SAK3.rooftop() },
    { id: "sage_roof", x: 7, y: 6, look: L.sage, dir: "up", cond: () => TB.flag("SAK_M05_SAGE") && !M05(), talk: async () => { await say("SAGE", "{PLAYER}! Kage's on the bell! Let's GO!"); } },
    { id: "mira", x: 4, y: 3, look: L.mira, dir: "down", cond: () => M05(), talk: () => TB.SAK3.mira() },
    { id: "sf_roof_fan", x: 13, y: 6, look: L.student, dir: "left", cond: () => TB.flag("SAK_SEAL_3"), talk: async () => { await say("STARLIGHT SQUAD MEMBER", "I waved my glow stick so hard it flew off the roof. Somebody in the street caught it. Now THEY'RE a fan."); } },
  ];

  // ======================================================================
  //  Mira's checklist, scenes and the Star Seal
  // ======================================================================
  const HALLWAY = ["sf_sato", "sf_yuki", "sf_rui", "sf_tomo"];
  const GAUNT = ["sf_riko", "sf_suzune", "sf_taku"];
  const CLUBS = [
    { name: "Light Music Club", how: "Outplay Guitarist Nao in the music room", ok: () => beat("sf_nao") },
    { name: "Tea Club", how: "Deliver Kanoko's cake to Vice Principal Kirin in the main office", ok: () => TB.flag("SAK_CLUB_TEA") },
    { name: "Volleyball Club", how: "Beat Captain Takane in the gym", ok: () => beat("sf_takane") },
    { name: "Stats Club", how: "Pass President Kazuha's quiz in the library", ok: () => TB.flag("SAK_CLUB_STATS") },
    { name: "Idol Club", how: "Learn Utako's dance steps in the old club room", ok: () => TB.flag("SAK_CLUB_IDOL") },
  ];
  const seq = () => { const steps = ["Left", "Right", "Up", "Spin"]; return Array.from({ length: 4 }, () => steps[Math.floor(Math.random() * 4)]); };

  TB.SAK3 = {
    concertNight: false,
    checklist() {
      return [
        { name: "Showdown on the rooftop", how: "Stop Admin Kage on the Starfall Academy roof", now: M05() ? 1 : 0, need: 1 },
        { name: "Fill the Seats", how: "Win over 5 Starfall clubs so they come to the concert", now: CLUBS.filter((c) => c.ok()).length, need: 5 },
        { name: "Hallway Challengers", how: "Beat the 4 Challengers in the Starfall Academy hall", now: HALLWAY.filter(beat).length, need: 4 },
      ];
    },
    checklistDone() { return this.checklist().every((c) => c.now >= c.need); },
    journalRows() {
      const rows = [];
      if (TB.flag("SAK_SEAL_2") && !TB.flag("SAK_SEAL_3")) {
        if (!M05()) { rows.push({ label: "Showdown on the School Rooftop", sub: "Starfall Academy (south-east Kizuna City): take the rooftop stairs" }); return rows; }
        rows.push({ label: "Mira's Concert Checklist", sub: "Finish all three, then the backup dancers on the stairs, then Mira" });
        for (const c of this.checklist()) { const ok = c.now >= c.need; rows.push({ label: (ok ? "✓ " : "○ ") + c.name, sub: c.how, right: Math.min(c.now, c.need) + " / " + c.need, dim: ok }); }
        for (const c of CLUBS) if (!c.ok()) rows.push({ label: "   ○ " + c.name, sub: c.how });
        if (this.checklistDone()) rows.push({ label: "○ Backup dancer gauntlet", sub: "Beat Riko, Suzune and Taku on the rooftop stairs, then Mira", right: GAUNT.filter(beat).length + " / 3" });
      }
      if (TB.flag("SAK_SEAL_3")) rows.push({ label: "✓ Star Seal", sub: "Earned from Mira Starlight on the Starfall rooftop", dim: true });
      return rows;
    },
    // SAK-M05 part 1: Sage on the stairs
    async sageStairs() {
      if (TB.flag("SAK_M05_SAGE")) return;
      await TB.wait(200);
      await say("(A bell rings for the end of school. Somewhere a student shouts: 'There's a NINJA on the roof! An actual ninja!')");
      await say("(Sage is sitting on the top step, eating a melon bun.)");
      await say("SAGE", "Took you long enough. Plot twist: I got here first.");
      await say("SAGE", "Also plot twist: there are, like, eight Redactors up there. I counted. ...I'm not scared. I was just waiting. For backup. For YOU.");
      const c = await choose(["Together, then.", "You were scared."]);
      if (c === 0) await say("SAGE", "Together! ...That was super cheesy. Kage would hate it. Let's do it louder.");
      else await say("SAGE", "I was STRATEGICALLY WAITING. There's a difference. Shut up. Come on.");
      TB.setFlag("SAK_M05_SAGE");
      await say("(Sage runs up the last steps onto the roof.)");
    },
    // SAK-M05 part 2: the grunts, Kage and the bell
    async rooftop() {
      if (M05()) return;
      await TB.wait(200);
      if (!TB.flag("SAK_M05_GRUNTS")) {
        await say("(The rooftop. A chain-link fence. Pink sky. Wind. A tall bronze bell hangs from a frame, dripping with Blackout Ink.)");
        await say("REDACTOR GRUNT", "Admin Kage said nobody gets on the roof!");
        await say("SAGE", "We're already on the roof.");
        await say("REDACTOR GRUNT", "...Admin Kage said nobody gets FURTHER on the roof.");
        await say("SAGE", "I've got the one on the left! You take the one on the right, {PLAYER}!");
        const team = [mon("Kunikit", 22), mon("Mechakko", 22), mon("Nightpip", 23)];
        const r = await TB.battle({ bg: "city", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team, intro: ["Team-ups are cheating! ...Wait, are they?"], winLines: ["Everyone's teaming up! That's not fair! ...Is it?"], loseLines: ["Ha! The roof is OURS."], prize: 600 } });
        if (r !== "win") { if (r === "lose") { await TB.whiteout(); await say("SAGE", "I'm not saying I carried you down the stairs. I'm just saying my arms are tired."); if (TB.HELP) await TB.HELP.onLoss("sf_grunt", team, "the rooftop grunt"); } return; }
        await say("SAGE", "Mine's down too! (Sage's grunt is sitting on the floor, sulking.) Two for two!");
        TB.setFlag("SAK_M05_GRUNTS");
      }
      await TB.moment("SP-SAK-12");
      await say("(Kage stands on top of the bell frame, arms crossed, hood fluttering.)");
      await say("KAGE", "Of course you came together. One shows up first, pretends not to be scared. The other arrives late and says 'together.' I've read this scene a thousand times.");
      await say("SAGE", "Then you know how it ends! We win!");
      await say("KAGE", "Do you know what this bell is? The Sovereign Bell. It rings when Shoukai and Maouryn wake to protect the Blossom Taleshard.");
      await say("KAGE", "It's covered in Blackout Ink now. It can't ring. So when I walk into the Sakura Spire and take the Taleshard... nobody gets warned. Nobody comes.");
      await say("KAGE", "No heroes. No friends. Just me. Like always. ...Forget I said that last part.");
      const c = await choose(["Like always?", "You don't have to be alone."]);
      if (c === 0) await say("KAGE", "I said FORGET IT.");
      else await say("KAGE", "That's exactly what someone who's never been alone would say!");
      await say("KAGE", "Enough. You want to stop me? Then beat me. One on one. No partner. No cheering section.");
      await say("SAGE", "Hey, I'm right—");
      await say("KAGE", "ONE. ON. ONE.");
      await say("SAGE", "...Fine. {PLAYER}, I'll be over here. Cheering. Silently. Very loudly silently.");
      TB.moment(null);
      const team = [mon("Kunikit", 24), mon("Nightpip", 24), mon("Fledgedge", 25), mon("Shinobix", 26)];
      const r = await TB.battle({ bg: "city", trainer: { name: "ADMIN KAGE", look: L.kage, team, lastLine: "Shadows don't need cheering. Shadows don't need anyone.",
        winLines: ["...! How."], loseLines: ["Predictable. Go home."], prize: 1200 },
        cheer: { who: "SAGE", line: "C'MON, {LEAD}! YOU GOT THIS!", after: "...Unbelievable. Even the stat boost is friendship." } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); await say("SAGE", "I'm not saying I carried you here. I'm just saying my arms are tired."); if (TB.HELP) await TB.HELP.onLoss("sf_kage", team, "Admin Kage"); } return; }
      await say("KAGE", "How. I trained alone for years. Every day. Nobody helped me. And you win because some kid in a hoodie yelled at you?");
      await say("SAGE", "I'm not 'some kid,' I'm their RIVAL. It's a whole thing.");
      await say("KAGE", "...Rival.");
      await say("(Kage looks at Sage, then at you, for a long second.)");
      await say("KAGE", "It doesn't matter. The bell is still silent. And the Spire is still open.");
      await say("(Smoke bomb. POOF! Kage leaps off the roof onto a passing monorail.)");
      TB.setFlag("SAK_KAGE_1_BEATEN");
      await this.bell(true);
    },
    async bell(fromScene) {
      if (!M05()) { await say("The Sovereign Bell, dripping with Blackout Ink. Admin Kage is standing on top of it."); return; }
      if (TB.flag("SAK_BELL_RUNG")) { await say("The Sovereign Bell. Clean bronze, humming very softly. Far away, Final Arc Peak glows."); return; }
      await say("(The bell is still black with ink. You touch it with a drop of Ink. The black drips away.)");
      await TB.moment("SP-SAK-13", "flash");
      await say("(DONNNNG. The bell rings across all of Sakuraden. Far away, on Final Arc Peak, two lights open their eyes.)");
      TB.moment(null);
      TB.setFlag("SAK_BELL_RUNG");
      await say("SAGE", "...Okay. That gave me goosebumps. That gave me goosebumps on my goosebumps.");
      await say("SAGE", "Final Arc Peak. Kage's going for the Taleshard. I'll go check the bottom of the mountain. You get your Seals. You'll need them.");
      await say("SAGE", "And {PLAYER}? ...Good battle. Rival.");
      await say("(Sage fist-bumps you and runs downstairs.)");
      TB.give("sakuraink", 5); TB.give("riceball", 2);
      await notice("Got 5 Sakura Inks and 2 Rice Balls (Sage's 'emergency bento').");
      await say("(A trapdoor in the stage pops open. A girl with a microphone climbs out.)");
      await say("MIRA", "Is it safe? Is the ninja gone? Was that the Sovereign Bell? Did I miss everything?!");
      await say("MIRA", "I'm Mira Starlight! This is my stage! You saved my stage! Come to my concert! Also battle me! Also, um... come talk to me. There's a problem.");
      S().lastHeal = { map: "kizuna", x: 16, y: 8 };
      TB.save();
    },
    async mira() {
      if (TB.flag("SAK_SEAL_3")) {
        await say("MIRA", "My fan club found something weird. A broken locket by the moon pond. And the Academy Talent Show is coming!");
        await say("MIRA", "The Moonless Tunnel to Yuugure is pitch black. Kuro the Ronin lives on the other side. He's... spooky. Nice! But spooky. Bring a snack.");
        return;
      }
      if (!TB.flag("SAK_MIRA_ASK")) {
        await say("MIRA", "Hi hi hi! Mira Starlight! Sparkle of the Rooftop! Idol of the Academy! Tonight's my big concert! The bell's ringing again, and—");
        await say("MIRA", "...and the Redactors blanked all my posters. Nobody knows about the show. I sang for three people last night. One was the janitor. One was my mom. One was a Mewlet. It left halfway through.");
        await say("MIRA", "The clubs at school always come to concerts. But they're all busy, or grumpy, or asleep. Will you help me fill the seats?");
        await say("MIRA", "Five clubs: Light Music, Tea, Volleyball, Stats and the Idol Club. Oh, and the hallway Challengers won't let anyone through the hall until somebody beats them. That's a school rule. I didn't make it.");
        TB.setFlag("SAK_MIRA_ASK");
      }
      if (!this.checklistDone()) {
        for (const c of this.checklist()) { const ok = c.now >= c.need; await say((ok ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")"); }
        await say("(Check it any time: Menu > Journal.)");
        return;
      }
      if (GAUNT.filter(beat).length < 3) { await say("MIRA", "Everyone's coming?! Oh my gosh. My backup dancers want a turn first. They're on the stairs. They're very protective. " + GAUNT.filter(beat).length + " of 3!"); return; }
      if (!TB.flag("SAK_CONCERT")) {
        await TB.fade(400, true);
        this.concertNight = true;
        await TB.moment("SP-SAK-14", "flash");
        await TB.fade(300, false);
        await say("(Night. The rooftop is packed. Lanterns, glow sticks, the Volleyball Club jumping, the Tea Club passing out cake. Way in the back, Bolt the mech is swaying.)");
        await say("MIRA", "So many people... I'm... I'm so nervous I could explode into glitter.");
        const c = await choose(["Sing for the three people from last night.", "Everyone's here because they WANT to hear you."]);
        if (c === 0) await say("MIRA", "...The janitor. My mom. The Mewlet. ...Yeah. I can do that.");
        else await say("MIRA", "...!");
        await say("MIRA (singing)", "♪ Even when the page is blank / even when the lights go out... ♪");
        await say("MIRA (singing)", "♪ I'll draw a star in the dark / and you'll know what I'm about~! ♪");
        await say("(The crowd cheers. A tiny Mewlet in the front row is crying happy tears. Janitor Goro is crying happy tears too.)");
        await say("MIRA", "THANK YOU, KIZUNA CITY!! I LOVE YOU ALL!! And now for the encore... a battle with my hero, {PLAYER}!");
        TB.moment(null);
        TB.setFlag("SAK_CONCERT");
      }
      const p = await choose(["Encore battle!", "Not yet."], "Battle Mira Starlight for the Star Seal?");
      if (p !== 0) { await say("MIRA", "The stage lights stay on for you! Come back when you're ready to sparkle!"); return; }
      await say("MIRA", "By the light of every star, I'll sparkle you into next week!");
      const team = [mon("Mewlet", 26), mon("Mochibun", 26), mon("Mortarabbit", 27), mon("Ribbonette", 27), mon("Lunastra", 28)];
      const r = await TB.battle({ bg: "city", trainer: { name: "MIRA STARLIGHT", look: L.mira, team, lastLine: "Transformation sequence! Everybody, wave your glow sticks!",
        winLines: ["...! You outshone me! On my own stage!"], loseLines: ["Encore! Encore! Come back and try again!"], prize: 1800 } });
      if (r !== "win") { if (r === "lose") { await TB.whiteout(); if (TB.HELP) await TB.HELP.onLoss("mira", team, "Mira Starlight"); } return; }
      this.concertNight = false;
      TB.setFlag("SAK_SEAL_3"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-SAK-15", "flash");
      await notice("Got the Star Seal!");
      TB.moment(null);
      await say("MIRA", "That's a Star Seal, from one star to another! Your Echoes can use Light in dark places now.");
      await say("MIRA", "The Moonless Tunnel to Yuugure is pitch black. Kuro the Ronin lives on the other side. He's... spooky. Nice! But spooky. Bring a snack.");
      TB.give("chaptercandy", 2); await notice("Got 2 Chapter Candy!");
      TB.save();
      await say("★ Sakuraden Chapter 3 complete! ★");
      await say("The Moonless Tunnel, Yuugure Shrine Town and Kuro's Blade Seal are being built next. Your game is saved, and you can keep exploring and training.");
    },
    // the Stats Club quiz
    async kazuha() {
      await say("STATS CLUB PRESIDENT KAZUHA", "Did you know your {LEAD} has blinked four thousand times today? I estimate.");
      if (TB.flag("SAK_CLUB_STATS")) { await say("STATS CLUB PRESIDENT KAZUHA", "The Stats Club will attend the concert. Probability of us clapping: 100%. Probability of dancing: 4%."); return; }
      if (!M05()) { await say("STATS CLUB PRESIDENT KAZUHA", "Numbers don't lie. People lie. Numbers just... wait for you to look."); return; }
      await say("STATS CLUB PRESIDENT KAZUHA", "Mira's concert? The Stats Club only goes places with smart people. Three questions. Get all three right.");
      const qs = [
        ["What is the name of Captain Rin's mech?", ["Sparky", "Bolt", "Gearheart"], 1],
        ["Kizuna City: 'Where every ___ is a power-up.'", ["noodle", "battery", "friendship"], 2],
        ["What brings a sketched-out person back to color?", ["Ink", "Water", "A loud yell"], 0],
      ];
      for (const [q, opts, a] of qs) {
        const c = await choose(opts, q);
        if (c !== a) { await say("STATS CLUB PRESIDENT KAZUHA", "Incorrect. ...That's okay. Wrong answers are just data. Come back and try again."); return; }
        await say("STATS CLUB PRESIDENT KAZUHA", "Correct.");
      }
      await say("STATS CLUB PRESIDENT KAZUHA", "Three for three. Statistically, you're very smart. The Stats Club will come. We'll bring graphs.");
      TB.setFlag("SAK_CLUB_STATS"); await notice("The Stats Club will come to the concert! (Fill the Seats: Journal)");
    },
    // the Idol Club dance steps
    async utako() {
      await say("IDOL CLUB PRESIDENT UTAKO", "Welcome to the Idol Club! Members: me! Fans: also me!");
      if (TB.flag("SAK_CLUB_IDOL")) { await say("IDOL CLUB PRESIDENT UTAKO", "We're doing the dance at the concert! Both of us! Well, me. And you, in spirit!"); return; }
      if (!M05()) { await say("IDOL CLUB PRESIDENT UTAKO", "If we don't have six members by Friday, the club closes. Forever! ...Join?"); return; }
      await say("IDOL CLUB PRESIDENT UTAKO", "Mira's concert?! The Idol Club will dance in the crowd! But my dance partner quit. Learn my steps and I'll come! Watch closely!");
      const s = seq();
      await say("IDOL CLUB PRESIDENT UTAKO", "Ready? " + s.join("... ") + "! ...Now you!");
      for (let i = 0; i < s.length; i++) {
        const c = await choose(["Left", "Right", "Up", "Spin"], "Step " + (i + 1) + " of 4");
        if (["Left", "Right", "Up", "Spin"][c] !== s[i]) { await say("IDOL CLUB PRESIDENT UTAKO", "Oops! You stepped on my foot! ...Again! Talk to me to try again!"); return; }
      }
      await say("IDOL CLUB PRESIDENT UTAKO", "PERFECT! You're a natural! The Idol Club is going to the concert! Both of us! Well, me!");
      TB.setFlag("SAK_CLUB_IDOL"); await notice("The Idol Club will come to the concert! (Fill the Seats: Journal)");
    },
    // the Tea Club cake delivery
    async kanoko() {
      await say("TEA CLUB PRESIDENT KANOKO", "Tea and cake! The two pillars of club life!");
      if (TB.flag("SAK_CLUB_TEA")) { await say("TEA CLUB PRESIDENT KANOKO", "We're bringing cake to the concert! Vice Principal Kirin said yes! She's never said yes before!"); return; }
      if (!M05()) { await say("TEA CLUB PRESIDENT KANOKO", "Our club room smells like strawberries. Always. We don't know why. We stopped asking."); return; }
      if (!TB.flag("SAK_TEA_CAKE")) {
        await say("TEA CLUB PRESIDENT KANOKO", "Mira's concert? We'd LOVE to bring cake! But food on the roof needs Vice Principal Kirin's permission. She's scary.");
        await say("TEA CLUB PRESIDENT KANOKO", "Could you take her this strawberry cake? Nobody says no to strawberry cake. The main office is across the hall.");
        TB.setFlag("SAK_TEA_CAKE"); await notice("Got Kanoko's Strawberry Cake! (Bring it to Vice Principal Kirin.)");
        return;
      }
      await say("TEA CLUB PRESIDENT KANOKO", "Did she eat it? Did she smile? Vice Principal Kirin, main office, west end of the hall!");
    },
    async kirin() {
      await say("VICE PRINCIPAL KIRIN", "Walk, don't run. Unless someone needs help. Then run.");
      if (TB.flag("SAK_TEA_CAKE") && !TB.flag("SAK_CLUB_TEA")) {
        await say("(You hand her the cake box.)");
        await say("VICE PRINCIPAL KIRIN", "...Strawberry. Hmph. Kanoko knows my weakness. Very well. The Tea Club may serve cake on the roof. Napkins required.");
        TB.setFlag("SAK_CLUB_TEA"); await notice("The Tea Club will come to the concert! (Fill the Seats: Journal)");
        return;
      }
      await say("VICE PRINCIPAL KIRIN", "A Stellar Badge isn't for the smartest student. It's for the one who uses smarts kindly.");
    },
  };

  // the Journal adds Mira's checklist after the Gear Seal
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.flag("SAK_SEAL_2")) return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push(...TB.SAK3.journalRows());
    rows.push({ label: "✓ Gear Seal", sub: "Earned from Captain Rin at the Neon Hangar", dim: true });
    rows.push({ label: "✓ Fist Seal", sub: "Earned from Sensei Hayate at the Ippo Dojo", dim: true });
    await TB.listScene("Journal", rows, { per: 7, rh: 110, footer: "X: back" });
  };

  // Rin now points to the academy
  const prevRin = TB.SAK2.rin;
  TB.SAK2.rin = async function () {
    if (TB.flag("SAK_SEAL_2") && !M05()) { await say("RIN", "Kage said nobody was watching the Starfall Academy rooftop. The academy's in the south-east of the city. Go! Bolt and I will keep the sky clear."); return; }
    return prevRin.call(TB.SAK2);
  };
})(window.TB);
