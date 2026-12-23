// Fisher Family Game Night: one game case per family member, in shelf order.
// To finish a game: put it in games/<id>/, set url and ready:true here.
// cover: (3:4 portrait picture) and banner: (wide picture for the pop-up) are optional;
// without a cover the case shows the star's face from art/faces/.
window.FISHER_GAMES = [
  { id:"gideon", star:"Gideon", title:"Gideon: The Game", face:"art/faces/gideon.webp", color:"#ba0c2f",
    url:"games/gideon/", ready:true, cover:"art/covers/gideon.webp", banner:"games/gideon/sprites/banner.webp",
    blurb:"Gideon, the biggest Buckeye fan there is, takes on the Wolverines from That Team Up North in 15 different football mini games, and wins every single one." },
  { id:"erica", star:"Erica", title:"Erica: Hometown Hero", face:"art/faces/erica.webp", color:"#8a1538",
    url:"games/erica/", ready:true, cover:"art/covers/erica.webp", banner:"games/erica/sprites/banner.webp",
    blurb:"Erica is a mom with secret super powers: build her house, build her town, then walk, drive and fly around four hometowns helping the family and saving the day." },
  { id:"claire", star:"Claire", title:"Claire's World", face:"art/faces/claire.webp", color:"#0f8a8a",
    url:"games/claire/", ready:true, cover:"art/covers/claire.webp", banner:"games/claire/sprites/banner.webp",
    blurb:"Hit home runs in the backyard, paint for the gallery, and run your own salon: three games in one, starring Claire." },
  { id:"caleb", star:"Caleb", title:"Caleb's Power Quest", face:"art/faces/caleb.webp", color:"#1f5fbf",
    url:"games/caleb/", ready:true, cover:"art/covers/caleb.webp", banner:"games/caleb/sprites/banner.webp",
    blurb:"Run, jump and power up through 15 levels and 15 bosses to rescue game night from Lord Glitch." },
  { id:"corbin", star:"Corbin", title:"Corbin's Kart Clash", face:"art/faces/corbin.webp", color:"#d9731a",
    url:"games/corbin/", ready:true, cover:"art/covers/corbin.webp", banner:"games/corbin/sprites/banner.webp",
    blurb:"Race Corbin and the whole family (plus Sir Waffles, Disco Sloth and other oddballs) around ten cartoon tracks, throw Buckeye Bombs, battle with balloons, and build your own track." },
  { id:"toby", star:"Toby", title:"Toby Rules the House", face:"art/toby/face.webp", color:"#c9691c",
    url:"games/toby/", ready:true, cover:"art/covers/toby.webp", banner:"games/toby/sprites/banner.webp",
    blurb:"Be Toby, the very old and very dignified orange tabby who runs the Fisher house: nap everywhere, knock things off shelves, and boss the whole family through 15 silly cat jobs." }
];
