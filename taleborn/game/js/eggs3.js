// Taleborn: Paragon Egg quests, part 3. HOL-P "Something Is Stomping Little Morrowby" (Old Dot Kettleby, Kaijuvi; the
// Atomic Core later) and MAR-P "There's Something in the Clouds" (Thunderhead Bay, a new Night Ferry stop, Finlet).
// The egg system itself is in eggs.js.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const L = TB.LOOKS;
  const E = TB.EGG;
  const has = (name) => S().party.some((m) => TB.CREATURES[m.species].name === name);
  const hour = () => (E.clock ? E.clock() : new Date().getHours());

  // ======================================================================
  //  HOL-P: "Something Is Stomping Little Morrowby" (Kettleby Barn, the Pine Barrens, Ember Crater)
  // ======================================================================
  const dot = (t) => say("DOT KETTLEBY", t);
  TB.ITEMS.atomiccore = { name: "Atomic Core", desc: "A fist-sized blue star-heart from the middle of Ember Crater. Warm all the time. A Megasaur's spines go the same blue.", evo: "Atomic Core", price: 0 };
  async function holDot() {
    if (!TB.flag("HOL_SEAL_2")) return false;
    if (TB.flag("HOL_PARAGON_EGG")) {
      if (!TB.flag("HOL_ATOMIC") && has("Megasaur")) {
        await dot("Well, I... Well, I NEVER! Look at the size of it! It's bigger than my barn!");
        await dot("Mind the roof, dear. Mind the... oh, it's sitting on the roof. That's fine. That's fine.");
        await dot("I kept something for you. When the crater cooled, I dug this out of the middle.");
        await say("(A fist-sized blue crystal, humming and glowing, from the heart of the fallen star.)");
        await dot("A star-heart from the crater. It's warm all the time. It glows blue in the dark.");
        await dot("I've a feeling your giant's spines will want it. They go the same blue.");
        TB.setFlag("HOL_ATOMIC"); TB.give("atomiccore", 1); await notice("Got the Atomic Core!");
        await dot("Use it on Megasaur, and stand well back. To scale, it'll be a BIG moment.");
        return true;
      }
      if (!TB.flag("HOL_PARAGON_EGG_HATCHED")) { await dot("Walk that egg about, dear. Give it a whole real world to stomp. Gently. I'm rebuilding the bakery."); return true; }
      if (!TB.flag("HOL_ATOMIC")) { await dot("And when it's big enough to see over my barn, bring it back to visit. I'll have something for it."); return true; }
      return false;
    }
    if (TB.flag("HOL_P_NEST")) {
      await say("(You show Dot the warm grey-and-blue speckled egg. It hops, once, in your arms.)");
      await dot("An EGG did all that? Well, I never! Well, I NEVER!");
      await dot("That's a giant in there, dear. A real one. It's practicing for when it's big.");
      await E.giveEgg("hol");
      await dot("You take it. Give it a whole real world to stomp. Gently. I'll rebuild the bakery.");
      await dot("And if it ever gets big enough to see over my barn, bring it back to visit. I'll have something for it.");
      return true;
    }
    if (TB.flag("HOL_P_TRAIL")) { await dot("Follow those tiny tracks, dear! Out to the Pine Barrens! I'll guard the bakery."); return true; }
    if (!TB.flag("HOL_P_ON")) {
      await say("(The Kettleby barn. A whole model town on tables. Half of it is squashed flat.)");
      await dot("Well, I never! Look at it! Little Morrowby! Stomped! Three nights running!");
      await dot("The fish market. The church. The tiny bakery. I glued those tiny buns one at a time.");
      await dot("And look. Footprints. In the paint. To scale, mind you, they'd be as big as a bus.");
      await say("(The footprints are small: about the size of a teacup. Three toes. A tail drag.)");
      await dot("Something's coming in at night. Something that thinks it's a giant.");
      await dot("Catch it in the act for me, dear. Bring your camera. I want proof.");
      TB.setFlag("HOL_P_ON"); await E.notes();
    }
    const p = await choose(["Hide in the barn tonight", "Not yet"], "Stake out Little Morrowby?");
    if (p !== 0) { await dot("Whenever you're ready, dear. It comes every night. Like clockwork. Tiny, stompy clockwork."); return true; }
    await TB.fade(300, true); await TB.fade(300, false);
    await say("(Night. You crouch behind a hay bale with the Evidence Lens. The tiny lighthouse blinks. Blink. Blink.)");
    await say("(Something waddles in under the door. A blurry round shadow. It climbs onto the table...)");
    await say("(STOMP. The tiny lighthouse goes flat. You raise the Lens... CLICK! Just a blur.)");
    await say("(It's far too fast for three photos. It squeaks, roars a tiny roar, and rolls out toward the Pine Barrens.)");
    await dot("Did you see it?! It ROARED! A tiny roar! Follow it! I'll guard the bakery.");
    TB.setFlag("HOL_P_TRAIL"); TB.save();
    return true;
  }
  E.hook("hol_barn", "mb_dot", () => holDot());

  // the trail across the Pine Barrens: tiny squashed things, and a very sad hiker
  if (TB.MAPS.hol_barrens) {
    const trailOn = () => TB.flag("HOL_P_TRAIL") && !TB.flag("HOL_P_NEST");
    const drawTracks = (px, py) => { ctx.fillStyle = "rgba(200,220,255,0.55)"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(px + 16 + i * 14, py + 30 + (i % 2) * 10, 5, 7, 0, 0, 7); ctx.fill(); } };
    const SQUASH = ["(Tiny three-toed tracks. Next to them, a pinecone 'city', stomped flat.)", "(A row of mushrooms, all squashed. The tracks go round them twice. Showing off.)", "(The tracks get rounder here. Almost like something was rolling...)"];
    [[17, 6], [22, 12], [25, 17]].forEach(([x, y], i) => E.addObj("hol_barrens", x, y, { cond: trailOn, draw: (px, py) => drawTracks(px, py), use: async () => { await say(SQUASH[i]); } }));
    E.addNpc("hol_barrens", 20, 9, { id: "eg_hiker", look: L.hiker, dir: "left", cond: () => TB.flag("HOL_P_TRAIL"), talk: async () => {
      if (TB.flag("HOL_P_NEST")) { await say("PINE BARRENS HIKER", "An egg? An EGG flattened my sandcastle? ...I'm going to need a minute."); return; }
      await say("PINE BARRENS HIKER", "Something trampled my sandcastle. I'm forty-two. It was a very good sandcastle.");
      await say("PINE BARRENS HIKER", "The tracks went that way. To the crater. Get it for me. Get it for the sandcastle.");
    } });
    E.hookObj("hol_barrens", 27, 20, async () => {
      if (!TB.flag("HOL_P_TRAIL") || TB.flag("HOL_P_NEST")) return false;
      await say("(Ember Crater: a round dip where an old star fell. The rocks glow faintly blue.)");
      await TB.moment("SP-EGG-07");
      await say("(In the middle, a nest of warm stones. A big grey-and-blue speckled egg. And next to it, a toy-sized mess of stomped twigs.)");
      await say("(A second shadow moves... but it's just a Hoofkit, curled up near the egg for warmth. It bleats and runs.)");
      const c = await choose(["Look closer at the egg", "Check the tracks"]);
      if (c === 1) await say("(The little tracks go round and round the nest. Then out. Then back. Something was practicing.)");
      else await say("(It's warm. It wobbles. From inside: a tiny, sleepy roar.)");
      await say("(The egg hops, once, on its own. The tracks were never from a hatchling. The egg itself has been rolling out at night, stomping things, and rolling home.)");
      TB.moment(null);
      await say("(You pick it up. It's heavy, warm, and very pleased with itself. Better show Dot.)");
      TB.setFlag("HOL_P_NEST"); TB.save();
      return true;
    });
    // a spare Atomic Core at the bottom of the crater, so no one is ever stuck
    E.addObj("hol_barrens", 27, 21, { cond: () => TB.flag("HOL_ATOMIC") && !S().bag.atomiccore && !TB.flag("HOL_SPARE_CORE"), draw: (px, py, t) => E.glint(px, py, t, "rgba(120,190,255," + (0.5 + Math.sin(t * 4) * 0.4) + ")"),
      use: async () => { await say("(Something glints blue at the very bottom of the crater. Another star-heart!)"); TB.setFlag("HOL_SPARE_CORE"); TB.give("atomiccore", 1); await notice("Got an Atomic Core!"); } });
  }
  E.QUESTS.push({ started: () => TB.flag("HOL_P_ON"), rows: () => {
    const R = E.row;
    if (TB.flag("HOL_PARAGON_EGG")) return [R("Something Is Stomping Little Morrowby (Hollowmere)", true, "The stomper was an egg. Dot gave it to you.")].concat(TB.flag("HOL_PARAGON_EGG_HATCHED") && !TB.flag("HOL_ATOMIC") ? [R("The Atomic Core", false, "Show Dot your Kaijuvi once it's a Megasaur")] : []);
    return [R("Something Is Stomping Little Morrowby (Hollowmere)", false, "Catch the stomper for Dot Kettleby, Kettleby Barn in Morrowby"),
      R("Stake out Little Morrowby", TB.flag("HOL_P_TRAIL"), "Talk to Dot and hide in the barn"),
      R("Follow the tiny tracks", TB.flag("HOL_P_NEST"), "Across the Pine Barrens to Ember Crater"),
      R("Bring it back to Dot", false, "Kettleby Barn")];
  } });
  E.HATCH_LINES.hol = async () => { await say("(Far away in Morrowby, the tiny lighthouse in Little Morrowby blinks three times by itself. Dot says \"Well, I never!\")"); };

  // ======================================================================
  //  MAR-P: "There's Something in the Clouds" (Thunderhead Bay, a Night Ferry stop)
  // ======================================================================
  const MK = TB.MAR_KIT;
  if (MK && MK.K) {
    const K = MK.K, { G, rect, put, strs, raw, tr } = K;
    const REALM = MK.REALM;
    Object.assign(L, {
      shoreham: { shirt: "#f2c232", hair: "#c8c8c8", hat: "#f4f4f4", pants: "#3a6ac8" },
      marlo: { shirt: "#d8322a", hair: "#2a1a1a", pants: "#f4f4f4", glasses: true },
      mullins: { shirt: "#3a5a7a", hair: "#e8e8e8", hat: "#f2c232", pants: "#4a4a3a" },
      surfer: { shirt: "#3ac8c8", hair: "#f2d040", pants: "#f27a3a" },
      volley: { shirt: "#f4f4f4", hair: "#8a3a1a", hat: "#d8322a", pants: "#3a6ac8" },
    });
    // a storm "on most nights": every evening and night, and all day on odd dates
    E.storm = () => { const h = hour(); return h >= 18 || h < 6 || new Date().getDate() % 2 === 1; };
    const BAY = { grass: "#8a7a5a", grass2: "#827252", path: "#8a5a3a", tall: "#a8a070", wall: "#2a2a34", water: "#6a6e7e", battleBg: "night", realm: REALM, paved: false };
    function drawBoat(px, py, t) {
      const bob = Math.sin(t * 1.8) * 3;
      TB.rr(px - 30, py + 22 + bob, T + 60, 30, 14, "#f4f4f4", "#3a5a7a", 4);
      ctx.fillStyle = "#3a5a7a"; ctx.fillRect(px + 30, py - 30 + bob, 4, 54);
      ctx.fillStyle = "#e8e8ec"; ctx.beginPath(); ctx.moveTo(px + 34, py - 28 + bob); ctx.lineTo(px + 70, py + 18 + bob); ctx.lineTo(px + 34, py + 18 + bob); ctx.fill();
    }
    function drawTower(px, py) {
      ctx.fillStyle = "#e8e0c8"; ctx.fillRect(px + 10, py - 20, 6, 70); ctx.fillRect(px + 48, py - 20, 6, 70);
      TB.rr(px + 2, py - 50, 60, 34, 4, "#d8322a", "#f4f4f4", 3);
      TB.text("+", px + 32, py - 24, 22, "#f4f4f4", "center", 900);
    }
    function drawFerry2(px, py, t) {
      const bob = Math.sin(t * 1.5) * 4;
      TB.rr(px - 100, py + 10 + bob, T + 200, 50, 24, "#4a2a3a", "#1a0a12", 5);
      ctx.fillStyle = "rgba(160,40,60,0.85)"; ctx.beginPath(); ctx.ellipse(px + 32, py - 80 + bob, 110, 60, 0, 0, 7); ctx.fill();
    }
    function drawFin(px, py, t) {
      if (TB.flag("MAR_PARAGON")) return;
      const x = px + Math.sin(t * 0.4) * 180;
      ctx.fillStyle = "rgba(90,96,110,0.9)"; ctx.beginPath(); ctx.moveTo(x, py + 40); ctx.lineTo(x + 30, py - 40); ctx.lineTo(x + 70, py + 40); ctx.fill();
    }
    const W = 26, H = 22, g = G(W, H, "~");
    rect(g, 1, 10, 24, 19, "."); rect(g, 2, 15, 23, 15, "=");
    rect(g, 1, 17, 6, 19, '"'); rect(g, 19, 17, 24, 19, '"'); rect(g, 2, 11, 5, 12, '"');
    rect(g, 11, 16, 13, 21, "="); put(g, 10, 14, "n");
    for (const x of [4, 9, 16, 21]) put(g, x, 14, "L");
    const overlay = (cx, cy, t) => {
      const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
      ctx.fillStyle = "rgba(14,12,30,0.38)"; ctx.fillRect(0, 0, w, h);
      if (E.storm()) {
        ctx.fillStyle = "rgba(40,44,60,0.18)"; ctx.fillRect(0, 0, w, h);
        const f = (t * 0.37) % 1; if (f < 0.04) { ctx.fillStyle = "rgba(230,240,255," + (0.5 - f * 10) + ")"; ctx.fillRect(0, 0, w, h); }
      }
    };
    TB.MAPS.mar_thunder = Object.assign({}, BAY, {
      name: "Thunderhead Bay", tiles: strs(g), overlay,
      encounters: { rate: 0.12, table: [["Fogcrab", 92, 94, 4], ["Lagoonhand", 92, 94, 3], ["Perchcrow", 92, 94, 3], ["Croakle", 92, 94, 2]] },
      signs: [{ x: 10, y: 14, text: ["THUNDERHEAD BAY CLOUD-SURF FESTIVAL! Tomorrow! (It has said 'tomorrow' for a week.)", "Swim between the flags. The cloud-flags. They float."] }],
      objects: [
        { x: 12, y: 21, draw: (px, py, t) => drawFerry2(px, py, t), use: () => TB.MAR.board() },
        { x: 17, y: 10, draw: (px, py) => drawTower(px, py), use: async () => { await say(TB.flag("MAR_PARAGON") ? "(A lifeguard tower. A note on it: BIGGER ONE ON ORDER. - M.P.)" : "(A lifeguard tower. Marlo's binoculars all point at the same patch of cloud.)"); } },
        { x: 12, y: 3, draw: (px, py, t) => drawFin(px, py, t) },
        { x: 13, y: 10, draw: (px, py, t) => drawBoat(px, py, t), use: () => cloudBoat() },
      ],
      npcs: [
        { id: "eg_shoreham", x: 7, y: 13, look: L.shoreham, dir: "down", talk: () => shoreham() },
        { id: "eg_marlo", x: 16, y: 12, look: L.marlo, dir: "left", talk: () => marlo() },
        { id: "eg_mullins", x: 11, y: 11, look: L.mullins, dir: "right", talk: () => mullins() },
        tr({ id: "th_kai", x: 5, y: 16, look: L.surfer, dir: "right", trainer: { id: "th_kai", name: "CLOUD SURFER KAI", sight: 3, team: () => [raw("Lagoonhand", 95), raw("Fogcrab", 95), raw("Perchcrow", 96)],
          intro: ["Dude! The clouds are GNARLY tonight! Battle me while we wait for a set!"], winLines: ["Wiped out. Totally worth it."], prize: 2000 } }),
        tr({ id: "th_vera", x: 20, y: 16, look: L.volley, dir: "left", trainer: { id: "th_vera", name: "BEACH VOLLEY VERA", sight: 3, team: () => [raw("Croakle", 95), raw("Lagoonhand", 96), raw("Fogcrab", 96)],
          intro: ["Bump! Set! BATTLE!"], winLines: ["You spiked it. I respect that."], prize: 2000 } }),
      ],
      onEnter: async () => { TB.banner("Thunderhead Bay"); if (!TB.flag("MAR_THUNDER_SEEN")) { TB.setFlag("MAR_THUNDER_SEEN"); await arrive(); } },
    });
    if (TB.MAR_FERRY) { const i = TB.MAR_FERRY.findIndex((d) => d.map === "ant_top"); TB.MAR_FERRY.splice(i < 0 ? TB.MAR_FERRY.length : i, 0, { name: "Thunderhead Bay", map: "mar_thunder", x: 12, y: 20, ok: () => TB.flag("MAR_ARRIVED") }); }

    const shore = (t) => say("MAYOR SHOREHAM", t), mp = (t) => say("MARLO PIKE", t), gm = (t) => say("GAFFER MULLINS", t);
    async function arrive() {
      if (TB.flag("MAR_PARAGON")) return;
      await say("(A cheerful beach town on the edge of a storm. The 'sea' is a rolling ocean of grey cloud. Umbrellas. Surfboards. A lifeguard tower.)");
      await shore("Welcome, welcome! Thunderhead Bay! Best clouds in the sky! Totally safe! Totally!");
      await shore("Nothing out there at all! Especially not a giant fin! Ha ha! Festival's tomorrow!");
      await say("(Out in the clouds, a gigantic grey fin slides past. Slowly. The Mayor doesn't look.)");
      await mp("Mayor, it's RIGHT THERE.");
      await shore("I see nothing. The beaches stay open! Festivals are good for business!");
      await say("(The lifeguard, in sunglasses and a whistle, climbs down from her tower and walks over.)");
      await mp("Marlo Pike. Lifeguard. Every beach town has a mayor who won't close the beach.");
      await mp("And every beach town has one lifeguard who knows. That's me. I know.");
      await mp("That fin's been circling for a week. Closer every night. But it's not hunting. It's searching.");
      await mp("We need a boat. A cloud-boat. And maybe some barrels. Trust me on the barrels.");
      await mp("Gaffer Mullins has a boat. Meet us at the shore when you're ready.");
      TB.setFlag("MAR_P_ON"); await E.notes();
    }
    async function shoreham() {
      if (TB.flag("MAR_PARAGON")) { await shore("See? Nothing out there! Festival's ON! ...Why is the lifeguard tower getting bigger?"); return; }
      await shore("Fin? What fin? That's a, uh, very large wave. Shaped like a fin. Festival's tomorrow!");
    }
    async function marlo() {
      if (!TB.flag("MAR_P_ON")) { await arrive(); return; }
      if (TB.flag("MAR_PARAGON")) { await mp(TB.flag("MAR_PARAGON_HATCHED") ? "Your pup's looking strong. When it's grown, bring it back in a storm. Sharks love a storm." : "Walk it lots. Sharks like to keep moving."); await mp("...I'm getting a bigger lifeguard tower."); return; }
      await mp("Boat's at the shore. Gaffer's got the barrels. Trust me on the barrels.");
    }
    async function mullins() {
      if (TB.flag("MAR_PARAGON")) { await gm("Fifty years fishing these clouds. Never seen a fin that big. Glad I did."); return; }
      await gm("Barrels float. The fin can't take a barrel down. We follow the barrels, we find the fin.");
      if (TB.flag("MAR_P_ON")) await gm("Step aboard when you're ready, young one.");
    }
    async function cloudBoat() {
      if (TB.flag("MAR_PARAGON")) { await say("(Gaffer's cloud-boat, tied up and dripping. A new barrel sits in the back, just in case.)"); return; }
      if (!TB.flag("MAR_P_ON")) { await say("(A little white cloud-boat, tied to a post. A pile of barrels sits next to it.)"); return; }
      const p = await choose(["Set out into the clouds", "Not yet"], "Board the cloud-boat?");
      if (p !== 0) return;
      await TB.fade(300, true); await TB.fade(300, false);
      await say("(On the cloud-boat: Marlo steers. Gaffer Mullins tosses floating barrels on ropes into the clouds.)");
      await gm("Been fishing these clouds fifty years. Never seen a fin that big. Never wanted to.");
      await say("(A barrel jerks, then zooms off through the clouds. Then another. They lead into a huge thunderhead.)");
      await mp("Into the storm. Of course. It's always into the storm.");
      await say("(Inside the storm. Lightning. A shadow beneath the boat, bigger than the boat. Much bigger.)");
      await say("TRAILER VOICE", "Somewhere beneath the clouds... something BIG... was waiting...");
      await mp("Vincent, NOT NOW.");
      await TB.moment("SP-EGG-08");
      await say("(The shark rises: a colossal ancient Skymegalodon, eyes glowing red, crackling with storm. It doesn't attack. It circles a little cloud island in the eye of the storm.)");
      await say("(On the island: a nest of driftwood. In the nest, an egg. But it's a blank white sketch. The Projectionist's beam cut it.)");
      await mp("Oh. It's a mother. And her egg's been erased. She's been circling the bay looking for help.");
      const a = await choose(["Use Ink on the egg", "Hold up the Lantern"]);
      await say(a === 0 ? "(The ink soaks in, but the egg stays pale. It needs more.)" : "(The egg glows a little, but stays pale.)");
      await gm("Need more than ink, young one. Need a spark. Storm's got plenty.");
      await choose(["Hold the Lantern up to the lightning"]);
      await say("(Lightning strikes the Lantern. The flame goes white-blue. You set it against the egg.)");
      await say("(The sketch egg fills in with color: grey, speckled, with a little fin-shaped ridge. It wobbles. Something inside taps.)");
      await say("(The Skymegalodon rises out of the clouds, right beside the boat. It looks at you for a long moment. Then it nudges the nest toward the boat with its nose.)");
      TB.moment(null);
      await mp("...She's giving it to you. Why would she give it to you?");
      await gm("Storm's no place to raise a pup. And it saw your light first. Little ones follow the first light they see.");
      await mp("Take care of it. Walk it lots. Sharks like to keep moving.");
      await E.giveEgg("mar");
      await say("(The Skymegalodon sinks back into the clouds. The storm breaks. Moonlight on the bay.)");
      await shore("See? Nothing out there! Festival's ON!");
      await mp("...I'm getting a bigger lifeguard tower.");
    }

    // Lexa, alone at the end of the Red Carpet Pier, once the egg is yours
    if (TB.MAPS.mar_pier) E.addNpc("mar_pier", 12, 24, { id: "eg_lexa", look: L.lexa, dir: "up", cond: () => TB.flag("MAR_PARAGON") && !TB.flag("MAR_LEXA_PIER"), talk: async () => {
      await say("(Lexa stands alone at the end of the pier, watching the storm flicker far off. She doesn't turn around.)");
      await say("LEXA", "I saw the red light once. Years ago, on a stormy night, from the top of the Anthology.");
      await say("LEXA", "I knew it was real. I could have looked for a way up. I closed the curtains instead.");
      await say("LEXA", "I've never told anyone that. Not even Sage.");
      const c = await choose(["\"Sage would understand.\"", "\"You're telling me.\""]);
      await say("LEXA", c === 0 ? "...Yes. They would. They're braver than I was." : "I suppose I am. Champions get scared too. Don't spread it around.");
      await say("LEXA", "Finish it. Somebody should.");
      await TB.fade(300, true); TB.setFlag("MAR_LEXA_PIER"); await TB.fade(300, false);
      await say("(When you look back, Lexa is gone. Only footprints in the wet pier boards.)");
    } });
  }
  E.QUESTS.push({ started: () => TB.flag("MAR_P_ON"), rows: () => {
    const R = E.row;
    if (TB.flag("MAR_PARAGON")) return [R("There's Something in the Clouds (Midnight Marquee)", true, "The Skymegalodon gave you her egg.")];
    return [R("There's Something in the Clouds (Midnight Marquee)", false, "Board Gaffer Mullins's cloud-boat at Thunderhead Bay with Marlo Pike")];
  } });
  E.HATCH_LINES.mar = async () => { await say("(Thunder rolls, very far away, over Thunderhead Bay. It sounds pleased.)"); };
})(window.TB);
