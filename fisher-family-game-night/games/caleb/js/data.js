// Caleb's Power Quest - game data: level pieces, levels, powers, upgrades, gear, bosses, story.
// Levels are built from hand-drawn pieces ("chunks"). Each chunk is a list of rows, bottom aligned
// (the last two rows are the ground). Every chunk starts and ends on ground at the same height.
//   #  ground / wall          =  thin platform (jump up through it, Down+Jump drops)
//   B  crate (attacks break)  W  cracked wall (Mega Mode, dive punch or a strong Blur Dash breaks it)
//   ^  hazard (spikes, lava, sparks)      o  Power Star      *  Hero Badge spot      C  chest spot
//   F  checkpoint flag        S  spring    ?  surprise crate  H  heart               P  power orb spot
//   1 2 3  the world's three enemies      M  platform moving side to side           V  platform moving up and down
//   G  grapple ring           >  speed booster                O  loop-the-loop
'use strict';

const CHUNKS = {
/* ------------------------------ WORLD 1: GREEN HILL FARM ------------------------------ */
f_start: [
"                o o o             ",
"                                  ",
"       o o o    =====       1     ",
"##################################",
"##################################"],
f_steps: [
"                     o o              ",
"                    #####     *       ",
"            o o     #####    ===      ",
"           ####     #####             ",
"     1     ####   1 #####         1   ",
"######################################",
"######################################"],
f_gaps: [
"             o       o o               ",
"       o o       o          o o o      ",
"                ===                    ",
"    1                  2          1    ",
"########   ####     ######   ##########",
"########   ####     ######   ##########"],
f_barn: [
"             o o o o                   ",
"           ===========        C        ",
"                             ===       ",
"       ?   ?   ?   ?                   ",
"                         ##            ",
"    1     BB     1   BB  ##    1       ",
"#######################################",
"#######################################"],
f_loop: [
"                             o o o         ",
"                            =======        ",
"                                           ",
"                                           ",
"    o o o                                  ",
"                                           ",
"   >             O            S        1   ",
"###########################################",
"###########################################"],
f_spring: [
"                         *            ",
"                       =====          ",
"             o o                      ",
"            =====                     ",
"     o                                ",
"                  2                   ",
"     S       1          S       1     ",
"######################################",
"######################################"],
f_hay: [
"          o   o   o   o   o            ",
"                                       ",
"     ?        ?        ?      ##       ",
"                              ##       ",
"                         3    ##    3  ",
"#######################################",
"#######################################"],
f_bridge: [
"            o o o       o o o            ",
"                                         ",
"       o          ===           o        ",
"           M              M              ",
"   1                                 1   ",
"#######   ===   ===   ===   ===   #######",
"#######                           #######"],
f_silo: [
"                 o                   ",
"         *      ###                  ",
"        ###     ###    o o           ",
"        ###     ###   ####           ",
"        ###  2  ###   ####           ",
"        ###     ###   ####    3      ",
"   1    W##     ###   ####           ",
"   o    W        H    ####      1    ",
"#####################################",
"#####################################"],
f_orb: [
"            o o o            ",
"                             ",
"           =======           ",
"                             ",
"     o        P        o     ",
"#############################",
"#############################"],
f_long: [
"                   o o o                        ",
"        o o       =======        o o            ",
"       =====                    =====      C    ",
"                     2                    ###   ",
"   1         1    ?  ?  ?     1        B  ###   ",
"###############   #########   ##################",
"###############   #########   ##################"],

/* ------------------------------ WORLD 2: NEON CITY ------------------------------ */
c_roofs: [
"                o o               o o         ",
"       o o     ######                         ",
"      ######   ######            ######       ",
"      ######   ######    o o     ######       ",
"   1  ######   ######   ######   ######   1   ",
"####  ######   ######   ######   ######   ####",
"####  ######   ######   ######   ######   ####"],
c_train: [
"         o o o         o o o         o o o        ",
"                                                  ",
"                 2                 2              ",
"                                                  ",
"   1      M        M        M        M        1   ",
"#####                 ======                 #####",
"#####                 ######                 #####"],
c_bill: [
"                  *                    ",
"                =====      o o         ",
"        o o               =====        ",
"       =====       2                   ",
"                =====          o o     ",
"  o o                         =====    ",
" =====     1          1                ",
"#######################################",
"#######################################"],
c_vent: [
"                              o o o        ",
"                             =======       ",
"            o o                            ",
"           =====                    C      ",
"                         2         ===     ",
"                                           ",
"   >     S        1         S          1   ",
"###########################################",
"###########################################"],
c_spikes: [
"        o o         o o         o o        ",
"                                           ",
"       ====        ====        ====        ",
"                                           ",
"   1                                   3   ",
"#####^^^^^^^^####^^^^^^^^####^^^^^^^^######",
"###########################################"],
c_crates: [
"               o o o                    ",
"                                        ",
"        ?             ?        *        ",
"                    BB        WWW       ",
"       BB     1     BB        W W    1  ",
"   3   BB    BBB    BB   3    W?W       ",
"########################################",
"########################################"],
c_tower: [
"               o o                    ",
"              ####           C        ",
"              ####    o     ###       ",
"        o     ####   ###    ###       ",
"       ###    ####   ###    ###       ",
"       ###    ####   ###    ###       ",
"   1   ###    ####   ###    ###   1   ",
"######################################",
"######################################"],
c_loop: [
"                                         ",
"                                o o o    ",
"                               =======   ",
"   o o o                                 ",
"                                         ",
"  >            O           2         3   ",
"#########################################",
"#########################################"],
c_alley: [
"           o o o o o                      ",
"                                   o o    ",
"       ############               ####    ",
"       ############               ####    ",
"   1   o o o o o o        3       ####  1 ",
"##########################################",
"##########################################"],
c_orb: [
"            o o o            ",
"          =========          ",
"                             ",
"     2        P        2     ",
"#############################",
"#############################"],
c_drop: [
"      o o                      *             ",
"               o o            ===            ",
"     ######                                  ",
"     ######   ######   o o                   ",
"  1  ######   ######  ######    2      1     ",
"###  ######   ######  ######   ====   #######",
"###  ######   ######  ######          #######"],

/* ------------------------------ WORLD 3: SKY DOJO ------------------------------ */
s_isles: [
"                o o                               ",
"       o o     #####             o o              ",
"      ######   #####      o o   #####             ",
"   1  ######        ==   #####  #####        1    ",
"####  ######             #####  #####  ==  #######",
"####                                       #######"],
s_clouds: [
"                             *              ",
"                           =====            ",
"                   o o                      ",
"                  =====                     ",
"          o o                     o o       ",
"         =====                   =====      ",
"   1                                     1  ",
"#####   ===  ====   ====   ====   ===  #####",
"#####                                  #####"],
s_temple: [
"            o o o o o o o             ",
"          ===============             ",
"          #             #             ",
"          #    ?   ?    #        C    ",
"                                ###   ",
"    1                         B ###   ",
"######################################",
"######################################"],
s_movers: [
"         o o             o o             o o      ",
"                                                  ",
"                 2               2                ",
"          V               V               V       ",
"   1                                          1   ",
"#####   ===  ====   ===  ====   ===  =====   #####",
"#####                                        #####"],
s_grapple: [
"            G           G           G           ",
"                                                ",
"          o   o       o   o       o   o         ",
"            o           o           o           ",
"                                                ",
"   1                                            ",
"######   ====   ====   ====   ====   ===  ######",
"######                                    ######"],
s_springs: [
"                      o o o                 ",
"                     =======       *        ",
"         o o                     =====      ",
"        =====                               ",
"                 2                          ",
"   1      S          S             S    1   ",
"#####   #####   #########   #########  #####",
"#####   #####   #########   #########  #####"],
s_spikes: [
"        o o o       o o    o o            ",
"                                          ",
"      =======     ====== ======           ",
"                2                         ",
"   1                                  1   ",
"#######^^^^^^^####^^^^^^^^^^^^^####^^^####",
"##########################################"],
s_stairs: [
"                         o o               ",
"                  o o   #####              ",
"           o o   #####  #####         C    ",
"    o o   #####  #####  #####        ###   ",
"   #####  #####  #####  #####   1    ###   ",
"   #####  #####  #####  #####        ###   ",
"########  #####  #####  ###################",
"########                ###################"],
s_orb: [
"            o o o            ",
"          =========          ",
"                             ",
"     2        P        2     ",
"#############################",
"#############################"],
s_gusts: [
"         o o o               o o o            ",
"        =======             =======           ",
"                                        H     ",
"                 3                     ===    ",
"   1      S                   S               ",
"######  #####     ####  ==  #####     ########",
"######            ####                ########"],

/* ------------------------------ WORLD 4: LAVA FORTRESS ------------------------------ */
l_hall: [
"         o o          oHo          o o        ",
"                                              ",
"   1          1             3            1    ",
"########^^^#######^^^^########^^^^^###########",
"##############################################"],
l_chain: [
"           G            G            G          ",
"                                                ",
"         o   o        o   o        o   o        ",
"           o            o            o          ",
"                                                ",
"   1     ===    ===    ===   ===    ===     1   ",
"######                                    ######",
"######^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^######"],
l_rise: [
"                               o o          ",
"                     o o      ######    C   ",
"           o o      ######    ######   ###  ",
"          ######    ######    ######   ###  ",
"   1      ######    ######    ######   ###  ",
"#######^2^######^2^^######^2^^##############",
"############################################"],
l_crush: [
"               o o o                    ",
"                            *           ",
"         ?           ?     WWW          ",
"      BB        BB         W W          ",
"   1  BB    3   BB    1    W?W     1    ",
"########################################",
"########################################"],
l_movers: [
"         o o o          o o o          o o o       ",
"                                                   ",
"                  2                 2              ",
"                                                   ",
"   1       M        M        M        M        1   ",
"######                                       ######",
"######^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^######"],
l_tower: [
"                    *                 ",
"              o    ###                ",
"        o    ###   ###   o            ",
"       ###   ###   ###  ###           ",
"       ###   ###   ###  ###           ",
"   1   ###   ###   ###  ###    3      ",
"#######^^^###^^^###^^^##^^^###########",
"######################################"],
l_slide: [
"           o o o o                       ",
"                                  H      ",
"       ############              ===     ",
"       ############                      ",
"   1   o o o o o o        1           1  ",
"#########################################",
"#########################################"],
l_gauntlet: [
"       o o       oHo       o o         ",
"      ====      ====      ====         ",
"                                       ",
"   1        3         3          1     ",
"#####^^^^^^####^^^^^^####^^^^^^########",
"#######################################"],
l_orb: [
"            o o o            ",
"          =========          ",
"                             ",
"     1        P        1     ",
"#############################",
"#############################"],
l_spring: [
"                      o o o                    ",
"                     =======            C      ",
"        o o                            ===     ",
"       =====                  2                ",
"                                               ",
"   1     S         1    S          S       1   ",
"#######################^^^^####^^^^############",
"###############################################"],

/* ------------------------------ WORLD 5: STAR STATION ------------------------------ */
p_pads: [
"           o o o           o o o           o o        ",
"                                                      ",
"                   2                 2                ",
"   1      ======   ===    ======   ===    ======   1  ",
"#####                                            #####",
"#####                                            #####"],
p_zap: [
"        o o o          o o o          o o o       ",
"                                                  ",
"       =======        =======        =======      ",
"                 2                 2              ",
"   1                                          3   ",
"######^^^^^^^^^^####^^^^^^^^^^^####^^^^^^^^^######",
"##################################################"],
p_movers: [
"          o o               o o               o o       ",
"                                                        ",
"                  2                   2                 ",
"         V        M        V        M        V          ",
"   1                                                 1  ",
"#####                                              #####",
"#####                                              #####"],
p_shaft: [
"                        *                  ",
"                 o o   ###                 ",
"                ####   ###   o o           ",
"         o o    ####   ###  ####     C     ",
"        ####    ####   ###  ####    ###    ",
"        ####    ####   ###  ####    ###    ",
"   1    ####    ####   ###  ####    ###  3 ",
"###########################################",
"###########################################"],
p_grapple: [
"             G             G             G           ",
"                                                     ",
"           o   o         o   o         o   o         ",
"             o             o             o           ",
"                                                     ",
"   1     ===   ===   ===    ===    ===   ===     1   ",
"#####                                          ######",
"#####                                          ######"],
p_crates: [
"                o o o                    ",
"                              *          ",
"        ?             ?      WWW         ",
"      BB      BBB            W W         ",
"   3  BB   1  BBB   BB   3   W?W     1   ",
"#########################################",
"#########################################"],
p_long: [
"            o o o o              o o o o             ",
"                                                     ",
"                  2                         2        ",
"   1                                              3  ",
"######    ======     ======     ======   ==  ########",
"######                                       ########"],
p_spring: [
"                       o o o                   ",
"                      =======           C      ",
"                                       ===     ",
"         o o                   2               ",
"        =====                                  ",
"   1  S           1      S           S     1   ",
"####################^^^^^####^^^^^#############",
"###############################################"],
p_orb: [
"            o o o            ",
"          =========          ",
"                             ",
"     2        P        2     ",
"#############################",
"#############################"],
p_glitch: [
"       o o       o o       o o       o o         ",
"      ====      ====      ====      ====         ",
"                                                 ",
"   3        3         1         3         1      ",
"#####^^^^^^####^^^^^^####^^^^^^####^^^^^^########",
"#################################################"],

/* ------------------------------ CHECKPOINT ------------------------------ */
F: [
"    F    ",
"#########",
"#########"],

/* ------------------------------ BOSS ARENAS ------------------------------ */
a_flat: [
"                          ",
"##########################",
"##########################"],
a_ledges: [
"     ====        ====     ",
"                          ",
"                          ",
"##########################",
"##########################"],
a_three: [
"           ====           ",
"                          ",
"                          ",
"     ====        ====     ",
"                          ",
"                          ",
"##########################",
"##########################"],
a_golem: [
"               ===        ",
"                          ",
"                          ",
"            ===           ",
"                          ",
"                          ",
"         ===              ",
"                          ",
"                          ",
"##########################",
"##########################"],
a_lava: [
"            ===           ",
"                          ",
"                          ",
"    ====          ====    ",
"                          ",
"                          ",
"         ===  ===         ",
"                          ",
"                          ",
"##########################",
"##########################"],
a_room: [
"##########################",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"##########################",
"##########################"],
a_final: [
"##########################",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"                          ",
"     ====        ====     ",
"                          ",
"                          ",
"##########################",
"##########################"]
};

