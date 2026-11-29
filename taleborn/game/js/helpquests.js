// Taleborn: comeback quests (owner idea 2026-11-29: "if you can't beat them, there are separate
// quests you go do, then come back"). Lose to the same trainer twice and someone offers a short
// quest that makes your team stronger. Finish it, then go back and try again.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const say = (a, b) => TB.say(a, b), notice = (m) => TB.notice(m);
  const S = () => TB.S;

  // which quest a trainer leads to (anyone not listed: the road quest)
  const DOJO = ["dj_keiko", "dj_daigo", "dj_yumi", "dj_taro", "hayate"];
  const QUESTS = {
    road: {
      name: "Mio's Buddy Plan", giver: "TRADE KID MIO",
      offer: [
        "(Trade Kid Mio jogs over while your Echoes rest.)",
        "I saw that! Rough battle. Here's my secret: nobody wins alone in Sakuraden. It's like, the whole point.",
        "Go make a new friend. Write a new wild Echo into your Lorebook, then win 3 wild battles together. Come find me after!",
      ],
      goals: [{ k: "catch", n: 1, label: "Write a new wild Echo into your Lorebook" }, { k: "wild", n: 3, label: "Win 3 wild battles" }],
      done: ["(Mio waves you down.)", "Look at you! A real team! Here, my emergency snacks. And a Chapter Candy. Don't tell my mom.", "Now go back and win that rematch!"],
      reward: () => { TB.give("chaptercandy", 1); TB.give("riceball", 3); return "Got a Chapter Candy and 3 Rice Balls!"; },
    },
    dojo: {
      name: "Hayate's Sandbag Drill", giver: "SENSEI HAYATE",
      offer: [
        "(Sensei Hayate sits down next to you, a sandbag over one shoulder.)",
        "Hm! You fell. Good. Everyone who ever earned a Seal fell first.",
        "But falling at the same wall twice means the wall is teaching you something. Step away from the mats for a while.",
        "Win 6 wild battles anywhere in Sakuraden. Train with your whole team, not just your partner. Then come back and bow in.",
      ],
      goals: [{ k: "wild", n: 6, label: "Win 6 wild battles in Sakuraden" }],
      done: ["(Hayate is waiting at the inn door when you get back.)", "HA! Your Echoes stand differently now. I can see it from here.", "Take these. A sweet for each step you've grown. Now: the mats are waiting!"],
      reward: () => { TB.give("chaptercandy", 2); TB.give("riceball", 2); return "Got 2 Chapter Candy and 2 Rice Balls!"; },
    },
  };
  TB.HELPQ = QUESTS;

  const state = () => { const f = S().flags; f.help = f.help || { losses: {}, active: null, prog: {}, done: {} }; return f.help; };
  const goalNow = (h, g) => (h.prog[g.k] || 0);

  // the types that hit a team hardest, for a tip
  function weakTo(team) {
    const all = ["Blaze", "Tide", "Verdant", "Volt", "Frost", "Stone", "Gale", "Brawl", "Venom", "Mind", "Spirit", "Shadow", "Metal", "Radiant", "Ki", "Cape", "Toon", "Divine", "Pixel", "Dread", "Fright"];
    const score = all.map((t) => [t, team.filter((m) => TB.typeEffect(t, TB.CREATURES[m.species].types) > 1).length]);
    score.sort((a, b) => b[1] - a[1]);
    return score.filter((s) => s[1] > 0).slice(0, 2).map((s) => s[0]);
  }

  TB.HELP = {
    // called after a loss to a trainer (after the whiteout)
    async onLoss(trainerId, team, trainerName) {
      const h = state();
      h.losses[trainerId] = (h.losses[trainerId] || 0) + 1;
      if (h.losses[trainerId] < 2 || h.active) return;
      const qid = DOJO.includes(trainerId) ? "dojo" : "road";
      if (h.done[qid]) {
        // already did that quest once: just a tip
        const w = team && weakTo(team);
        if (w && w.length) await say("(A thought: " + (trainerName || "that trainer") + "'s team is weak to " + w.join(" and ") + " moves. An Echo with those could turn it around.)");
        return;
      }
      const q = QUESTS[qid];
      for (const l of q.offer) await (l.startsWith("(") ? say(l) : say(q.giver, l));
      const w = team && weakTo(team);
      if (w && w.length) await say(q.giver, "Oh, and " + (trainerName || "they") + "'s team? Weak to " + w.join(" and ") + " moves. Just saying.");
      h.active = qid; h.prog = {};
      await notice("New quest: " + q.name + " (see Menu > Journal)");
      TB.save && TB.save();
    },
    async onWin(trainerId) { const h = state(); delete h.losses[trainerId]; },
    // progress: k = "wild" | "catch"
    async bump(k) {
      const h = state();
      if (!h.active) return;
      if (k === "wild" && h.active === "dojo" && TB.hereRealm() && TB.hereRealm() !== "Sakuraden") return;
      h.prog[k] = (h.prog[k] || 0) + 1;
      const q = QUESTS[h.active];
      if (!q.goals.every((g) => goalNow(h, g) >= g.n)) return;
      for (const l of q.done) await (l.startsWith("(") ? say(l) : say(q.giver, l));
      await notice(q.reward());
      h.done[h.active] = true; h.active = null; h.prog = {}; h.losses = {};
      TB.save && TB.save();
    },
    journalRows() {
      const h = state();
      if (!h.active) return [];
      const q = QUESTS[h.active];
      return [{ label: "Quest: " + q.name, sub: "From " + q.giver.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) }]
        .concat(q.goals.map((g) => ({ label: (goalNow(h, g) >= g.n ? "✓ " : "○ ") + g.label, right: Math.min(goalNow(h, g), g.n) + " / " + g.n, dim: goalNow(h, g) >= g.n })));
    },
  };

  // ---------- hooks ----------
  const origChallenge = TB.trainerChallenge;
  TB.trainerChallenge = async function (n, spotted) {
    const tr = n.trainer;
    let team = null;
    const make = tr.team;
    tr.team = () => (team = make());
    let r;
    try { r = await origChallenge(n, spotted); } finally { tr.team = make; }
    if (r === "lose") await TB.HELP.onLoss(tr.id, team, tr.name);
    else if (r === "win") await TB.HELP.onWin(tr.id);
    return r;
  };
  const origWild = TB.wildBattle;
  TB.wildBattle = async function (table) {
    const r = await origWild(table);
    if (r === "win") await TB.HELP.bump("wild");
    if (r === "caught") await TB.HELP.bump("catch");
    return r;
  };
})(window.TB);
