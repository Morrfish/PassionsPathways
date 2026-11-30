## 0. In the game now (make these first)

Everything below is what the game draws **today** (Prologue Village and Sakuraden), in shapes the game can cut up and use the moment the file lands (the game keeps its drawn stand-ins until then). Make this section first, top to bottom.

**People already in Section 3 that the game uses now** (make these from Section 3; the game picks them up by these IDs):

| In the game | Art ID | Who |
|---|---|---|
| `sage_square, sage_gate` | NPC-PRO-001 | Sage (rival) |
| `grandpa, grandpa_gate` | NPC-PRO-002 | Grandpa Wren |
| `prof, prof_gate` | NPC-PRO-003 | Professor Odessa Inkwell |
| `(story: the attack)` | NPC-PRO-004 | The Editor |
| `(story battles)` | NPC-PRO-008 | Redactor Grunt |
| `rory` | RORY-01..03 | Rory (already made) |
| `elder` | NPC-PRO-012 | Mrs. Bramble |
| `kid1` | NPC-PRO-021 | Pip |
| `pv_inn_k` | NPC-PRO-016 | Nurse Comfort |
| `pv_shop_k` | NPC-PRO-015 | Dot |
| `(story: Blossom Road)` | NPC-SAK-001 | Admin Kage |
| `hayate` | NPC-SAK-002 | Sensei Hayate |
| `taro, taro_road, taro_g` | NPC-SAK-007 | Taro |
| `fumiko_out, fumiko_in` | NPC-SAK-009 | Grandma Fumiko |
| `kotone` | NPC-SAK-011 | Card-Keeper Kotone |
| `daisuke` | NPC-SAK-023 | Ramen Daisuke |
| `ine` | NPC-SAK-031 | Granny Ine |
| `nuiko` | NPC-SAK-056 | Tailor Nuiko |
| `ryo` | NPC-SAK-057 | Gate Keeper Ryo |
| `mochizuki` | NPC-SAK-060 | Stonekeeper Mochizuki |
| `sak_inn_k` | NPC-SAK-066 | Innkeeper Hana |

**Screens and animations already covered by Sections 1 and 8** (the game uses these IDs):

| Screen or moment | Art IDs |
|---|---|
| Dialogue box and name plate | UI-01, UI-02, UI-03, UI-44 |
| Yes/No and menu choices | UI-04, UI-05, UI-23 |
| Pause menu | UI-24 |
| Party screen | UI-13, UI-09, UI-12 |
| Bag and shop | UI-06, UI-16 |
| Lorebook | UI-14, UI-15, COV-01 |
| Wardrobe | UI-17 |
| Character creator | UI-18, UI-19 |
| Battle screen | UI-09, UI-10, UI-11, UI-21, UI-22, UI-41, battle backgrounds BG-PRO / BG-SAK / BG-ARN |
| Inscribing (Rune Ring) | UI-20, FX-INK-SWIRL, FX-INK-SPLASH, FX-INK-MISS |
| Area name banner | UI-35 |
| Item get / notices | UI-36 |
| Title screen | UI-37, UI-38, UI-39 |
| Save slots and options | UI-33, UI-34 |
| Journal / Training Scroll | UI-06, UI-31 |
| Grandpa's six-page starter picker and the lab trio picker | UI-14 (pages), UI-42 |
| Battle hits, faint, level-up, heal, stat changes | FX-HIT, FX-FAINT, FX-LEVELUP, FX-HEAL, FX-STAT, FX-<TYPE> |
| Evolution | FX-ASCEND + SP-ALL-02 |
| Rift travel | FX-RIFT |
| Tall grass, water, footsteps | FX-GRASS, FX-WATER, FX-DUST |
| Emotes over heads (Challenger spots you) | UI-43 |

**Every creature** (front, back, icon and follower sprites) is in `CREATURE_PROMPTS.md`.

### A. Tile kits (every map tile in the game)

**TILE-PRO-01: Prologue Village outdoor tile kit**  
Final size: 4 x 4 cells of 128 x 128 (sheet 512 x 512). File: `assets/tiles/TILE-PRO-01.png`  
_Map chars, cell by cell: 1=`.` 2=`.2` 3=`,` 4=`"` 5=`"2` 6=`=` 7=`=2` 8=`~` 9=`~2` 10=`#` 11=`f` 12=`L` 13=`n` 14=`q` 15=`q2` 16=`x`. The game swaps its drawn tiles for these the moment the file lands._

```
Detailed high-resolution pixel art TILESET sheet for a top-down monster-collecting RPG in the style of the Game Boy Advance / DS era, matching the Taleborn creature sprites. Seen from the classic high top-down 3/4 overhead camera (you see the tops of things and a little of their front). Rich but limited palette, crisp dark outlines on objects (ground tiles have no outlines), 3-4 step shading, no text, no letters, no characters. LAYOUT: one square image split into a 4 x 4 grid of 16 equal square cells by thin straight solid MAGENTA (#ff00ff) lines (the game cuts along them). Nothing touches or crosses a magenta line. Cells are read left to right, top to bottom. Every cell is ONE 1 x 1 map tile seen from the high top-down 3/4 camera. Ground cells (grass, path, water, floors, walls) fill their whole cell edge to edge with no outline and must tile seamlessly with copies of themselves on all four sides. Object cells (trees, lamps, furniture) stand on the village's soft meadow grass that fills the rest of the cell, so they can be placed straight onto the map. Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink. Cells: (1) meadow grass, plain (2) meadow grass with a few tiny pebbles and clover (3) grass with small pink, yellow, white and lilac flowers (4) tall wild grass where wild Echoes hide, blades leaning left (5) the same tall grass, blades leaning right (2nd animation frame) (6) warm sandy dirt path (7) the same path with a few flat stones (8) pond water with two white ripple lines (9) the same water, ripples shifted (2nd animation frame) (10) a round leafy green tree, trunk at the bottom centre, canopy filling the cell (11) a short wooden rail fence running left to right (12) an iron street lamp with a warm glowing lantern (13) a small wooden signpost with a blank board (14) a round stone fountain seen from above, water splashing up (frame 1) (15) the same fountain, splash at a different height (frame 2) (16) blank white paper with faint blue ruled lines: the unfinished edge of the world. Do not use magenta anywhere else in the picture.
```

**TILE-SAK-01: Sakuraden outdoor tile kit**  
Final size: 4 x 4 cells of 128 x 128 (sheet 512 x 512). File: `assets/tiles/TILE-SAK-01.png`  
_Map chars, cell by cell: 1=`.` 2=`.2` 3=`,` 4=`"` 5=`"2` 6=`=` 7=`=2` 8=`~` 9=`~2` 10=`s` 11=`b` 12=`h` 13=`f` 14=`L` 15=`n` 16=`x`. The game swaps its drawn tiles for these the moment the file lands._

```
Detailed high-resolution pixel art TILESET sheet for a top-down monster-collecting RPG in the style of the Game Boy Advance / DS era, matching the Taleborn creature sprites. Seen from the classic high top-down 3/4 overhead camera (you see the tops of things and a little of their front). Rich but limited palette, crisp dark outlines on objects (ground tiles have no outlines), 3-4 step shading, no text, no letters, no characters. LAYOUT: one square image split into a 4 x 4 grid of 16 equal square cells by thin straight solid MAGENTA (#ff00ff) lines (the game cuts along them). Nothing touches or crosses a magenta line. Cells are read left to right, top to bottom. Every cell is ONE 1 x 1 map tile seen from the high top-down 3/4 camera. Ground cells (grass, path, water, floors, walls) fill their whole cell edge to edge with no outline and must tile seamlessly with copies of themselves on all four sides. Object cells (trees, lamps, furniture) stand on the bright spring grass of Sakuraden that fills the rest of the cell, so they can be placed straight onto the map. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. Cells: (1) bright spring grass, plain (2) spring grass with a few fallen pink petals (3) grass with pink and white wildflowers and petals (4) tall wild grass where wild Echoes hide, blades leaning left (5) the same tall grass, blades leaning right (2nd animation frame) (6) pale packed-earth path with fallen petals (7) the same path with flat stepping stones (8) clear stream or rice-paddy water with ripples (9) the same water, ripples shifted (2nd animation frame) (10) a cherry blossom tree in full pink bloom, trunk at the bottom centre (11) the same cherry tree drawn ONLY as blank white pencil lines on white, no colour at all (an erased tree) (12) a dense bamboo thicket blocking the way (it can be cut down) (13) a low woven bamboo fence running left to right (14) a stone toro lantern with a warm glow (15) a small wooden signpost with a blank board (16) blank white paper with faint blue ruled lines: the unfinished edge of the world. Do not use magenta anywhere else in the picture.
```