const WORLDS = [
  { id: 'farm',  name: 'Green Hill Farm', bg: 'farm',  sky: ['#3aa0f0', '#bfe8ff'], enemies: ['corn', 'crow', 'hay'],    grav: 1, tint: '#4caf50', hazard: 'spikes' },
  { id: 'city',  name: 'Neon City',       bg: 'city',  sky: ['#3b1a7a', '#e0559a'], enemies: ['robot', 'drone', 'can'],  grav: 1, tint: '#7e57c2', hazard: 'spikes' },
  { id: 'sky',   name: 'Sky Dojo',        bg: 'sky',   sky: ['#4a6fe0', '#ffd9a0'], enemies: ['golem', 'ninja', 'ninja2'], grav: 1, tint: '#f6c445', hazard: 'spikes' },
  { id: 'lava',  name: 'Lava Fortress',   bg: 'lava',  sky: ['#3a0d10', '#e2581c'], enemies: ['armor', 'blob', 'armor2'], grav: 1, tint: '#e2581c', hazard: 'lava' },
  { id: 'space', name: 'Star Station',    bg: 'space', sky: ['#0a0a2a', '#2a1a6a'], enemies: ['glitch', 'jelly', 'glitch2'], grav: 0.62, tint: '#4dd0e1', hazard: 'zap' }
];

