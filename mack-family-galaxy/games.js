// Mack Family Galaxy: one hologram game case per family member, in shelf order.
// To finish a game: put it in games/<id>/, set url and ready:true here.
// cover: (3:4 portrait picture) and banner: (wide picture for the pop-up) are optional;
// without a cover the case shows the star's initial as a hologram.
window.MACK_GAMES = [
  { id:"rick", star:"Rick", title:"Rick's Game", color:"#ff9d3f", ready:false,
    blurb:"Rick's game has not been dreamed up yet. Uncle Courtnee is working on it." },
  { id:"laurel", star:"Laurel", title:"Laurel's Game", color:"#ff5f8a", ready:false,
    blurb:"Laurel's game has not been dreamed up yet. Uncle Courtnee is working on it." },
  { id:"karah", star:"Karah", title:"Karah's Game", color:"#b98bff", ready:false,
    blurb:"Karah's game has not been dreamed up yet. Uncle Courtnee is working on it." },
  { id:"eli", cover:"art/covers/eli.webp", star:"Eli", title:"Eli: Run for the Planet", color:"#3fb8ff", ready:false,
    blurb:"Eli wins his hometown race, tears through the big city, and then the President asks him to outrun the fastest aliens in the galaxy. Twenty races to save the planet." },
  { id:"oliver", cover:"art/covers/oliver.webp", star:"Oliver", title:"Oliver and the Story That Wouldn't Behave", color:"#5fd38a", ready:false,
    blurb:"A fantasy adventure where Uncle Courtnee the storyteller keeps losing his place, and whatever silly words Oliver picks for the blanks really happen." },
  { id:"felix", cover:"art/covers/felix.webp", star:"Felix", title:"Felix's Cosmic Kart Cup", color:"#b6f03c", ready:false,
    blurb:"Race Felix and the whole family (plus Baron von Burrito, DJ Yeti and other oddballs) around twelve tracks from the backyard to a black hole, and build your own." }
];

// Pictures that have been cut into art/ so far, by file name without ".webp" (see tools/cut_art.py).
// Anything not listed here is drawn in code instead, so the page never asks for a missing file.
window.MACK_ART = "family-ship faces/rick faces/laurel faces/karah faces/eli faces/oliver faces/felix courtnee/plain-front courtnee/plain courtnee/plain-back courtnee/face courtnee/face-laugh courtnee/face-sneaky covers/eli covers/oliver covers/felix";