**TILE-PRO-INT-01: Prologue Village interior tile kit (bakery, inn, shop, Library-Lab)**  
Final size: 4 x 4 cells of 128 x 128 (sheet 512 x 512). File: `assets/tiles/TILE-PRO-INT-01.png`  
_Map chars, cell by cell: 1=`F` 2=`F2` 3=`W` 4=`|` 5=`c` 6=`T` 7=`K` 8=`G` 9=`O` 10=`B` 11=`P` 12=`case` 13=`pot` 14=`win` 15=`stool` 16=`side`. The game swaps its drawn tiles for these the moment the file lands._

```
Detailed high-resolution pixel art TILESET sheet for a top-down monster-collecting RPG in the style of the Game Boy Advance / DS era, matching the Taleborn creature sprites. Seen from the classic high top-down 3/4 overhead camera (you see the tops of things and a little of their front). Rich but limited palette, crisp dark outlines on objects (ground tiles have no outlines), 3-4 step shading, no text, no letters, no characters. LAYOUT: one square image split into a 4 x 4 grid of 16 equal square cells by thin straight solid MAGENTA (#ff00ff) lines (the game cuts along them). Nothing touches or crosses a magenta line. Cells are read left to right, top to bottom. Every cell is ONE 1 x 1 map tile seen from the high top-down 3/4 camera. Ground cells (grass, path, water, floors, walls) fill their whole cell edge to edge with no outline and must tile seamlessly with copies of themselves on all four sides. Object cells (trees, lamps, furniture) stand on warm honey wooden floorboards that fills the rest of the cell, so they can be placed straight onto the map. Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink. Cells: (1) warm honey wooden floorboards (2) the same floor with a knot and a scuff (3) cream plaster wall seen from the front, with a skirting board (4) plain wall top (the thick top edge of a wall seen from above) (5) a red-rose woven rug (tiles into a big rug) (6) a sturdy wooden counter / table, top seen from above (7) a tall bookshelf packed with colourful books (8) the same bookshelf where every book is a blank white pencil sketch, no colour (9) a brick bread oven with a glowing fire (10) a cosy single bed with a white pillow and a rose quilt (11) an empty carved stone display stand (where a giant book used to lie) (12) a glass display case on a little stand holding a glowing golden page (13) a potted leafy plant (14) a wall window with sunlight and a flower box (15) a round wooden stool (16) a small side table with a lamp and a teacup. Do not use magenta anywhere else in the picture.
```

**TILE-SAK-INT-01: Sakuraden interior tile kit (homes, inn, shop, ramen bar, shrine, dojo)**  
Final size: 4 x 4 cells of 128 x 128 (sheet 512 x 512). File: `assets/tiles/TILE-SAK-INT-01.png`  
_Map chars, cell by cell: 1=`F` 2=`F2` 3=`W` 4=`|` 5=`c` 6=`T` 7=`K` 8=`B` 9=`m` 10=`m2` 11=`O` 12=`lamp` 13=`Y` 14=`pot` 15=`alcove` 16=`noren`. The game swaps its drawn tiles for these the moment the file lands._

```
Detailed high-resolution pixel art TILESET sheet for a top-down monster-collecting RPG in the style of the Game Boy Advance / DS era, matching the Taleborn creature sprites. Seen from the classic high top-down 3/4 overhead camera (you see the tops of things and a little of their front). Rich but limited palette, crisp dark outlines on objects (ground tiles have no outlines), 3-4 step shading, no text, no letters, no characters. LAYOUT: one square image split into a 4 x 4 grid of 16 equal square cells by thin straight solid MAGENTA (#ff00ff) lines (the game cuts along them). Nothing touches or crosses a magenta line. Cells are read left to right, top to bottom. Every cell is ONE 1 x 1 map tile seen from the high top-down 3/4 camera. Ground cells (grass, path, water, floors, walls) fill their whole cell edge to edge with no outline and must tile seamlessly with copies of themselves on all four sides. Object cells (trees, lamps, furniture) stand on smooth pale wooden floorboards that fills the rest of the cell, so they can be placed straight onto the map. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. Cells: (1) smooth pale wooden floorboards (2) the same floor with a knot (3) a paper shoji wall panel with a dark wooden frame (4) plain wall top (the thick top edge of a wall seen from above) (5) a deep-red floor cushion rug area (tiles into a big rug) (6) a low dark wooden table / counter, top seen from above (7) a wooden shelf with pottery, scrolls and folded cloth (8) a folded futon bed with a patterned blanket (9) a tatami mat with a dark cloth border (10) a square tatami training mat (dojo floor) (11) a sunken irori hearth with a hanging kettle and glowing coals (12) a hanging paper lantern on a low stand (13) a straw training dummy / sandbag on a wooden post (14) a small potted bonsai (15) a tokonoma alcove with a hanging scroll (blank scroll) (16) a noren cloth doorway curtain (blank, no letters). Do not use magenta anywhere else in the picture.
```