// A level: name, chunk list (suffix * = the Hero Badge in that chunk is live, + = its chest is live),
// the boss arena, and the power orb found there (if any). Each level has exactly three badges and one chest.
const LEVELS = [
  { name: 'Cornfield Dash',     orb: 0, arena: 'a_ledges', chunks: ['f_start', 'f_orb', 'f_steps*', 'f_gaps', 'F', 'f_loop', 'f_barn+', 'f_spring*', 'F', 'f_hay', 'f_silo*', 'F'] },
  { name: 'Barnyard Bounce',    orb: 1, arena: 'a_flat',   chunks: ['f_start', 'f_gaps', 'f_orb', 'f_spring*', 'F', 'f_bridge', 'f_long+', 'f_steps*', 'F', 'f_loop', 'f_silo*', 'f_hay', 'F'] },
  { name: 'Windmill Heights',   orb: 2, arena: 'a_ledges', chunks: ['f_start', 'f_bridge', 'f_orb', 'f_silo*', 'F', 'f_hay', 'f_long+', 'f_gaps', 'f_spring*', 'F', 'f_loop', 'f_barn', 'f_steps*', 'f_bridge', 'F'] },
  { name: 'Rooftop Run',        arena: 'a_ledges', chunks: ['c_roofs', 'c_vent+', 'c_bill*', 'F', 'c_crates*', 'c_loop', 'c_spikes', 'F', 'c_tower', 'c_drop*', 'c_alley', 'F'] },
  { name: 'Midnight Express',   orb: 3, arena: 'a_three',  chunks: ['c_alley', 'c_orb', 'c_train', 'c_bill*', 'F', 'c_spikes', 'c_tower+', 'c_crates*', 'F', 'c_loop', 'c_train', 'c_drop*', 'c_roofs', 'F'] },
  { name: 'Billboard Boulevard', arena: 'a_flat',  chunks: ['c_loop', 'c_bill*', 'c_roofs', 'F', 'c_train', 'F', 'c_vent+', 'c_crates*', 'c_spikes', 'F', 'c_drop*', 'c_alley', 'c_tower', 'c_train', 'F'] },
  { name: 'Cloud Steps',        orb: 4, arena: 'a_three',  chunks: ['s_isles', 's_orb', 's_clouds*', 'F', 's_temple+', 's_grapple', 's_springs*', 'F', 's_spikes', 's_movers', 's_clouds', 's_stairs', 'F', 's_gusts', 's_springs', 's_clouds*', 'F'] },
  { name: 'Temple of Winds',    arena: 'a_three',  chunks: ['s_temple', 's_movers', 's_springs*', 'F', 's_gusts', 's_stairs+', 's_spikes', 's_clouds*', 'F', 's_grapple', 's_isles', 's_movers', 's_springs*', 'F'] },
  { name: 'Stairway to the Titan', orb: 5, arena: 'a_golem', chunks: ['s_gusts', 's_orb', 's_stairs+', 's_clouds*', 'F', 's_spikes', 's_grapple', 's_temple', 's_springs*', 'F', 's_movers', 's_isles', 's_clouds*', 's_spikes', 'F'] },
  { name: 'Drawbridge Dash',    arena: 'a_ledges', chunks: ['l_hall', 'l_spring+', 'l_crush*', 'F', 'l_rise', 'l_slide', 'l_tower*', 'F', 'l_chain', 'l_gauntlet', 'l_crush*', 'l_hall', 'F'] },
  { name: 'The Melting Mines',  arena: 'a_lava',   chunks: ['l_slide', 'l_movers', 'l_tower*', 'F', 'l_rise+', 'l_gauntlet', 'l_crush*', 'F', 'l_chain', 'l_spring', 'l_hall', 'l_tower*', 'l_movers', 'F'] },
  { name: 'Hall of Mirrors',    arena: 'a_three',  chunks: ['l_gauntlet', 'l_crush*', 'l_chain', 'F', 'l_spring+', 'l_tower*', 'l_movers', 'F', 'l_slide', 'l_rise', 'l_hall', 'l_crush*', 'l_gauntlet', 'l_chain', 'F'] },
  { name: 'Airlock Alley',      arena: 'a_room',   chunks: ['p_pads', 'p_spring+', 'p_shaft*', 'F', 'p_zap', 'p_crates*', 'p_movers', 'F', 'p_grapple', 'p_long', 'p_shaft*', 'p_glitch', 'F'] },
  { name: 'Reactor Core',       arena: 'a_three',  chunks: ['p_zap', 'p_movers', 'p_crates*', 'F', 'p_shaft+', 'p_long', 'p_glitch', 'p_shaft*', 'F', 'p_grapple', 'p_spring', 'p_pads', 'p_crates*', 'p_zap', 'F'] },
  { name: 'The Glitch Gate',    arena: 'a_final',  chunks: ['p_glitch', 'p_shaft*', 'p_long', 'F', 'p_crates*', 'p_grapple', 'p_zap', 'p_spring+', 'F', 'p_movers', 'p_pads', 'p_glitch', 'p_shaft*', 'p_long', 'p_zap', 'F'] }
];

