/* Atomic Knockout: the other 102 elements. They start locked and are unlocked by playing.
   Stats come from each element's atomic mass, moves come from its real chemistry. */
(function () {
const D = window.PB;
D.ROSTER.forEach((e) => { e.starter = true; });

const NAMES = ('Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminum Silicon Phosphorus Sulfur Chlorine Argon ' +
  'Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton ' +
  'Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon ' +
  'Cesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium ' +
  'Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon ' +
  'Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium ' +
  'Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson').split(' ');
D.NAMES = NAMES;
D.MASS = ('1.008 4.003 6.94 9.012 10.81 12.011 14.007 15.999 18.998 20.180 22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.95 ' +
  '39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.630 74.922 78.971 79.904 83.798 ' +
  '85.468 87.62 88.906 91.224 92.906 95.95 (98) 101.07 102.91 106.42 107.87 112.41 114.82 118.71 121.76 127.60 126.90 131.29 ' +
  '132.91 137.33 138.91 140.12 140.91 144.24 (145) 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05 174.97 ' +
  '178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59 204.38 207.2 208.98 (209) (210) (222) ' +
  '(223) (226) (227) 232.04 231.04 238.03 (237) (244) (243) (247) (247) (251) (252) (257) (258) (259) (266) ' +
  '(267) (268) (269) (270) (277) (278) (281) (282) (285) (286) (289) (290) (293) (294) (294)').split(' ');

/* move templates (same numbers as the starting 16 use) */
const T = {
  shot:   { type: 'proj', speed: .36, r: .24, dmg: 6, kb: 3, kg: .6, ang: 25, life: 55, cd: 30 },
  heavy:  { type: 'proj', speed: .28, r: .32, dmg: 9, kb: 4, kg: .8, ang: 30, life: 50, cd: 45, shape: 'cube' },
  rod:    { type: 'proj', speed: .38, r: .2, dmg: 7, kb: 3, kg: .6, ang: 15, life: 50, cd: 30, shape: 'rod' },
  bolt:   { type: 'proj', speed: .5, r: .25, dmg: 5, kb: 2, kg: .4, ang: 18, life: 45, effect: 'stun', cd: 45, shape: 'bolt' },
  beam:   { type: 'proj', speed: .75, r: .22, dmg: 5, kb: 2.5, kg: .5, ang: 10, life: 40, pierce: true, cd: 45, shape: 'beam' },
  ring:   { type: 'proj', speed: .26, r: .45, dmg: 6, kb: 3, kg: .6, ang: 35, life: 70, cd: 35, shape: 'ring' },
  wave:   { type: 'proj', speed: .16, r: .55, dmg: 5, kb: 4.5, kg: .7, ang: 35, life: 90, pierce: true, cd: 45, shape: 'ring' },
  coin:   { type: 'proj', speed: .3, arc: .18, grav: .012, r: .3, dmg: 7, kb: 3.5, kg: .7, ang: 40, life: 90, cd: 35, shape: 'coin' },
  lob:    { type: 'proj', speed: .26, arc: .24, grav: .014, r: .32, dmg: 8, kb: 3.5, kg: .7, ang: 45, life: 90, cd: 40 },
  multi:  { type: 'proj', speed: .22, arc: .22, grav: .014, r: .22, dmg: 4, kb: 2.5, kg: .5, ang: 45, life: 90, count: 3, spread: .06, cd: 40, shape: 'cube' },
  spray:  { type: 'proj', speed: .28, r: .3, dmg: 3, kb: 1.5, kg: .3, ang: 25, life: 35, count: 2, spread: .05, effect: 'poison', cd: 35 },
  alpha:  { type: 'proj', speed: .34, r: .3, dmg: 7, kb: 3, kg: .6, ang: 30, life: 60, effect: 'poison', cd: 40 },
  ice:    { type: 'proj', speed: .3, r: .3, dmg: 4, kb: 1, kg: .2, ang: 20, life: 28, count: 3, spread: .08, effect: 'freeze', cd: 70 },
  boom:   { type: 'proj', speed: .38, r: .3, dmg: 6, kb: 3, kg: .6, ang: 35, life: 90, boomerang: true, pierce: true, cd: 60, shape: 'bone' },
  rise:   { type: 'rise', vy: .62, vx: .12, dmg: 6, kb: 3.5, kg: .6, ang: 80, hitFrames: 12 },
  float:  { type: 'float', frames: 70, vy: .16, drift: .13 },
  zip:    { type: 'zip', speed: .55, frames: 16, dmg: 6, kb: 3.5, kg: .6, ang: 70 },
  blink:  { type: 'teleport', dist: 5.5 },
  dash:   { type: 'dash', speed: .45, frames: 13, dmg: 9, kb: 4.2, kg: .85, ang: 32, cd: 40 },
  blast:  { type: 'burst', at: 18, r: 2.4, dmg: 14, kb: 5.5, kg: 1.05, ang: 50, selfDmg: 5, dur: 42, cd: 140 },
  flash:  { type: 'burst', at: 16, r: 2.2, dmg: 5, kb: 2, kg: .3, ang: 70, effect: 'stun', dur: 34, cd: 120 },
  frost:  { type: 'burst', at: 12, r: 1.8, dmg: 6, kb: 2.5, kg: .5, ang: 60, effect: 'freeze', dur: 32, cd: 90 },
  static: { type: 'burst', at: 10, r: 1.9, dmg: 9, kb: 4, kg: .8, ang: 60, effect: 'stun', dur: 34, cd: 90 },
  decay:  { type: 'burst', at: 30, r: 2.5, dmg: 14, kb: 5.5, kg: 1.05, ang: 50, selfDmg: 4, effect: 'poison', dur: 48, cd: 160 },
  melt:   { type: 'burst', at: 56, r: 3.3, dmg: 21, kb: 7, kg: 1.2, ang: 50, selfDmg: 8, dur: 76, charge: true, cd: 240 },
  armor:  { type: 'armor', frames: 54, hitAt: 44, r: 1.5, dmg: 13, kb: 5.3, kg: 1.0, ang: 40, cd: 60 },
  counter:{ type: 'counter', window: [4, 34], dur: 46, mult: 1.35 },
  mirror: { type: 'reflect', frames: 40 },
  fog:    { type: 'cloud', r: 2.0, life: 300, tick: 22, dmg: 2, effect: 'poison', cd: 240 },
  pound:  { type: 'pound', dmg: 12, kb: 4.6, kg: .9, wave: 8 },
  magnet: { type: 'pull', range: 7, strength: .13, frames: 34, dmg: 9, kb: 4.5, kg: .9, ang: 45, cd: 90 },
  buff:   { type: 'buff', frames: 360, selfDmg: 4, cd: 720 },
  frenzy: { type: 'frenzy', frames: 30, dmg: 2, finDmg: 6, kb: 4.5, kg: 1.0, cd: 40 },
  puddle: { type: 'puddle', w: 1.6, life: 420, cd: 300 }
};

/* up specials when an element does not name its own */
const UP = {
  alkali: 'rise:Fizz Rocket', alkaline: 'rise:Flare Jump', transition: 'rise:Metal Spring', post: 'rise:Pop Up',
  metalloid: 'zip:Circuit Hop', nonmetal: 'rise:Gas Jet', halogen: 'float:Vapor Lift', noble: 'float:Noble Float',
  lanthanide: 'zip:Magnet Zip', actinide: 'rise:Fission Jump', super: 'blink:Quantum Blink'
};
/* default home stage by family */
const HOME = { alkali: 'saltflats', alkaline: 'museum', transition: 'foundry', post: 'lab', metalloid: 'power', nonmetal: 'canopy',
  halogen: 'pool', noble: 'neon', lanthanide: 'lab', actinide: 'reactor', super: 'lab' };

/* sym | nick | look | color | glow/flame color | fact | neutral | up (or '') | down | extra
   looks: soft = soft shiny metal, metal, shiny = mirror metal, rainbow = iridescent metal, liquid,
          solid = dull nonmetal, crystal, gas, glow, hot = radioactive glowing rock, super = lab-made and unstable */
const ROWS = [
  'Be|Featherweight|metal|#c9d1d9|#e9ecef|Light but super stiff. The giant mirrors of the James Webb Space Telescope are made of beryllium coated in gold.|shot:Mirror Shard||armor:Webb Shield',
  'B|Slime Maker|solid|#7a5640|#8ce99a|Borax, a boron compound, is what makes homemade slime stretchy. Boron also makes heat-proof glass for baking dishes and burns with a green flame.|lob:Slime Glob||blast:Green Flare',
  'Mg|Flash Bang|metal|#dee2e6|#ffffff|Burns with a blinding white light, so it is used in fireworks and flares. Every green plant has a magnesium atom at the center of each chlorophyll molecule.|shot:Sparkler||flash:Magnesium Flare',
  'Al|Foil Fighter|shiny|#e9ecef|#d0ebff|The most common metal in Earth\'s crust. Soda cans and kitchen foil are aluminum, and it can be recycled over and over forever.|coin:Soda Can||mirror:Foil Wall',
  'Si|Chip Master|crystal|#7d8fb3|#74c0fc|Sand is mostly silicon and oxygen. Pure silicon crystals are sliced into the chips inside every computer and phone.|bolt:Microchip Zap||static:Circuit Surge',
  'P|Glow Stick|glow|#f4fce3|#82c91e|White phosphorus glows green in the dark when it touches air. Red phosphorus is on the side of matchboxes, and your bones and DNA need phosphorus.|shot:Match Strike||blast:Phosphor Flare',
  'S|Stink Bomb|solid|#ffe066|#fab005|A bright yellow solid found around volcanoes. The rotten-egg smell of stink bombs comes from a sulfur compound.|lob:Volcano Spit||fog:Rotten Egg Cloud',
  'Ar|Bulb Guard|gas|#d0bfff|#9775fa|About 1% of the air is argon. Because it reacts with almost nothing, it fills light bulbs and shields hot metal during welding.|beam:Arc Weld||mirror:Inert Wall',
  'K|Banana Blast|soft|#f1e4ff|#c77dff|Bananas are famous for potassium, which your nerves and muscles need. The pure metal bursts into a lilac flame when it touches water.|lob:Banana Bunch||blast:Lilac Boom|pow:.08',
  'Sc|Bat Builder|metal|#dfe3e8|#ffd43b|Mixed into aluminum, a pinch of scandium makes extra-strong baseball bats and bike frames.|shot:Fastball||pound:Home Run Slam',
  'Ti|Titan|rainbow|#b8bec6|#9775fa|Strong as steel but much lighter, and it never rusts. Titanium is used in airplanes, spacecraft and artificial hips.|heavy:Titan Throw||armor:Titanium Shell',
  'V|Spring Steel|metal|#a5adb8|#63e6be|Vanadium makes steel tough enough for wrenches and springs. Huge vanadium batteries store power from wind farms.|boom:Wrench Toss||pound:Steel Stomp',
  'Cr|Chrome Dome|shiny|#f1f3f5|#ff6b6b|The shiny chrome on bikes and cars. Stainless steel has chromium in it, and rubies are red because of a little chromium.|beam:Ruby Ray||mirror:Chrome Mirror',
  'Mn|Steel Crusher|metal|#b9a7a7|#ff8787|Manganese makes the steel in railroad tracks extra hard to wear down. It is also in most AA batteries.|bolt:Dry Cell||pound:Rail Breaker',
  'Co|Cobalt Blue|metal|#93a9db|#4dabf7|Cobalt is magnetic, and it gives glass and paint a deep "cobalt blue" color. It is also in rechargeable car batteries.|shot:Blue Glass||magnet:Cobalt Magnet',
  'Ni|Coin Flip|metal|#d8d2c4|#ffd43b|A magnetic metal used in stainless steel and coins. Fun fact: a US nickel is actually 75% copper!|coin:Five-Cent Toss||magnet:Nickel Magnet',
  'Zn|Rust Guard|metal|#b9c6d3|#a5d8ff|A coat of zinc keeps steel from rusting. Pennies are mostly zinc inside, and zinc oxide is white sunscreen.|coin:Penny Pitch||armor:Galvanize',
  'Ga|Melty Metal|liquid|#dde3ea|#c5f6fa|Gallium melts at 30 °C (86 °F), so a spoon made of it would melt in your hand or in hot tea!|dash:Melt Rush|zip:Liquid Slide|puddle:Hand Melt',
  'Ge|Signal Booster|crystal|#9aa3ad|#74c0fc|Mendeleev predicted germanium before anyone found it. It was used in the first transistors and helps fiber-optic cables carry light.|bolt:Transistor Zap||static:Signal Surge',
  'As|Poison Pal|solid|#7c838c|#a9e34b|A famous poison from history, but tiny amounts are useful in computer chips and LEDs.|spray:Toxic Dart||fog:Arsenic Fog',
  'Se|Copy Cat|solid|#8b3a3a|#ffa8a8|Selenium conducts electricity better in light, which made the first photocopiers work. Brazil nuts are full of it.|beam:Photo Flash||flash:Flash Copy',
  'Br|Red Tide|liquid|#7a1f10|#ff8a5c|One of only two elements that are liquid at room temperature (mercury is the other). It is red-brown and very smelly.|spray:Bromine Splash||puddle:Red Puddle|metal:0.1',
  'Kr|Flash Hero|glow|#e5dbff|#b197fc|Krypton glows white in camera flashes and airport runway lights. Yes, Superman\'s home planet was named after it!|beam:Flash Beam|blink:Strobe Step|flash:Photo Flash',
  'Rb|Atomic Clock|soft|#f3e5ec|#e64980|Rubidium atoms tick inside atomic clocks, including the ones in GPS satellites. It bursts into flame in water.|bolt:Tick Tock||blast:Rubidium Boom|pow:.1',
  'Sr|Red Rocket|metal|#e3e0da|#ff3b3b|Strontium gives fireworks their bright red color, and it is in glow-in-the-dark toys.|lob:Red Firework||blast:Crimson Burst',
  'Y|Laser Light|metal|#d6dbe0|#ff922b|Yttrium is in many lasers and in the LEDs that light up TV screens. It also helps make superconductors.|beam:YAG Laser||static:Superconductor',
  'Zr|Fake Diamond|metal|#c8ccd2|#e3fafc|Cubic zirconia, a zirconium crystal, sparkles like diamond for a fraction of the price. Zirconium also wraps nuclear fuel rods.|shot:Gem Toss||armor:Cubic Shell',
  'Nb|Super Magnet|metal|#a8b4c4|#748ffc|Niobium wire becomes a superconductor when very cold. It makes the magnets in MRI scanners and particle colliders.|magnet:MRI Pull||armor:Niobium Coil',
  'Mo|Tough Stuff|metal|#a7adb5|#ffa94d|Molybdenum melts at 2,623 °C (4,753 °F) and makes steel tools super strong. Plants need a tiny bit of it to grow.|heavy:Drill Bit||pound:Forge Hammer',
  'Tc|First Artificial|hot|#c2c7cc|#69db7c|The first element ever made by people (1937). Doctors use a radioactive kind of technetium in medical scans.|alpha:Tracer Shot||decay:Tracer Burst',
  'Ru|Hard Drive|metal|#c5cbd3|#63e6be|A super-thin ruthenium layer helps hard drives store more data. It is also in long-lasting electrical contacts.|ring:Disk Spin||counter:Ruthenium Guard',
  'Rh|Rich Reflector|shiny|#e9ecef|#fff3bf|One of the rarest and most expensive metals. It makes mirror finishes and cleans car exhaust in catalytic converters.|coin:Precious Pellet||mirror:Rhodium Mirror',
  'Pd|Clean Air|metal|#d9d6cf|#d3f9d8|Palladium cleans car exhaust, and it can soak up 900 times its own volume of hydrogen gas like a sponge.|ring:Catalyst Ring||counter:Sponge Guard',
  'Ag|Silver Lining|shiny|#f4f6f8|#e7f5ff|Silver conducts electricity better than any other element. It coats mirrors and kills germs.|coin:Silver Dollar||mirror:Silver Mirror',
  'Cd|Toxic Yellow|metal|#b7c4d0|#ffd43b|Cadmium makes bright yellow and orange paints and was used in rechargeable batteries. It is toxic.|alpha:Cadmium Yellow||fog:Cadmium Haze',
  'In|Touch Screen|soft|#d4d9e0|#99e9f2|Indium tin oxide is the clear, conducting layer in touch screens. A bar of indium squeals when you bend it!|wave:Indium Squeal||static:Touch Pulse',
  'Sn|Tin Soldier|metal|#d3d6da|#ffe8cc|Tin coats steel cans and joins wires as solder. Mixed with copper, it makes bronze.|coin:Tin Can||armor:Bronze Age',
  'Sb|Ancient Eyeliner|crystal|#a4abb3|#d0bfff|Ancient Egyptians used an antimony mineral as black eyeliner. Today it keeps fabrics from catching fire.|spray:Kohl Dart||flash:Flame Guard',
  'Te|Sun Catcher|crystal|#b5b9be|#ffd43b|Tellurium is in thin, cheap solar panels. Breathing in a tiny bit makes your breath smell like garlic!|beam:Solar Ray||fog:Garlic Breath',
  'I|Purple Haze|crystal|#3b2c5a|#b197fc|Shiny black-purple crystals that turn straight into violet vapor. Your thyroid needs iodine, so it is added to table salt.|spray:Iodine Drip||fog:Violet Vapor',
  'Xe|Blue Beam|glow|#a5d8ff|#339af0|Xenon makes bright blue-white car headlights, and its ions push spacecraft through space in ion engines.|beam:Ion Beam|zip:Ion Thruster|flash:Headlight Flash',
  'Cs|Time Keeper|soft|#f2d58f|#4dabf7|The official second is defined by cesium atoms: 9,192,631,770 ticks. It melts on a hot day and explodes in water.|bolt:Second Hand||blast:Cesium Kaboom|pow:.12',
  'Ba|Green Glow|metal|#d8dcd3|#69db7c|Barium makes green fireworks. Doctors give patients a barium drink so their stomach shows up on X-rays.|lob:Green Firework||flash:X-Ray Flash',
  'La|Lens Maker|metal|#d5d9dd|#ffc9c9|Lanthanum makes sharp camera lenses and hybrid car batteries. It starts the lanthanide row.|beam:Lens Flare||counter:Focus Guard',
  'Ce|Spark Starter|metal|#d9d4c8|#ffd43b|The flint in a lighter is mostly cerium. Scratch it and it throws sparks!|multi:Flint Sparks||blast:Spark Burst',
  'Pr|Welder\'s Shield|metal|#c7d1c0|#8ce99a|Praseodymium glass protects welders\' eyes, and it makes strong magnets and green glass.|shot:Green Glass||mirror:Goggle Glass',
  'Nd|Magnet Master|metal|#c9cfd6|#748ffc|Neodymium magnets are the strongest permanent magnets. They are in earbuds, speakers and electric motors.|magnet:Supermagnet||pound:Magnet Slam',
  'Pm|Glow Paint|hot|#c4cbc2|#a9e34b|Promethium has no stable form at all. It once lit up glowing watch dials.|alpha:Glow Shot||decay:Glow Burst',
  'Sm|Hot Magnet|metal|#d1d0cb|#ff922b|Samarium-cobalt magnets keep their pull even when very hot, so they are used in jet engines and guitars.|magnet:Hot Magnet||armor:Cobalt Core',
  'Eu|Euro Glow|metal|#dcd9d2|#ff6b6b|Europium makes the red glow in screens. Euro banknotes glow under UV light because of it, which stops fakes.|beam:Banknote Glow||flash:UV Flash',
  'Gd|Cold Magnet|metal|#cfd4d9|#99e9f2|Gadolinium is only magnetic when it is cool (below about 20 °C). Doctors use it to make MRI scans clearer.|magnet:Cold Pull||frost:Chill Field',
  'Tb|Green Screen|metal|#cdd4cb|#69db7c|Terbium makes the green in screens and light bulbs. A terbium alloy changes shape in a magnetic field, which drives some speakers.|beam:Green Ray||static:Speaker Shake',
  'Dy|Hard to Get|metal|#d4d0c9|#ffc078|Its name comes from Greek for "hard to get." Dysprosium keeps the magnets in electric car motors strong.|shot:Rare Find||counter:Hard to Get',
  'Ho|Max Field|metal|#d2d7dc|#e599f7|Holmium has the highest magnetic strength of any element. Surgeons use holmium lasers.|beam:Holmium Laser||static:Field Surge',
  'Er|Pink Fiber|metal|#e2d6da|#f783ac|Erbium turns glass pink and boosts internet signals as they travel through fiber-optic cables.|beam:Fiber Laser|blink:Signal Hop|mirror:Pink Glass',
  'Tm|Rare Ray|metal|#d6dbe0|#a5d8ff|One of the rarest lanthanides. Thulium powers some portable X-ray machines.|beam:X-Ray||flash:X-Ray Flash',
  'Yb|Ytterby Kid|metal|#dcdcd8|#ffe066|Ytterbium makes some of the most precise clocks ever built. It is one of four elements named after the Swedish village of Ytterby!|shot:Clock Tick||buff:Precision',
  'Lu|Last Lanthanide|metal|#d0d4d8|#91a7ff|The densest and hardest lanthanide. Lutetium helps doctors scan for and treat cancer.|heavy:Dense Shot||armor:Lutetium Shell',
  'Hf|Chip Shrinker|metal|#bfc5cc|#74c0fc|Hafnium lets modern computer chips shrink. It also soaks up neutrons in nuclear control rods.|bolt:Gate Zap||armor:Control Rod',
  'Ta|Phone Guts|metal|#a9b2bf|#63e6be|Tantalum capacitors store charge inside phones. The body does not react to it, so it is used in implants.|shot:Capacitor Pop||counter:Tantalum Guard',
  'W|Heavy Hitter|metal|#9ea3a8|#ff922b|Tungsten has the highest melting point of any metal: 3,422 °C (6,192 °F). It was the glowing wire in old light bulbs.|heavy:Filament Fling||armor:Unmeltable|w:.1',
  'Re|Jet Engine|metal|#b5bac0|#ffa94d|Rhenium makes jet engine blades heat-proof. It was the last stable element to be discovered, in 1925.|shot:Turbine Shot||pound:Afterburner Drop',
  'Os|Densest Doc|rainbow|#a9b8d4|#748ffc|The densest element. A can of soda full of osmium would weigh about 8 kg (18 lb). It has a bluish shine.|heavy:Dense Pellet||pound:Osmium Drop|w:.12',
  'Ir|Dino Dust|shiny|#e3e6ea|#ffa94d|A layer of iridium in rocks worldwide came from the asteroid that wiped out the dinosaurs.|lob:Asteroid Fall||pound:Impact Crater',
  'Pt|Platinum Pro|shiny|#eceef0|#e7f5ff|A precious metal for jewelry and catalytic converters. A "platinum record" means an album sold millions.|ring:Platinum Record||counter:Precious Guard',
  'Tl|Poison Pen|metal|#b8bfc6|#a9e34b|Thallium was once used in rat poison and is very toxic. Today it helps doctors check people\'s hearts.|alpha:Thallium Dart||fog:Toxic Mist',
  'Pb|Lead Weight|metal|#7f8794|#91a7ff|Heavy and soft. Lead aprons block X-rays at the dentist. Plumbing is named after it (Latin "plumbum"), but lead pipes are toxic.|heavy:Fishing Sinker||pound:Lead Drop|w:.12',
  'Bi|Rainbow Crystal|rainbow|#d6c7e8|#e599f7|Bismuth grows rainbow-colored staircase crystals. It is also the pink medicine for upset stomachs.|multi:Crystal Shards||armor:Hopper Crystal',
  'Po|Curie\'s Find|hot|#b9c0c7|#4dabf7|Marie Curie discovered polonium and named it after her home country, Poland. It is extremely radioactive.|alpha:Polonium Pellet||decay:Curie Burst',
  'At|Rarest Natural|hot|#4a4458|#e599f7|There is less than one gram of astatine on all of Earth at any moment, because it decays so fast.|alpha:Rare Pellet||decay:Fast Decay',
  'Rn|Basement Ghost|gas|#c3fae8|#20c997|A radioactive gas that seeps from rocks and can build up in basements, so many homes test for it.|alpha:Ghost Pellet||fog:Radon Seep',
  'Fr|Fleeting Fury|soft|#f5e3d0|#ff8787|The most unstable natural element: half of it is gone in 22 minutes. Nobody has ever seen a lump of it.|bolt:Fleeting Flash||blast:Francium Fury|pow:.14',
  'Ra|Glowing Danger|hot|#d4dbe4|#74c0fc|Radium glows faintly blue. Marie Curie discovered it, and it once lit up watch dials until people learned how dangerous it is.|alpha:Radium Ray||decay:Radium Burst',
  'Ac|Blue Glow|hot|#c8d0da|#4dabf7|Actinium glows blue in the dark and starts the actinide row. It is used in some cancer treatments.|alpha:Blue Shot||decay:Actinium Burst',
  'Th|Thunder God|hot|#bfc4bb|#ffd43b|Named after Thor, the Norse god of thunder. Thorium might fuel safer nuclear reactors someday.|bolt:Thor Bolt||pound:Hammer Drop',
  'Pa|Rare Link|hot|#c3c7cc|#63e6be|One of the rarest natural elements. Protactinium slowly decays into actinium.|alpha:Link Shot||decay:Decay Chain',
  'Np|Planet Eight|hot|#b7c3d0|#339af0|Named after the planet Neptune, just like uranium is named after Uranus. It was the first element heavier than uranium ever made.|lob:Planet Toss||decay:Neptune Burst',
  'Pu|Space Battery|hot|#a9b0b8|#ff6b6b|Plutonium heat powers spacecraft like Voyager and the Mars rovers for decades. It is named after Pluto.|alpha:Plutonium Pellet||melt:Critical Mass',
  'Am|Smoke Detector|hot|#c9c3bf|#ffd43b|A tiny speck of americium inside most smoke detectors helps them sense smoke.|beam:Alarm Beam||flash:Smoke Alarm',
  'Cm|Curie Power|hot|#c7c9cf|#e599f7|Named after Marie and Pierre Curie. Curium powered science tools on Mars rovers.|alpha:Curie Shot||decay:Rover Burst',
  'Bk|Berkeley Bolt|hot|#c4c9c4|#ffd43b|Named after the city of Berkeley, California, where it was first made in 1949.|bolt:Berkeley Bolt||decay:Lab Burst',
  'Cf|Neutron Gun|hot|#c8ccd4|#91a7ff|Californium shoots out neutrons, which helps start nuclear reactors and find oil and gold underground.|beam:Neutron Beam||decay:Neutron Burst',
  'Es|Einstein|hot|#c9ced6|#74c0fc|Named after Albert Einstein. It was first found in the dust of the first hydrogen bomb test in 1952.|alpha:E = mc² Shot||melt:Relativity',
  'Fm|Fermi Force|hot|#c4cad1|#ffa94d|Named after Enrico Fermi, who built the first nuclear reactor. It was also found in bomb test dust.|alpha:Fermi Shot||decay:Reactor Burst',
  'Md|Table Maker|hot|#c6cbd1|#ffd43b|Named after Dmitri Mendeleev, who made the first periodic table and left gaps for elements no one had found yet.|multi:Table Toss||counter:Predicted',
  'No|Nobel|hot|#cbd0c6|#ffd43b|Named after Alfred Nobel, who started the Nobel Prizes.|coin:Prize Medal||buff:Prize Power',
  'Lr|Cyclotron|hot|#c8ccd2|#74c0fc|Named after Ernest Lawrence, who invented the cyclotron, a machine that speeds up atoms in circles.|ring:Cyclotron Ring||decay:Accelerator',
  'Rf|Nucleus Finder|super|#c7c3d8|#e599f7|Named after Ernest Rutherford, who discovered the atom\'s nucleus by shooting particles at gold foil. Like all elements past 103, it only lasts moments.|alpha:Gold Foil Shot||melt:Half-Life',
  'Db|Lab City|super|#c3c8d6|#74c0fc|Named after Dubna, a Russian city full of physics labs. Scientists make it one atom at a time.|beam:Dubna Beam||decay:Atom Smash',
  'Sg|Element Hunter|super|#c9c4d4|#ffd43b|Named after Glenn Seaborg, who helped discover 10 elements. He was the first person to have an element named after him while still alive.|beam:Seaborg Ray||decay:Discovery',
  'Bh|Shell Shocker|super|#c3cbd6|#63e6be|Named after Niels Bohr, who pictured electrons circling the nucleus in shells, like the orbits on this game\'s fighters.|ring:Electron Shell||static:Quantum Leap',
  'Hs|Super Dense|super|#c6c4d0|#91a7ff|Named after the German state of Hesse. Scientists think it may be even denser than osmium.|heavy:Dense Atom||pound:Hassium Drop',
  'Mt|Fission Finder|super|#d0c6d6|#f783ac|Named after Lise Meitner, who figured out how atoms split in nuclear fission.|alpha:Split Shot||melt:Fission',
  'Ds|City Spark|super|#c4cbd4|#4dabf7|Named after the city of Darmstadt, Germany. Its atoms last only a few seconds.|bolt:Darmstadt Spark||decay:Spark Burst',
  'Rg|X-Ray Vision|super|#d8cfc0|#ffe066|Named after Wilhelm Röntgen, who discovered X-rays in 1895.|beam:X-Ray Vision||flash:Röntgen Flash',
  'Cn|Sun Centered|super|#d6d9de|#ffd43b|Named after Copernicus, who said the planets circle the Sun. It may be a liquid or gas, like mercury above it.|ring:Orbit Ring||decay:Solar Burst',
  'Nh|Rising Sun|super|#d4c9c9|#ff6b6b|The first element discovered in Asia. "Nihon" means Japan, the "land of the rising sun."|beam:Sunrise Ray||decay:Rising Burst',
  'Fl|Volatile|super|#cfd2d6|#ff922b|Named after the Flerov lab in Russia. Some scientists think it acts almost like a gas.|alpha:Volatile Shot||decay:Flerov Burst',
  'Mc|Moscow Flash|super|#cdc6d3|#e599f7|Named after the Moscow region. Each atom falls apart in less than a second.|bolt:Moscow Bolt||decay:Sub-Second',
  'Lv|Livermore|super|#c6ced6|#63e6be|Named after Lawrence Livermore National Laboratory in California.|alpha:Lab Shot||decay:Livermore Burst',
  'Ts|Tennessee Twister|super|#c2d4d2|#20c997|Named after Tennessee, home of the Oak Ridge lab. It is the second-heaviest element ever made.|spray:Twister Spray||fog:Halogen Haze',
  'Og|The Heaviest|super|#d3cbe0|#b197fc|The heaviest element ever made. It is named after Yuri Oganessian, only the second person with an element named after them while alive.|beam:Heavy Beam|blink:Quantum Blink|melt:Superheavy'
];

function cellCol(z) { return D.cellOf(z)[1]; }
function valence(z) {
  if (z === 2) return 2;
  const [row, col] = D.cellOf(z);
  if (row >= 9) return 2;
  if (col <= 2) return col;
  if (col >= 13) return col - 10;
  return 2;
}
function massNum(m) { return parseFloat(String(m).replace(/[()]/g, '')); }
const STARTER = {};
D.ROSTER.forEach((e) => { STARTER[e.sym] = e; });

ROWS.forEach((row) => {
  const [sym, nick, look, color, glow, fact, n, u, d, extra] = row.split('|');
  const z = D.SYMBOLS.indexOf(sym) + 1;
  const cat = D.catOf(z);
  const fam = z >= 104 ? 'super' : cat;
  const mass = D.MASS[z - 1];
  const m = massNum(mass);
  const ex = {};
  (extra || '').split(',').filter(Boolean).forEach((kv) => { const [k, v] = kv.split(':'); ex[k] = parseFloat(v); });
  const gasy = look === 'gas' || look === 'glow';
  // weight grows with atomic mass; gases are floatier
  let w = 0.5 + 0.44 * Math.log10(m) - (gasy ? 0.18 : 0) + (ex.w || 0);
  w = Math.max(0.7, Math.min(1.68, w));
  const k = (w - 0.7) / 0.95;
  const st = {
    w: +w.toFixed(2),
    spd: +(0.19 - k * 0.07 + (cat === 'alkali' ? 0.02 : 0)).toFixed(3),
    air: +(0.14 - k * 0.04).toFixed(3),
    jumps: gasy ? 3 : 2,
    jv: +(0.36 - k * 0.03 - (gasy ? 0.03 : 0)).toFixed(3),
    g: +(0.018 + k * 0.006 - (gasy ? 0.002 : 0)).toFixed(4),
    fall: +(0.32 + k * 0.1 - (gasy ? 0.02 : 0)).toFixed(3),
    pow: +(0.92 + k * 0.36).toFixed(2)
  };
  const mv = (spec, slot) => {
    const [tpl, name] = spec.split(':');
    const o = Object.assign({}, T[tpl], { name, tpl });
    if (o.type === 'proj' || o.type === 'burst' || o.type === 'cloud') o.color = glow;
    if (o.type === 'burst' && slot === 'd' && cat === 'alkali') { o.dmg += Math.round((ex.pow || 0) * 40); o.r += (ex.pow || 0) * 3; }
    return o;
  };
  const el = {
    z, sym, name: NAMES[z - 1], nick, mass, val: valence(z), color, cat, fact,
    stats: st,
    sp: { n: mv(n, 'n'), u: mv(u || UP[fam], 'u'), d: mv(d, 'd') },
    sty: { look, color, glow, metal: ex.metal },
    home: HOME[fam]
  };
  D.ROSTER.push(el);
});
D.ROSTER.sort((a, b) => a.z - b.z);

/* ULTIMATES: one for every element, fired when the power meter is full.
   Each one is an OPENER (how it reaches you) + a FINISHER (the knockout blow) + a SHAPE (what flies at you).
   No two elements share the same opener + finisher, so every ultimate plays differently.
   'sym|name|opener|finisher|shape' */
D.ULT_OPEN = {
  rain: 'rains SHAPEs from the sky', fan: 'blasts rings of SHAPEs outward', spiral: 'spins out a spiral of SHAPEs',
  homing: 'fires SHAPEs that chase every opponent', orbit: 'circles with SHAPEs, then fires them', rush: 'charges back and forth across the stage',
  blink: 'teleports to each opponent', pull: 'drags everyone in like a magnet', wave: 'sends a wall rushing across the stage',
  sweep: 'sweeps a laser across the sky', bolts: 'zaps everyone with lightning', geyser: 'erupts geysers under everyone',
  cloud: 'fills the stage with a poison cloud', freeze: 'freezes everyone solid', bounce: 'bounces SHAPEs along the floor',
  cyclone: 'spins into a tornado', barrage: 'lobs exploding SHAPEs', grow: 'grows giant and stomps'
};
D.ULT_FIN = {
  nova: 'a giant explosion', pillar: 'pillars of light that launch upward', meteor: 'one giant falling SHAPE', cannon: 'a huge beam cannon',
  implode: 'a black hole', quake: 'an earthquake', dive: 'a diving slam from the sky', roller: 'a giant rolling SHAPE',
  thunder: 'one giant thunderbolt', shatter: 'a crystal prison that shatters', shock: 'a shockwave ring across the stage',
  uppercut: 'a rising uppercut', tidal: 'a tidal wave', overload: 'a charged-up meltdown blast'
};
const ULT_ROWS = [
'H|Fusion Star|spiral|nova|star', 'He|Liquid Helium|freeze|shatter|bubble', 'Li|Megawatt Storm|bolts|thunder|battery', 'Be|Beryl Gem Barrage|barrage|shock|crystal',
'B|Slime Avalanche|bounce|roller|drop', 'C|Diamond Drill|rush|shatter|crystal', 'N|Absolute Zero|freeze|quake|flake', 'O|Oxygen Firestorm|rain|nova|flame',
'F|Fluoro Frenzy|blink|uppercut|shard', 'Ne|Neon Mega Sign|sweep|cannon|bulb', 'Na|Sodium Splashdown|geyser|tidal|drop', 'Mg|Magnesium Supernova|fan|nova|flame',
'Al|Soda Can Avalanche|barrage|meteor|can', 'Si|Silicon Valley Storm|homing|thunder|cube', 'P|White Phosphorus Flare|spiral|pillar|flame', 'S|Volcano Stink Storm|cloud|meteor|rock',
'Cl|Chlorine Gas Attack|cloud|implode|bubble', 'Ar|Argon Arc Beam|bolts|cannon|bulb', 'K|Banana Tsunami|wave|roller|banana', 'Ca|Fossil Stampede|rush|quake|bone',
'Sc|Scandium Space Shuttle|orbit|dive|star', 'Ti|Titanium Rocket Rush|rush|dive|bar', 'V|Vanadium Steel Spinner|cyclone|shock|gear', 'Cr|Chrome Laser Show|sweep|thunder|ring',
'Mn|Manganese Battery Blast|barrage|nova|battery', 'Fe|Iron Core|pull|quake|magnet', 'Co|Cobalt Magnetar|pull|implode|ring', 'Ni|Nickel Coin Magnet|pull|meteor|coin',
'Cu|Lightning Grid|bolts|shock|bolt', 'Zn|Galvanized Rush|rush|nova|cube', 'Ga|Gallium Melt Flood|bounce|tidal|drop', 'Ge|Germanium Circuit Surge|homing|shock|atom',
'As|Arsenic Fog|cloud|shock|drop', 'Se|Selenium Solar Flare|sweep|nova|orb', 'Br|Bromine Red Tide|wave|tidal|drop', 'Kr|Krypton Flash Beam|blink|cannon|bulb',
'Rb|Rubidium Splash Bomb|barrage|tidal|drop', 'Sr|Red Firework Finale|fan|pillar|star', 'Y|Yttrium Laser Light|sweep|pillar|crystal', 'Zr|Zirconium Fake Diamond|homing|shatter|crystal',
'Nb|Niobium Hyperloop|rush|uppercut|ring', 'Mo|Molybdenum Drill|cyclone|dive|gear', 'Tc|Technetium Scanner|blink|overload|atom', 'Ru|Ruthenium Hard Drive|orbit|cannon|cube',
'Rh|Rhodium Mirror Shine|orbit|shatter|bar', 'Pd|Palladium Catalyst|spiral|roller|coin', 'Ag|Silver Dollar Shower|rain|meteor|coin', 'Cd|Cadmium Paint Splat|barrage|roller|orb',
'In|Indium Touchscreen Tap|blink|shock|cube', 'Sn|Tin Soldier March|bounce|quake|bar', 'Sb|Antimony Fire Wall|wave|nova|rock', 'Te|Tellurium Solar Panel|sweep|overload|cube',
'I|Purple Haze|cloud|thunder|bubble', 'Xe|Xenon Ion Cannon|pull|cannon|bulb', 'Cs|Cesium Kaboom|geyser|nova|drop', 'Ba|Green Firework Finale|fan|thunder|star',
'La|Lanthanum Lens Flare|sweep|uppercut|ring', 'Ce|Cerium Spark Shower|fan|shock|flame', 'Pr|Praseodymium Green Glass|homing|pillar|crystal', 'Nd|Supermagnet Storm|pull|thunder|magnet',
'Pm|Promethium Glow Watch|spiral|overload|atom', 'Sm|Samarium Speaker Blast|fan|cannon|ring', 'Eu|Europium Banknote Glow|rain|pillar|star', 'Gd|Gadolinium Cold Snap|freeze|thunder|flake',
'Tb|Terbium Green Glow|spiral|shatter|crystal', 'Dy|Dysprosium Turbine|cyclone|thunder|gear', 'Ho|Holmium Super Magnet|pull|shock|magnet', 'Er|Fiber Optic Laser|sweep|implode|ring',
'Tm|Thulium Laser Scalpel|blink|pillar|shard', 'Yb|Ytterbium Atomic Clock|orbit|thunder|gear', 'Lu|Lutetium Last Lantern|spiral|cannon|bulb', 'Hf|Hafnium Control Rod|geyser|cannon|bar',
'Ta|Tantalum Phone Power|homing|nova|battery', 'W|Tungsten Crusher|grow|quake|rock', 'Re|Rhenium Jet Engine|rush|cannon|flame', 'Os|Osmium Heavyweight|grow|meteor|rock',
'Ir|Dinosaur Extinction|geyser|meteor|rock', 'Pt|Platinum Hits|spiral|uppercut|ring', 'Au|Gold Rush|rain|roller|coin', 'Hg|Quicksilver Flood|wave|shatter|drop',
'Tl|Thallium Poison Pen|cloud|uppercut|drop', 'Pb|Lead Avalanche|grow|roller|bar', 'Bi|Rainbow Crystal Rush|rush|pillar|crystal', 'Po|Polonium Meltdown|pull|overload|atom',
'At|Astatine Vanishing Act|blink|implode|shard', 'Rn|Radon Basement Fog|cloud|nova|atom', 'Fr|Francium Flood|wave|overload|drop', 'Ra|Radium Glow Paint|homing|overload|star',
'Ac|Actinium Blue Glow|geyser|shatter|orb', 'Th|Thorium Lantern|grow|nova|flame', 'Pa|Protactinium Decay Chain|bounce|overload|atom', 'U|Chain Reaction|fan|overload|atom',
'Np|Neptunium Ice Giant|freeze|meteor|orb', 'Pu|Critical Mass|pull|nova|atom', 'Am|Smoke Alarm Siren|bolts|pillar|bulb', 'Cm|Curium Mars Rover|bounce|cannon|gear',
'Bk|Berkeley Lab Blast|orbit|nova|atom', 'Cf|Californium Neutron Burst|fan|implode|atom', 'Es|E = mc\u00b2|orbit|overload|star', 'Fm|Fermium Fast Neutrons|homing|implode|atom',
'Md|Periodic Table Slam|grow|dive|cube', 'No|Nobel Prize Medal|rain|shock|coin', 'Lr|Lawrencium Cyclotron|cyclone|implode|ring', 'Rf|Rutherford Gold Foil|barrage|implode|coin',
'Db|Dubnium Doom Drop|blink|meteor|cube', 'Sg|Seaborgium Element Hunt|homing|dive|atom', 'Bh|Bohrium Quantum Leap|blink|dive|orb', 'Hs|Hassium Heavy Hammer|grow|uppercut|rock',
'Mt|Meitnerium Fission Split|orbit|implode|atom', 'Ds|Darmstadtium Cosmic Crush|cyclone|meteor|rock', 'Rg|Roentgenium X-Ray Vision|sweep|dive|bulb', 'Cn|Copernicium Solar System|orbit|meteor|orb',
'Nh|Nihonium Rising Sun|geyser|pillar|star', 'Fl|Flerovium Island Hop|bounce|shock|orb', 'Mc|Moscovium Comet Rush|rush|implode|star', 'Lv|Livermorium Laser Fusion|bolts|nova|orb',
'Ts|Tennessine Twister|cyclone|uppercut|flame', 'Og|Oganesson Black Hole|spiral|implode|orb'
];
const ULT_COLOR = {
  H: '#ffd43b', He: '#99e9f2', Li: '#fff36b', C: '#66d9e8', N: '#74c0fc', O: '#ff6b35', F: '#94d82d', Ne: '#ff3d1f', Na: '#4dabf7', Cl: '#a9e34b',
  Ca: '#ffd8a8', Fe: '#ff6b6b', Cu: '#4dabf7', Au: '#ffd43b', Hg: '#ced4da', U: '#2ee86b', K: '#ffe066', Ag: '#e9ecef', Sr: '#ff4d4d', Ba: '#69db7c', Br: '#e03131'
};
const SHAPE_WORD = { star: 'stars', bubble: 'bubbles', battery: 'batteries', crystal: 'crystals', drop: 'droplets', flake: 'snowflakes', flame: 'fireballs', shard: 'shards',
  bulb: 'light bulbs', cube: 'chips', rock: 'rocks', banana: 'bananas', bone: 'bones', bar: 'bars', gear: 'gears', ring: 'rings', magnet: 'magnets', coin: 'coins',
  bolt: 'sparks', atom: 'atoms', orb: 'orbs', can: 'soda cans' };
D.ULT_SHAPES = SHAPE_WORD;
const SHAPE_ONE = { flake: 'snowflake', drop: 'droplet', flame: 'fireball', bulb: 'light bulb', cube: 'chip', bolt: 'spark', can: 'soda can' };
const seen = {};
ULT_ROWS.forEach((row) => {
  const [sym, name, op, fin, shape] = row.split('|');
  const e = D.ROSTER.find((x) => x.sym === sym);
  if (!e) return;
  if (seen[op + fin]) console.warn('ultimate repeated', sym, seen[op + fin]);
  seen[op + fin] = sym;
  const w = SHAPE_WORD[shape];
  const one = SHAPE_ONE[shape] || shape;
  const desc = D.ULT_OPEN[op].replace('SHAPEs', w) + ', then ' + D.ULT_FIN[fin].replace('SHAPE', one);
  e.ult = { name: JSON.parse('"' + name + '"'), op, fin, shape, color: ULT_COLOR[sym] || e.sty.glow, desc };
});
})();
