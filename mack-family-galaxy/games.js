// Mack Family Galaxy: one hologram game case per family member, in shelf order.
// To finish a game: put it in games/<id>/, set url and ready:true here.
// cover: (3:4 portrait picture) and banner: (wide picture for the pop-up) are optional;
// without a cover the case shows the star's initial as a hologram.
window.MACK_GAMES = [
  { id:"rick", cover:"art/covers/rick.webp", banner:"art/banners/rick.webp", star:"Rick", title:"Rick and Courtnee: The Sketchbook Awakens", color:"#ff9d3f", ready:true, url:"games/rick/",
    blurb:"Rick's old sketchbook wakes up and pulls him and Uncle Courtnee inside. Two best friends, one pencil, one costume trunk, and every chapter is a different kind of game." },
  { id:"laurel", cover:"art/covers/laurel.webp", banner:"art/banners/laurel.webp", star:"Laurel", title:"Laurel's Mack Attack Taxi", color:"#ff5f8a", ready:true, url:"games/laurel/",
    blurb:"Everybody has somewhere to be RIGHT NOW. Laurel drives the family taxi to sports, school, dinner and the grocery store, and Uncle Courtnee's garage turns the van into a rocket." },
  { id:"karah", cover:"art/covers/karah.webp", banner:"art/banners/karah.webp", star:"Karah", title:"Karah and the Cosmic Low End", color:"#b98bff", ready:true, url:"games/karah/",
    blurb:"Karah rocks the bass from the garage to the biggest stage in the galaxy. Hit the notes, fill up Star Power, and unlock the whole family band." },
  { id:"eli", cover:"art/covers/eli.webp", banner:"art/banners/eli.webp", star:"Eli", title:"Eli: Run for the Planet", color:"#3fb8ff", ready:true, url:"games/eli/",
    blurb:"Eli wins his hometown race, tears through the big city, and then the President asks him to outrun the fastest aliens in the galaxy. Twenty races to save the planet." },
  { id:"oliver", cover:"art/covers/oliver.webp", banner:"art/banners/oliver.webp", star:"Oliver", title:"Oliver and the Story That Wouldn't Behave", color:"#5fd38a", ready:true, url:"games/oliver/",
    blurb:"A fantasy adventure where Uncle Courtnee the storyteller keeps losing his place, and whatever silly words Oliver picks for the blanks really happen." },
  { id:"felix", cover:"art/covers/felix.webp", banner:"art/banners/felix.webp", star:"Felix", title:"Felix's Cosmic Kart Cup", color:"#b6f03c", ready:true, url:"games/felix/",
    blurb:"Race Felix and the whole family (plus Baron von Burrito, DJ Yeti and other oddballs) around twelve tracks from the backyard to a black hole, and build your own." }
];

// Pictures that have been cut into art/ so far, by file name without ".webp" (see tools/cut_art.py).
// Anything not listed here is drawn in code instead, so the page never asks for a missing file.
window.MACK_ART = "courtnee/canbot courtnee/elder courtnee/face courtnee/face-laugh courtnee/face-sneaky courtnee/furry courtnee/goldbot courtnee/hunter courtnee/knight courtnee/lord courtnee/pilot courtnee/plain courtnee/plain-back courtnee/plain-front courtnee/princess courtnee/scavenger courtnee/smuggler courtnee/trooper covers/eli covers/felix covers/oliver covers/soon faces/eli faces/felix faces/karah faces/laurel faces/oliver faces/rick family-ship icon logo plank shelf-bg splash splash-phone title banners/eli banners/oliver banners/felix banners/rick banners/laurel banners/karah covers/rick covers/laurel covers/karah";