const POWERS = [
  { id: 'dash',    name: 'Blur Dash',    color: '#3da5ff', how: 'Curl into a ball of blue light and rocket through enemies and crates.',
    ups: ['Dash goes farther', 'Recharges faster', 'Smashes cracked walls', 'Even faster and farther', 'Homing hit: in the air it steers to the nearest enemy'] },
  { id: 'aura',    name: 'Aura Blast',   color: '#ffc928', how: 'Hold the power button to charge up, let go to fire. Longer hold, bigger blast.',
    ups: ['Bigger blast', 'Charges faster', 'Blast goes through enemies', 'Harder hit', 'Splits in three'] },
  { id: 'cape',    name: 'Hero Cape',    color: '#e53935', how: 'Hold the power button in the air to glide. Down + power in the air is a diving power punch.',
    ups: ['Glide falls slower', 'Hover: stay level for a moment', 'Dive punch shockwave', 'Longer hover', 'Super dive: bigger and stronger'] },
  { id: 'flame',   name: 'Flame and Frost', color: '#ff7a1a', how: 'Throw bouncing fireballs. Swap once more for Frost: freeze enemies into blocks to stand on.',
    ups: ['Faster fireballs, more at once', 'Longer freeze', 'Stronger fire', 'Frost shards go through', 'Triple shot'] },
  { id: 'grapple', name: 'Grapple Line', color: '#43c93a', how: 'Near a ring, shoot a line and swing. Anywhere else it yanks enemies and stars to you.',
    ups: ['Longer line', 'Stronger yank', 'Swing launch boost', 'Even longer line', 'Zap line: the yank stuns everything nearby'] },
  { id: 'mega',    name: 'Mega Mode',    color: '#a64dff', how: 'Grow giant for a short time. Nothing can hurt you and walls crumble. Power button punches.',
    ups: ['Lasts longer', 'Recharges faster', 'Landing shockwave', 'Lasts even longer', 'Mega punch fires a shockwave'] }
];
const UP_COST = [30, 60, 100, 150, 220];
const EXTRA_UPS = [
  { id: 'health', name: 'Extra Heart', max: 3, cost: [80, 160, 260], how: 'One more heart each time.' },
  { id: 'jump',   name: 'Jump Height', max: 3, cost: [60, 120, 200], how: 'Jump a little higher each time.' }
];

