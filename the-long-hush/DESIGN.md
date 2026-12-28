# The Long Hush: game design (working title)

A lonely adventure in the spirit of Shadow of the Colossus: a huge quiet land, no small enemies, and a handful of giants who are each a place to climb, a puzzle and a fight. The world, characters, giants and story are our own.

## The idea in one breath

The world has gone silent. No wind, no birds, no rain, no song. Eight giants walk the empty land, and each carries a great bell with one lost sound locked inside. You climb the giant, ring its bell, and that sound comes back to the world for good.

**What makes it ours: you hear your progress.** The game starts almost without sound. After the first giant there is wind, after the second there are birds, and by the end the land you ride through is alive.

## Story

- **Wren**, a young bell-founder, lives in the last village. Wren's little sister **Pip** was singing when the Hush came, and she has not made a sound or woken since.
- An old bell in the ruined chapel still hums. It tells Wren that the giants stole the sounds, and that ringing all eight bells will wake Pip.
- **The turn (after giant 6):** the giants did not steal the sounds. They swallowed them to hide them. The Hush is a living thing that hunts by hearing, and every bell Wren rings leads it closer. The voice in the chapel bell is the Hush itself.
- **The end:** the eighth giant holds the last sound, music, and Pip's voice is in it. The player chooses: ring it and face the Hush, or take the sound inside and become the ninth giant, keeping it safe.
- Each giant kneels and turns to a hill when its bell rings. It should feel like a win and a loss.

## What you do

| Part | How it works |
|---|---|
| Find | Strike the **tuning staff** on the ground. It hums and shows ripples that lean towards the nearest giant. |
| Ride | **Bram**, a huge shaggy ram, carries you. He climbs slopes a horse could not, and has a mind of his own. |
| Read | Watch how the giant moves. Each one has a trick that opens the way up. |
| Climb | Hold on to **heather and long grass** growing on the giant. Bare hide, stone and brick give no grip. |
| Hold on | Grip runs down while you hang, and fast when the giant shakes. Flat ledges let you rest. |
| Ring | Strike the bell in time with its swing. Three good strikes free the sound. |

**Rules that keep it fair:** anything heather-coloured can be climbed, everywhere in the game. A giant always crouches before it shakes. Falling hurts but rarely ends the fight.

## The eight giants

| # | Name | Shape | Sound it holds | The trick |
|---|---|---|---|---|
| 1 | **Old Tollen, the Walking Belfry** | Knuckle-walking hill with a ruined bell tower on its back | Wind | After its fist slams down it rests. Climb the arm, or sneak up the back legs. |
| 2 | **Harrow** | Long-legged elk with a dead forest for antlers | Birdsong | Too tall to reach. Lure it to graze under a cliff and jump on. |
| 3 | **Undermere** | Lake turtle with a drowned village on its shell | Water | Its shell only rises when it breathes. Swim, time it, hold your breath. |
| 4 | **Hob and Nell** | Two bear-sized stone boars, quick and nasty | Echo and footsteps | One hides when the other is watched. Make them charge each other. |
| 5 | **Kettleback** | Crab in a cracked volcanic shell | Thunder and rain | Steam vents burn. Block them in order to cool a path. |
| 6 | **Vesper** | Moth as wide as a field, with torn sailcloth wings | Night and insects | Follows light. Light the old beacons, leap from a tower, climb in the air. |
| 7 | **The Gantry** | A walking stone aqueduct on nine legs | Voices | You ride along inside it while it walks. Each arch is a room. |
| 8 | **Mother Quiet** | A sleeping mountain that stands up | Music | Uses every skill, and every sound you have freed. |

## The world

One open valley around the chapel, with eight regions: heather moor, drowned lake, dead forest, hot-spring flats, canyon of bridges, beacon coast, high snow, and the mountain. Late golden light, long shadows, mist, ruins far bigger than people need. No map markers.

## Building it in Unreal 5.9

1. **Grey-box:** one field, Tollen, and a stand-in hero. Prove that climbing a moving giant feels good. Nothing else matters until this does.
2. **First playable:** Tollen's full fight, wind returning, sound and camera.
3. **Vertical slice:** the chapel, Bram, the ride to Tollen, final art for that region.
4. Giants 2 and 3, then decide how many of the eight to finish.

**Technical notes**
- Climbing on a moving, animated body is the hard part. The hero sticks to a spot on the giant's skin (the triangle under the hands) and moves with it each frame.
- What can be gripped is decided by the material `M_Climb_Heather`.
- Giants are rigged and animated in Blender and exported in centimetres.
- The giant walks slowly on purpose. Slow plus heavy sound equals big.