**OBJ-SAK-03: Twelve zodiac stones**  
Final size: 4 x 4 cells of 128 x 128 (sheet 512 x 512). File: `assets/objects/OBJ-SAK-03.png`  
_Used by the Twelve Stones shrine, hidden-item sparkles and the dojo sandbags._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. LAYOUT: one square image split into a 4 x 4 grid of 16 equal square cells by thin straight solid MAGENTA (#ff00ff) lines (the game cuts along them). Nothing touches or crosses a magenta line. Cells are read left to right, top to bottom. TWELVE small grey stone animal statues on low square pedestals, one per cell in this order: rat, ox, tiger, rabbit, dragon, snake, horse, goat, monkey, rooster, dog, boar. Same size, same pedestal and same stone colour in every cell, each fills most of its cell. The last 4 cells: (13) a white four-point sparkle (a hidden item glint), (14) the same sparkle smaller (2nd frame), (15) a round tan sandbag hanging on a post, (16) empty white. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. Do not use magenta anywhere else in the picture.
```

### B. Buildings and map objects

**BLD-PRO-01: Rise & Shine (building, 6 x 4 tiles)**  
Final size: 768 x 512 (6 x 4 tile footprint). File: `assets/buildings/BLD-PRO-01_rise_and_shine.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 6 wide by 4 tall (one map tile = one square; imagine a 6 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 6 counting from the left, and opens straight toward the viewer. It is Grandpa Wren's cosy bakery: a big shop window full of bread, a striped awning, a chimney puffing, a wooden bread-loaf sign (blank), with a storybook pitched roof in warm orange and walls in cream. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-PRO-02: Library-Lab (building, 7 x 6 tiles)**  
Final size: 896 x 768 (7 x 6 tile footprint). File: `assets/buildings/BLD-PRO-02_library_lab.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 7 wide by 6 tall (one map tile = one square; imagine a 7 x 6 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 7 counting from the left, and opens straight toward the viewer. It is Professor Inkwell's round library with a huge glass dome on top, tall arched windows, ivy, a brass telescope poking out, with a storybook pitched roof in lavender-purple dome glass and walls in pale lilac stone. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-PRO-03: Clocktower (building, 3 x 6 tiles)**  
Final size: 384 x 768 (3 x 6 tile footprint). File: `assets/buildings/BLD-PRO-03_clocktower.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 3 wide by 6 tall (one map tile = one square; imagine a 3 x 6 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). It has no door on this side. It is a tall narrow stone clocktower with a big round clock face (no numbers, just tick marks), a little bell under a pointed roof, a noticeboard at its foot, with a storybook pitched roof in slate blue-grey and walls in sandstone. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-PRO-04: Ink Shop (building, 4 x 3 tiles)**  
Final size: 512 x 384 (4 x 3 tile footprint). File: `assets/buildings/BLD-PRO-04_ink_shop.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 4 wide by 3 tall (one map tile = one square; imagine a 4 x 3 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 4 counting from the left, and opens straight toward the viewer. It is a small shop with a bottle-shaped hanging sign (blank), ink bottles in the window, with a storybook pitched roof in bright blue and walls in cream. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-PRO-05: Healing Inn (building, 5 x 3 tiles)**  
Final size: 640 x 384 (5 x 3 tile footprint). File: `assets/buildings/BLD-PRO-05_healing_inn.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 3 tall (one map tile = one square; imagine a 5 x 3 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is a friendly inn with a heart-shaped hanging sign (blank), flower boxes, a bench by the door, with a storybook pitched roof in soft pink and walls in cream. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-PRO-06: Bindery (building, 4 x 3 tiles)**  
Final size: 512 x 384 (4 x 3 tile footprint). File: `assets/buildings/BLD-PRO-06_bindery.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 4 wide by 3 tall (one map tile = one square; imagine a 4 x 3 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 4 counting from the left, and opens straight toward the viewer. It is a book-binder's workshop with stacks of leather-bound books in the window and a book-press visible inside, with a storybook pitched roof in tan brown and walls in cream. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-PRO-07: Sage's House (building, 5 x 3 tiles)**  
Final size: 640 x 384 (5 x 3 tile footprint). File: `assets/buildings/BLD-PRO-07_sages_house.png`  
_Placed on map `village`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 3 tall (one map tile = one square; imagine a 5 x 3 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is the rival's family cottage, a bit messy: a bike leaning on the wall, a kite stuck on the roof, with a storybook pitched roof in purple and walls in cream. Any sign or plaque is BLANK (the game writes the name). Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-SAK-09: Ippo Dojo (building, 9 x 5 tiles)**  
Final size: 1152 x 640 (9 x 5 tile footprint). File: `assets/buildings/BLD-SAK-09_ippo_dojo.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 9 wide by 5 tall (one map tile = one square; imagine a 9 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 5 of 9 counting from the left, and opens straight toward the viewer. It is a wide traditional martial-arts dojo with a sweeping dark tiled roof, big wooden sliding doors, a training yard rope and a blank wooden plaque over the door, with a sweeping curved Japanese-style tiled roof in dark indigo tiles and walls in white plaster and dark timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-10: Fumiko (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-10_fumiko.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is Grandma Fumiko's little house, cherry saplings in pots by the door, a garden bench, with a sweeping curved Japanese-style tiled roof in terracotta tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-01: Healing Inn (building, 6 x 4 tiles)**  
Final size: 768 x 512 (6 x 4 tile footprint). File: `assets/buildings/BLD-SAK-01_healing_inn.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 6 wide by 4 tall (one map tile = one square; imagine a 6 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 6 counting from the left, and opens straight toward the viewer. It is a ryokan-style healing inn with paper lanterns and a pink noren curtain at the door (blank), with a sweeping curved Japanese-style tiled roof in rose-red tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-02: Ink Shop (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-02_ink_shop.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is a small shop with a blue noren curtain (blank) and ink pots on a display shelf, with a sweeping curved Japanese-style tiled roof in bright blue tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-29: Ramen Daisuke (building, 6 x 4 tiles)**  
Final size: 768 x 512 (6 x 4 tile footprint). File: `assets/buildings/BLD-SAK-29_ramen_daisuke.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 6 wide by 4 tall (one map tile = one square; imagine a 6 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 6 counting from the left, and opens straight toward the viewer. It is a ramen bar with red paper lanterns, steam from a vent, a red noren curtain (blank), a bicycle parked outside, with a sweeping curved Japanese-style tiled roof in red tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-30: Tailors (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-30_tailors.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is Tailor Nuiko's shop: bolts of patterned cloth in the window, a sewing-needle shaped hanging sign (blank), with a sweeping curved Japanese-style tiled roof in magenta-pink tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-11: Twelve Stones (building, 6 x 5 tiles)**  
Final size: 768 x 640 (6 x 5 tile footprint). File: `assets/buildings/BLD-SAK-11_twelve_stones.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 6 wide by 5 tall (one map tile = one square; imagine a 6 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 6 counting from the left, and opens straight toward the viewer. It is a small hilltop shrine hall with a vermilion torii in front, rope and paper streamers, stone steps, a stone animal statue each side, with a sweeping curved Japanese-style tiled roof in deep violet tiles and walls in warm cream and vermilion. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-12: Genji (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-12_genji.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is Old Man Genji's tidy house, a bonsai on the step, a hanging wind chime, with a sweeping curved Japanese-style tiled roof in brown thatch-like tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-13: Haru & Natsu (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-13_haru_and_natsu.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is the twins' family house, two kites and two small bikes by the door, a trading-card box on the step, with a sweeping curved Japanese-style tiled roof in sunny orange tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-14: Farmhouse (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-14_farmhouse.png`  
_Placed on map `petalfall`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is Farmer Isamu's farmhouse with sacks of rice, a hand cart and hanging onions, with a sweeping curved Japanese-style tiled roof in moss-green tiles and walls in white plaster and timber. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-61: Neon Hangar (building, 10 x 7 tiles)**  
Final size: 1280 x 896 (10 x 7 tile footprint). File: `assets/buildings/BLD-SAK-61_neon_hangar.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 10 wide by 7 tall (one map tile = one square; imagine a 10 x 7 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 6 of 10 counting from the left, and opens straight toward the viewer. It is a huge mecha hangar: a curved steel roof, a giant rolling hangar door half open with a sleeping robot's glowing eyes inside, warning stripes, a launch ramp on the roof, with a sweeping curved Japanese-style tiled roof in gunmetal grey and walls in pale steel with yellow-and-black stripes. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-62: Healing Inn (building, 5 x 5 tiles)**  
Final size: 640 x 640 (5 x 5 tile footprint). File: `assets/buildings/BLD-SAK-62_healing_inn.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 5 tall (one map tile = one square; imagine a 5 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is a modern city clinic-inn with a glowing heart-shaped neon sign (blank) and sliding glass doors, with a sweeping curved Japanese-style tiled roof in rose-pink and walls in white tile. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-63: Ink Shop (building, 5 x 5 tiles)**  
Final size: 640 x 640 (5 x 5 tile footprint). File: `assets/buildings/BLD-SAK-63_ink_shop.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 5 tall (one map tile = one square; imagine a 5 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is a city shop with a blue neon ink-drop sign (blank), shelves of ink bottles behind a glass front, with a sweeping curved Japanese-style tiled roof in electric blue and walls in white tile. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-64: Hero Office (building, 7 x 6 tiles)**  
Final size: 896 x 768 (7 x 6 tile footprint). File: `assets/buildings/BLD-SAK-64_hero_office.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 7 wide by 6 tall (one map tile = one square; imagine a 7 x 6 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 7 counting from the left, and opens straight toward the viewer. It is a smart little government office with a star emblem over the door (blank), flags, a stack of paperwork visible in the window, with a sweeping curved Japanese-style tiled roof in navy and walls in light grey stone. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-65: Monorail Station (building, 8 x 6 tiles)**  
Final size: 1024 x 768 (8 x 6 tile footprint). File: `assets/buildings/BLD-SAK-65_monorail_station.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 8 wide by 6 tall (one map tile = one square; imagine a 8 x 6 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 5 of 8 counting from the left, and opens straight toward the viewer. It is an elevated monorail station with a glass canopy, a sleek white monorail track on pillars running along the roof, stairs up to the platform, with a sweeping curved Japanese-style tiled roof in dark slate and walls in pale grey concrete and glass. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-66: Pipi's Garage (building, 6 x 5 tiles)**  
Final size: 768 x 640 (6 x 5 tile footprint). File: `assets/buildings/BLD-SAK-66_pipis_garage.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 6 wide by 5 tall (one map tile = one square; imagine a 6 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 6 counting from the left, and opens straight toward the viewer. It is a cluttered mechanic's garage under a monorail track: a rolled-up shutter, tyres, tool boards, a half-built robot arm outside, with a sweeping curved Japanese-style tiled roof in sunny yellow and walls in cream with grease stains. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-67: Noodles (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-67_noodles.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is a narrow noodle stall shop with red paper lanterns, a steaming counter and a blank flickering neon sign, with a sweeping curved Japanese-style tiled roof in red and walls in warm cream. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-68: Arcade (building, 7 x 5 tiles)**  
Final size: 896 x 640 (7 x 5 tile footprint). File: `assets/buildings/BLD-SAK-68_arcade.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 7 wide by 5 tall (one map tile = one square; imagine a 7 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 7 counting from the left, and opens straight toward the viewer. It is a loud game arcade: a purple neon front, a blank glowing marquee, rows of cabinets visible through the doors, a claw machine by the entrance, with a sweeping curved Japanese-style tiled roof in violet and walls in lavender with neon trim. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-69: Café Kumo (building, 5 x 4 tiles)**  
Final size: 640 x 512 (5 x 4 tile footprint). File: `assets/buildings/BLD-SAK-69_caf_kumo.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 4 tall (one map tile = one square; imagine a 5 x 4 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is a tiny cosy night café with a cloud-shaped sign (blank), warm lamplight, two little outdoor tables, with a sweeping curved Japanese-style tiled roof in coffee brown and walls in cream. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-70: Court Gym (building, 7 x 5 tiles)**  
Final size: 896 x 640 (7 x 5 tile footprint). File: `assets/buildings/BLD-SAK-70_court_gym.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 7 wide by 5 tall (one map tile = one square; imagine a 7 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 7 counting from the left, and opens straight toward the viewer. It is a city basketball gym with a big arched roof, a hoop painted on the wall, sneakers hanging from a wire, with a sweeping curved Japanese-style tiled roof in orange-red and walls in sand-colored brick. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-71: Broadcast Tower (building, 5 x 6 tiles)**  
Final size: 640 x 768 (5 x 6 tile footprint). File: `assets/buildings/BLD-SAK-71_broadcast_tower.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 5 wide by 6 tall (one map tile = one square; imagine a 5 x 6 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 3 of 5 counting from the left, and opens straight toward the viewer. It is the base of a tall broadcast tower: a glass lobby, satellite dishes, a red blinking antenna going up out of frame, with a sweeping curved Japanese-style tiled roof in dark indigo and walls in silver-grey. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-72: Apartments (building, 7 x 5 tiles)**  
Final size: 896 x 640 (7 x 5 tile footprint). File: `assets/buildings/BLD-SAK-72_apartments.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 7 wide by 5 tall (one map tile = one square; imagine a 7 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 4 of 7 counting from the left, and opens straight toward the viewer. It is a friendly apartment block: balconies with laundry and potted plants, air-conditioner units, a lit stairwell, with a sweeping curved Japanese-style tiled roof in blue-grey and walls in pale cream. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-SAK-73: Starfall Academy (building, 4 x 5 tiles)**  
Final size: 512 x 640 (4 x 5 tile footprint). File: `assets/buildings/BLD-SAK-73_starfall_academy.png`  
_Placed on map `kizuna`._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). The picture's shape is exactly 4 wide by 5 tall (one map tile = one square; imagine a 4 x 5 grid of squares). The building fills the picture edge to edge left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). The front door is in the BOTTOM row of the building, in tile column 2 of 4 counting from the left, and opens straight toward the viewer. It is the side gate of a big high school: a gate pillar with a blank school crest, cherry trees behind the wall, a clock on a tower peeking over, with a sweeping curved Japanese-style tiled roof in vermilion and walls in cream plaster. Any sign or plaque is BLANK (the game writes the name). Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**BLD-PRO-08: Rift Gate (2 x 3 tiles)**  
Final size: 256 x 384. File: `assets/objects/BLD-PRO-08_rift_gate.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single map object, alone, seen from the high top-down 3/4 RPG camera: the Rift Gate: a tall stone arch, 2 tiles wide, carved with seven big tail feathers around the curve (one of them cracked and faintly red), weathered lilac-grey stone, a soft swirl of golden light filling the opening. The picture's shape is exactly 2 wide by 3 tall (one map tile = one square). The object stands with its base on the bottom edge of the picture and fills the width. No ground, no shadow. Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

**BLD-SAK-07: Rift Gate torii (2 x 3 tiles)**  
Final size: 256 x 384. File: `assets/objects/BLD-SAK-07_rift_gate_torii.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single map object, alone, seen from the high top-down 3/4 RPG camera: the Sakuraden end of the Rift Gate: a bright vermilion torii gate, 2 tiles wide, black top beam, a faint pink glow and petals drifting inside the opening. The picture's shape is exactly 2 wide by 3 tall (one map tile = one square). The object stands with its base on the bottom edge of the picture and fills the width. No ground, no shadow. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**OBJ-SAK-01: Village well (1 x 1 tiles)**  
Final size: 128 x 128. File: `assets/objects/OBJ-SAK-01_village_well.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single map object, alone, seen from the high top-down 3/4 RPG camera: a round stone well with a little red wooden roof and a rope bucket. The picture's shape is exactly 1 wide by 1 tall (one map tile = one square). The object stands with its base on the bottom edge of the picture and fills the width. No ground, no shadow. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**OBJ-SAK-02: Scarecrow (1 x 2 tiles)**  
Final size: 128 x 256. File: `assets/objects/OBJ-SAK-02_scarecrow.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single map object, alone, seen from the high top-down 3/4 RPG camera: a scarecrow in a tiny red martial-arts gi with a straw hat, arms on a cross pole, tall and thin. The picture's shape is exactly 1 wide by 2 tall (one map tile = one square). The object stands with its base on the bottom edge of the picture and fills the width. No ground, no shadow. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**OBJ-PRO-01: Lab display case (1 x 1 tiles)**  
Final size: 128 x 128. File: `assets/objects/OBJ-PRO-01_lab_display_case.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. One single map object, alone, seen from the high top-down 3/4 RPG camera: a small glass display case on a wooden stand, empty inside (the game draws the golden page). The picture's shape is exactly 1 wide by 1 tall (one map tile = one square). The object stands with its base on the bottom edge of the picture and fills the width. No ground, no shadow. Realm: Prologue Village (a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere). Realm colors: cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink.
```

### C. People in the game who had no prompt yet

**NPC-SAK-101-W: Clerk Kenji: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-101-W_clerk_kenji.png`  
_Game NPC id: sak_shop_k._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Clerk Kenji. Look: a cheerful young shop clerk in a blue happi coat over a white shirt, white apron, short black hair, a pencil behind one ear. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-101-P: Clerk Kenji: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-101-P_clerk_kenji.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Clerk Kenji. Look: a cheerful young shop clerk in a blue happi coat over a white shirt, white apron, short black hair, a pencil behind one ear. Match the walking sheet NPC-SAK-101-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-102-W: Trade Kid Mio: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-102-W_trade_kid_mio.png`  
_Game NPC id: mio._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Trade Kid Mio. Look: a bouncy 9-year-old girl in a yellow hoodie with a melon-bun keychain, brown pigtails, a satchel of trade cards. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-102-P: Trade Kid Mio: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-102-P_trade_kid_mio.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Trade Kid Mio. Look: a bouncy 9-year-old girl in a yellow hoodie with a melon-bun keychain, brown pigtails, a satchel of trade cards. Match the walking sheet NPC-SAK-102-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-103-W: Tip-Giver Emi: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-103-W_tip_giver_emi.png`  
_Game NPC id: emi._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Tip-Giver Emi. Look: a know-it-all 10-year-old girl in a yellow cardigan and red headband, holding a little notebook of tips. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-103-P: Tip-Giver Emi: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-103-P_tip_giver_emi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Tip-Giver Emi. Look: a know-it-all 10-year-old girl in a yellow cardigan and red headband, holding a little notebook of tips. Match the walking sheet NPC-SAK-103-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-104-W: Old Man Genji: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-104-W_old_man_genji.png`  
_Game NPC id: genji, genji_out._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Old Man Genji. Look: a wiry, very old man with a long white moustache and a bald head, brown jinbei jacket, wooden cane he never actually leans on, big mischievous grin. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-104-P: Old Man Genji: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-104-P_old_man_genji.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Old Man Genji. Look: a wiry, very old man with a long white moustache and a bald head, brown jinbei jacket, wooden cane he never actually leans on, big mischievous grin. Match the walking sheet NPC-SAK-104-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-104-B: Old Man Genji: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-104-B_old_man_genji.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Old Man Genji. Look: a wiry, very old man with a long white moustache and a bald head, brown jinbei jacket, wooden cane he never actually leans on, big mischievous grin. Match the walking sheet NPC-SAK-104-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-105-W: Farmer Isamu: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-105-W_farmer_isamu.png`  
_Game NPC id: isamu, isamu_out._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Farmer Isamu. Look: a broad cheerful farmer in a green work shirt, rolled-up brown trousers, a straw sugegasa hat, a hand pressed to his sore back. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-105-P: Farmer Isamu: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-105-P_farmer_isamu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Farmer Isamu. Look: a broad cheerful farmer in a green work shirt, rolled-up brown trousers, a straw sugegasa hat, a hand pressed to his sore back. Match the walking sheet NPC-SAK-105-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-105-B: Farmer Isamu: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-105-B_farmer_isamu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Farmer Isamu. Look: a broad cheerful farmer in a green work shirt, rolled-up brown trousers, a straw sugegasa hat, a hand pressed to his sore back. Match the walking sheet NPC-SAK-105-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-106-W: Mrs. Isamu: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-106-W_mrs_isamu.png`  
_Game NPC id: isamu_wife._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Mrs. Isamu. Look: a brisk, kindly farm wife in a moss-green kimono-style work jacket and headscarf, sleeves tied back, grey bun. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-106-P: Mrs. Isamu: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-106-P_mrs_isamu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Mrs. Isamu. Look: a brisk, kindly farm wife in a moss-green kimono-style work jacket and headscarf, sleeves tied back, grey bun. Match the walking sheet NPC-SAK-106-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-107-W: Kid Haru: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-107-W_kid_haru.png`  
_Game NPC id: haru._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Kid Haru. Look: a sporty 9-year-old boy twin in a yellow t-shirt and shorts, brown spiky hair, a plaster on his knee. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-107-P: Kid Haru: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-107-P_kid_haru.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Kid Haru. Look: a sporty 9-year-old boy twin in a yellow t-shirt and shorts, brown spiky hair, a plaster on his knee. Match the walking sheet NPC-SAK-107-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-107-B: Kid Haru: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-107-B_kid_haru.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Kid Haru. Look: a sporty 9-year-old boy twin in a yellow t-shirt and shorts, brown spiky hair, a plaster on his knee. Match the walking sheet NPC-SAK-107-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-108-W: Kid Natsu: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-108-W_kid_natsu.png`  
_Game NPC id: natsu._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Kid Natsu. Look: Haru's twin sister: a pink hoodie, purple bob haircut, a fan of trading cards in her hand. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-108-P: Kid Natsu: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-108-P_kid_natsu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Kid Natsu. Look: Haru's twin sister: a pink hoodie, purple bob haircut, a fan of trading cards in her hand. Match the walking sheet NPC-SAK-108-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-108-B: Kid Natsu: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-108-B_kid_natsu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Kid Natsu. Look: Haru's twin sister: a pink hoodie, purple bob haircut, a fan of trading cards in her hand. Match the walking sheet NPC-SAK-108-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-109-W: Dojo Student Ken: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-109-W_dojo_student_ken.png`  
_Game NPC id: br_ken._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Dojo Student Ken. Look: a serious teen martial-arts student in a white gi and a green belt, short black hair, fists ready. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-109-P: Dojo Student Ken: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-109-P_dojo_student_ken.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Dojo Student Ken. Look: a serious teen martial-arts student in a white gi and a green belt, short black hair, fists ready. Match the walking sheet NPC-SAK-109-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-109-B: Dojo Student Ken: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-109-B_dojo_student_ken.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Dojo Student Ken. Look: a serious teen martial-arts student in a white gi and a green belt, short black hair, fists ready. Match the walking sheet NPC-SAK-109-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-110-W: School Kid Aoi: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-110-W_school_kid_aoi.png`  
_Game NPC id: br_aoi._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: School Kid Aoi. Look: a schoolgirl in a navy sailor-style uniform (original design) with a big backpack, black ponytail. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-110-P: School Kid Aoi: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-110-P_school_kid_aoi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: School Kid Aoi. Look: a schoolgirl in a navy sailor-style uniform (original design) with a big backpack, black ponytail. Match the walking sheet NPC-SAK-110-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-110-B: School Kid Aoi: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-110-B_school_kid_aoi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: School Kid Aoi. Look: a schoolgirl in a navy sailor-style uniform (original design) with a big backpack, black ponytail. Match the walking sheet NPC-SAK-110-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-111-W: Fisher Boy Jiro: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-111-W_fisher_boy_jiro.png`  
_Game NPC id: br_jiro._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Fisher Boy Jiro. Look: a sunburnt boy in a light-blue tank top, khaki shorts, a straw hat and a bamboo fishing rod. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-111-P: Fisher Boy Jiro: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-111-P_fisher_boy_jiro.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Fisher Boy Jiro. Look: a sunburnt boy in a light-blue tank top, khaki shorts, a straw hat and a bamboo fishing rod. Match the walking sheet NPC-SAK-111-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-111-B: Fisher Boy Jiro: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-111-B_fisher_boy_jiro.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Fisher Boy Jiro. Look: a sunburnt boy in a light-blue tank top, khaki shorts, a straw hat and a bamboo fishing rod. Match the walking sheet NPC-SAK-111-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-112-W: Petal Kid Momo: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-112-W_petal_kid_momo.png`  
_Game NPC id: br_momo._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Petal Kid Momo. Look: a small kid in a yellow raincoat covered in stuck-on cherry petals, holding a petal-filled jar. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-112-P: Petal Kid Momo: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-112-P_petal_kid_momo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Petal Kid Momo. Look: a small kid in a yellow raincoat covered in stuck-on cherry petals, holding a petal-filled jar. Match the walking sheet NPC-SAK-112-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-112-B: Petal Kid Momo: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-112-B_petal_kid_momo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Petal Kid Momo. Look: a small kid in a yellow raincoat covered in stuck-on cherry petals, holding a petal-filled jar. Match the walking sheet NPC-SAK-112-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-113-W: Ronin-in-Training Sho: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-113-W_ronin_in_training_sho.png`  
_Game NPC id: br_sho._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Ronin-in-Training Sho. Look: a skinny teen in a too-big dark grey hakama and a wooden practice sword, trying very hard to look cool. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-113-P: Ronin-in-Training Sho: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-113-P_ronin_in_training_sho.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Ronin-in-Training Sho. Look: a skinny teen in a too-big dark grey hakama and a wooden practice sword, trying very hard to look cool. Match the walking sheet NPC-SAK-113-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-113-B: Ronin-in-Training Sho: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-113-B_ronin_in_training_sho.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Ronin-in-Training Sho. Look: a skinny teen in a too-big dark grey hakama and a wooden practice sword, trying very hard to look cool. Match the walking sheet NPC-SAK-113-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-114-W: Swordswoman Ayame: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-114-W_swordswoman_ayame.png`  
_Game NPC id: br_ayame._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Swordswoman Ayame. Look: a calm young swordswoman in a violet haori over black hakama, long black hair tied high, a sheathed wooden sword. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-114-P: Swordswoman Ayame: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-114-P_swordswoman_ayame.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Swordswoman Ayame. Look: a calm young swordswoman in a violet haori over black hakama, long black hair tied high, a sheathed wooden sword. Match the walking sheet NPC-SAK-114-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-114-B: Swordswoman Ayame: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-114-B_swordswoman_ayame.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Swordswoman Ayame. Look: a calm young swordswoman in a violet haori over black hakama, long black hair tied high, a sheathed wooden sword. Match the walking sheet NPC-SAK-114-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-115-W: Challenger Yuna: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-115-W_challenger_yuna.png`  
_Game NPC id: tp_yuna._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Challenger Yuna. Look: an eager teen trainer in a blue jacket and a yellow cap worn backwards, black hair. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-115-P: Challenger Yuna: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-115-P_challenger_yuna.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Challenger Yuna. Look: an eager teen trainer in a blue jacket and a yellow cap worn backwards, black hair. Match the walking sheet NPC-SAK-115-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-115-B: Challenger Yuna: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-115-B_challenger_yuna.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Challenger Yuna. Look: an eager teen trainer in a blue jacket and a yellow cap worn backwards, black hair. Match the walking sheet NPC-SAK-115-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-116-W: Challenger Kota: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-116-W_challenger_kota.png`  
_Game NPC id: tp_kota._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Challenger Kota. Look: a loud teen trainer in an orange track jacket, red-brown messy hair, sneakers. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-116-P: Challenger Kota: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-116-P_challenger_kota.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Challenger Kota. Look: a loud teen trainer in an orange track jacket, red-brown messy hair, sneakers. Match the walking sheet NPC-SAK-116-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-116-B: Challenger Kota: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-116-B_challenger_kota.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Challenger Kota. Look: a loud teen trainer in an orange track jacket, red-brown messy hair, sneakers. Match the walking sheet NPC-SAK-116-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-117-W: Challenger Hina: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-117-W_challenger_hina.png`  
_Game NPC id: tp_hina._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Challenger Hina. Look: a cool teen trainer in a green windbreaker and a dark green beanie, black bob. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-117-P: Challenger Hina: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-117-P_challenger_hina.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Challenger Hina. Look: a cool teen trainer in a green windbreaker and a dark green beanie, black bob. Match the walking sheet NPC-SAK-117-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-117-B: Challenger Hina: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-117-B_challenger_hina.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Challenger Hina. Look: a cool teen trainer in a green windbreaker and a dark green beanie, black bob. Match the walking sheet NPC-SAK-117-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-118-W: Challenger Renji: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-118-W_challenger_renji.png`  
_Game NPC id: tp_renji._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Challenger Renji. Look: a dramatic schoolboy in a navy school blazer (original design) with the collar popped, one hand over his face in a pose. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-118-P: Challenger Renji: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-118-P_challenger_renji.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Challenger Renji. Look: a dramatic schoolboy in a navy school blazer (original design) with the collar popped, one hand over his face in a pose. Match the walking sheet NPC-SAK-118-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-118-B: Challenger Renji: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-118-B_challenger_renji.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Challenger Renji. Look: a dramatic schoolboy in a navy school blazer (original design) with the collar popped, one hand over his face in a pose. Match the walking sheet NPC-SAK-118-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-119-W: Student Keiko: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-119-W_student_keiko.png`  
_Game NPC id: keiko._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Student Keiko. Look: a dojo student in a white gi and blue belt, a short ponytail and a fierce stare. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-119-P: Student Keiko: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-119-P_student_keiko.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Student Keiko. Look: a dojo student in a white gi and blue belt, a short ponytail and a fierce stare. Match the walking sheet NPC-SAK-119-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-119-B: Student Keiko: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-119-B_student_keiko.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Student Keiko. Look: a dojo student in a white gi and blue belt, a short ponytail and a fierce stare. Match the walking sheet NPC-SAK-119-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-120-W: Student Daigo: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-120-W_student_daigo.png`  
_Game NPC id: daigo._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Student Daigo. Look: a big gentle dojo student in a white gi top and black hakama, red-brown buzz cut. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-120-P: Student Daigo: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-120-P_student_daigo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Student Daigo. Look: a big gentle dojo student in a white gi top and black hakama, red-brown buzz cut. Match the walking sheet NPC-SAK-120-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-120-B: Student Daigo: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-120-B_student_daigo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Student Daigo. Look: a big gentle dojo student in a white gi top and black hakama, red-brown buzz cut. Match the walking sheet NPC-SAK-120-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-121-W: Student Yumi: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-121-W_student_yumi.png`  
_Game NPC id: yumi._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Student Yumi. Look: a quiet dojo student in a dark grey gi, black hair in a long braid, arms folded. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-121-P: Student Yumi: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-121-P_student_yumi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Student Yumi. Look: a quiet dojo student in a dark grey gi, black hair in a long braid, arms folded. Match the walking sheet NPC-SAK-121-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-121-B: Student Yumi: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-121-B_student_yumi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Student Yumi. Look: a quiet dojo student in a dark grey gi, black hair in a long braid, arms folded. Match the walking sheet NPC-SAK-121-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-122-W: Villager Sora: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-122-W_villager_sora.png`  
_Game NPC id: villager1._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Villager Sora. Look: a cheerful young woman in an orange kimono-style top and dark trousers, shoulder-length red-brown hair. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-122-P: Villager Sora: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-122-P_villager_sora.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Villager Sora. Look: a cheerful young woman in an orange kimono-style top and dark trousers, shoulder-length red-brown hair. Match the walking sheet NPC-SAK-122-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-123-W: Villager Tomo: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-123-W_villager_tomo.png`  
_Game NPC id: villager2._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Villager Tomo. Look: a gloomy young man in a cream work shirt and dark trousers, messy brown hair, a broom in hand. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-123-P: Villager Tomo: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-123-P_villager_tomo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Villager Tomo. Look: a gloomy young man in a cream work shirt and dark trousers, messy brown hair, a broom in hand. Match the walking sheet NPC-SAK-123-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-124-W: Noodle Fan: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-124-W_noodle_fan.png`  
_Game NPC id: ramen_kid._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Noodle Fan. Look: a little kid in a navy school uniform with a bib on, holding chopsticks up proudly. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-124-P: Noodle Fan: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-124-P_noodle_fan.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Noodle Fan. Look: a little kid in a navy school uniform with a bib on, holding chopsticks up proudly. Match the walking sheet NPC-SAK-124-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-125-W: Ninja Momo: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-125-W_ninja_momo.png`  
_Game NPC id: momo_n, momo_c._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Ninja Momo. Look: a tiny 7-year-old ninja girl in a purple ninja outfit and a blue headband, trying to hide behind a thin bamboo stalk. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-125-P: Ninja Momo: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-125-P_ninja_momo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Ninja Momo. Look: a tiny 7-year-old ninja girl in a purple ninja outfit and a blue headband, trying to hide behind a thin bamboo stalk. Match the walking sheet NPC-SAK-125-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-126-W: Ninja Hayato: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-126-W_ninja_hayato.png`  
_Game NPC id: kf_hayato._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Ninja Hayato. Look: a teen ninja in a dark navy outfit with a red headband, striking a 'hidden' pose in plain sight. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-126-P: Ninja Hayato: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-126-P_ninja_hayato.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Ninja Hayato. Look: a teen ninja in a dark navy outfit with a red headband, striking a 'hidden' pose in plain sight. Match the walking sheet NPC-SAK-126-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-126-B: Ninja Hayato: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-126-B_ninja_hayato.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Ninja Hayato. Look: a teen ninja in a dark navy outfit with a red headband, striking a 'hidden' pose in plain sight. Match the walking sheet NPC-SAK-126-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-127-W: Lost Hiker: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-127-W_lost_hiker.png`  
_Game NPC id: hiker._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Lost Hiker. Look: a happy lost hiker with a huge backpack, a green bucket hat, a crumpled map held upside down. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-127-P: Lost Hiker: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-127-P_lost_hiker.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Lost Hiker. Look: a happy lost hiker with a huge backpack, a green bucket hat, a crumpled map held upside down. Match the walking sheet NPC-SAK-127-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-128-W: Ninja Grandpa Tobi: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-128-W_ninja_grandpa_tobi.png`  
_Game NPC id: tobi._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Ninja Grandpa Tobi. Look: a tiny old ninja grandpa in a faded brown ninja outfit, a long white beard tucked into his belt, a rice cracker in hand. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-128-P: Ninja Grandpa Tobi: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-128-P_ninja_grandpa_tobi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Ninja Grandpa Tobi. Look: a tiny old ninja grandpa in a faded brown ninja outfit, a long white beard tucked into his belt, a rice cracker in hand. Match the walking sheet NPC-SAK-128-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-129-W: Ninja Riko: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-129-W_ninja_riko.png`  
_Game NPC id: riko._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Ninja Riko. Look: a cheeky teen ninja girl in a plum outfit with a whoopee cushion tucked in her belt. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-129-P: Ninja Riko: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-129-P_ninja_riko.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Ninja Riko. Look: a cheeky teen ninja girl in a plum outfit with a whoopee cushion tucked in her belt. Match the walking sheet NPC-SAK-129-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-130-W: Tip-Giver Daiki: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-130-W_tip_giver_daiki.png`  
_Game NPC id: daiki._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Tip-Giver Daiki. Look: a 10-year-old boy in a yellow t-shirt and baseball cap, a notebook of mech facts under his arm. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-130-P: Tip-Giver Daiki: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-130-P_tip_giver_daiki.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Tip-Giver Daiki. Look: a 10-year-old boy in a yellow t-shirt and baseball cap, a notebook of mech facts under his arm. Match the walking sheet NPC-SAK-130-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-131-W: Mecha Cadet Nori: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-131-W_mecha_cadet_nori.png`  
_Game NPC id: nori._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Mecha Cadet Nori. Look: a small kid in an orange pilot jumpsuit two sizes too big and a white cadet helmet. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-131-P: Mecha Cadet Nori: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-131-P_mecha_cadet_nori.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Mecha Cadet Nori. Look: a small kid in an orange pilot jumpsuit two sizes too big and a white cadet helmet. Match the walking sheet NPC-SAK-131-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-132-W: Mecha Cadet Noriko: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-132-W_mecha_cadet_noriko.png`  
_Game NPC id: kz_noriko._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Mecha Cadet Noriko. Look: a determined teen girl in an orange cadet flight suit, white helmet under her arm, black hair in a bun. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-132-P: Mecha Cadet Noriko: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-132-P_mecha_cadet_noriko.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Mecha Cadet Noriko. Look: a determined teen girl in an orange cadet flight suit, white helmet under her arm, black hair in a bun. Match the walking sheet NPC-SAK-132-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-132-B: Mecha Cadet Noriko: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-132-B_mecha_cadet_noriko.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Mecha Cadet Noriko. Look: a determined teen girl in an orange cadet flight suit, white helmet under her arm, black hair in a bun. Match the walking sheet NPC-SAK-132-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-133-W: Ink Shop Owner Jun: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-133-W_ink_shop_owner_jun.png`  
_Game NPC id: kz_shop_k._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Ink Shop Owner Jun. Look: a friendly city shopkeeper in a blue apron over a white shirt, glasses on his forehead. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-133-P: Ink Shop Owner Jun: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-133-P_ink_shop_owner_jun.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Ink Shop Owner Jun. Look: a friendly city shopkeeper in a blue apron over a white shirt, glasses on his forehead. Match the walking sheet NPC-SAK-133-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-134-W: Noodle Cook Hanae: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-134-W_noodle_cook_hanae.png`  
_Game NPC id: kz_noodle_cook._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Noodle Cook Hanae. Look: a cheerful cook in a white headscarf and red apron, a ladle in hand. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-134-P: Noodle Cook Hanae: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-134-P_noodle_cook_hanae.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Noodle Cook Hanae. Look: a cheerful cook in a white headscarf and red apron, a ladle in hand. Match the walking sheet NPC-SAK-134-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-135-W: Night-Owl Poet: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-135-W_night_owl_poet.png`  
_Game NPC id: kumo_poet._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Night-Owl Poet. Look: a sleepy young poet in a purple coat with a notebook and a cup of coffee. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-135-P: Night-Owl Poet: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-135-P_night_owl_poet.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Night-Owl Poet. Look: a sleepy young poet in a purple coat with a notebook and a cup of coffee. Match the walking sheet NPC-SAK-135-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-136-W: Announcer Sumi: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-136-W_announcer_sumi.png`  
_Game NPC id: kz_announcer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Announcer Sumi. Look: a polished TV announcer in a white suit jacket with a microphone. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-136-P: Announcer Sumi: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-136-P_announcer_sumi.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Announcer Sumi. Look: a polished TV announcer in a white suit jacket with a microphone. Match the walking sheet NPC-SAK-136-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-137-W: Camera Operator Ken: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-137-W_camera_operator_ken.png`  
_Game NPC id: kz_tower_cam._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Camera Operator Ken. Look: a camera operator in an orange jacket, a big shoulder camera, headphones around his neck. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-137-P: Camera Operator Ken: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-137-P_camera_operator_ken.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Camera Operator Ken. Look: a camera operator in an orange jacket, a big shoulder camera, headphones around his neck. Match the walking sheet NPC-SAK-137-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-137-B: Camera Operator Ken: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-137-B_camera_operator_ken.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Camera Operator Ken. Look: a camera operator in an orange jacket, a big shoulder camera, headphones around his neck. Match the walking sheet NPC-SAK-137-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-138-W: Mrs. Aoki: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-138-W_mrs_aoki.png`  
_Game NPC id: apt_mom._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Mrs. Aoki. Look: a practical mum in a green cardigan, a laundry basket on her hip. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-138-P: Mrs. Aoki: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-138-P_mrs_aoki.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Mrs. Aoki. Look: a practical mum in a green cardigan, a laundry basket on her hip. Match the walking sheet NPC-SAK-138-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-139-W: Kid Ren: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-139-W_kid_ren.png`  
_Game NPC id: kz_apt_kid._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Kid Ren. Look: a boy in a navy school uniform holding a tiny homemade cleaning robot. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-139-P: Kid Ren: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-139-P_kid_ren.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Kid Ren. Look: a boy in a navy school uniform holding a tiny homemade cleaning robot. Match the walking sheet NPC-SAK-139-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-139-B: Kid Ren: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-139-B_kid_ren.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Kid Ren. Look: a boy in a navy school uniform holding a tiny homemade cleaning robot. Match the walking sheet NPC-SAK-139-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-140-W: Gamer Shiro-kun: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-140-W_gamer_shiro_kun.png`  
_Game NPC id: kz_shiro._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Gamer Shiro-kun. Look: a teen gamer in a purple hoodie and teal headset cap, a handheld game in one hand, very serious. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-140-P: Gamer Shiro-kun: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-140-P_gamer_shiro_kun.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Gamer Shiro-kun. Look: a teen gamer in a purple hoodie and teal headset cap, a handheld game in one hand, very serious. Match the walking sheet NPC-SAK-140-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-140-B: Gamer Shiro-kun: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-140-B_gamer_shiro_kun.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Gamer Shiro-kun. Look: a teen gamer in a purple hoodie and teal headset cap, a handheld game in one hand, very serious. Match the walking sheet NPC-SAK-140-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-141-W: Prize Clerk: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-141-W_prize_clerk.png`  
_Game NPC id: kz_prize._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Prize Clerk. Look: an arcade prize-counter clerk in a striped vest and visor, holding a single bolt like a trophy. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-141-P: Prize Clerk: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-141-P_prize_clerk.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Prize Clerk. Look: an arcade prize-counter clerk in a striped vest and visor, holding a single bolt like a trophy. Match the walking sheet NPC-SAK-141-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-142-W: Baller Junpei: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-142-W_baller_junpei.png`  
_Game NPC id: kz_junpei._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Baller Junpei. Look: a tall teen basketball player in a red jersey and white shorts, spinning a ball on one finger. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-142-P: Baller Junpei: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-142-P_baller_junpei.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Baller Junpei. Look: a tall teen basketball player in a red jersey and white shorts, spinning a ball on one finger. Match the walking sheet NPC-SAK-142-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-142-B: Baller Junpei: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-142-B_baller_junpei.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Baller Junpei. Look: a tall teen basketball player in a red jersey and white shorts, spinning a ball on one finger. Match the walking sheet NPC-SAK-142-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-143-W: Bench Kid: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-143-W_bench_kid.png`  
_Game NPC id: kz_gym_kid._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Bench Kid. Look: a small kid in a too-big red jersey sitting on a bench, swinging his legs. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-143-P: Bench Kid: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-143-P_bench_kid.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Bench Kid. Look: a small kid in a too-big red jersey sitting on a bench, swinging his legs. Match the walking sheet NPC-SAK-143-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-144-W: Commuter Hideo: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-144-W_commuter_hideo.png`  
_Game NPC id: kz_plat1._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Commuter Hideo. Look: a tired office worker in a white shirt and loose tie, briefcase, checking his watch. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-144-P: Commuter Hideo: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-144-P_commuter_hideo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Commuter Hideo. Look: a tired office worker in a white shirt and loose tie, briefcase, checking his watch. Match the walking sheet NPC-SAK-144-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-144-B: Commuter Hideo: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-144-B_commuter_hideo.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Commuter Hideo. Look: a tired office worker in a white shirt and loose tie, briefcase, checking his watch. Match the walking sheet NPC-SAK-144-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-145-W: Student Megu: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-145-W_student_megu.png`  
_Game NPC id: kz_plat2._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Student Megu. Look: a schoolgirl in a navy blazer uniform (original design) with a star keychain on her bag. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-145-P: Student Megu: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-145-P_student_megu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Student Megu. Look: a schoolgirl in a navy blazer uniform (original design) with a star keychain on her bag. Match the walking sheet NPC-SAK-145-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-145-B: Student Megu: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-145-B_student_megu.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Student Megu. Look: a schoolgirl in a navy blazer uniform (original design) with a star keychain on her bag. Match the walking sheet NPC-SAK-145-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-146-W: Off-Duty Pilot Kai: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-146-W_off_duty_pilot_kai.png`  
_Game NPC id: kz_plat3._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Off-Duty Pilot Kai. Look: a young pilot in an orange flight jacket over a t-shirt, goggles pushed up on his head. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-146-P: Off-Duty Pilot Kai: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-146-P_off_duty_pilot_kai.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Off-Duty Pilot Kai. Look: a young pilot in an orange flight jacket over a t-shirt, goggles pushed up on his head. Match the walking sheet NPC-SAK-146-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-146-B: Off-Duty Pilot Kai: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-146-B_off_duty_pilot_kai.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Off-Duty Pilot Kai. Look: a young pilot in an orange flight jacket over a t-shirt, goggles pushed up on his head. Match the walking sheet NPC-SAK-146-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-147-W: Mechanic Gonta: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-147-W_mechanic_gonta.png`  
_Game NPC id: gonta._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Mechanic Gonta. Look: a big friendly mechanic in blue overalls, a giant wrench on his shoulder, oil on his cheek. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-147-P: Mechanic Gonta: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-147-P_mechanic_gonta.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Mechanic Gonta. Look: a big friendly mechanic in blue overalls, a giant wrench on his shoulder, oil on his cheek. Match the walking sheet NPC-SAK-147-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-147-B: Mechanic Gonta: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-147-B_mechanic_gonta.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Mechanic Gonta. Look: a big friendly mechanic in blue overalls, a giant wrench on his shoulder, oil on his cheek. Match the walking sheet NPC-SAK-147-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-148-W: Engineer Saya: walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/npcs/sakuraden/NPC-SAK-148-W_engineer_saya.png`  
_Game NPC id: saya._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: Engineer Saya. Look: a sharp engineer in a blue work suit with a tool belt, safety goggles, blueprints rolled under her arm. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold. If this character is a nod to a famous character type, keep only the general idea and invent everything else: a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination of any existing character.
```

**NPC-SAK-148-P: Engineer Saya: portrait**  
Final size: 512 x 512. File: `assets/npcs/sakuraden/NPC-SAK-148-P_engineer_saya.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image (the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top edge, shoulders cut off by the bottom edge. Plain white background, no frame. Character: Engineer Saya. Look: a sharp engineer in a blue work suit with a tool belt, safety goggles, blueprints rolled under her arm. Match the walking sheet NPC-SAK-148-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

**NPC-SAK-148-B: Engineer Saya: battle sprite**  
Final size: 512 x 768. File: `assets/npcs/sakuraden/NPC-SAK-148-B_engineer_saya.png`

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT (they stand on the enemy side of the battle screen and face the player), a confident signature pose, chunky RPG proportions matching the overworld sprite, plain white background, no shadow. Character: Engineer Saya. Look: a sharp engineer in a blue work suit with a tool belt, safety goggles, blueprints rolled under her arm. Match the walking sheet NPC-SAK-148-W. Realm: Sakuraden (an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails). Realm colors: cherry-blossom pink, neon cyan, ink black and gold.
```

### D. Big story moments

**SP-SAK-08: Master Oboro returns**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-08_master_oboro_returns.png`  
_Shown during: SAK-M03 (Kagemori Forest)._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a misty bamboo clearing: a white pencil-sketch old ninja woman on a log, holding a teacup, floods back into color from her feet up as a drop of glowing ink touches her; three tiny ninja kids leap toward her for a hug.
```

**SP-SAK-09: Kizuna City goes dark**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-09_kizuna_city_goes_dark.png`  
_Shown during: SAK-M04 (Lights Out)._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a neon city of tower blocks at night: neon signs dying one by one, black ink creeping along glowing power lines, a girl in a white mecha plugsuit with red hair running toward the viewer with a helmet under her arm.
```

**SP-SAK-10: Bolt flies again**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-10_bolt_flies_again.png`  
_Shown during: SAK-C2 (Captain Rin's flight)._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a big friendly white mecha with a glowing heart-shaped reactor soaring through a ring of fireworks above a neon city, a red-haired girl pilot whooping in the open cockpit, the player in the back seat.
```

**SP-SAK-11: The Gear Seal**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-11_the_gear_seal.png`  
_Shown during: after beating Captain Rin._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). close-up of a gloved pilot's hand holding out a round bronze seal medallion with a gear emblem, a hangar full of sleeping robots behind, sparks and neon reflections.
```

**SP-PRO-02: The Editor lands**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-02_the_editor_lands.png`  
_Shown during: PRO-M03._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). low angle: a tall thin figure in an immaculate white suit and long white gloves lands silently in the broken library, a smooth mask like a blank sheet of paper with one folded corner and two thin eye slits, holding a giant red fountain pen like a spear; grey-hooded grunts kneel around him.
```

**SP-PRO-04: The classic partners turn to sketches**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-04_the_classic_partners_turn_to_sketches.png`  
_Shown during: PRO-M03._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). three small starter creatures (a little fire one, a little water one, a little grass one) flicker into flat white pencil sketches with no colour and bolt out of an open library door, scared; a fourth small yellow static fluffball dives into a child's bag.
```

**SP-PRO-05: The Index Page is taken**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-05_the_index_page_is_taken.png`  
_Shown during: PRO-M03._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). close-up: a white-gloved hand tucks a single glowing golden map page into a white suit coat; behind, ropes lead up through the broken glass dome into a bright sky.
```

**SP-PRO-07: The first page restored**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-07_the_first_page_restored.png`  
_Shown during: PRO-M05, first Inscription._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a small round owl creature drawn only in white pencil lines floods with colour from the feet up as golden ink swirls around it; a glowing book page floats above, words of light writing themselves onto it.
```

**SP-PRO-08: The Rift Gate wakes**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-08_the_rift_gate_wakes.png`  
_Shown during: PRO-M05 end._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a tall stone arch carved with seven tail feathers at the north edge of a village: six feathers light up gold one by one, a swirl of golden light and turning pages opens inside the arch; a grandfather baker, a scholar and two kids stand in front, hair blown back.
```

**SP-PRO-09: Sage jumps through**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-09_sage_jumps_through.png`  
_Shown during: PRO-M05 end._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a cocky kid in an oversized purple hoodie takes a running leap into the swirling golden portal inside the stone arch, whooping, one arm thrown up; pages whirl around.
```

**SP-PRO-10: Through the Gate**  
Final size: 1920 x 1080. File: `assets/story/SP-PRO-10_through_the_gate.png`  
_Shown during: PRO-M05 end, travel._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a tunnel of pure white light made of endless turning book pages rushing past the viewer, a tiny silhouette of a child falling forward through it.
```

**SP-SAK-01: Arrival in Sakuraden**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-01_arrival_in_sakuraden.png`  
_Shown during: Torii Path arrival._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a child tumbles out of a glowing vermilion torii gate onto a petal-covered path; cherry blossom trees everywhere, a pagoda town far below on a hillside, petals swirling.
```

**SP-SAK-02: The blank blossoms**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-02_the_blank_blossoms.png`  
_Shown during: SAK-M02._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a long road lined with cherry trees: halfway along, the trees are bone-white, drawn only in pencil lines with no colour, like an unfinished drawing; petals stop falling where the white begins.
```

**SP-SAK-03: Admin Kage drops in**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-03_admin_kage_drops_in.png`  
_Shown during: SAK-M02._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a lean ninja-like figure in a dark hood over a grey Redactor uniform with a black bar across the chest drops silently from the top of a blank white tree, scarf trailing, eyes narrowed.
```

**SP-SAK-04: Smoke bomb**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-04_smoke_bomb.png`  
_Shown during: SAK-M02._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a big puff of grey smoke with a few black paper scraps where a ninja figure just was, on a road of white sketched trees; two kids coughing.
```

**SP-SAK-05: Fumiko's trees bloom again**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-05_fumikos_trees_bloom_again.png`  
_Shown during: Blossom Road restored._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a row of white sketch-line cherry trees bursting back into pink colour from the roots up, petals exploding into the air; a tiny old woman with a cane wiping a happy tear.
```

**SP-SAK-06: Sensei Hayate's challenge**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-06_sensei_hayates_challenge.png`  
_Shown during: the Fist Seal battle._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). inside a wooden dojo hall: a powerful old martial-arts master with a long white beard and a white gi steps forward and bows, energy rippling, his students lined up kneeling along the walls.
```

**SP-SAK-07: The Fist Seal**  
Final size: 1920 x 1080. File: `assets/story/SP-SAK-07_the_fist_seal.png`  
_Shown during: after beating Hayate._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). close-up of an old master's hands presenting a round bronze seal medallion with a fist emblem on a red silk cushion, warm light, petals falling.
```

**SP-ALL-01: Seal earned (generic)**  
Final size: 1920 x 1080. File: `assets/story/SP-ALL-01_seal_earned_generic.png`  
_Shown during: any Chapter Seal._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a glowing round seal medallion spinning in golden light above an open book whose pages flutter, sparkles all around (no emblem: the game draws the seal icon on it).
```

**SP-ALL-02: Ascension**  
Final size: 1920 x 1080. File: `assets/story/SP-ALL-02_ascension.png`  
_Shown during: evolution._

```
Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, 3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, no numbers, no UI, no border, no watermark. Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). a creature-shaped silhouette of pure white light in a column of golden ink swirls and floating pages, rays bursting outward (the game draws the creatures on top).
```