// 24 pieces of gear. Index = picture number in sprites/gear/.
const GEAR = [
  { slot: 'feet',  name: 'Lightning Sneakers', how: 'Run 15% faster.', m: { speed: 0.15 } },
  { slot: 'feet',  name: 'Spring Boots',       how: 'Jump higher.', m: { jump: 0.12 } },
  { slot: 'feet',  name: 'Rocket Boots',       how: 'A third jump in the air.', m: { jumps: 1 } },
  { slot: 'feet',  name: 'Frost Skates',       how: 'Slide much farther and never slip.', m: { slide: 0.6, grip: 1 } },
  { slot: 'hands', name: 'Power Gloves',       how: 'Every hit does +1.', m: { dmg: 1 } },
  { slot: 'hands', name: 'Magnet Gloves',      how: 'Power Stars fly to you.', m: { magnet: 150 } },
  { slot: 'hands', name: 'Flame Gloves',       how: 'Stomps burn: stomping does +1 and pops out a fireball.', m: { stomp: 1, burn: 1 } },
  { slot: 'hands', name: 'Claw Gloves',        how: 'Cling to walls without sliding down, and wall jump higher.', m: { cling: 1 } },
  { slot: 'head',  name: 'Focus Headband',     how: 'Aura Blast charges much faster.', m: { charge: 0.5 } },
  { slot: 'head',  name: 'Shadow Hood',        how: 'After a hit you stay safe twice as long.', m: { iframes: 1 } },
  { slot: 'head',  name: 'Target Visor',       how: 'Your shots steer toward enemies.', m: { homing: 1 } },
  { slot: 'head',  name: 'Golden Crown',       how: 'Bosses and chests pay 50% more stars.', m: { rich: 0.5 } },
  { slot: 'charm', name: 'Guardian Shield',    how: 'Blocks one hit, then recharges.', m: { shield: 1 } },
  { slot: 'charm', name: 'Lucky Buckeye',      how: 'Some Power Stars count double.', m: { lucky: 0.3 } },
  { slot: 'charm', name: 'Clover Pin',         how: 'Enemies and crates drop more hearts.', m: { hearts: 0.2 } },
  { slot: 'charm', name: 'Star Pendant',       how: 'Beaten enemies drop extra stars.', m: { loot: 2 } },
  { slot: 'charm', name: 'Tiny Hourglass',     how: 'All powers recharge 30% faster.', m: { cool: 0.3 } },
  { slot: 'charm', name: 'Feather',            how: 'Hold jump to fall slowly.', m: { feather: 1 } },
  { slot: 'charm', name: 'Heart Locket',       how: 'One more heart.', m: { hp: 1 } },
  { slot: 'charm', name: 'Lightning Pin',      how: 'Blur Dash hits harder and recharges faster.', m: { dashdmg: 1, dashcool: 0.3 } },
  { slot: 'charm', name: 'Dragon Scale',       how: 'Spikes, lava and sparks bounce you without hurting, now and then.', m: { scale: 1 } },
  { slot: 'charm', name: 'Gear Cog',           how: 'Mega Mode lasts 3 seconds longer.', m: { megatime: 3 } },
  { slot: 'charm', name: 'Moon Stone',         how: 'Floaty jumps: you hang in the air longer.', m: { floaty: 0.18 } },
  { slot: 'charm', name: 'Rainbow Gem',        how: 'Power attacks do +1.', m: { pdmg: 1 } }
];
const SLOTS = ['head', 'hands', 'feet', 'charm'];
// where gear comes from: chest in level i, and the boss of level i
const CHEST_GEAR = [0, 5, 8, 1, 13, 14, 7, 15, 17, 9, 3, 20, 22, 21, 16];
const BOSS_GEAR  = [12, 4, 18, 19, 6, 10, 2, 23, 11, -1, -1, -1, -1, -1, -1];

