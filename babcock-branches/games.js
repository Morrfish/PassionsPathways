// Babcock Branches: the first family is at the BOTTOM of the tree; the rest are
// its branches, left to right. Each person gets one game case (people = the
// couple, kids = their children). To finish a game: put it in games/<id>/,
// its case cover in covers/<id>.png (3:4 portrait), then add title, blurb,
// cover and url to the person and set ready:true.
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
      { id:"luke", star:"Luke", color:"#d98236" },
      { id:"lindsey", star:"Lindsey", color:"#9b6bd6" }
    ], kids: [
      { id:"damien", star:"Damien", color:"#2fb5a8" },
      { id:"j-ton", star:"J-Ton", color:"#e2574c" },
      { id:"dom", star:"Dom", color:"#3fa7d6" }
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
