// The Family Game Library: one entry per game case on the shelf.
// To add a game: put the game in games/<id>/, its case cover in covers/<id>.png
// (3:4 portrait), then fill in an entry and set ready:true.
window.LIBRARY = {
  // Shown on the sign above the shelf. Change to the family's name, e.g. "The Smith Family".
  familyName: "Our Family",
  games: [
    // Example of a finished entry:
    // { id:"grandma-bakes", title:"Grandma's Bake-Off", star:"Grandma Rose",
    //   blurb:"Catch the falling ingredients before the timer dings!",
    //   cover:"covers/grandma-bakes.png", url:"games/grandma-bakes/", color:"#e2574c", ready:true },
    { id:"slot-1", color:"#e2574c" },
    { id:"slot-2", color:"#f0a93b" },
    { id:"slot-3", color:"#3fa7d6" },
    { id:"slot-4", color:"#59b36b" },
    { id:"slot-5", color:"#9b6bd6" },
    { id:"slot-6", color:"#e8739f" },
    { id:"slot-7", color:"#2fb5a8" },
    { id:"slot-8", color:"#d98236" }
  ]
};