const BOSSES = [
  { name: 'Scarecrow Sam',        hp: 8,  h: 150, tip: 'Jump the pumpkins. When he spins, hop over him, then bop him while he is dizzy.' },
  { name: 'Big Bertha',           hp: 10, h: 150, tip: 'Jump on her cab. Oil is slippery. Hay bales roll: hop them.' },
  { name: 'King Crow',            hp: 12, h: 140, tip: 'Dodge the eggs. Stomp him when he swoops low or lands.' },
  { name: 'Volt the Speedster',   hp: 14, h: 135, tip: 'A flash on the ground shows where he will dash. Jump it, then hit him.' },
  { name: "Dr. Gadget's Claw Crane", hp: 16, h: 150, tip: 'When the claw slams down the machine dips low: hit it then. Jump the laser spot.' },
  { name: 'Captain Copycat',      hp: 18, h: 145, tip: 'He copies the last power you used. Pick the one that is easiest to dodge!' },
  { name: 'Master Whirl',         hp: 20, h: 135, tip: 'Watch for the puff of cloud. Rings come high and low: jump or slide.' },
  { name: 'Twin Storm Dragons',   hp: 22, h: 200, tip: 'Fire comes low: get up high. Ice comes high: stay low. Hit them after they dive.' },
  { name: 'Titan Golem',          hp: 24, h: 380, tip: 'Hit the glowing crystal: chest, then shoulder, then head. Climb the ledges and his fist.' },
  { name: 'Sir Clank',            hp: 22, h: 150, tip: 'Break his shield first: hit it again and again, or get behind him.' },
  { name: 'Magma Mole',           hp: 24, h: 150, tip: 'The ground shakes where he will pop up. When lava rises, climb!' },
  { name: 'The Shadow Caleb',     hp: 26, h: 120, tip: 'He has all six powers. Watch the orb over his head to see what is coming.' },
  { name: 'Gravity Queen',        hp: 26, h: 150, tip: 'When the room flips you walk on the ceiling. Stay away from the black hole.' },
  { name: 'Mecha Mega-Bot',       hp: 32, h: 260, tip: 'Three stages: fists, missiles, laser. Stomp the glass cockpit or blast the body.' },
  { name: 'Lord Glitch',          hp: 44, h: 190, tip: 'Four phases, and he uses moves from every boss before him. You know them all!' }
];

