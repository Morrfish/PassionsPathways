// Babcock Branches: the first family is at the BOTTOM of the tree; the rest are
// its branches, left to right, oldest first. Each person gets one game case (people = the
// couple, kids = their children). To finish a game: put it in games/<id>/,
// then add title, blurb and url to the person and set ready:true. A case
// cover in covers/<id>.png (3:4 portrait, set cover:) is optional.
window.FAMILY_TREE = {
  families: [
    { name: "Shannon & Tim Babcock", people: [
      // Finished example:
      // { id:"shannon", star:"Shannon", title:"Shannon's Bake-Off", blurb:"Catch the ingredients before the timer dings!",
      //   cover:"covers/shannon.png", url:"games/shannon/", color:"#e2574c", ready:true },
      { id:"shannon", star:"Shannon", color:"#5d9a3c", title:"Shannon: Cryptid Friends", url:"games/shannon/", cover:"games/shannon/sprites/cover.webp", banner:"games/shannon/sprites/banner.webp", titled:true, ready:true, blurb:"Find the clues, track down ten shy creatures of legend and make friends with every one." },
      { id:"tim", star:"Tim", color:"#e8791e", title:"Tim: Happy Haunting", url:"games/tim/", cover:"games/tim/sprites/cover.webp", banner:"games/tim/sprites/banner.webp", titled:true, ready:true, blurb:"Tim is the friendliest spirit around. Spend Halloween helping the whole family with a little gentle haunting." }
    ]},
    { name: "Luke & Lindsey", people: [
      { id:"luke", star:"Luke", color:"#d98236", title:"Luke: Throne of Thunder", url:"games/luke/", cover:"games/luke/sprites/cover.webp", banner:"games/luke/sprites/banner.webp", titled:true, ready:true,
        blurb:"Norse creatures are storming King Luke's throne! Throw axes, call down thunder and build defenses to hold them off for five waves." },
      { id:"lindsey", star:"Lindsey", color:"#9b6bd6", title:"Lindsey's Gross-Out Clinic", url:"games/lindsey/", cover:"games/lindsey/sprites/cover.webp", banner:"games/lindsey/sprites/banner.webp", titled:true, ready:true,
        blurb:"The waiting room is full of gross problems. Keep each patient asleep while you pop cysts, pull splinters and wipe away slime." }
    ], kids: [
      { id:"damien", star:"Damien", color:"#2fb5a8", title:"Damien's Garage Defense", url:"games/damien/", cover:"games/damien/sprites/cover.webp", banner:"games/damien/sprites/banner.webp", titled:true, ready:true,
        blurb:"Zombies are coming up the driveway! Build Damien's homemade gadgets (zap coils, flame saws, mower bombs) to keep them out of the garage." },
      { id:"j-ton", star:"J-Ton", color:"#e2574c", title:"J-Ton: Captain Stretch", url:"games/j-ton/", cover:"games/j-ton/sprites/cover.webp", banner:"games/j-ton/sprites/banner.webp", titled:true, ready:true,
        blurb:"One bite of a swirly fruit and J-Ton's arms stretch like rubber! See through his eyes, punch five pirate captains, gather a crew and find the Golden Tide." },
      { id:"dom", star:"Dom", color:"#3fa7d6", title:"Dom: Death to Unicorns", url:"games/dom/", cover:"games/dom/tex/cover.webp", banner:"games/dom/tex/banner.webp", titled:true, ready:true, blurb:"The Unicorn King stole Dom's last slice of pizza. A 3D shooter: blast through 10 levels of fluffy, cute things and take his crown!" }
    ]},
    { name: "Andy & Sarah", people: [
      { id:"andy", star:"Andy", color:"#3f7fd6", title:"Andy: Hydro Dig", url:"games/andy/", cover:"games/andy/tex/cover.webp", banner:"games/andy/tex/banner.webp", titled:true, ready:true, blurb:"Grab the hydro wand and blast holes in the ground. A 3D digging game: dig each shape neatly, dodge the pipes and find buried treasure and dino bones!" },
      { id:"sarah", star:"Sarah", color:"#e8739f", title:"Sarah: Saddle Up", url:"games/sarah/", cover:"games/sarah/sprites/cover.webp", banner:"games/sarah/sprites/banner.webp", titled:true, ready:true, blurb:"Pick your horse, dress it up and name it, then ride 12 jumping courses. Build your own courses and share them with the family!" }
    ], kids: [
      { id:"caden", star:"Kadin", color:"#f0a93b", title:"Kadin: Live Wire", url:"games/caden/", cover:"games/caden/sprites/cover.webp?v=2", banner:"games/caden/sprites/banner.webp?v=2", titled:true, ready:true, blurb:"The whole town has gone dark and only Kadin can fix it. 15 wiring puzzles: match the wires, route the power and remember to switch the breaker off first!" },
      { id:"bryn", star:"Bryn", color:"#9b6bd6", title:"Bryn: Gold Medal Gym", url:"games/bryn/", cover:"games/bryn/sprites/cover.webp", banner:"games/bryn/sprites/banner.webp", titled:true, ready:true, blurb:"Ten gymnastics events, from the balance beam to the trampoline. Impress the judges and win gold in every one!" }
    ]},
    { name: "Megan & Courtnee", people: [
      { id:"megan", star:"Megan", color:"#c9508f", title:"Megan: The Locked Library", url:"games/megan/", cover:"games/megan/sprites/cover.webp", banner:"games/megan/sprites/banner.webp", titled:true, ready:true, blurb:"Locked in the library overnight! Solve word hunts, crosswords and jumbles to open 8 rooms, and switch to Krillan the cat to sneak where Megan cannot reach." },
      { id:"courtnee", star:"Courtnee", color:"#2fb5a8", title:"Courtnee: The Big Gulp", url:"games/courtnee/", cover:"games/courtnee/sprites/cover.webp", banner:"games/courtnee/sprites/banner.webp", titled:true, ready:true, blurb:"A giant vacuum robot stole all the food. Gulp down snacks and baddies to take their powers and get it back, across 10 levels and 3 bosses!" }
    ], kids: [
      { id:"siren", star:"Siren", color:"#f0a93b", title:"Siren: Sketchbook World", url:"games/siren/", cover:"games/siren/sprites/cover.webp", banner:"games/siren/sprites/banner.webp", titled:true, ready:true, blurb:"Siren got pulled into her sketchbook! On every page, draw something, build with blocks, then run through your own level to get home." }
    ]},
    { name: "Jacob & Bethany", people: [
      { id:"jacob", star:"Jacob", color:"#2a8cff", title:"Jacob: Help Desk Hero", url:"games/jacob/", cover:"games/jacob/sprites/cover.webp", banner:"games/jacob/sprites/banner.webp?v=2", titled:true, ready:true, blurb:"Aliens zapped all the tech! Fix the gear, combine it into gadgets and defend the server room. 12 levels, 3 boss saucers." },
      { id:"bethany", star:"Bethany", color:"#7a6bd6", title:"Bethany: Isle of Embermoss", url:"games/bethany/", cover:"games/bethany/tex/cover.webp", banner:"games/bethany/tex/banner.webp", titled:true, ready:true, blurb:"The Great Lantern has gone dark. Explore the isle, help the villagers, grow stronger and light it again." }
    ]}
  ]
};
