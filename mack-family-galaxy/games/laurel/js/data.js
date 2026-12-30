// Laurel's Mack Attack Taxi: the maps, the places, the people, the 20 story days, the challenges and the shop
(function () {
  "use strict";
  var LT = window.LT;

  // road kinds: width, ground picture, top speed factor, centre line
  LT.ROADS = {
    main: { w: 14, tex: "road", line: 1, walk: 1 }, road: { w: 11, tex: "road", line: 1 }, hwy: { w: 22, tex: "road", line: 2 },
    gravel: { w: 7, tex: "gravel", grip: 0.92 }, trail: { w: 5.5, tex: "sidewalk" }, star: { w: 15, tex: "star-road", glow: 1 }
  };

  // ------------------------------------------------------------------ the farm-country map (x = east, z = south, metres)
  var OHIO = LT.OHIO = { id: "ohio", ground: "grass", bounds: [-1080, -660, 600, 620] };
  OHIO.nodes = {
    c00: [-75, -75], c10: [0, -75], c20: [75, -75], c01: [-75, 0], C: [0, 0], c21: [75, 0], c02: [-75, 75], c12: [0, 75], c22: [75, 75],
    cn: [0, -150], cu: [-75, -150], cs: [0, 150],
    w1: [-150, 20], w2: [-260, 70], w3: [-380, 130], rv: [-188, 58],
    t1: [-180, 180], t2: [-340, 215],
    e1: [150, 90], e2: [230, 95], hm: [300, 95], e3: [380, 110], e4: [380, 260], e5: [260, 400], gl1: [120, 205],
    ne1: [150, -30], ne2: [260, -110], ne3: [370, -240], SC: [470, -360], sc0: [470, -440], sc1: [300, -420], sc2: [120, -450],
    s1: [0, 260], s2: [40, 400], J: [100, 500], j2: [100, 575], g: [-130, 260], g2: [-260, 280],
    n1: [0, -260], n2: [-20, -360], CL: [-30, -440], cl2: [-30, -520], cb1: [-160, -450], cb2: [-300, -440],
    YS: [-430, -420], ysn: [-430, -500], df: [-395, -580], yss: [-430, -340], nw1: [-200, -170], nw2: [-330, -190], nw3: [-450, -200], x0: [-470, -60],
    x00: [-620, 120], x10: [-545, 120], x20: [-470, 120], x01: [-620, 200], XC: [-545, 200], xe: [-470, 200], x02: [-620, 280], x12: [-545, 280], x22: [-470, 280],
    b1: [-720, 140], b2: [-820, 60], BC: [-900, -20], b3: [-900, -110], b4: [-1000, -110], b5: [-1000, -20], b6: [-760, -250], b7: [-600, -360]
  };
  OHIO.edges = [
    // Cedarville village streets
    ["c00", "c10", "main"], ["c10", "c20", "main"], ["c01", "C", "main"], ["C", "c21", "main"], ["c02", "c12", "main"], ["c12", "c22", "main"],
    ["c00", "c01", "main"], ["c01", "c02", "main"], ["c10", "C", "main"], ["C", "c12", "main"], ["c20", "c21", "main"], ["c21", "c22", "main"],
    ["c10", "cn", "main"], ["c00", "cu", "main"], ["cu", "cn", "main"], ["c12", "cs", "main"],
    // the highway west to Xenia, the reserve, the bike trail
    ["c01", "w1", "road"], ["w1", "w2", "road"], ["w2", "w3", "road"], ["w3", "xe", "road"], ["w1", "rv", "gravel"], ["rv", "t1", "gravel"],
    ["cs", "t1", "trail"], ["t1", "t2", "trail"], ["t2", "x22", "trail"],
    // east to Home and around
    ["c22", "e1", "road"], ["e1", "e2", "road"], ["e2", "hm", "road"], ["hm", "e3", "road"], ["e3", "e4", "road"], ["e4", "e5", "road"], ["e5", "J", "road"],
    ["e1", "gl1", "gravel"], ["gl1", "s1", "gravel"],
    ["c21", "ne1", "road"], ["ne1", "ne2", "road"], ["ne2", "ne3", "road"], ["ne3", "SC", "road"], ["SC", "sc0", "main"], ["SC", "sc1", "road"], ["sc1", "sc2", "road"], ["sc2", "CL", "road"],
    // south to Jamestown and the garage road
    ["cs", "s1", "road"], ["s1", "s2", "road"], ["s2", "J", "road"], ["J", "j2", "main"], ["s1", "g", "road"], ["g", "g2", "road"], ["g2", "x22", "road"], ["g", "t1", "gravel"],
    // north to Clifton and Yellow Springs
    ["cn", "n1", "road"], ["n1", "n2", "road"], ["n2", "CL", "road"], ["CL", "cl2", "main"], ["CL", "cb1", "road"], ["cb1", "cb2", "road"], ["cb2", "YS", "road"],
    ["n1", "ne2", "gravel"], ["n2", "nw1", "gravel"],
    ["YS", "ysn", "main"], ["ysn", "df", "road"], ["YS", "yss", "main"], ["yss", "nw3", "road"], ["cu", "nw1", "road"], ["nw1", "nw2", "road"], ["nw2", "nw3", "road"], ["nw3", "x0", "road"], ["x0", "x20", "road"],
    // Xenia
    ["x00", "x10", "main"], ["x10", "x20", "main"], ["x01", "XC", "main"], ["XC", "xe", "main"], ["x02", "x12", "main"], ["x12", "x22", "main"],
    ["x00", "x01", "main"], ["x01", "x02", "main"], ["x10", "XC", "main"], ["XC", "x12", "main"], ["x20", "xe", "main"], ["xe", "x22", "main"],
    // Beavercreek
    ["x01", "b1", "hwy"], ["b1", "b2", "hwy"], ["b2", "BC", "hwy"], ["BC", "b3", "hwy"], ["b3", "b4", "hwy"], ["b4", "b5", "hwy"], ["b5", "BC", "hwy"],
    ["b3", "b6", "road"], ["b6", "b7", "road"], ["b7", "YS", "road"]
  ];
  // creeks: [width, [x,z]...]
  OHIO.water = [
    [11, [330, 172], [200, 142], [90, 118], [0, 112], [-75, 110], [-140, 95], [-205, 78], [-250, 20], [-330, -40], [-460, -92], [-640, -140], [-800, -170]],
    [13, [-40, -660], [-85, -540], [-95, -446], [-112, -380], [-170, -305], [-245, -268]]
  ];
  OHIO.lakes = [[-150, -128, 34, 24], [-210, 82, 10, 9]];      // the second one is the pool at the falls: keep it clear of the gravel lane (x about -187)
  // towns: name, centre, radius (used for the map label, traffic and to keep corn fields out)
  OHIO.towns = [
    { id: "cedarville", name: "Cedarville", x: 0, z: 0, r: 190 }, { id: "clifton", name: "Clifton", x: -30, z: -460, r: 90 }, { id: "ys", name: "Yellow Springs", x: -425, z: -470, r: 140 },
    { id: "xenia", name: "Xenia", x: -545, z: 200, r: 150 }, { id: "beaver", name: "Beavercreek", x: -940, z: -60, r: 150 }, { id: "james", name: "Jamestown", x: 100, z: 530, r: 90 },
    { id: "sc", name: "South Charleston", x: 470, z: -390, r: 80 }, { id: "reserve", name: "Indian Mound Reserve", x: -200, z: 85, r: 55 }
  ];
  // rows of buildings: [from node, to node, side (R or L of the way you face going from->to), [models or @places], options]
  OHIO.rows = [
    ["C", "c10", "R", ["@pizza", "shop", "@hardware", "shop-tall", "shop"]], ["C", "c10", "L", ["@opera", "shop", "@coffee", "shop-tall"]],
    ["C", "c12", "R", ["shop", "@dairy", "shop-tall", "@groomer", "shop"]], ["C", "c12", "L", ["shop-tall", "@karate", "shop", "shop-wide"]],
    ["c10", "cn", "R", ["house", "house", "house", "house"]], ["c10", "cn", "L", ["house", "@market"], { align: "end" }],
    ["c00", "cu", "L", ["@campus", "hall"], { setback: 8 }], ["c00", "cu", "R", ["house", "house", "house"]],
    ["cu", "cn", "L", ["house", "house", "house"]],
    ["c00", "c10", "L", ["@library", "house", "house"]], ["c00", "c10", "R", ["house", "shop", "house"]],
    ["c10", "c20", "L", ["house", "house", "house", "house"]], ["c10", "c20", "R", ["shop", "house", "house"]],
    ["c01", "C", "L", ["house", "shop", "shop-tall"], { align: "end" }], ["c01", "C", "R", ["house", "house", "shop"], { align: "end" }],
    ["C", "c21", "L", ["shop", "shop", "house"]], ["C", "c21", "R", ["shop-wide", "house"]],
    ["c02", "c12", "L", ["house", "house", "house"]], ["c02", "c12", "R", ["@church", "house"]],
    ["c12", "c22", "L", ["house", "house", "house"]],
    ["c20", "c21", "L", ["@elem"], { setback: 6 }], ["c20", "c21", "R", ["house", "house", "house"]],
    ["c00", "c01", "R", ["house", "house", "house"]], ["c00", "c01", "L", ["house", "house", "house"]],
    ["c01", "c02", "L", ["house", "house"]], ["c01", "c02", "R", ["house", "house"]],
    ["c22", "e1", "L", ["@high"], { setback: 8, align: "end" }], ["c21", "ne1", "R", ["@fields"], { setback: 2, align: "end" }],
    ["e2", "hm", "L", ["@home"], { setback: 26, align: "end" }],
    ["s1", "g", "L", ["@garage"], { setback: 20, align: "end" }],
    // the falls cabin stands on the LEFT of the lane: on the right the lane and the Xenia road are too close together, and it sat in the road
    ["w1", "rv", "L", ["@falls"], { align: "end", setback: 4 }],
    // Clifton
    ["CL", "cl2", "R", ["@mill"], { setback: 4 }], ["CL", "cl2", "L", ["house", "shop", "house"]], ["n2", "CL", "R", ["house", "house"], { align: "end" }], ["n2", "CL", "L", ["house", "church"], { align: "end" }],
    // Yellow Springs
    ["YS", "ysn", "R", ["shop", "@ysshops", "shop-tall", "shop"]], ["YS", "ysn", "L", ["shop-tall", "shop", "shop", "shop-wide"]],
    ["YS", "yss", "R", ["shop", "house", "house"]], ["YS", "yss", "L", ["house", "shop", "house"]],
    ["ysn", "df", "R", ["@dairyfarm"], { align: "end", setback: 8 }],
    // Xenia
    ["x01", "XC", "L", ["shop", "shop-tall", "@courthouse"], { align: "end" }], ["x01", "XC", "R", ["shop", "shop-wide", "shop-tall", "shop"]],
    ["XC", "xe", "L", ["shop-tall", "shop", "@office"], { align: "end" }], ["XC", "xe", "R", ["shop", "shop-tall", "shop", "shop-wide"]],
    ["x00", "x10", "L", ["house", "@doctor", "house"]], ["x00", "x10", "R", ["house", "house", "house", "house"]],
    ["x10", "x20", "L", ["@dentist", "house", "house"]], ["x10", "x20", "R", ["shop", "house", "house"]],
    ["x02", "x12", "R", ["@xgrocery"], { setback: 14 }], ["x02", "x12", "L", ["house", "house", "shop"]],
    ["x12", "x22", "R", ["@hub"], { setback: 6, align: "end" }], ["x12", "x22", "L", ["shop", "shop", "house"]],
    ["x10", "XC", "R", ["shop", "shop-tall"]], ["XC", "x12", "L", ["shop-tall", "shop"]], ["x00", "x01", "R", ["house", "house", "house"]], ["x01", "x02", "R", ["house", "house", "house"]],
    ["x20", "xe", "L", ["house", "house"]], ["xe", "x22", "L", ["house", "house"]],
    // Beavercreek
    ["b3", "b4", "R", ["@mall"], { setback: 34 }], ["b5", "BC", "L", ["@bigbox"], { setback: 24 }], ["BC", "b3", "R", ["@cakeshop", "shop-wide"], { setback: 4 }],
    ["b2", "BC", "R", ["bigbox"], { setback: 26, align: "end" }], ["b4", "b5", "L", ["office", "office"], { setback: 10 }], ["BC", "b3", "L", ["office", "shop-wide", "office"], { setback: 8 }],
    // Jamestown and South Charleston
    ["J", "j2", "R", ["shop", "@jstadium"], { setback: 4 }], ["J", "j2", "L", ["house", "shop", "house", "house"]], ["s2", "J", "R", ["house", "house"], { align: "end" }],
    ["SC", "sc0", "L", ["shop", "@scgym"], { setback: 4, align: "end" }], ["SC", "sc0", "R", ["house", "shop", "house"]], ["ne3", "SC", "L", ["house", "house"], { align: "end" }]
  ];
  // places you can pick people up at and drop them off at
  LT.PLACES = {
    home: { name: "Home", pin: "home", model: "farmhouse", world: "ohio" },
    garage: { name: "Uncle Courtnee's Garage", pin: "wrench", model: "garage", world: "ohio" },
    elem: { name: "Elementary School", pin: "school", model: "school", world: "ohio", flag: 1 },
    high: { name: "High School", pin: "school", model: "school", world: "ohio", flag: 1, tint: "#ffd23a" },
    fields: { name: "Ball Fields", pin: "soccer", model: "bleachers", world: "ohio", field: 1 },
    market: { name: "Village Market", pin: "cart", model: "market", world: "ohio", sign: "sign-cart", tint: "#3a9a4a", lot: 1 },
    pizza: { name: "Main Street Pizza", pin: "pizza", model: "shop", world: "ohio", sign: "sign-pizza", tint: "#d8402e" },
    dairy: { name: "Dairy Bar", pin: "icecream", model: "shop", world: "ohio", sign: "sign-cone", tint: "#ff8fc0" },
    coffee: { name: "Coffee Shop", pin: "coffee", model: "shop", world: "ohio", sign: "sign-cup", tint: "#8a5a34" },
    hardware: { name: "Hardware Store", pin: "wrench", model: "shop-wide", world: "ohio", tint: "#d86a1a" },
    opera: { name: "Opera House", pin: "school", model: "opera", world: "ohio", sign: "sign-note", signAt: [3, 0] },
    library: { name: "Library", pin: "books", model: "library", world: "ohio", sign: "sign-book" },
    karate: { name: "Karate Studio", pin: "soccer", model: "shop", world: "ohio", sign: "sign-belt", tint: "#a8e03a" },
    groomer: { name: "Pup Parlor", pin: "home", model: "shop", world: "ohio", sign: "sign-paw", tint: "#58b8e8" },
    church: { name: "Church", pin: "church", model: "church", world: "ohio" },
    campus: { name: "The University", pin: "books", model: "hall", world: "ohio" },
    falls: { name: "Cedar Cliff Falls", pin: "falls", model: "cabin", world: "ohio" },
    mill: { name: "Clifton Mill", pin: "mill", model: "mill", world: "ohio", wheel: 1 },
    ysshops: { name: "Yellow Springs Shops", pin: "coffee", model: "shop-wide", world: "ohio", tint: "#b04ae8" },
    dairyfarm: { name: "Dairy Farm Ice Cream", pin: "icecream", model: "conestand", world: "ohio", farm: 1 },
    xgrocery: { name: "Big Grocery", pin: "cart", model: "bigbox", world: "ohio", sign: "sign-cart", tint: "#d8402e", lot: 1 },
    courthouse: { name: "Courthouse", pin: "school", model: "courthouse", world: "ohio" },
    dentist: { name: "Dentist", pin: "church", model: "shop", world: "ohio", sign: "sign-tooth", tint: "#58b8e8" },
    doctor: { name: "Doctor", pin: "church", model: "shop-wide", world: "ohio", sign: "sign-plus", tint: "#f2f2f2" },
    office: { name: "Rick's Office", pin: "coffee", model: "office", world: "ohio" },
    hub: { name: "Trail Hub Station", pin: "falls", model: "station", world: "ohio" },
    mall: { name: "The Mall", pin: "cart", model: "mall", world: "ohio", tint: "#ffd23a", lot: 2 },
    bigbox: { name: "Big Box Store", pin: "cart", model: "bigbox", world: "ohio", tint: "#3a78c8", lot: 1 },
    cakeshop: { name: "Cake Shop", pin: "icecream", model: "shop-wide", world: "ohio", sign: "sign-cake", tint: "#ff8fc0" },
    jstadium: { name: "Jamestown Stadium", pin: "soccer", model: "bleachers", world: "ohio", field: 2 },
    scgym: { name: "South Charleston Gym", pin: "soccer", model: "shop-wide", world: "ohio", sign: "sign-ball", tint: "#3a78c8" },
    // space
    moonhome: { name: "Moon Home", pin: "home", model: "table", world: "space", dome: 20 },
    moonschool: { name: "Moon School", pin: "school", model: "moonschool", world: "space", dome: 20 },
    moongarage: { name: "Courtnee's Moon Garage", pin: "wrench", model: "garage", world: "space", dome: 22 },
    asteroid: { name: "Asteroid Field", pin: "soccer", model: "bleachers", world: "space", field: 3 },
    spacemall: { name: "Space Mall", pin: "cart", model: "spacemall", world: "space" },
    diner: { name: "Star Diner", pin: "pizza", model: "conestand", world: "space", dome: 14 },
    comet: { name: "Comet Stop", pin: "coffee", model: "station", world: "space" },
    ring: { name: "Ring Station", pin: "mill", model: "office", world: "space" }
  };
  // extra scenery set by hand: [model, x, z, turn in degrees, size, tint]
  OHIO.scenery = [
    ["barn", 338, 60, 200, 1], ["silo", 352, 44, 0, 1], ["hayramp", 270, 118, 90, 1], ["cow", 335, 120, 40, 1.2], ["cow", 345, 128, 200, 1.2], ["cow", 322, 132, 120, 1.2],
    ["tree", 285, 60, 0, 1.2], ["oak", 318, 78, 0, 1], ["mailbox", 297, 104, 0, 1.3],
    ["silo", -160, 300, 0, 1], ["haybale", -100, 285, 20, 1.2], ["haybale", -96, 290, 60, 1.2],
    ["footbridge", -168, 87, 0, 1], ["rock", -212, 70, 0, 1.6], ["rock", -200, 90, 60, 1.3], ["pine", -215, 100, 0, 1.5], ["pine", -230, 80, 0, 1.3], ["pine", -196, 104, 0, 1.2],
    ["coveredbridge", -95, -446, 86, 1],
    ["barn", -360, -596, 20, 1], ["silo", -344, -612, 0, 1], ["windmill", -425, -600, 20, 1.6], ["goat", -372, -566, 0, 1.4], ["goat", -366, -560, 90, 1.4], ["goat", -378, -558, 200, 1.4], ["cow", -350, -570, 30, 1.2],
    ["gazebo", -500, 160, 0, 1], ["gazebo", 38, -112, 0, 0.8],
    ["barn", 200, 300, 40, 1], ["silo", 216, 286, 0, 1], ["farmhouse", 176, 318, 200, 1], ["barn", -300, -100, 10, 1], ["silo", -284, -112, 0, 1], ["barn", 200, -300, 150, 1], ["silo", 186, -318, 0, 1],
    ["farmhouse", 230, -280, 60, 1], ["barn", -620, -200, 70, 1], ["silo", -600, -214, 0, 1], ["barn", 60, 330, 100, 1], ["barn", -700, 330, 30, 1], ["silo", -716, 316, 0, 1], ["barn", 440, 20, 300, 1], ["silo", 456, 6, 0, 1],
    ["hayramp", 55, 222, 245, 1], ["hayramp", -230, -152, 80, 1], ["woodramp", 110, -196, 300, 1], ["hayramp", -610, -40, 10, 1], ["woodramp", -700, 232, 100, 1], ["hayramp", 330, 330, 140, 1],
    ["lightpole", 132, 548, 0, 1], ["lightpole", 172, 548, 0, 1], ["lightpole", 132, 600, 180, 1], ["lightpole", 172, 600, 180, 1]
  ];
  // jumps over the creeks: [model, x, z, direction the jump faces (degrees, 0 = toward +z / south)]
  OHIO.ramps = [["woodramp", -186, 68, 0], ["woodramp", -183, 98, 180], ["woodramp", 142, 108, 10], ["woodramp", 135, 146, 190], ["hayramp", -60, 96, 0], ["hayramp", -60, 126, 180]];
  OHIO.crowds = [["c00", "cu", 0.55], ["cu", "cn", 0.4]];       // students crossing near the university
  // Free Drive hide and seek: Uncle Courtnee hides in 12 disguises (pictures sprites/disg-<id>.webp, cut from courtnee-disguises.png
  // in this order). OHIO.hidden[i] is where disguise i stands; a save remembers each one as "ohioh<i>", so keep 12 and keep the order.
  LT.DISGUISES = [
    { id: "scarecrow", name: "the Scarecrow", where: "out in a bean field" }, { id: "snowman", name: "the Snowman", where: "on the courthouse lawn" },
    { id: "mailbox", name: "the Mailbox", where: "by a street in South Charleston" }, { id: "haybale", name: "the Hay Bale With Legs", where: "in a hay field" },
    { id: "cone", name: "the Traffic Cone", where: "in the Big Grocery parking lot" }, { id: "cow", name: "the Cow", where: "by the dairy farm barn" },
    { id: "bush", name: "the Bush", where: "in the park by the falls" }, { id: "corn", name: "the Corn Stalk", where: "at the edge of a corn field" },
    { id: "stopsign", name: "the Stop Sign", where: "at the Clifton crossroads" }, { id: "mannequin", name: "the Mannequin", where: "in front of the mall" },
    { id: "gnome", name: "the Garden Gnome", where: "in the garden at Home" }, { id: "tyre", name: "the Tractor Tire", where: "beside his own garage" }
  ];
  OHIO.hidden = [[-303, 135], [-560, 190], [479, -420], [385, 325], [-600, 302], [-345, -578], [-212, 96], [66, 245], [-21, -431], [-940, -158], [270, 66], [-124, 280]];
  OHIO.coins = [[-200, 110], [-240, 40], [330, 150], [130, 126], [60, 215], [-150, 150], [-90, -470], [-380, -590], [-640, 240], [-950, -50], [100, 590], [470, -460],
    [-300, -260], [200, -200], [-720, 100], [-420, 60], [30, -200], [-110, -130], [300, 330], [-60, 110]];

  // ------------------------------------------------------------------ outer space (days 16 to 20)
  var SPACE = LT.SPACE = { id: "space", ground: "moon", bounds: [-620, -560, 620, 720], moon: [0, 0, 190] };
  (function () {
    var n = {}, e = [], i, a;
    for (i = 0; i < 8; i++) { a = i * Math.PI / 4; n["m" + i] = [Math.round(Math.sin(a) * 100), Math.round(-Math.cos(a) * 100)]; }
    for (i = 0; i < 8; i++) e.push(["m" + i, "m" + ((i + 1) % 8), "main"]);
    n.mc = [0, 0]; e.push(["m0", "mc", "main"], ["mc", "m4", "main"], ["m2", "mc", "main"], ["mc", "m6", "main"]);
    // star roads
    n.a1 = [230, -170]; n.a2 = [360, -270]; n.AF = [470, -300]; e.push(["m1", "a1", "star"], ["a1", "a2", "star"], ["a2", "AF", "star"]);
    n.s1 = [-230, -160]; n.s2 = [-350, -250]; n.SM = [-470, -280]; e.push(["m7", "s1", "star"], ["s1", "s2", "star"], ["s2", "SM", "star"]);
    n.d1 = [260, 60]; n.DN = [400, 120]; e.push(["m2", "d1", "star"], ["d1", "DN", "star"]);
    n.k1 = [-270, 70]; n.CM = [-420, 140]; e.push(["m6", "k1", "star"], ["k1", "CM", "star"]);
    // the black hole loop
    for (i = 0; i < 8; i++) { a = i * Math.PI / 4; n["h" + i] = [Math.round(Math.sin(a) * 130), Math.round(480 - Math.cos(a) * 130)]; }
    for (i = 0; i < 8; i++) e.push(["h" + i, "h" + ((i + 1) % 8), "star"]);
    n.b1 = [0, 230]; e.push(["m4", "b1", "star"], ["b1", "h0", "star"]);
    n.RS = [0, 680]; e.push(["h4", "RS", "star"]);
    e.push(["DN", "h2", "star"], ["CM", "h6", "star"], ["AF", "DN", "star"], ["SM", "CM", "star"]);
    n.top = [0, -330]; e.push(["m0", "top", "star"], ["top", "a2", "star"], ["top", "s2", "star"]);
    SPACE.nodes = n; SPACE.edges = e;
  })();
  SPACE.water = []; SPACE.lakes = [];
  SPACE.towns = [{ id: "moon", name: "Moon Town", x: 0, z: 0, r: 190 }, { id: "bh", name: "Black Hole Loop", x: 0, z: 480, r: 150 }];
  SPACE.rows = [
    ["mc", "m0", "R", ["@moonschool"], { setback: 8, align: "center" }], ["mc", "m2", "R", ["@moonhome"], { setback: 10, align: "center" }],
    ["mc", "m6", "R", ["@moongarage"], { setback: 12, align: "center" }], ["mc", "m4", "R", ["house", "house"], { setback: 6 }], ["mc", "m4", "L", ["house", "barn"], { setback: 8 }],
    ["a2", "AF", "L", ["@asteroid"], { align: "end", setback: 4 }], ["s2", "SM", "R", ["@spacemall"], { align: "end", setback: 18 }],
    ["d1", "DN", "R", ["@diner"], { align: "end", setback: 6 }], ["k1", "CM", "L", ["@comet"], { align: "center", setback: 6 }], ["h4", "RS", "R", ["@ring"], { align: "end", setback: 6 }]
  ];
  SPACE.scenery = [["blackhole", 0, 480, 0, 70], ["asteroid", 150, -260, 0, 14], ["asteroid", -160, 300, 40, 18], ["asteroid", 330, 330, 80, 22], ["asteroid", -330, -60, 10, 12], ["asteroid", 520, -120, 0, 16],
    ["asteroid", -560, 330, 0, 20], ["asteroid", 120, 320, 0, 9], ["asteroid", -100, -420, 0, 15], ["woodramp", 0, 200, 0, 1], ["woodramp", 245, -180, 310, 1], ["hayramp", -250, 64, 100, 1],
    ["crater", 60, 60, 0, 9], ["crater", -50, 40, 0, 7], ["crater", -130, -40, 0, 11], ["crater", 40, -130, 0, 8], ["crater", 140, 40, 0, 6], ["crater", -60, 140, 0, 9],
    ["silo", -128, 78, 0, 1], ["flag", 28, -20, 0, 1, "#ff7ad0"]];
  SPACE.ramps = [];
  SPACE.crowds = [];
  SPACE.hidden = [[60, -60], [470, -340], [-470, -330], [0, 700]];
  SPACE.coins = [[150, -230], [-160, 260], [300, 300], [0, 480], [120, 480], [-120, 480], [-300, -200], [430, 160]];

  // ------------------------------------------------------------------ people
  // trait: what the rider likes (earns tips while riding). color: shirt colour for the stand-in figure.
  LT.RIDERS = {
    laurel: { name: "Laurel", fam: 1, colors: { Shirt: "#b3262e", Pants: "#3a5a9a", Accent: "#f1e6d0" } },
    rick: { name: "Rick", fam: 1, trait: "smooth", like: "a smooth ride (his coffee!)", colors: { Shirt: "#e8e0d0", Pants: "#34415e", Accent: "#8a2a2a" }, color: "#e8e0d0" },
    karah: { name: "Karah", fam: 1, trait: "music", like: "music notes on the road", colors: { Shirt: "#7a3ab8", Pants: "#33363e" }, color: "#7a3ab8" },
    eli: { name: "Eli", fam: 1, trait: "fast", like: "going fast and passing the bus", colors: { Shirt: "#ffc61a", Pants: "#2a4a9a", Accent: "#2a4a9a" }, color: "#ffc61a" },
    oliver: { name: "Oliver", fam: 1, trait: "gentle", like: "gentle turns (he is reading)", colors: { Shirt: "#3a6cc8", Pants: "#5a6a3a" }, color: "#3a6cc8" },
    felix: { name: "Felix", fam: 1, trait: "stunts", like: "jumps and close calls", colors: { Shirt: "#f4f4f0", Pants: "#f4f4f0", Accent: "#a8e03a" }, color: "#f4f4f0" },
    courtnee: { name: "Uncle Courtnee", fam: 1, trait: "stunts", like: "anything loud", colors: { Shirt: "#6a4424", Pants: "#3a3a40", Accent: "#c8a060" }, color: "#6a4424" },
    dog: { name: "The Dog", model: "dog", trait: "fast", like: "wind in the fur" },
    coach: { name: "Coach", model: "coach", trait: "fast", like: "getting there early" },
    grandma: { name: "Grandma", model: "grandma", trait: "gentle", like: "a nice slow turn" },
    pizzaguy: { name: "Pizza Guy", model: "pizzaguy", trait: "fast", like: "hot pizza, fast" },
    alien: { name: "Zib", model: "alien", trait: "stunts", like: "big jumps" },
    kids: { name: "Carpool Kids", model: "person2", trait: "music", like: "the radio", color: "#ff8a3a", face: "face-coach" }
  };
  LT.ITEMS = {
    grocery: { name: "Groceries", icon: "it-grocery" }, eggs: { name: "Eggs", icon: "it-eggs", fragile: 1 }, pizza: { name: "Hot Pizza", icon: "it-pizza", hot: 1 },
    books: { name: "Library Books", icon: "it-books" }, cleat: { name: "Lost Cleat", icon: "it-cleat" }, lunch: { name: "Lunch Box", icon: "it-lunch" },
    coffee: { name: "Coffee", icon: "it-coffee", fragile: 1 }, cake: { name: "Birthday Cake", icon: "it-cake", fragile: 1 }, lemonade: { name: "Lemonade", icon: "it-lemonade", fragile: 1 },
    icecream: { name: "Ice Cream", icon: "it-lemonade", hot: 1 }, slip: { name: "Permission Slip", icon: "it-books" }, pot: { name: "The Big Pot", icon: "it-lunch", fragile: 1 }
  };

  // things riders say
  LT.CHAT = {
    pickup: {
      rick: ["Morning! Mind the coffee.", "I forgot my lunch again.", "Smooth and steady, please."], karah: ["Turn it UP!", "Band practice. Go go go!", "Can we get the music notes?"],
      eli: ["Race the bus, Mom!", "Coach said do not be late.", "Floor it!"], oliver: ["One more chapter...", "I know a shortcut.", "Easy on the turns, please."],
      felix: ["Do a jump! Do a jump!", "Hi-YAH! Let's go!", "Can we go off the hay ramp?"], courtnee: ["To the garage! Or dinner. Either.", "I brought a wrench. Just in case."],
      dog: ["Woof!", "Arf arf!"], coach: ["Hustle, hustle!", "Whistle's ready."], grandma: ["Oh, hello dear.", "Not too fast now."], pizzaguy: ["Extra cheese coming through!"],
      alien: ["Zeep! Thanks, Mack Mom!", "Blorp. School, please."], kids: ["Shotgun!", "Are we there yet?"]
    },
    drop: {
      rick: ["Right on time. You are the best.", "Coffee survived! Mostly."], karah: ["Thanks, Mom! Love you!", "Rock on."], eli: ["New record!", "Told you we'd beat the bus."],
      oliver: ["Thanks. Finished my chapter.", "That shortcut worked!"], felix: ["AGAIN! AGAIN!", "Best. Ride. Ever."], courtnee: ["Five stars. Would ride again."],
      dog: ["Woof woof!"], coach: ["Good hustle!"], grandma: ["Lovely drive, dear."], pizzaguy: ["Still hot! Nice."], alien: ["Zeep zorp! Bye!"], kids: ["Thanks, Mrs. Mack!"]
    },
    late: ["We are SO late.", "Uh oh. Late.", "Better late than never?", "Next time, shortcut."],
    bump: { rick: ["My coffee!", "Careful!"], grandma: ["Oh my!"], oliver: ["Hey, I lost my page."], felix: ["Bonk! Ha!"], any: ["Whoa!", "Oops!", "Sorry!", "Boing!"] },
    jump: { felix: ["WOOHOO!", "We're FLYING!"], rick: ["Not the coffee!"], oliver: ["Please land."], alien: ["Zeeeeep!"], any: ["Air time!", "Wheee!"] },
    near: { felix: ["So close!"], eli: ["Nice pass!"], any: ["Close one!"] },
    music: ["This is my song!", "Louder!", "La la laaa!"],
    shortcut: ["Shortcut: the bike trail is quick.", "Shortcut: try the gravel lane.", "Shortcut: jump the creek!"],
    laurel: ["Seat belts, everybody!", "Mom's taxi, coming through!", "Hold on to your snacks!", "Who needs to be where?", "I've got this."],
    corn: ["Corn maze!", "Sorry, corn!"], water: ["Splash!", "Car wash!"], moo: ["Moo to you too.", "Sorry, cow!"],
    student: ["After you!", "Take your time..."], bike: ["Ding ding!", "On your left!"]
  };

  // ------------------------------------------------------------------ the 20 story days
  // job: [seconds into the day, who (or item:name), from, to]
  function D(n, name, part, world, sky, clock, text, jobs, extra) {
    var d = { n: n, name: name, part: part, world: world, sky: sky, clock: clock, text: text, jobs: jobs, traffic: 0.5 + n * 0.05 };
    if (extra) for (var k in extra) d[k] = extra[k];
    return d;
  }
  LT.PARTS = [
    { name: "Part 1: Cedarville", pic: "town-01", text: "It all starts in the village. Main Street, the schools, the ball fields and the Village Market. Everybody needs a ride, and Mom has the keys." },
    { name: "Part 2: The Countryside", pic: "town-02", text: "Out past the corn: tractors, combines, gravel lanes, the bike trail and the falls. Shortcuts are a mom's best friend." },
    { name: "Part 3: The Bigger Towns", pic: "town-04", text: "Xenia, Yellow Springs and Beavercreek. More roads, more traffic, and somehow everybody is still late." },
    { name: "Part 4: Outer Space", pic: "town-05", text: "Uncle Courtnee bolted rockets on the van. The carpool lane now goes to the Moon." }
  ];
  LT.DAYS = [
    D(1, "School Morning on Main Street", 0, "ohio", "morning", 150, "Four kids, two schools, one van, and somebody left a shoe on the seat. Pull up by each person, then follow the big green arrow.",
      [[0, "felix", "home", "elem"], [0, "oliver", "home", "elem"], [0, "eli", "home", "high"], [0, "karah", "home", "high"], [40, "rick", "home", "coffee"], [70, "item:lunch", "home", "elem"]], { traffic: 0.3, tut: 1 }),
    D(2, "Saturday at the Ball Fields", 0, "ohio", "morning", 150, "Eli and Felix are on two different teams, on two different fields, at the same time. Naturally.",
      [[0, "eli", "home", "fields"], [0, "felix", "home", "karate"], [20, "coach", "coffee", "fields"], [45, "item:cleat", "home", "fields"], [60, "oliver", "home", "library"], [80, "karah", "home", "opera"], [110, "felix", "karate", "fields"]], { traffic: 0.35 }),
    D(3, "Village Market Run", 0, "ohio", "morning", 160, "The list is long and the eggs are nervous. Bump into things and fragile cargo cracks, so drive it gently.",
      [[0, "item:grocery", "market", "home"], [15, "rick", "home", "hardware"], [35, "item:eggs", "market", "home"], [55, "dog", "groomer", "home"], [75, "oliver", "library", "home"], [95, "item:coffee", "coffee", "hardware"], [115, "item:grocery", "market", "church"]], { traffic: 0.4 }),
    D(4, "Rainy Day Pick-Ups", 0, "ohio", "rain", 170, "Rain makes the roads slippery and the kids soggy. Brake early and scoop everybody up.",
      [[0, "felix", "elem", "home"], [0, "oliver", "elem", "library"], [25, "eli", "high", "home"], [25, "karah", "high", "coffee"], [60, "coach", "fields", "coffee"], [85, "dog", "groomer", "home"], [105, "oliver", "library", "home"], [125, "karah", "coffee", "home"]], { traffic: 0.45 }),
    D(5, "Dinner Dash", 0, "ohio", "sunset", 180, "Pizza on Main Street before it gets cold. Hot food has its own little timer, so pick it up last and deliver it first.",
      [[0, "eli", "fields", "home"], [10, "karah", "opera", "home"], [30, "felix", "karate", "home"], [50, "oliver", "library", "home"], [70, "rick", "hardware", "home"], [95, "item:pizza", "pizza", "home"], [120, "item:pizza", "pizza", "church"], [140, "item:icecream", "dairy", "home"]], { traffic: 0.5 }),
    D(6, "Stuck Behind the Combine", 1, "ohio", "morning", 200, "Harvest time. The country roads are full of huge slow combines. Honk, go around, or find a gravel lane.",
      [[0, "rick", "home", "office"], [0, "eli", "home", "hub"], [50, "item:grocery", "market", "home"], [70, "felix", "home", "garage"], [95, "karah", "home", "falls"], [120, "oliver", "library", "home"], [150, "felix", "garage", "home"], [165, "eli", "hub", "fields"]], { farm: 1 }),
    D(7, "Field Trip to the Falls", 1, "ohio", "morning", 210, "The whole class is going to Cedar Cliff Falls, and Oliver's permission slip is still on the kitchen table.",
      [[0, "kids", "elem", "falls"], [0, "felix", "elem", "falls"], [30, "item:slip", "home", "falls"], [45, "oliver", "home", "falls"], [80, "coach", "high", "falls"], [100, "item:lunch", "home", "falls"], [130, "kids", "falls", "mill"], [130, "oliver", "falls", "mill"], [170, "felix", "falls", "home"]]),
    D(8, "Away Game in Jamestown", 1, "ohio", "sunset", 220, "Friday night lights, one town over. Everybody in the county is on the same road, so watch for the gravel lane.",
      [[0, "eli", "home", "jstadium"], [0, "item:cleat", "home", "jstadium"], [35, "coach", "fields", "jstadium"], [60, "karah", "high", "jstadium"], [85, "rick", "hardware", "jstadium"], [110, "felix", "karate", "jstadium"], [130, "oliver", "library", "jstadium"], [150, "grandma", "church", "jstadium"]], { traffic: 1.1 }),
    D(9, "Snow Day on the Back Roads", 1, "ohio", "snow", 220, "No school! Sleds, cocoa and very slippery roads. Slow in, slow out, and wave at the snowman.",
      [[0, "felix", "home", "falls"], [0, "oliver", "home", "library"], [35, "kids", "elem", "falls"], [60, "eli", "home", "coffee"], [80, "item:grocery", "market", "home"], [105, "karah", "home", "mill"], [135, "rick", "garage", "home"], [160, "felix", "falls", "home"], [180, "dog", "groomer", "home"]], { traffic: 0.5 }),
    D(10, "Rick's Big Meeting", 1, "ohio", "morning", 230, "Rick has a huge meeting in Xenia. He has his tie. He does not have his lunch, his coffee, or his papers.",
      [[0, "rick", "home", "office"], [0, "karah", "home", "high"], [0, "eli", "home", "high"], [50, "item:lunch", "home", "office"], [70, "felix", "home", "elem"], [70, "oliver", "home", "elem"], [110, "item:coffee", "coffee", "office"], [140, "rick", "office", "courthouse"], [160, "item:books", "home", "courthouse"]]),
    D(11, "Xenia Dentist Dash", 2, "ohio", "morning", 240, "Two checkups in Xenia, right after school, at the very same time. The bike trail goes straight there.",
      [[0, "felix", "elem", "dentist"], [0, "oliver", "elem", "dentist"], [40, "eli", "high", "doctor"], [70, "karah", "high", "hub"], [100, "item:grocery", "xgrocery", "home"], [125, "felix", "dentist", "dairy"], [125, "oliver", "dentist", "library"], [165, "grandma", "hub", "home"], [190, "eli", "doctor", "home"]]),
    D(12, "Ice Cream Run to Yellow Springs", 2, "ohio", "sunset", 250, "Giant cones at the dairy farm, with goats and mini golf. The ice cream you bring home melts fast!",
      [[0, "felix", "home", "dairyfarm"], [0, "oliver", "home", "dairyfarm"], [30, "eli", "fields", "dairyfarm"], [60, "karah", "opera", "ysshops"], [90, "rick", "office", "dairyfarm"], [120, "grandma", "church", "dairyfarm"], [150, "item:icecream", "dairyfarm", "mill"], [175, "karah", "ysshops", "dairyfarm"], [200, "item:icecream", "dairyfarm", "home"]]),
    D(13, "The Birthday Cake from Beavercreek", 2, "ohio", "morning", 260, "The cake is tall, the mall lot is huge, the traffic is real, and the party starts soon. Do NOT bump the cake.",
      [[0, "karah", "home", "mall"], [0, "eli", "home", "mall"], [50, "item:cake", "cakeshop", "home"], [70, "item:grocery", "bigbox", "home"], [120, "kids", "elem", "home"], [140, "felix", "karate", "home"], [160, "pizzaguy", "pizza", "home"], [185, "grandma", "hub", "home"], [205, "karah", "mall", "home"]], { traffic: 1.0 }),
    D(14, "CedarFest Parade Detour", 2, "ohio", "morning", 250, "Main Street is closed for the big festival parade. Use the side streets and get everybody to their spots.",
      [[0, "karah", "home", "library"], [0, "felix", "home", "fields"], [30, "eli", "high", "market"], [55, "oliver", "home", "church"], [80, "item:lemonade", "market", "fields"], [105, "grandma", "church", "campus"], [130, "rick", "home", "market"], [155, "kids", "elem", "fields"], [180, "pizzaguy", "market", "church"]], { parade: 1, pre: { pic: "story-03", text: "Uh oh. A marching band, a float and one very large chicken balloon. Main Street is parked solid." } }),
    D(15, "The Recital and the Race at the Same Time", 2, "ohio", "night", 270, "Karah is on stage in Cedarville. Eli is on the starting line in Jamestown. Both start in a few minutes. Mom can do this.",
      [[0, "karah", "ysshops", "opera"], [0, "eli", "hub", "jstadium"], [70, "rick", "office", "opera"], [100, "felix", "karate", "jstadium"], [125, "oliver", "library", "opera"], [150, "grandma", "church", "opera"], [175, "coach", "fields", "jstadium"], [200, "item:cleat", "home", "jstadium"], [220, "dog", "groomer", "home"]], { traffic: 0.9 }),
    D(16, "Moon School", 3, "space", "space", 220, "First day at Moon School. Stay on the glowing star roads: off the road the van just floats along slowly.",
      [[0, "felix", "moonhome", "moonschool"], [0, "oliver", "moonhome", "moonschool"], [30, "alien", "comet", "moonschool"], [60, "eli", "moonhome", "asteroid"], [90, "karah", "moonhome", "diner"], [120, "item:lunch", "moonhome", "moonschool"], [145, "kids", "ring", "moonschool"]], { traffic: 0.5, pre: { pic: "story-05", text: "Three, two, one... the driveway is suddenly very far below. The Mack Attack Taxi is go for launch!" } }),
    D(17, "Asteroid Soccer League", 3, "space", "space", 230, "Felix's new team plays on a floating rock. Zib the alien kid needs a ride too, and he loves a big jump.",
      [[0, "felix", "moonhome", "asteroid"], [0, "alien", "moonschool", "asteroid"], [35, "coach", "comet", "asteroid"], [60, "item:cleat", "moonhome", "asteroid"], [85, "eli", "moonhome", "asteroid"], [110, "rick", "moonhome", "spacemall"], [140, "oliver", "moonschool", "diner"], [165, "karah", "diner", "asteroid"]], { traffic: 0.6 }),
    D(18, "Space Mall Groceries", 3, "space", "space", 240, "The Space Mall sells glowing fruit and very wobbly eggs. Long star roads, fragile cargo.",
      [[0, "item:grocery", "spacemall", "moonhome"], [20, "karah", "moonhome", "spacemall"], [50, "item:eggs", "spacemall", "moonhome"], [75, "felix", "asteroid", "moonhome"], [100, "grandma", "ring", "spacemall"], [130, "item:cake", "spacemall", "diner"], [155, "oliver", "moonschool", "moonhome"], [180, "karah", "spacemall", "moonhome"]], { traffic: 0.7 }),
    D(19, "Black Hole Rush Hour", 3, "space", "space", 250, "The loop around the black hole is bumper to bumper with silly spaceships. Weave through, and do not stare at the swirl.",
      [[0, "rick", "moonhome", "ring"], [0, "eli", "moonhome", "comet"], [45, "alien", "ring", "moonschool"], [70, "karah", "diner", "ring"], [100, "item:pizza", "diner", "ring"], [125, "felix", "comet", "diner"], [150, "oliver", "moonschool", "ring"], [180, "rick", "ring", "moonhome"], [200, "kids", "ring", "comet"]], { traffic: 1.5 }),
    D(20, "The Galaxy-Wide Family Dinner", 3, "space", "space", 270, "Dinner is at six, under the dome on the Moon. The family is scattered across the galaxy. Get everyone to the table.",
      [[0, "felix", "comet", "moonhome"], [0, "karah", "diner", "moonhome"], [40, "eli", "asteroid", "moonhome"], [70, "oliver", "moonschool", "moonhome"], [95, "rick", "ring", "moonhome"], [125, "courtnee", "moongarage", "moonhome"], [140, "item:pot", "moongarage", "moonhome"], [165, "grandma", "spacemall", "moonhome"], [190, "dog", "asteroid", "moonhome"]], { traffic: 1.0, need: ["felix", "karah", "eli", "oliver", "rick", "courtnee"] })
  ];
  // extra story screens (each has its own picture)
  LT.STORY = {
    intro: { pic: "story-01", title: "Monday. 7:42 AM.", text: "The calendar is covered in sticky notes. Track, karate, band, the library, work, dinner, groceries. Everybody has somewhere to be RIGHT NOW. Laurel grabs the keys." },
    garage: { pic: "story-02", title: "Uncle Courtnee's Garage", text: "Out past the corn there is an old red barn with a spaceship stuck in the roof. Uncle Courtnee fixes vans there. Spend your tips on upgrades between days." },
    rockets: { pic: "story-04", title: "One More Upgrade", text: "\"I had some parts left over,\" says Uncle Courtnee, and pulls off the sheet. Rocket boosters. Big ones. Felix has never been so happy." },
    dinner: { pic: "story-06", title: "Six O'Clock Sharp", text: "Everybody made it. The whole family, one long table, Earth in the window and the van parked outside. Pass the rolls." },
    ending: { pic: "ending", title: "Queen of the Carpool", text: "Twenty days, a thousand drop-offs, one rocket van. Nobody was ever (very) late. Thanks for riding in Laurel's Mack Attack Taxi!" }
  };

  // ------------------------------------------------------------------ errand challenges
  // kind: gates, jumps, bowl, deliver, park, fragile, near, drift, coins, notes
  LT.CHALS = [
    { name: "Jump the Creek", kind: "jumps", at: [-186, 50, 0], need: 3, time: 60, air: 0.5, text: "Land 3 jumps over Massie Creek." },
    { name: "Trash Can Bowling", kind: "bowl", at: [-40, -75, 90], need: 10, time: 45, prop: "trashcan", line: [[0, -75], [70, -75]], text: "Knock over 10 trash cans. They pop right back up." },
    { name: "Deliver 10 Pizzas", kind: "deliver", from: "pizza", to: ["church", "library", "elem", "market", "campus", "karate", "coffee", "high", "fields", "dairy"], item: "pizza", time: 200, text: "Ten hot pizzas, one at a time, all over the village." },
    { name: "Park the Giant Van", kind: "park", at: [-20, -168, 0], spots: [[-28, -176, 90], [-6, -190, 0], [20, -176, 90]], time: 60, text: "Stop inside each parking box, nice and straight." },
    { name: "The Wedding Cake", kind: "fragile", from: "cakeshop", to: "church", item: "cake", time: 150, text: "Carry the cake from Beavercreek to the church without one bump." },
    { name: "Bike Trail Dash", kind: "gates", gates: [[0, 150], [-90, 165], [-180, 180], [-260, 197], [-340, 215], [-405, 247], [-470, 280]], time: 38, text: "Race down the bike trail from Cedarville to Xenia." },
    { name: "Close Call Club", kind: "near", at: [-700, 152, 300], need: 8, time: 60, traffic: 2.2, text: "Get 8 close calls in Beavercreek traffic. Close, not touching!" },
    { name: "Drift King of Main Street", kind: "drift", at: [0, 120, 180], need: 12, time: 60, text: "Hold the drift button in the turns. Drift for 12 seconds in all." },
    { name: "Coin Roundup", kind: "coins", at: [-940, -64, 90], need: 15, time: 50, area: [-960, -75, 50, 14], text: "Grab 15 coins in the mall parking lot." },
    { name: "Radio Blast", kind: "notes", at: [0, 60, 180], need: 20, time: 70, text: "Karah wants it LOUD. Collect 20 music notes on the village streets.", rider: "karah" },
    { name: "Hay Bale Bowling", kind: "bowl", at: [240, 97, 270], need: 8, time: 45, prop: "haybale", line: [[160, 91], [220, 95]], text: "Roll through 8 hay bales on the road home." },
    { name: "Gravel Rally", kind: "gates", gates: [[150, 90], [135, 148], [120, 205], [60, 232], [0, 260], [-65, 260], [-130, 260], [-155, 220], [-180, 180]], time: 44, text: "Gravel lanes, a creek jump and the garage road. Go!" },
    { name: "Egg Run", kind: "fragile", from: "market", to: "home", item: "eggs", time: 70, text: "A dozen eggs from the market to Home. Smooth is fast." },
    { name: "Covered Bridge Run", kind: "gates", gates: [[0, -260], [-20, -360], [-30, -440], [-95, -446], [-160, -450], [-300, -440], [-430, -420]], time: 50, text: "Through Clifton, past the mill, through the covered bridge to Yellow Springs." },
    { name: "Paper Route", kind: "bowl", at: [-75, -40, 0], need: 12, time: 60, prop: "mailbox", ring: [[-75, -75], [75, -75], [75, 75], [-75, 75]], text: "Boing 12 mailboxes around the block. (They like it.)" },
    { name: "Snow Slalom", kind: "gates", sky: "snow", gates: [[0, 150], [0, 205], [0, 260], [20, 330], [40, 400], [70, 450], [100, 500]], time: 46, text: "A slippery run south to Jamestown in the snow." },
    { name: "Lemonade Supply", kind: "deliver", from: "market", to: ["fields", "high", "elem", "campus", "library"], item: "lemonade", time: 130, text: "Five lemonade stands are out of lemonade. Help!" },
    { name: "Hay Ramp Hero", kind: "jumps", at: [262, 94, 90], need: 4, time: 70, air: 0.8, text: "Four big jumps off the hay ramps. Felix is counting.", rider: "felix" },
    { name: "Cone Chaos", kind: "bowl", at: [-640, 300, 90], need: 14, time: 40, prop: "cone", grid: [-600, 302, 6, 3, 6], text: "Flatten 14 cones in the grocery lot." },
    { name: "Mill Lights Night Drive", kind: "gates", sky: "night", gates: [[0, -150], [0, -260], [-20, -360], [-30, -440], [-30, -520], [-30, -440], [120, -450], [300, -420]], time: 60, text: "A night drive to see the lights on the Clifton Mill." },
    { name: "Grandma's Sunday Drive", kind: "fragile", from: "church", to: "dairyfarm", rider: "grandma", time: 120, text: "Take Grandma for ice cream. Not one bump, dear." },
    { name: "Star Road Sprint", kind: "gates", world: "space", gates: [[0, -100], [0, -330], [360, -270], [470, -300], [400, 120], [130, 480], [0, 610], [-130, 480], [-420, 140], [-100, 0]], time: 85, text: "A lap of the whole galaxy on the star roads." },
    { name: "Moon Hops", kind: "jumps", world: "space", at: [0, 150, 0], need: 5, time: 60, air: 0.9, text: "Low gravity! Hop button, ramps, anything. 5 long floaty jumps." },
    { name: "Black Hole Close Calls", kind: "near", world: "space", at: [0, 350, 90], need: 10, time: 70, traffic: 2.4, text: "10 close calls with the spaceships around the black hole." }
  ];

  // ------------------------------------------------------------------ Uncle Courtnee's shop
  LT.SHOP = {
    upgrades: [
      { id: "engine", name: "Engine", icon: "gad-engine", text: "Higher top speed.", cost: [60, 140, 260] },
      { id: "tires", name: "Tires", icon: "gad-tire", text: "More grip in turns, rain and snow.", cost: [50, 120, 220] },
      { id: "brakes", name: "Brakes", icon: "gad-brake", text: "Stop quicker at pick-ups.", cost: [40, 90, 180] },
      { id: "turbo", name: "Turbo Boost", icon: "gad-turbo", text: "A stronger boost.", cost: [70, 150, 280] },
      { id: "tank", name: "Bigger Gas Tank", icon: "gad-gas", text: "The boost lasts longer.", cost: [50, 110, 200] }
    ],
    gadgets: [
      { id: "snack", name: "Snack Launcher", icon: "gad-snack", text: "Press the gadget button: granola bars for all. Cheers up every rider.", cost: 120 },
      { id: "gyro", name: "Cup Holder Gyro", icon: "gad-gyro", text: "Rick's coffee never spills again.", cost: 90 },
      { id: "bubble", name: "Bubble Bumper", icon: "gad-bubble", text: "Bumps cost half as much speed and mood.", cost: 150 },
      { id: "horn", name: "Super Horn", icon: "gad-horn", text: "Honk and traffic pulls right over.", cost: 110 },
      { id: "wings", name: "Wings", icon: "gad-wings", text: "Longer, floatier jumps.", cost: 180 },
      { id: "net", name: "Grocery Net", icon: "it-grocery", text: "Fragile cargo is twice as safe.", cost: 130 },
      { id: "hover", name: "Hover Mode", icon: "gad-hover", text: "Float over corn, creeks and grass at full speed.", cost: 300 },
      { id: "rocket", name: "Rocket Booster and Space Seal", icon: "gad-rocket", text: "Uncle Courtnee adds these himself after Day 15. Next stop: the Moon.", cost: 0, story: 1 }
    ],
    paints: [["Taxi Yellow", "#ffc61a"], ["Cherry Red", "#e0342a"], ["Sky Blue", "#3aa0f0"], ["Space Purple", "#8a4ad8"], ["Lime", "#9be02a"], ["Bubblegum", "#ff7ab8"], ["Orange Pop", "#ff8a1a"],
      ["Mint", "#5fd8b0"], ["Snow White", "#f4f4f0"], ["Midnight", "#2a3050"], ["Gold", "#e0b020"], ["Barn Red", "#a8281e"]],
    wheels: [["Plain", "#c9ccd2"], ["Chrome", "#f4f8ff"], ["Gold", "#ffd23a"], ["Red", "#e0342a"], ["Blue", "#3aa0f0"], ["Pink", "#ff7ab8"], ["Lime", "#9be02a"], ["Black", "#2a2a30"]],
    roofs: [["box", "Cargo Box"], ["kayak", "Kayak"], ["duck", "Giant Rubber Duck"], ["antlers", "Antlers"], ["pizza", "Pizza Sign"], ["surf", "Surfboard"], ["dish", "Satellite Dish"], ["tree", "Christmas Tree"]],
    stickers: ["None", "Stick Family", "Flames", "Checkered", "Planet", "Flying Ball", "Heart", "Lightning", "Cool Sun"],
    horns: ["Beep Beep", "Toot Toot", "Big Truck", "Little Tune", "Slide Whistle", "Duck"],
    vehicles: [
      { id: "van", name: "The Family Van", pic: "van-0", model: "van", text: "Seats everybody. Ready for anything.", cost: 0, speed: 1, grip: 1, seats: 6 },
      { id: "pickup", name: "Rick's Pickup", pic: "veh-pickup", model: "pickup", text: "Great off the road. Seats 3.", cost: 250, speed: 1.0, grip: 1.1, off: 1, seats: 3, paint: "#ff7a1a" },
      { id: "wagon", name: "Wood Panel Wagon", pic: "veh-wagon", model: "wagon", text: "Smooth and gentle. Rick and Grandma love it.", cost: 300, speed: 0.96, grip: 1.15, smooth: 1, seats: 5, paint: "#3a8a7a" },
      { id: "icecream", name: "Ice Cream Truck", pic: "veh-icecream", model: "icecream", text: "Slow, but every rider starts out happy.", cost: 400, speed: 0.88, grip: 0.95, happy: 1, seats: 4, paint: "#ffd0e6" },
      { id: "golfcart", name: "Golf Cart", pic: "veh-golfcart", model: "golfcart", text: "Tiny and zippy in turns. Seats 2.", cost: 200, speed: 0.8, grip: 1.4, seats: 2, paint: "#3a8a4a" },
      { id: "cruiser", name: "Junkyard Space Cruiser", pic: "veh-cruiser", model: "cruiser", text: "Uncle Courtnee's own. Hovers. Very fast. Finish all 20 days to borrow it.", cost: 0, speed: 1.15, grip: 1.1, hover: 1, seats: 5, win: 1, paint: "#9aa7b4" }
    ],
    price: { paint: 30, wheel: 25, roof: 40, sticker: 20, horn: 20 }
  };
})();