const HINTS = [
  ['Hold jump for a higher jump. Jump again in the air!', 'Slide into a wall and jump to wall jump.', 'Press Down while running to slide under low gaps.'],
  ['Hero Badges hide up high and behind cracked walls.', 'Hold the power button to charge the Aura Blast.', 'Some walls only break with a power you find later. Come back!'],
  ['With the cape, hold the power button in the air to glide.', 'Down + power in the air is a dive punch. It breaks cracked walls.', 'Spend your stars at Corbin\'s Upgrade Shack.'],
  ['Trains and lifts carry you. Just stand still on them.', 'Tap the orbs at the top to switch powers.', 'Spikes hurt but they do not end the run. Keep going!'],
  ['Swap past Flame to get Frost. Frozen enemies make steps!', 'Fireballs bounce along the ground.', 'Check your gear on the map. Four slots!'],
  ['Captain Copycat copies the last power you used.', 'Speed boosters fling you through loops.', 'Chests hold gear. Look for them off the main path.'],
  ['See a ring in the sky? Use the Grapple Line to swing.', 'Let go of the swing with Jump to fly far.', 'Cloud platforms: jump up through them.'],
  ['Falling off the sky just sends you back to my flag.', 'The dragons trade places. Fire low, ice high.', 'Glide across the big gaps with the cape.'],
  ['Mega Mode smashes cracked walls and whole rows of crates.', 'The Titan only hurts where he glows.', 'Use upgrades! They make the bosses much easier.'],
  ['Lava bounces you up and costs a heart. Hop out fast.', 'Sir Clank hides behind his shield. Break it!', 'Slide under the low castle ceilings.'],
  ['Blobs jump out of the lava. Wait, then run.', 'When the mole floods the room, get to the top ledge.', 'Freeze a blob to make a stepping stone.'],
  ['Shadow Caleb knows your moves. Keep moving!', 'The orb over his head shows his next power.', 'Mega Mode makes you safe for a few seconds.'],
  ['Low gravity up here: jumps go a long way.', 'Sparks on the floor zap. Use the platforms.', 'Upside down? Jump still pushes away from your feet.'],
  ['The Mega-Bot has three stages. The cockpit is its weak spot.', 'Missiles can be knocked out of the air.', 'Stock up at the Shack before the last level.'],
  ['This is it! Lord Glitch is just past here.', 'He uses every old boss trick. You beat them all once.', 'We are all cheering for you!']
];

