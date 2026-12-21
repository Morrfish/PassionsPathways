#!/bin/sh
# Grimvale: rebuilds every hero weapon that comes from a textured model. Usage: sh weapons.sh /folder/with/the/big/glb/files
# Each line: file name, hero id, length in the game, turns, grip point (see build_weapon.py).
D="$1"; B="$(dirname "$0")/build_weapon.py"
w() { f=$(find "$D" -name "*$1*.glb" | head -1); [ -n "$f" ] && blender -b -P "$B" -- "$f" "$2" "$3" "$4" "$5" ${6:+4000 "$6"} 2>&1 | grep -E "WEAPON|Error|Traceback"; }
w Violet_Phantom_Sniper    marlow      1.25 "0,0,-90" ".5,.22,.15"
w Emerald_Pulse_Blaster    vex         .8   "0,0,-90" ".5,.32,.12"
w Twin_Barrel_Blaster      hex9        .7   "0,0,-90" ".5,.42,.1"
w Lily_Blaster             kerplunk    .8   "0,0,-90" ".5,.38,.2"
w Gridiron_Blaster         blitz       .72  "0,0,-90" ".5,.32,.15"
w Skyforge_Blunderbuss     tundra      .8   "0,0,-90" ".5,.4,.15"
w Winged_Celestial_Scepter mend        1.35 "-90,0,0" ".5,.22,.5"
w Spicy_Soup_Ladle         saffron     1.05 "-90,0,0" ".5,.2,.5"
w Jack_o_Reaper            lanternjack 1.8  "-90,0,0" ".75,.18,.5"
w Azurewing_Blade          bulwark     1.5  "-90,0,0" ".5,.14,.5"
w Royal_Bastion_Shield     bulwark     1.35 "0,0,90"  ".5,.5,.5" shield
exit 0
