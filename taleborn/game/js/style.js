// Taleborn: player creator, wearable gear (wardrobe) and the person drawer that shows both.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, W = TB.W, H = TB.H;

  // ---------- appearance options ----------
  TB.STYLE_OPTS = {
    body: [["Classic", "classic"], ["Slim", "slim"], ["Sturdy", "sturdy"]],
    skin: [["Porcelain", "#fde3cf"], ["Peach", "#f3c9a0"], ["Honey", "#e0a878"], ["Olive", "#c8956a"], ["Bronze", "#a8714a"], ["Umber", "#86543a"], ["Deep", "#5e3a28"]],
    hairStyle: [["Short", "short"], ["Spiky", "spiky"], ["Long", "long"], ["Ponytail", "ponytail"], ["Twin buns", "buns"], ["Curly", "curly"], ["Braids", "braids"], ["Buzz", "buzz"]],
    hair: [["Chestnut", "#5a3a2a"], ["Black", "#231c24"], ["Blond", "#e8c268"], ["Ginger", "#c8642c"], ["Silver", "#d8d8e0"], ["Pink", "#ff8ab8"], ["Teal", "#3cc8c0"], ["Violet", "#8a5ad8"]],
    eyes: [["Brown", "#5a3a2a"], ["Blue", "#3c7ae0"], ["Green", "#3aa05a"], ["Hazel", "#9a7a3a"], ["Grey", "#7a8090"], ["Violet", "#8a4ad0"]],
    shirt: [["Red", "#e04848"], ["Blue", "#3c7ae0"], ["Green", "#3aa05a"], ["Yellow", "#f2c232"], ["Purple", "#8a4ad0"], ["Pink", "#ff8ab8"], ["Black", "#2e2a36"], ["White", "#f4f0ea"]],
    pants: [["Navy", "#34405a"], ["Black", "#2a2a30"], ["Denim", "#4a6aa0"], ["Khaki", "#b89a6a"], ["Red", "#a83a3a"], ["Green", "#3a6a4a"]],
    shoes: [["White", "#f4f4f4"], ["Black", "#2a2a30"], ["Red", "#d84040"], ["Blue", "#3c7ae0"], ["Brown", "#7a5236"]],
  };
  const ROWS = [["body", "Body"], ["skin", "Skin tone"], ["hairStyle", "Hair style"], ["hair", "Hair color"], ["eyes", "Eye color"],
    ["shirt", "Shirt"], ["pants", "Pants"], ["shoes", "Shoes"]];
  TB.defaultLook = () => ({ body: "classic", skin: "#f3c9a0", hairStyle: "short", hair: "#5a3a2a", eyes: "#5a3a2a",
    shirt: "#e04848", pants: "#34405a", shoes: "#f4f4f4" });

  // ---------- gear ----------
  // slot: Head, Top, Bottom, Shoes, Accessory, Back
  // fx: run (speed x), ink (catch zone x, optional realm), exp (x, optional type), shop (price x), luck (rare encounters)
  // look: how it changes the drawn player
  TB.GEAR = {
    pf_cap: { art: "GEAR-PRO-01", name: "Echoweaver Cap", slot: "Head", desc: "Your first cap. It's seen a lot of maps already.", fx: {}, look: { hat: { type: "cap", color: "#c83a3a" } } },
    pf_jacket: { art: "GEAR-PRO-02", name: "Echoweaver Jacket", slot: "Top", desc: "Lots of pockets for Ink bottles.", fx: {}, look: { top: { color: "#3c7ae0", trim: "#f2c232" } } },
    baker_scarf: { art: "GEAR-PRO-03", name: "Baker's Scarf", slot: "Accessory", desc: "Grandpa's flour-dusted scarf. Healing items restore 10 more HP.", fx: { heal: 10 }, look: { acc: { type: "scarf", color: "#f0d8b0" } } },
    rival_band: { art: "GEAR-SAK-01", name: "Rival's Headband", slot: "Head", desc: "Taro's spare headband. Ki-type Echoes earn 15% more EXP.", fx: { exp: 1.15, expType: "Ki" }, look: { hat: { type: "band", color: "#e03a4a" } } },
    sakura_sandals: { art: "GEAR-SAK-02", name: "Sakura Sandals", slot: "Shoes", desc: "Light wooden sandals. You run 15% faster.", fx: { run: 1.15 }, look: { shoes: "#c8845a" }, price: 1200 },
    blossom_scarf: { art: "GEAR-SAK-03", name: "Blossom Scarf", slot: "Accessory", desc: "Woven by Grandma Fumiko. Ink works 15% better in Sakuraden.", fx: { ink: 1.15, inkRealm: "Sakuraden" }, look: { acc: { type: "scarf", color: "#ff9ec0" } } },
    petal_pin: { art: "GEAR-SAK-04", name: "Petal Hairpin", slot: "Head", desc: "Momo's lucky hairpin. Rare wild Echoes appear a little more often.", fx: { luck: 1.5 }, look: { hat: { type: "pin", color: "#ff9ec0" } } },
    dojo_gi: { art: "GEAR-SAK-05", name: "Dojo Gi", slot: "Top", desc: "A real training gi from Sensei Hayate. All your Echoes earn 10% more EXP.", fx: { exp: 1.1 }, look: { top: { color: "#f4f0ea", trim: "#2a2a2a", belt: "#2a2a2a" } } },
    ink_satchel: { art: "GEAR-PRO-04", name: "Ink Satchel", slot: "Back", desc: "A sturdy satchel. Ink works 5% better everywhere.", fx: { ink: 1.05 }, look: { back: { type: "pack", color: "#a87e50" } }, price: 1500 },
    merchant_badge: { art: "GEAR-PRO-05", name: "Merchant's Badge", slot: "Accessory", desc: "Shopkeepers like you. Shop prices are 10% lower.", fx: { shop: 0.9 }, look: { acc: { type: "badge", color: "#ffd36a" } }, price: 2500 },
    cargo_shorts: { art: "GEAR-PRO-06", name: "Explorer Shorts", slot: "Bottom", desc: "Comfy shorts. You run 5% faster.", fx: { run: 1.05 }, look: { bottom: "#b89a6a" }, price: 600 },
    // gear from the Realm prompts (art installed 2026-11-29). wardrobe: true = in every Wardrobe from the start, for now
    sakura_kimono_set: { art: "GEAR-SAK-06", name: "Sakura Kimono Set", slot: "Full Outfit", realm: "Sakuraden", desc: "+10% Ink success in Sakuraden.", fx: {"ink": 1.1, "inkRealm": "Sakuraden"}, look: {"top": {"color": "#ff9ec0"}}, wardrobe: true },
    dojo_hachimaki: { art: "GEAR-SAK-07", name: "Dojo Hachimaki", slot: "Head", realm: "Sakuraden", desc: "Ki-type Echoes earn +10% EXP in Sakuraden.", fx: {"exp": 1.1, "expType": "Ki", "expRealm": "Sakuraden"}, look: {"hat": {"type": "cap", "color": "#ff9ec0"}}, wardrobe: true },
    wave_pattern_haori: { art: "GEAR-SAK-08", name: "Wave-Pattern Haori", slot: "Back", realm: "Sakuraden", desc: "Wild Ki-type Echoes appear more often in Sakuraden. (Coming soon.)", fx: {}, look: {"back": {"type": "cape", "color": "#ff9ec0"}}, wardrobe: true },
    kagemori_shadow_wrap: { art: "GEAR-SAK-09", name: "Kagemori Shadow Wrap", slot: "Top", realm: "Sakuraden", desc: "Patrols and wild Echoes notice you from shorter distances (stealth sections are easier; fewer random encounters while walking) (Coming soon.)", fx: {}, look: {"top": {"color": "#ff9ec0"}}, wardrobe: true },
    ward_watch_cloak: { art: "GEAR-SAK-10", name: "Ward Watch Cloak", slot: "Back", realm: "Sakuraden", desc: "Field ability Grapple Line: zip across the marked gaps in Kabegaki Ward and the Rerun Archive. (Coming soon.)", fx: {}, look: {"back": {"type": "cape", "color": "#ff9ec0"}}, wardrobe: true },
    rooftop_runners: { art: "GEAR-SAK-11", name: "Rooftop Runners", slot: "Shoes", realm: "Sakuraden", desc: "Run 25% faster everywhere. Field ability Rooftop Dash: cross marked rooftop gaps in Kizuna City (5 hidden chests, 2 shortcuts). (Only the speed boost works for now.)", fx: {"run": 1.25}, look: {"shoes": "#ff9ec0"}, wardrobe: true },
    courier_broom_charm: { art: "GEAR-SAK-12", name: "Courier Broom Charm", slot: "Back", realm: "Sakuraden", desc: "Field ability Broom Hop: glide off ledges and piers and hop short water gaps in Shiokaze Harbor without Surf. (Coming soon.)", fx: {}, look: {"back": {"type": "cape", "color": "#ff9ec0"}}, wardrobe: true },
    starfall_school_blazer: { art: "GEAR-SAK-13", name: "Starfall School Blazer", slot: "Top", realm: "Sakuraden", desc: "10% off at every shop in Sakuraden.", fx: {"shop": 0.9, "shopRealm": "Sakuraden"}, look: {"top": {"color": "#ff9ec0"}}, wardrobe: true },
    idol_stage_ribbon: { art: "GEAR-SAK-14", name: "Idol Stage Ribbon", slot: "Accessory", realm: "Sakuraden", desc: "Wild Radiant-type Echoes appear more often in Sakuraden. (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#ff9ec0"}}, wardrobe: true },
    pilot_goggles: { art: "GEAR-SAK-15", name: "Pilot Goggles", slot: "Head", realm: "Sakuraden", desc: "Wild Metal-type Echoes appear more often in Sakuraden; hidden items glint inside the Neon Hangar. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#ff9ec0"}}, wardrobe: true },
    ronin_straw_hat: { art: "GEAR-SAK-16", name: "Ronin Straw Hat", slot: "Head", realm: "Sakuraden", desc: "Brawl-type Echoes earn +10% EXP in Sakuraden.", fx: {"exp": 1.1, "expType": "Brawl", "expRealm": "Sakuraden"}, look: {"hat": {"type": "cap", "color": "#ff9ec0"}}, wardrobe: true },
    winter_camp_beanie: { art: "GEAR-SAK-17", name: "Winter Camp Beanie", slot: "Head", realm: "Sakuraden", desc: "No slowdown in deep snow; Blaze-type Echoes earn +10% EXP in Sakuraden. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Blaze", "expRealm": "Sakuraden"}, look: {"hat": {"type": "cap", "color": "#ff9ec0"}}, wardrobe: true },
    many_pocket_cargo_shorts: { art: "GEAR-SAK-18", name: "Many-Pocket Cargo Shorts", slot: "Bottom", realm: "Sakuraden", desc: "After a battle, 10% chance to find a bonus item (Rice Ball, Fine Ink, Power Cell, Moon Mochi) (Coming soon.)", fx: {}, look: {"bottom": "#ff9ec0"}, wardrobe: true },
    rerun_remote: { art: "GEAR-SAK-19", name: "Rerun Remote", slot: "Accessory", realm: "Sakuraden", desc: "Rematch any Sakuraden trainer you've beaten, once per in-game day (their team uses your current tier) (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#ff9ec0"}}, wardrobe: true },
    drift_geta: { art: "GEAR-SAK-20", name: "Drift Geta", slot: "Shoes", realm: "Sakuraden", desc: "Field ability Step Slide: slide straight down the Ichiban Steps and Final Arc Peak's marked slopes. (Coming soon.)", fx: {}, look: {"shoes": "#ff9ec0"}, wardrobe: true },
    domino_mask: { art: "GEAR-CAP-01", name: "Domino Mask", slot: "Head", realm: "Capeside", desc: "A simple black eye mask with a teal stitch line.", fx: {}, look: {"hat": {"type": "cap", "color": "#5a6a8a"}}, wardrobe: true },
    newsie_cap: { art: "GEAR-CAP-02", name: "Newsie Cap", slot: "Head", realm: "Capeside", desc: "A flat cap with a pencil tucked in the band.", fx: {}, look: {"hat": {"type": "cap", "color": "#5a6a8a"}}, wardrobe: true },
    lab_goggles: { art: "GEAR-CAP-03", name: "Lab Goggles", slot: "Head", realm: "Capeside", desc: "Chunky safety goggles with orange straps.", fx: {}, look: {"hat": {"type": "cap", "color": "#5a6a8a"}}, wardrobe: true },
    ember_stripe_helmet: { art: "GEAR-CAP-04", name: "Ember-Stripe Helmet", slot: "Head", realm: "Capeside", desc: "A round riding helmet with a single flame-orange stripe.", fx: {}, look: {"hat": {"type": "cap", "color": "#5a6a8a"}}, wardrobe: true },
    gumshoe_trench_coat: { art: "GEAR-CAP-05", name: "Gumshoe Trench Coat", slot: "Top", realm: "Capeside", desc: "A long, rain-darkened tan coat with the collar up.", fx: {}, look: {"top": {"color": "#5a6a8a"}}, wardrobe: true },
    masquerade_coat: { art: "GEAR-CAP-06", name: "Masquerade Coat", slot: "Top", realm: "Capeside", desc: "A swishy plum coat with silver buttons and a velvet collar.", fx: {}, look: {"top": {"color": "#5a6a8a"}}, wardrobe: true },
    patchwork_cargo_pants: { art: "GEAR-CAP-07", name: "Patchwork Cargo Pants", slot: "Bottom", realm: "Capeside", desc: "Baggy pants with pockets on the pockets, every patch a different color.", fx: {}, look: {"bottom": "#5a6a8a"}, wardrobe: true },
    comet_sneakers: { art: "GEAR-CAP-08", name: "Comet Sneakers", slot: "Shoes", realm: "Capeside", desc: "White running shoes with an orange streak.", fx: {}, look: {"shoes": "#5a6a8a"}, wardrobe: true },
    harbor_diving_boots: { art: "GEAR-CAP-09", name: "Harbor Diving Boots", slot: "Shoes", realm: "Capeside", desc: "Heavy brass-toed boots with blue laces.", fx: {}, look: {"shoes": "#5a6a8a"}, wardrobe: true },
    reformers_gloves: { art: "GEAR-CAP-10", name: "Reformer's Gloves", slot: "Accessory", realm: "Capeside", desc: "Soft grey gloves with one gold thread at each cuff.", fx: {}, look: {"acc": {"type": "badge", "color": "#5a6a8a"}}, wardrobe: true },
    hotline_wristband: { art: "GEAR-CAP-11", name: "Hotline Wristband", slot: "Accessory", realm: "Capeside", desc: "A red rubber band with a tiny phone charm.", fx: {}, look: {"acc": {"type": "badge", "color": "#5a6a8a"}}, wardrobe: true },
    snowline_scarf: { art: "GEAR-CAP-12", name: "Snowline Scarf", slot: "Accessory", realm: "Capeside", desc: "A long knitted scarf, white with pale blue zigzags.", fx: {}, look: {"acc": {"type": "badge", "color": "#5a6a8a"}}, wardrobe: true },
    skyline_cape: { art: "GEAR-CAP-13", name: "Skyline Cape", slot: "Back", realm: "Capeside", desc: "A short, light cape of grey \"rooftop silk.\"", fx: {}, look: {"back": {"type": "cape", "color": "#5a6a8a"}}, wardrobe: true },
    two_sided_cape: { art: "GEAR-CAP-14", name: "Two-Sided Cape", slot: "Back", realm: "Capeside", desc: "Gold on one side, green-black on the other. Flip it in the Wardrobe.", fx: {}, look: {"back": {"type": "cape", "color": "#5a6a8a"}}, wardrobe: true },
    sentinel_flight_suit: { art: "GEAR-CAP-15", name: "Sentinel Flight Suit", slot: "Full Outfit", realm: "Capeside", desc: "Cape-type and Radiant-type Echoes earn 10% more EXP everywhere. Gravity flips on the Sentinel: coming soon.", fx: {"exp": 1.1, "expType": ["Cape", "Radiant"]}, look: {"top": {"color": "#5a6a8a"}}, wardrobe: true },
    flickerframe_specs: { art: "GEAR-TOO-01", name: "Flickerframe Specs", slot: "Accessory", realm: "Toonvale", desc: "Toon-type wild Echoes appear 25% more often (Toonvale) (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#3a3a4a"}}, wardrobe: true },
    inkdrop_bowtie: { art: "GEAR-TOO-02", name: "Inkdrop Bowtie", slot: "Accessory", realm: "Toonvale", desc: "+10% Ink success on Toonvale Echoes.", fx: {"ink": 1.1, "inkRealm": "Toonvale"}, look: {"acc": {"type": "badge", "color": "#3a3a4a"}}, wardrobe: true },
    patchwork_carpetbag: { art: "GEAR-TOO-03", name: "Patchwork Carpetbag", slot: "Back", realm: "Toonvale", desc: "1-in-10 chance a gag item isn't used up. (Coming soon.)", fx: {}, look: {"back": {"type": "cape", "color": "#3a3a4a"}}, wardrobe: true },
    napping_nightcap: { art: "GEAR-TOO-04", name: "Napping Nightcap", slot: "Head", realm: "Toonvale", desc: "Field ability Nap: rest on a bench to skip to dawn, day, evening or night. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#3a3a4a"}}, wardrobe: true },
    bandleaders_jacket: { art: "GEAR-TOO-05", name: "Bandleader's Jacket", slot: "Top", realm: "Toonvale", desc: "Gale-type Echoes +10% EXP.", fx: {"exp": 1.1, "expType": "Gale"}, look: {"top": {"color": "#3a3a4a"}}, wardrobe: true },
    kelp_weave_swim_trunks: { art: "GEAR-TOO-06", name: "Kelp-Weave Swim Trunks", slot: "Bottom", realm: "Toonvale", desc: "+25% Surf speed; Tide-type Echoes +10% EXP. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Tide"}, look: {"bottom": "#3a3a4a"}, wardrobe: true },
    whirlitop_beanie: { art: "GEAR-TOO-07", name: "Whirlitop Beanie", slot: "Head", realm: "Toonvale", desc: "Field ability Hover: cross small gaps, slow falls. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#3a3a4a"}}, wardrobe: true },
    boing_boing_mitts: { art: "GEAR-TOO-08", name: "Boing-Boing Mitts", slot: "Accessory", realm: "Toonvale", desc: "Falling hazards bounce off; missed gags don't flatten you (Toonvale) (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#3a3a4a"}}, wardrobe: true },
    zoomline_sneakers: { art: "GEAR-TOO-09", name: "Zoomline Sneakers", slot: "Shoes", realm: "Toonvale", desc: "Run 25% faster.", fx: {"run": 1.25}, look: {"shoes": "#3a3a4a"}, wardrobe: true },
    soft_shoe_slippers: { art: "GEAR-TOO-10", name: "Soft-Shoe Slippers", slot: "Shoes", realm: "Toonvale", desc: "Field ability Sneak: runners wait until you're 2 steps away. (Coming soon.)", fx: {}, look: {"shoes": "#3a3a4a"}, wardrobe: true },
    holiday_knit_sweater: { art: "GEAR-TOO-11", name: "Holiday Knit Sweater", slot: "Top", realm: "Toonvale", desc: "Full speed in deep snow; Frost-type Echoes +10% EXP. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Frost"}, look: {"top": {"color": "#3a3a4a"}}, wardrobe: true },
    paint_splash_overalls: { art: "GEAR-TOO-12", name: "Paint-Splash Overalls", slot: "Bottom", realm: "Toonvale", desc: "Wider Coral Paintbrush; spot blank spots from farther (Toonvale) (Coming soon.)", fx: {}, look: {"bottom": "#3a3a4a"}, wardrobe: true },
    stoop_sitter_cardigan: { art: "GEAR-TOO-13", name: "Stoop-Sitter Cardigan", slot: "Top", realm: "Toonvale", desc: "Party gains Bond whenever you finish a side quest. (Coming soon.)", fx: {}, look: {"top": {"color": "#3a3a4a"}}, wardrobe: true },
    animators_beret: { art: "GEAR-TOO-14", name: "Animator's Beret", slot: "Head", realm: "Toonvale", desc: "Field ability Sketch Sight: hidden items and doors sparkle. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#3a3a4a"}}, wardrobe: true },
    happy_accident_cape: { art: "GEAR-TOO-15", name: "Happy Accident Cape", slot: "Back", realm: "Toonvale", desc: "1-in-10 chance the lead Echo bounces back at 1 HP, once per battle (Toonvale) (Coming soon.)", fx: {}, look: {"back": {"type": "cape", "color": "#3a3a4a"}}, wardrobe: true },
    pilgrims_sky_scarf: { art: "GEAR-PAN-01", name: "Pilgrim's Sky Scarf", slot: "Accessory", realm: "Pantheos", desc: "Cloud Skiff rides are free; wind gusts on the Sky Bridge Spans don't push you. (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#e8c868"}}, wardrobe: true },
    victors_laurel: { art: "GEAR-PAN-02", name: "Victor's Laurel", slot: "Head", realm: "Pantheos", desc: "In Pantheos, the Rune Ring zone is 10% bigger. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#e8c868"}}, wardrobe: true },
    messengers_wingsandals: { art: "GEAR-PAN-03", name: "Messenger's Wingsandals", slot: "Shoes", realm: "Pantheos", desc: "Winged sandals from the Pantheos messenger relay.", fx: {}, look: {"shoes": "#e8c868"}, wardrobe: true },
    skalds_snow_boots: { art: "GEAR-PAN-04", name: "Skald's Snow Boots", slot: "Shoes", realm: "Pantheos", desc: "No slipping on ice; normal walking speed in blizzards; Frost-type Echoes in the party gain 10% more EXP. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Frost"}, look: {"shoes": "#e8c868"}, wardrobe: true },
    falcon_feather_cloak: { art: "GEAR-PAN-05", name: "Falcon-Feather Cloak", slot: "Back", realm: "Pantheos", desc: "Glide 50% farther and land softly; Gale-type Echoes gain 10% more EXP (does not stack with the Wingsandals). (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Gale"}, look: {"back": {"type": "cape", "color": "#e8c868"}}, wardrobe: true },
    falconsight_pendant: { art: "GEAR-PAN-06", name: "Falconsight Pendant", slot: "Accessory", realm: "Pantheos", desc: "Hidden items sparkle on the map; in Pantheos, wild Divine-type Echoes appear 20% more often. (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#e8c868"}}, wardrobe: true },
    reed_linen_wrap: { art: "GEAR-PAN-07", name: "Reed-Linen Wrap", slot: "Bottom", realm: "Pantheos", desc: "Surf 25% faster; Tide-type Echoes in the party gain 10% more EXP. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Tide"}, look: {"bottom": "#e8c868"}, wardrobe: true },
    wayfinders_star_compass: { art: "GEAR-PAN-08", name: "Wayfinder's Star Compass", slot: "Accessory", realm: "Pantheos", desc: "Menu shows the direction of the nearest shrine not used today; the Cloud Skiff sails straight to any visited isle from any pier. (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#e8c868"}}, wardrobe: true },
    firebird_plume_cap: { art: "GEAR-PAN-09", name: "Firebird Plume Cap", slot: "Head", realm: "Pantheos", desc: "A small glow in dark places (half the reach of Light); at night, wild Blaze-type Echoes appear 20% more often. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#e8c868"}}, wardrobe: true },
    terrace_weavers_poncho: { art: "GEAR-PAN-10", name: "Terrace Weaver's Poncho", slot: "Top", realm: "Pantheos", desc: "Warm in cold places; Verdant-type Echoes gain 10% more EXP; in Pantheos, Offerings found on the ground come in pairs. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Verdant"}, look: {"top": {"color": "#e8c868"}}, wardrobe: true },
    storytellers_satchel: { art: "GEAR-PAN-11", name: "Storyteller's Satchel", slot: "Back", realm: "Pantheos", desc: "After each won battle, 10% chance to find an Offering; in Pantheos, shrine riddles show the answer's first letter. (Coming soon.)", fx: {}, look: {"back": {"type": "cape", "color": "#e8c868"}}, wardrobe: true },
    lantern_silk_sash: { art: "GEAR-PAN-12", name: "Lantern-Silk Sash", slot: "Bottom", realm: "Pantheos", desc: "At night in Pantheos, the Rune Ring needle spins 10% slower. (Coming soon.)", fx: {}, look: {"bottom": "#e8c868"}, wardrobe: true },
    harpers_woolen_cap: { art: "GEAR-PAN-13", name: "Harper's Woolen Cap", slot: "Head", realm: "Pantheos", desc: "Echoes gain Bond 25% faster from walking. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#e8c868"}}, wardrobe: true },
    ballcourt_hip_guards: { art: "GEAR-PAN-14", name: "Ballcourt Hip Guards", slot: "Bottom", realm: "Pantheos", desc: "Brawl-type Echoes gain 15% more EXP; Twindillo-line Echoes appear twice as often at the Ballcourt. (Only the EXP bonus works for now.)", fx: {"exp": 1.15, "expType": "Brawl"}, look: {"bottom": "#e8c868"}, wardrobe: true },
    hall_archivists_robe: { art: "GEAR-PAN-15", name: "Hall Archivist's Robe", slot: "Top", realm: "Pantheos", desc: "In Pantheos, shrine riddles cross out one wrong answer, and each Offering has a 20% chance not to be used up. (Coming soon.)", fx: {}, look: {"top": {"color": "#e8c868"}}, wardrobe: true },
    pixel_shades: { art: "GEAR-RES-01", name: "Pixel Shades", slot: "Head", realm: "Respawn Reach", desc: "Big square sunglasses with chunky pixel edges.", fx: {}, look: {"hat": {"type": "cap", "color": "#3cc8a0"}}, wardrobe: true },
    lucky_1_up_cap: { art: "GEAR-RES-02", name: "Lucky 1-Up Cap", slot: "Head", realm: "Respawn Reach", desc: "Round green cap with a white heart and a tiny \"+1\" stitched on the brim.", fx: {}, look: {"hat": {"type": "cap", "color": "#3cc8a0"}}, wardrobe: true },
    retro_headset: { art: "GEAR-RES-03", name: "Retro Headset", slot: "Head", realm: "Respawn Reach", desc: "Chunky grey-and-teal headphones with a little antenna that blinks.", fx: {}, look: {"hat": {"type": "cap", "color": "#3cc8a0"}}, wardrobe: true },
    checkpoint_helm: { art: "GEAR-RES-04", name: "Checkpoint Helm", slot: "Head", realm: "Respawn Reach", desc: "Silver helm with a green save-icon crest.", fx: {}, look: {"hat": {"type": "cap", "color": "#3cc8a0"}}, wardrobe: true },
    high_score_hoodie: { art: "GEAR-RES-05", name: "High Score Hoodie", slot: "Top", realm: "Respawn Reach", desc: "Black arcade-staff hoodie with neon \"HI\" on the back.", fx: {}, look: {"top": {"color": "#3cc8a0"}}, wardrobe: true },
    checkpoint_mail: { art: "GEAR-RES-06", name: "Checkpoint Mail", slot: "Top", realm: "Respawn Reach", desc: "Silver chest plate with a green flag emblem.", fx: {}, look: {"top": {"color": "#3cc8a0"}}, wardrobe: true },
    checkpoint_greaves: { art: "GEAR-RES-07", name: "Checkpoint Greaves", slot: "Bottom", realm: "Respawn Reach", desc: "Silver leg plates with green trim.", fx: {}, look: {"bottom": "#3cc8a0"}, wardrobe: true },
    speedrun_track_pants: { art: "GEAR-RES-08", name: "Speedrun Track Pants", slot: "Bottom", realm: "Respawn Reach", desc: "Swishy blue track pants with a stopwatch patch.", fx: {}, look: {"bottom": "#3cc8a0"}, wardrobe: true },
    turbo_sneakers: { art: "GEAR-RES-09", name: "Turbo Sneakers", slot: "Shoes", realm: "Respawn Reach", desc: "Bright orange runners with tiny lightning bolts.", fx: {}, look: {"shoes": "#3cc8a0"}, wardrobe: true },
    girder_boots: { art: "GEAR-RES-10", name: "Girder Boots", slot: "Shoes", realm: "Respawn Reach", desc: "Red work boots with springy yellow soles.", fx: {}, look: {"shoes": "#3cc8a0"}, wardrobe: true },
    combo_wristband: { art: "GEAR-RES-11", name: "Combo Wristband", slot: "Accessory", realm: "Respawn Reach", desc: "Red sweatband with a \"x10\" combo counter.", fx: {}, look: {"acc": {"type": "badge", "color": "#3cc8a0"}}, wardrobe: true },
    lucky_ticket_charm: { art: "GEAR-RES-12", name: "Lucky Ticket Charm", slot: "Accessory", realm: "Respawn Reach", desc: "A gold arcade ticket on a string.", fx: {}, look: {"acc": {"type": "badge", "color": "#3cc8a0"}}, wardrobe: true },
    night_guard_badge: { art: "GEAR-RES-13", name: "Night Guard Badge", slot: "Accessory", realm: "Respawn Reach", desc: "Star-shaped guard badge with a little flashlight.", fx: {}, look: {"acc": {"type": "badge", "color": "#3cc8a0"}}, wardrobe: true },
    pixel_wing_cape: { art: "GEAR-RES-14", name: "Pixel Wing Cape", slot: "Back", realm: "Respawn Reach", desc: "Short sky-blue cape that flaps in 2 frames.", fx: {}, look: {"back": {"type": "cape", "color": "#3cc8a0"}}, wardrobe: true },
    boombox_pack: { art: "GEAR-RES-15", name: "Boombox Pack", slot: "Back", realm: "Respawn Reach", desc: "A small square speaker backpack with glowing rings.", fx: {}, look: {"back": {"type": "pack", "color": "#3cc8a0"}}, wardrobe: true },
    trail_cargo_pants: { art: "GEAR-HOL-01", name: "Trail Cargo Pants", slot: "Bottom", realm: "Hollowmere", desc: "Run 20% faster on every Hollowmere route and in towns. (Coming soon.)", fx: {}, look: {"bottom": "#6a7a9a"}, wardrobe: true },
    moon_pendant: { art: "GEAR-HOL-02", name: "Moon Pendant", slot: "Accessory", realm: "Hollowmere", desc: "Shows tonight's moon. On full-moon and new-moon nights, Dread-type wild Echoes appear more often. (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#6a7a9a"}}, wardrobe: true },
    mud_boots: { art: "GEAR-HOL-03", name: "Mud Boots", slot: "Shoes", realm: "Hollowmere", desc: "Walk full speed through bog mud and sticky reeds. (Coming soon.)", fx: {}, look: {"shoes": "#6a7a9a"}, wardrobe: true },
    snowshoes: { art: "GEAR-HOL-04", name: "Snowshoes", slot: "Shoes", realm: "Hollowmere", desc: "Walk full speed in deep snow; +10% EXP for Frost-type Echoes. (Only the EXP bonus works for now.)", fx: {"exp": 1.1, "expType": "Frost"}, look: {"shoes": "#6a7a9a"}, wardrobe: true },
    fishers_cable_knit: { art: "GEAR-HOL-05", name: "Fisher's Cable-Knit", slot: "Top", realm: "Hollowmere", desc: "Fish bite twice as fast; rare fished Echoes more likely. (Coming soon.)", fx: {}, look: {"top": {"color": "#6a7a9a"}}, wardrobe: true },
    storytellers_cloak: { art: "GEAR-HOL-06", name: "Storyteller's Cloak", slot: "Back", realm: "Hollowmere", desc: "+10% EXP for Dread-type Echoes.", fx: {"exp": 1.1, "expType": "Dread"}, look: {"back": {"type": "cape", "color": "#6a7a9a"}}, wardrobe: true },
    miners_headlamp: { art: "GEAR-HOL-07", name: "Miner's Headlamp", slot: "Head", realm: "Hollowmere", desc: "Lights a wider circle on every dark floor underground.", fx: {}, look: {"hat": {"type": "cap", "color": "#6a7a9a"}}, wardrobe: true },
    lantern_pack: { art: "GEAR-HOL-08", name: "Lantern Pack", slot: "Back", realm: "Hollowmere", desc: "Lantern Glow counts as Light in dark places; Blaze-types appear more at night. (Coming soon.)", fx: {}, look: {"back": {"type": "pack", "color": "#6a7a9a"}}, wardrobe: true },
    night_vision_goggles: { art: "GEAR-HOL-09", name: "Night-Vision Goggles", slot: "Head", realm: "Hollowmere", desc: "Shadows in fog show as outlines; Evidence photos focus faster at night. (Coming soon.)", fx: {}, look: {"hat": {"type": "band", "color": "#6a7a9a"}}, wardrobe: true },
    hex_star_badge: { art: "GEAR-HOL-10", name: "Hex Star Badge", slot: "Accessory", realm: "Hollowmere", desc: "Switch on to meet half as many wild Echoes. (Coming soon.)", fx: {}, look: {"acc": {"type": "badge", "color": "#6a7a9a"}}, wardrobe: true },
    fog_knit_scarf: { art: "GEAR-HOL-11", name: "Fog-Knit Scarf", slot: "Accessory", realm: "Hollowmere", desc: "Spirit-type wild Echoes appear more often in fog. (Coming soon.)", fx: {}, look: {"acc": {"type": "scarf", "color": "#6a7a9a"}}, wardrobe: true },
    ranger_hat: { art: "GEAR-HOL-12", name: "Ranger Hat", slot: "Head", realm: "Hollowmere", desc: "+10% Ink success in Hollowmere.", fx: {"ink": 1.1, "inkRealm": "Hollowmere"}, look: {"hat": {"type": "cap", "color": "#6a7a9a"}}, wardrobe: true },
    hip_waders: { art: "GEAR-HOL-13", name: "Hip Waders", slot: "Bottom", realm: "Hollowmere", desc: "Wade across shallow fords and fish from them. (Coming soon.)", fx: {}, look: {"bottom": "#6a7a9a"}, wardrobe: true },
    straw_rain_hat: { art: "GEAR-HOL-14", name: "Straw Rain Hat", slot: "Head", realm: "Hollowmere", desc: "Evidence shadows don't flee in the rain; Tide-types appear more in rain. (Coming soon.)", fx: {}, look: {"hat": {"type": "cap", "color": "#6a7a9a"}}, wardrobe: true },
    monster_hunter_coat: { art: "GEAR-HOL-15", name: "Monster-Hunter Coat", slot: "Top", realm: "Hollowmere", desc: "A new species' first photo counts as two in Hollowmere. (Coming soon.)", fx: {}, look: {"top": {"color": "#6a7a9a"}}, wardrobe: true },
    double_feature_3d_glasses: { art: "GEAR-MAR-01", name: "Double-Feature 3D Glasses", slot: "Head", realm: "Midnight Marquee", desc: "Heavy chrome frames, one red lens and one blue lens, a little \"STARLITE\" stamp on the arm.", fx: {}, look: {"hat": {"type": "cap", "color": "#8a5ac8"}}, wardrobe: true },
    ushers_pillbox_cap: { art: "GEAR-MAR-02", name: "Usher's Pillbox Cap", slot: "Head", realm: "Midnight Marquee", desc: "A round red usher's cap with gold piping and a tiny brass flashlight clipped to the brim.", fx: {}, look: {"hat": {"type": "cap", "color": "#8a5ac8"}}, wardrobe: true },
    silent_star_bowler: { art: "GEAR-MAR-03", name: "Silent-Star Bowler", slot: "Head", realm: "Midnight Marquee", desc: "A dusty black bowler hat with a sepia ribbon and a white film-strip band.", fx: {}, look: {"hat": {"type": "cap", "color": "#8a5ac8"}}, wardrobe: true },
    letterman_jacket: { art: "GEAR-MAR-04", name: "Letterman Jacket", slot: "Top", realm: "Midnight Marquee", desc: "A maroon wool varsity jacket with cream sleeves and a big stitched \"D\" for Dreamlane, plus a patch of a running sneaker.", fx: {}, look: {"top": {"color": "#8a5ac8"}}, wardrobe: true },
    lighthouse_rain_slicker: { art: "GEAR-MAR-05", name: "Lighthouse Rain Slicker", slot: "Top", realm: "Midnight Marquee", desc: "A bright yellow fisherman's slicker with a hood and toggles, a tiny lighthouse embroidered on the pocket.", fx: {}, look: {"top": {"color": "#8a5ac8"}}, wardrobe: true },
    stunt_double_cargo_pants: { art: "GEAR-MAR-06", name: "Stunt Double Cargo Pants", slot: "Bottom", realm: "Midnight Marquee", desc: "Padded khaki cargo pants with yellow knee pads and a stripe of reflective tape.", fx: {}, look: {"bottom": "#8a5ac8"}, wardrobe: true },
    dreamwalker_pajama_pants: { art: "GEAR-MAR-07", name: "Dreamwalker Pajama Pants", slot: "Bottom", realm: "Midnight Marquee", desc: "Soft navy pajama trousers printed with little crescent moons and floating doors.", fx: {}, look: {"bottom": "#8a5ac8"}, wardrobe: true },
    carhop_roller_skates: { art: "GEAR-MAR-08", name: "Carhop Roller Skates", slot: "Shoes", realm: "Midnight Marquee", desc: "Cherry-red roller skates with white laces and glittery wheels.", fx: {}, look: {"shoes": "#8a5ac8"}, wardrobe: true },
    snowdrift_lodge_boots: { art: "GEAR-MAR-09", name: "Snowdrift Lodge Boots", slot: "Shoes", realm: "Midnight Marquee", desc: "Tall fur-trimmed brown boots with red laces and spiky grip soles.", fx: {}, look: {"shoes": "#8a5ac8"}, wardrobe: true },
    tiptoe_slippers: { art: "GEAR-MAR-10", name: "Tiptoe Slippers", slot: "Shoes", realm: "Midnight Marquee", desc: "Grey felt slippers with soft round toes, stitched with a little \"shh\".", fx: {}, look: {"shoes": "#8a5ac8"}, wardrobe: true },
    scream_queen_sash: { art: "GEAR-MAR-11", name: "Scream Queen Sash", slot: "Accessory", realm: "Midnight Marquee", desc: "A satin sash in midnight blue, embroidered with tiny silver film reels and the words SCREAM-OFF CHAMPION.", fx: {}, look: {"acc": {"type": "scarf", "color": "#8a5ac8"}}, wardrobe: true },
    counselors_friendship_lanyard: { art: "GEAR-MAR-12", name: "Counselor's Friendship Lanyard", slot: "Accessory", realm: "Midnight Marquee", desc: "A braided lanyard in camp colors, green, orange and white, with a whistle-shaped wooden bead.", fx: {}, look: {"acc": {"type": "badge", "color": "#8a5ac8"}}, wardrobe: true },
    prop_masters_tool_belt: { art: "GEAR-MAR-13", name: "Prop Master's Tool Belt", slot: "Accessory", realm: "Midnight Marquee", desc: "A worn leather belt with a hammer loop, a roll of gaffer tape and a pocket of rubber bats.", fx: {}, look: {"acc": {"type": "badge", "color": "#8a5ac8"}}, wardrobe: true },
    final_survivor_flashlight_pack: { art: "GEAR-MAR-14", name: "Final Survivor Flashlight Pack", slot: "Back", realm: "Midnight Marquee", desc: "A battered orange backpack with a big round flashlight strapped to each shoulder strap and a first-aid patch.", fx: {}, look: {"back": {"type": "pack", "color": "#8a5ac8"}}, wardrobe: true },
    duskmoth_opera_cape: { art: "GEAR-MAR-15", name: "Duskmoth Opera Cape", slot: "Back", realm: "Midnight Marquee", desc: "A long cape shaped like folded moth wings, dusk-purple outside, lined with a starry gold movie-palace ceiling pattern. A moth-shaped clasp, no collar.", fx: {}, look: {"back": {"type": "cape", "color": "#8a5ac8"}}, wardrobe: true },
    marquee_tee: { art: "GEAR-MAR-16", name: "Marquee Tee", slot: "Top", realm: "Midnight Marquee", desc: "A dusk-purple tee with a glowing marquee sign and three gold stars.", fx: {}, look: {"top": {"color": "#8a5ac8"}}, wardrobe: true },
  };
  TB.SLOTS = ["Head", "Top", "Bottom", "Shoes", "Accessory", "Back"];

  TB.ensureStyle = function () {
    const S = TB.S;
    S.look = Object.assign(TB.defaultLook(), S.look && S.look.body ? S.look : {});
    S.gear = S.gear || { Head: null, Top: null, Bottom: null, Shoes: null, Accessory: null, Back: null };
    S.wardrobe = S.wardrobe || ["pf_cap", "pf_jacket"];
    for (const id in TB.GEAR) if (TB.GEAR[id].wardrobe && !S.wardrobe.includes(id)) S.wardrobe.push(id);
  };
  // the Realm of the map you're on (each Realm's file tags its maps)
  TB.hereRealm = () => (TB.world && TB.world.map && TB.world.map.realm) || null;
  TB.giveGear = async function (id) {
    TB.ensureStyle();
    if (TB.S.wardrobe.includes(id)) return false;
    TB.S.wardrobe.push(id);
    await TB.notice("Got the " + TB.GEAR[id].name + "! (Wear it from Menu > Wardrobe)");
    return true;
  };
  // combined effect of everything worn
  TB.gearFx = function (kind, opt) {
    const S = TB.S;
    if (!S.gear) return kind === "heal" ? 0 : 1;
    let v = kind === "heal" ? 0 : 1;
    for (const slot of TB.SLOTS) {
      const g = TB.GEAR[S.gear[slot]];
      if (!g || g.fx[kind] === undefined) continue;
      if (kind === "ink" && g.fx.inkRealm && g.fx.inkRealm !== (opt && opt.realm)) continue;
      if (kind === "exp" && g.fx.expType && !(opt && opt.types && [].concat(g.fx.expType).some((t) => opt.types.includes(t)))) continue;
      if (kind === "exp" && g.fx.expRealm && g.fx.expRealm !== TB.hereRealm()) continue;
      if (kind === "shop" && g.fx.shopRealm && g.fx.shopRealm !== TB.hereRealm()) continue;
      v = kind === "heal" ? v + g.fx.heal : v * g.fx[kind];
    }
    return v;
  };
  // the look the player is drawn with: body choices plus gear
  TB.playerLook = function () {
    TB.ensureStyle();
    const L = Object.assign({}, TB.S.look);
    for (const slot of TB.SLOTS) {
      const g = TB.GEAR[TB.S.gear[slot]];
      if (!g) continue;
      const k = g.look;
      if (k.hat) L.hat = k.hat;
      if (k.top) { L.shirt = k.top.color; L.trim = k.top.trim; L.belt = k.top.belt; }
      if (k.bottom) L.pants = k.bottom;
      if (k.shoes) L.shoes = k.shoes;
      if (k.acc) L.acc = k.acc;
      if (k.back) L.back = k.back;
    }
    return L;
  };

  // ---------- person drawer (players and NPCs) ----------
  TB.drawPerson = function (look, px, py, dir, step, scale) {
    scale = scale || 1;
    const s = (v) => v * scale;
    // NPCs with finished art: a 3x3 walk sheet (rows down/up/left, columns stand/stepL/stepR). Any cell size works
    // (Rory's sheet has 64x96 cells, the ChatGPT sheets installed by tools/install_world_art.py have 128x192); drawn 64x96.
    const sheet = look && look.sheet && TB.img(look.sheet);
    if (sheet && sheet.naturalWidth) {
      const fw = sheet.naturalWidth / 3, fh = sheet.naturalHeight / 3;
      const row = dir === "up" ? 1 : dir === "left" || dir === "right" ? 2 : 0, col = step ? (step < 0.5 ? 1 : 2) : 0;
      const cx = px + s(32), base = py + s(60);
      ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + s(2), s(20), s(7), 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(cx, base); ctx.scale(dir === "right" ? -scale : scale, scale);
      ctx.drawImage(sheet, col * fw, row * fh, fw, fh, -32, -92, 64, 96); ctx.restore();
      return;
    }
    const L = Object.assign({ skin: "#f3c9a0", hair: "#5a3a2a", shirt: "#e04848", pants: "#3a3a5a", hat: null, shoes: "#2a2a30", eyes: "#2a2030" }, look);
    const bw = L.body === "slim" ? 0.86 : L.body === "sturdy" ? 1.16 : 1;
    const bob = step ? Math.abs(Math.sin(step * Math.PI)) * s(4) : 0;
    const cx = px + s(32), base = py + s(60);
    const side = dir === "left" || dir === "right";
    const OL = "#2a2030";
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + s(2), s(20 * bw), s(7), 0, 0, 7); ctx.fill();
    // back item drawn behind when facing down/sideways
    const drawBack = () => {
      if (!L.back) return;
      const by = base - s(50) - bob;
      if (L.back.type === "cape") {
        ctx.fillStyle = L.back.color; ctx.beginPath();
        ctx.moveTo(cx - s(18 * bw), by + s(2)); ctx.lineTo(cx + s(18 * bw), by + s(2));
        ctx.lineTo(cx + s(24 * bw), base - s(4)); ctx.lineTo(cx - s(24 * bw), base - s(4)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = s(2); ctx.stroke();
      } else {
        TB.rr(cx - s(14), by + s(2), s(28), s(26), s(6), L.back.color, OL, s(2));
      }
    };
    if (dir !== "up") drawBack();
    // legs + shoes
    const leg = step ? Math.sin(step * Math.PI * 2) * s(5) : 0;
    const lw = s(10 * bw);
    const l1 = side ? 0 : leg > 0 ? -s(2) : 0, l2 = side ? 0 : leg < 0 ? -s(2) : 0;
    ctx.fillStyle = L.pants;
    ctx.fillRect(cx - s(2) - lw, base - s(22) + l1, lw, s(18));
    ctx.fillRect(cx + s(2), base - s(22) + l2, lw, s(18));
    ctx.fillStyle = L.shoes;
    ctx.fillRect(cx - s(3) - lw, base - s(5) + l1, lw + s(2), s(6));
    ctx.fillRect(cx + s(1), base - s(5) + l2, lw + s(2), s(6));
    // body
    const bx = s(18 * bw);
    TB.rr(cx - bx, base - s(50) - bob, bx * 2, s(32), s(10), L.shirt, OL, s(3));
    if (L.trim) { ctx.fillStyle = L.trim; ctx.fillRect(cx - s(2), base - s(48) - bob, s(4), s(28)); }
    if (L.belt) { ctx.fillStyle = L.belt; ctx.fillRect(cx - bx + s(2), base - s(26) - bob, bx * 2 - s(4), s(4)); }
    if (L.apron) TB.rr(cx - s(12), base - s(44) - bob, s(24), s(26), s(4), L.apron);
    if (L.acc && L.acc.type === "badge" && dir !== "up") { ctx.fillStyle = L.acc.color; ctx.beginPath(); ctx.arc(cx + s(9), base - s(40) - bob, s(4), 0, 7); ctx.fill(); }
    if (dir === "up") drawBack();
    // head
    const hy = base - s(66) - bob;
    const hs = L.hairStyle || "short";
    // long hair / braids / ponytail behind the head
    ctx.fillStyle = L.hair;
    if (hs === "long" && dir !== "up") { ctx.fillRect(cx - s(22), hy - s(4), s(10), s(30)); ctx.fillRect(cx + s(12), hy - s(4), s(10), s(30)); }
    if (hs === "braids" && dir !== "up") { ctx.fillRect(cx - s(22), hy, s(7), s(28)); ctx.fillRect(cx + s(15), hy, s(7), s(28)); }
    ctx.fillStyle = L.skin; ctx.beginPath(); ctx.arc(cx, hy, s(20), 0, 7); ctx.fill();
    ctx.lineWidth = s(3); ctx.strokeStyle = OL; ctx.stroke();
    ctx.fillStyle = L.hair;
    if (dir === "up") {
      if (hs !== "buzz") { ctx.beginPath(); ctx.arc(cx, hy, s(20), 0, 7); ctx.fill(); }
      if (hs === "long" || hs === "braids") ctx.fillRect(cx - s(20), hy, s(40), s(24));
    } else if (hs === "buzz") {
      ctx.beginPath(); ctx.arc(cx, hy - s(8), s(18), Math.PI * 1.1, -0.1 * Math.PI); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(cx, hy - s(6), s(20), Math.PI, 0); ctx.fill();
      if (hs === "spiky") for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + s(i * 8 - 5), hy - s(18)); ctx.lineTo(cx + s(i * 8), hy - s(34)); ctx.lineTo(cx + s(i * 8 + 5), hy - s(18)); ctx.fill(); }
      if (hs === "curly") for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(cx + s(i * 9), hy - s(20), s(7), 0, 7); ctx.fill(); }
    }
    if (hs === "ponytail") { const tx = dir === "left" ? s(18) : dir === "right" ? -s(18) : 0; ctx.beginPath(); ctx.ellipse(cx + tx, hy - s(4) + (dir === "up" ? s(6) : -s(16)), s(7), s(12), 0, 0, 7); ctx.fill(); }
    if (hs === "buns") { ctx.beginPath(); ctx.arc(cx - s(16), hy - s(18), s(8), 0, 7); ctx.arc(cx + s(16), hy - s(18), s(8), 0, 7); ctx.fill(); }
    if (L.beard && dir !== "up") { ctx.fillStyle = L.beard; ctx.fillRect(cx - s(12), hy + s(4), s(24), s(5)); }
    if (dir !== "up") {
      ctx.fillStyle = L.eyes;
      const ex = dir === "left" ? -s(7) : dir === "right" ? s(7) : 0;
      if (dir !== "right") ctx.fillRect(cx - s(9) + ex, hy - s(2), s(4), s(6));
      if (dir !== "left") ctx.fillRect(cx + s(5) + ex, hy - s(2), s(4), s(6));
    }
    // headwear
    if (L.hat) {
      const h = typeof L.hat === "string" ? { type: "cap", color: L.hat } : L.hat;
      ctx.fillStyle = h.color;
      if (h.type === "band") { ctx.fillRect(cx - s(20), hy - s(14), s(40), s(6)); if (dir !== "down") ctx.fillRect(cx + (dir === "left" ? s(14) : -s(24)), hy - s(14), s(10), s(14)); }
      else if (h.type === "pin") { ctx.beginPath(); ctx.arc(cx + s(12), hy - s(16), s(5), 0, 7); ctx.fill(); }
      else { ctx.fillRect(cx - s(22), hy - s(20), s(44), s(10)); ctx.fillRect(cx - s(14), hy - s(30), s(28), s(12)); }
    }
    if (L.glasses && dir !== "up") { ctx.strokeStyle = OL; ctx.lineWidth = s(2); ctx.strokeRect(cx - s(13), hy - s(4), s(10), s(8)); ctx.strokeRect(cx + s(3), hy - s(4), s(10), s(8)); }
    if (L.hood) { ctx.fillStyle = L.hood; ctx.beginPath(); ctx.arc(cx, hy - s(2), s(23), Math.PI * 1.05, -0.05 * Math.PI); ctx.fill(); }
    if (L.acc && L.acc.type === "scarf") { TB.rr(cx - s(16), hy + s(14), s(32), s(8), s(4), L.acc.color, OL, s(2)); }
  };

  // ---------- layered player art (paper doll, owner 2026-11-29) ----------
  // Grey layers in assets/player are tinted to the chosen colors. Walk sheet: 3x3 frames of 128x192
  // (rows down/up/left, columns stand/stepL/stepR; right = mirrored left), feet at y=184. Pose: 512x768, feet at y=740.
  const PLY = "../assets/player/PLY-";
  const HAIR_ART = { short: "01", spiky: "02", long: "03", ponytail: "04", buns: "05", curly: "06", braids: "07", buzz: "08" };
  const tintCache = {};
  function tinted(url, color, mode, ref) {
    const im = TB.img(url);
    if (!im) return null;
    if (!color) return im;
    const key = url + "|" + color + "|" + (mode || "");
    if (tintCache[key]) return tintCache[key];
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(im, 0, 0);
    try {
      const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      const cr = parseInt(color.slice(1, 3), 16), cg = parseInt(color.slice(3, 5), 16), cb = parseInt(color.slice(5, 7), 16);
      for (let i = 0; i < a.length; i += 4) {
        if (!a[i + 3]) continue;
        const r = a[i], gg = a[i + 1], b = a[i + 2];
        if (Math.max(r, gg, b) - Math.min(r, gg, b) > 40) continue; // already colored: keep
        const l = (r + gg + b) / 3;
        if (mode === "iris" && (l < 115 || l > 205)) continue; // eye whites, outline and brows stay
        const f = l / ref;
        if (f <= 1) { a[i] = cr * f; a[i + 1] = cg * f; a[i + 2] = cb * f; }
        else { const h = Math.min(1, (f - 1) * 1.5); a[i] = cr + (255 - cr) * h; a[i + 1] = cg + (255 - cg) * h; a[i + 2] = cb + (255 - cb) * h; }
      }
      g.putImageData(d, 0, 0);
    } catch (e) { /* tainted canvas (file://): untinted */ }
    tintCache[key] = c;
    return c;
  }
  // what to draw, bottom to top: [url, color, mode, ref]
  function playerLayers(look, gear, sfx, facingUp) {
    const G = (slot) => { const g = gear && TB.GEAR[gear[slot]]; return g && g.art ? PLY + g.art + sfx : null; };
    const full = gear && TB.GEAR[gear.Top] && TB.GEAR[gear.Top].slot === "Full Outfit";
    const out = [];
    const back = G("Back");
    if (back && !facingUp) out.push([back]);
    out.push([PLY + "BODY-01" + sfx, look.skin, "", 205]);
    out.push(G("Shoes") ? [G("Shoes")] : [PLY + "CLOTH-03" + sfx, look.shoes, "", 180]);
    if (!full) out.push(G("Bottom") ? [G("Bottom")] : [PLY + "CLOTH-02" + sfx, look.pants, "", 175]);
    out.push(G("Top") ? [G("Top")] : [PLY + "CLOTH-01" + sfx, look.shirt, "", 175]);
    if (G("Accessory")) out.push([G("Accessory")]);
    out.push([PLY + "EYES-01" + sfx, look.eyes, "iris", 150]);
    out.push([PLY + "HAIR-" + (HAIR_ART[look.hairStyle] || "01") + sfx, look.hair, "", 175]);
    if (G("Head")) out.push([G("Head")]);
    if (back && facingUp) out.push([back]);
    return out;
  }
  TB.playerArtReady = () => !!TB.img(PLY + "BODY-01-W.png");
  // overworld: same anchor as drawPerson (feet at py + 60*scale, centered on px + 32*scale)
  TB.drawPlayer = function (look, px, py, dir, step, scale, gear) {
    scale = scale || 1;
    if (!TB.playerArtReady()) { if (TB.imgLoading(PLY + "BODY-01-W.png")) return; return TB.drawPerson(look, px, py, dir, step, scale); }
    gear = gear || (TB.S && TB.S.gear);
    const row = dir === "up" ? 1 : dir === "left" || dir === "right" ? 2 : 0;
    const col = step ? (step < 0.5 ? 1 : 2) : 0;
    const bw = look.body === "slim" ? 0.9 : look.body === "sturdy" ? 1.1 : 1;
    const k = 0.5 * scale, cx = px + 32 * scale, base = py + 60 * scale;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + 2 * scale, 20 * scale * bw, 7 * scale, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(cx, base); ctx.scale((dir === "right" ? -1 : 1) * k * bw, k);
    for (const [url, color, mode, ref] of playerLayers(look, gear, "-W.png", dir === "up")) {
      const im = tinted(url, color, mode, ref);
      if (im) ctx.drawImage(im, col * 128, row * 192, 128, 192, -64, -184, 128, 192);
    }
    ctx.restore();
  };
  // big pose for menus: feet at (x, footY), h = drawn height of the 768px canvas
  TB.drawPlayerPose = function (look, x, footY, h, gear) {
    gear = gear || (TB.S && TB.S.gear);
    const k = h / 768, bw = look.body === "slim" ? 0.9 : look.body === "sturdy" ? 1.1 : 1;
    ctx.save(); ctx.translate(x, footY); ctx.scale(k * bw, k);
    for (const [url, color, mode, ref] of playerLayers(look, gear, "-W_pose.png", false)) {
      const im = tinted(url, color, mode, ref);
      if (im) ctx.drawImage(im, -256, -740);
    }
    ctx.restore();
  };
  // the layers this look and gear draw (walk sheet, and the big pose too when pose is true)
  TB.playerArtUrls = function (look, gear, pose) {
    look = look || TB.defaultLook();
    const out = playerLayers(look, gear || (TB.S && TB.S.gear), "-W.png", false).map((l) => l[0]);
    return pose ? out.concat(playerLayers(look, gear || (TB.S && TB.S.gear), "-W_pose.png", false).map((l) => l[0])) : out;
  };
  // every base layer (all hair styles), so the character creator never waits
  TB.playerBaseUrls = () => ["BODY-01", "EYES-01", "CLOTH-01", "CLOTH-02", "CLOTH-03"].concat(Object.values(HAIR_ART).map((n) => "HAIR-" + n))
    .flatMap((n) => [PLY + n + "-W.png", PLY + n + "-W_pose.png"]);
  // every gear layer, loaded quietly after start-up (main.js) so the wardrobe never shows missing pieces
  TB.playerGearUrls = () => Object.values(TB.GEAR).filter((g) => g.art).flatMap((g) => [PLY + g.art + "-W.png", PLY + g.art + "-W_pose.png"]);

  // ---------- character creator ----------
  TB.characterCreator = function (startName) {
    TB.ensureStyle();
    return new Promise((resolve) => {
      const look = Object.assign({}, TB.S.look);
      let row = 0, t = 0;
      const items = ROWS.length + 1; // + Done
      const idx = (key) => Math.max(0, TB.STYLE_OPTS[key].findIndex((o) => o[1] === look[key]));
      const change = (r, d) => {
        const key = ROWS[r][0], opts = TB.STYLE_OPTS[key];
        look[key] = opts[(idx(key) + d + opts.length) % opts.length][1];
      };
      const scene = {
        full: true,
        update(dt) { t += dt; },
        draw() {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ffe6f0"); g.addColorStop(1, "#dcecff");
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          TB.text("Create your Echoweaver", W / 2, 40, 64, "#3a2a48", "center", 900);
          // preview: turns around slowly
          TB.rr(120, 150, 640, 760, 40, "#fffaf2", "#3a2a48", 6);
          const dirs = ["down", "left", "up", "right"];
          const d = dirs[Math.floor(t / 1.6) % 4];
          if (TB.playerArtReady()) {
            TB.drawPlayerPose(look, 380, 800, 640);
            TB.drawPlayer(look, 600, 640, d, (t * 1.2) % 1, 2.4);
          } else TB.drawPerson(look, 440 - 32 * 5, 420, d, 0, 5);
          TB.text(startName ? startName : "", 440, 840, 44, "#3a2a48", "center", 800);
          // rows
          TB.hits = [];
          ROWS.forEach(([key, label], i) => {
            const y = 150 + i * 92, on = i === row;
            TB.rr(840, y, 960, 78, 22, on ? "#3a2a48" : "#fffaf2", "#3a2a48", 4);
            TB.text(label, 880, y + 18, 36, on ? "#fff" : "#3a2a48", "left", 800);
            const opt = TB.STYLE_OPTS[key][idx(key)];
            TB.text("<   " + opt[0] + "   >", 1560, y + 18, 36, on ? "#ffd36a" : "#7a6a88", "center", 800);
            if (/^#/.test(opt[1])) { ctx.fillStyle = opt[1]; ctx.beginPath(); ctx.arc(1760, y + 39, 20, 0, 7); ctx.fill(); ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 3; ctx.stroke(); }
            TB.hits.push({ x: 1380, y, w: 120, h: 78, fn: () => { row = i; change(i, -1); } });
            TB.hits.push({ x: 1620, y, w: 120, h: 78, fn: () => { row = i; change(i, 1); } });
            TB.hits.push({ x: 840, y, w: 540, h: 78, fn: () => { row = i; } });
          });
          const dy = 150 + ROWS.length * 92 + 10, on = row === ROWS.length;
          TB.rr(1120, dy, 400, 80, 26, on ? "#e0507a" : "#fffaf2", "#3a2a48", 5);
          TB.text("Done!", 1320, dy + 16, 44, on ? "#fff" : "#3a2a48", "center", 900);
          TB.hits.push({ x: 1120, y: dy, w: 400, h: 80, fn: () => { row = ROWS.length; scene.key("ok"); } });
          TB.text("Up/Down: pick a row  ·  Left/Right: change it  ·  Z: done", W / 2, H - 50, 26, "#7a6a88", "center", 700);
        },
        key(k) {
          if (k === "up") row = (row + items - 1) % items;
          if (k === "down") row = (row + 1) % items;
          if (row < ROWS.length && (k === "left" || k === "right")) change(row, k === "left" ? -1 : 1);
          if (k === "ok" && row === ROWS.length) { TB.hits = []; TB.S.look = look; TB.pop(scene); resolve(look); }
          else if (k === "ok") row = Math.min(ROWS.length, row + 1);
        },
      };
      TB.push(scene);
    });
  };

  // ---------- wardrobe menu ----------
  // The wardrobe shows you wearing your gear the whole time, and previews each piece as you scroll
  // through it before you put it on (owner 2026-11-30).
  TB.wardrobe = async function () {
    TB.ensureStyle();
    const S = TB.S;
    let previewGear = null, t = 0;
    const pv = {
      update(dt) { t += dt; },
      draw() {
        ctx.fillStyle = "rgba(20,10,30,0.55)"; ctx.fillRect(0, 0, W, H);
        TB.rr(60, 60, 640, 820, 40, "#fffaf2", "#3a2a48", 6);
        TB.text(previewGear ? "Trying it on" : "You", 380, 84, 40, "#3a2a48", "center", 800);
        const gear = previewGear || S.gear, look = S.look, d = ["down", "left", "up", "right"][Math.floor(t / 1.6) % 4];
        if (TB.playerArtReady()) {
          TB.drawPlayerPose(look, 330, 800, 640, gear);
          TB.drawPlayer(look, 540, 640, d, (t * 1.2) % 1, 2.2, gear);
        } else TB.drawPerson(look, 380 - 32 * 5, 400, d, 0, 5);
        TB.text(S.name || "", 380, 820, 36, "#3a2a48", "center", 800);
      },
    };
    TB.push(pv);
    try {
      while (true) {
        previewGear = null;
        const opts = TB.SLOTS.map((sl) => sl + ": " + (S.gear[sl] ? TB.GEAR[S.gear[sl]].name : "(nothing)"));
        opts.push("Change my look", "Done");
        const p = await TB.choose(opts, "Wardrobe: pick a slot", { cancel: opts.length - 1 });
        if (p === opts.length - 1 || p < 0) return;
        if (p === opts.length - 2) { await TB.characterCreator(S.name); continue; }
        const slot = TB.SLOTS[p];
        // a Full Outfit is worn in the Top slot and covers the Bottom too
        const fits = (g) => g.slot === slot || (slot === "Top" && g.slot === "Full Outfit");
        const own = S.wardrobe.filter((id) => TB.GEAR[id] && fits(TB.GEAR[id]));
        if (!own.length) { await TB.say("You don't have anything to wear there yet. Look for gear on your journey!"); continue; }
        const rows = own.map((id) => { const g = TB.GEAR[id]; return { label: g.name + (S.gear[slot] === id ? "  (wearing)" : "") + (g.slot === "Full Outfit" ? "  [full outfit]" : ""), sub: g.desc.length > 50 ? g.desc.slice(0, 48) + "…" : g.desc }; });
        rows.push({ label: "Take it off", sub: S.gear[slot] ? "Take off the " + TB.GEAR[S.gear[slot]].name : "Nothing on" });
        const tryOn = (i) => {
          const g = Object.assign({}, S.gear), id = own[i];
          if (i >= own.length) g[slot] = null;
          else { g[slot] = id; if (TB.GEAR[id].slot === "Full Outfit") g.Bottom = null; if (slot === "Bottom" && TB.GEAR[g.Top] && TB.GEAR[g.Top].slot === "Full Outfit") g.Top = null; }
          previewGear = g;
        };
        const q = await TB.listScene(slot + "  (" + own.length + ")", rows, { per: 6, rh: 120, x: 760, w: 1100, noDim: true, onSel: tryOn, footer: "OK: wear it    X: back" });
        previewGear = null;
        if (q < 0) continue;
        if (q === rows.length - 1) { S.gear[slot] = null; continue; }
        S.gear[slot] = own[q];
        if (TB.GEAR[own[q]].slot === "Full Outfit") S.gear.Bottom = null;
        if (slot === "Bottom" && TB.GEAR[S.gear.Top] && TB.GEAR[S.gear.Top].slot === "Full Outfit") S.gear.Top = null;
        await TB.say(TB.GEAR[own[q]].name + ": " + TB.GEAR[own[q]].desc);
      }
    } finally { TB.pop(pv); }
  };
})(window.TB);