// Story scenes: [who, face/sprite, text, wide picture]. {N} is the hero's name. Only the opening has wide pictures;
// the face is still there as the fallback if a wide picture cannot load.
const STORY = {
  intro: [
    ['', 'poster', 'It was Fisher Family Game Night. Popcorn, blankets, the whole family on the couch...', 'story/1'],
    ['Lord Glitch', 'boss/15-1', 'BZZZT! I am LORD GLITCH! I am bored of being stuck inside this game. So you can all be stuck in here WITH me!', 'story/2'],
    ['Erica', 'family/erica', 'Hold on to each other! Corbin! Claire! Caleb...', 'story/3'],
    ['{N}', 'face/surprise', 'Whoa. I am... inside the game. And my jacket is glowing!', 'story/4'],
    ['Uncle Courtnee', 'gm/talk', '{N}! It is me, Uncle Courtnee. In here they call me the Game Master. I built this whole game world for our family.', 'story/5'],
    ['Uncle Courtnee', 'gm/wow', 'And Lord Glitch has scrambled every bit of it! I cannot fight him. But I can point the way, and I will keep the boss gear safe for you.', 'story/6'],
    ['Corbin', 'family/corbin', '{N}! Over here! I landed in a shack full of gadgets. Bring me Power Stars and I will upgrade your powers.', 'story/7'],
    ['Claire', 'family/claire', 'And I will wait at the checkpoint flags with hints. Dad and Mom got zapped deeper in. Go get them, {N}!', 'story/8'],
    ['{N}', 'face/battle', 'Fifteen levels. Fifteen bosses. One Power Quest. Let\'s go!', 'story/9']
  ],
  w1: [
    ['{N}', 'face/smile', 'King Crow is down. The farm is safe!'],
    ['Claire', 'family/claire', 'Nice! The next gate goes to a city made of neon. I can hear a train.'],
    ['Corbin', 'family/corbin', 'Come by the Shack first. I have upgrades with your name on them.'],
    ['Uncle Courtnee', 'gm/proud', 'One world un-scrambled! Look for me at the start of every world, {N}. I will be pointing the way.']
  ],
  w2: [
    ['Gideon', 'family/gideon', '{N}! You found me! That copycat had me locked in a billboard.'],
    ['{N}', 'face/smile', 'Dad! Are you OK?'],
    ['Gideon', 'family/gideon', 'Better than OK. That was the best comeback I have seen all season. Mom is still out there. Go get her, champ!']
  ],
  w3: [
    ['{N}', 'face/surprise', 'I just climbed a mountain that was a monster.'],
    ['Claire', 'family/claire', 'You sure did. Bad news: the next world is a castle full of lava. Good news: you have six powers now.'],
    ['Gideon', 'family/gideon', 'Keep your feet moving and your head up!']
  ],
  w4: [
    ['Erica', 'family/erica', '{N}! I knew you would come. That shadow copy of you was no match for the real thing.'],
    ['{N}', 'face/smile', 'Mom! Everybody is safe now. Almost.'],
    ['Erica', 'family/erica', 'Lord Glitch ran up to his space station. Be brave, be smart, and come home for the popcorn.']
  ],
  w5: [
    ['Lord Glitch', 'boss/15-4', 'NOOO! Beaten... by a kid in a blue jacket...'],
    ['{N}', 'face/battle', 'Game over, Glitch. Game night is for playing TOGETHER.'],
    ['', 'player/win-3', 'The screen flashed white. And then: the couch. The blankets. The popcorn, still warm.'],
    ['Gideon', 'family/gideon', 'Did that really just happen?'],
    ['Uncle Courtnee', 'gm/proud', 'You put my whole game world back together, {N}. Best hero a Game Master could ask for.'],
    ['Corbin', 'family/corbin', 'Can we do it AGAIN?'],
    ['', 'player/win-1', 'THE END. You unlocked Boss Rush and Hard Mode. Every level also keeps your best time!']
  ]
};
