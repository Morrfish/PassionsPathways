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
      { id:"shannon", star:"Shannon", color:"#e2574c" },
      { id:"tim", star:"Tim", color:"#3fa7d6" }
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
      { id:"andy", star:"Andy", color:"#3f7fd6" },
      { id:"sarah", star:"Sarah", color:"#e8739f" }
    ], kids: [
      { id:"caden", star:"Caden", color:"#f0a93b" },
      { id:"bryn", star:"Bryn", color:"#9b6bd6" }
    ]},
    { name: "Megan & Courtnee", people: [
      { id:"megan", star:"Megan", color:"#c9508f" },
      { id:"courtnee", star:"Courtnee", color:"#2fb5a8" }
    ], kids: [
      { id:"siren", star:"Siren", color:"#f0a93b" }
    ]},
    { name: "Jacob & Bethany", people: [
      { id:"jacob", star:"Jacob", color:"#d9573b" },
      { id:"bethany", star:"Bethany", color:"#7a6bd6" }
    ]}
  ]
};
