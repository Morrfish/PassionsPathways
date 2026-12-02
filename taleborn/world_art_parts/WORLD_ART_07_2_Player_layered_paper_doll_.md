## 2. Player (layered paper-doll)

**How the player layers work (read once before making any PLY prompt).**

* **One body, tinted.** Players pick 3 bodies, 7 skin tones, 8 hair styles, 8 hair colors, 6 eye colors and shirt/pants/shoe colors
  (see `game/js/style.js`). Drawing every combination is impossible, so the player is a paper doll: separate transparent layers that
  stack. **Approach chosen:** ONE neutral-grey Classic body is drawn. The game tints it with the chosen skin tone (multiply), and
  hair, eye irises, shirt, pants and shoes are drawn in neutral grey and tinted the same way. **Slim and Sturdy are not drawn
  separately:** Claude's script makes them from Classic by squeezing (x 0.86) or widening (x 1.16) everything below the chin
  around the centre line, exactly like the game code does now. The same squeeze is applied to every clothing and gear layer,
  so every layer fits all three bodies.
* **Neutral grey means:** light grey #d8d8d8 for the lit side, #b4b4b4 mid, #8c8c8c shade, #646464 deep shade, outline dark plum #2a2030.
  No color at all in tinted layers. Gear layers are drawn in their real colors (they are not tinted; dyes are a hue shift in code).
* **Fixed canvases (final size, after Claude's processing):**
  * Overworld frame **128 x 192 px**; walking sheet = 3 rows (down, up, left) x 3 columns (stand, step L, step R) =
    **384 x 576 px**. Right = mirrored left.
  * Anchors in every overworld frame: body centre line **x = 64**; feet baseline **y = 184**; head centre **(64, 58)**, head about 68 px wide;
    chin **y = 92**; shoulders **y = 100**; waist **y = 132**; knees **y = 160**. Walking frames bob the whole body up 4 px on steps.
  * Battle / menu pose (used in the Wardrobe mirror, the character creator, the trainer card and the battle intro):
    **512 x 768 px**, 3/4 front view facing right, standing, arms relaxed. Anchors: centre **x = 256**, feet **y = 740**,
    head centre **(256, 175)**, chin **y = 265**, shoulders **y = 300**, waist **y = 450**, knees **y = 590**.
* **Stacking order (back to front):** Back gear (behind, when facing down or left) → hair-back part (long, braids, ponytail) →
  body (tinted skin) → eyes → pants/bottom → shoes → shirt/top → accessory → hair-front → head gear → back gear when facing up
  (in front). Each layer prompt says which part it is.
* **How ChatGPT keeps the layers lined up:** after the body (PLY-BODY-01-W / -P) is approved, Claude makes two GUIDE images,
  `PLY-GUIDE-W.png` and `PLY-GUIDE-P.png`: the approved body filled flat chroma green (#00ff00) with thin magenta cell lines.
  **Every other PLY prompt is an image EDIT: upload the matching guide first**, then paste the prompt. ChatGPT draws only the new
  layer on top of the green body and leaves the green and the cell lines untouched. Claude's script finds the green body in
  each cell, shifts the drawing so the green lines up with the master body pixel-for-pixel, then deletes the green, leaving a
  perfectly aligned transparent layer. If a layer drifts, ask: *"Redo it on the guide, keep the green body exactly where it is."*
* **Clean lines (owner 2026-12-01):** every player layer needs clean, smooth, even outlines with no stair-step jaggies, no stray
  pixels and no green left from the guide; the pose is shown big in the character creator. After installing a layer Claude runs
  `python3 tools/clean_player_art.py`, which removes guide green, anti-aliases the edges and adds the small nose to the body.
* **No hat to start (owner 2026-12-01):** a new Echoweaver starts bareheaded. The Echoweaver Cap is in the Wardrobe from the start
  but is not worn until the player puts it on.
* Files: `assets/player/<ID>.png` (overworld sheet) and `assets/player/<ID>_pose.png` (battle/menu pose); Claude adds
  `_slim` / `_sturdy` versions.

### Body

**PLY-BODY-01-W: Classic body base, overworld walking sheet**  
Final size: 384 x 576 (9 frames of 128 x 192). File: `assets/player/PLY-BODY-01-W.png`  
_Make this first and get it approved. Claude builds PLY-GUIDE-W from it._

```
Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, (2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. No shadow under the feet (the game adds one). Character: a neutral-grey base kid body for a character creator (no hair, no clothes worn on top yet): a round head with simple ears, a small simple nose (a short soft curve just below eye level in the front views, a gentle bump in the side view, none from the back), a small friendly mouth, NO eyes (the eyes are a separate layer; leave smooth skin where they go), short neck, simple arms and hands, legs, and a plain fitted sleeveless top and shorts in the SAME grey as the skin so the silhouette stays clean. Bare feet. Colors: ONLY neutral greys (#d8d8d8 light, #b4b4b4 mid, #8c8c8c shade) with a dark plum outline, so the game can tint it to any skin tone. Friendly, gender-neutral proportions, about 10 to 12 years old. Clean, smooth, even outlines with no stair-step jaggies or stray pixels, and NO hat (the player starts bareheaded).
```

**PLY-BODY-01-P: Classic body base, battle/menu pose**  
Final size: 512 x 768. File: `assets/player/PLY-BODY-01-W_pose.png`  
_Upload PLY-BODY-01-W first so ChatGPT matches it. Claude builds PLY-GUIDE-P from it._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. Full-body character-creator base pose: the same neutral-grey kid body as PLY-BODY-01-W (round head, ears, a small simple nose, small mouth, NO eyes, plain fitted sleeveless top and shorts in the same grey, bare feet), standing in a relaxed 3/4 front view turned toward the RIGHT, arms slightly away from the body so sleeves can be drawn over them, feet slightly apart. Only neutral greys and a dark plum outline. Clean, smooth, even outlines with no stair-step jaggies (this pose is shown big in the character creator), no hat. Tall image, about 2 : 3, the figure filling the height.
```

### Face

**PLY-EYES-01-W: Eyes, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-EYES-01-W.png`  
_Only the iris grey is tinted (6 eye colors); the whites stay white._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: a pair of friendly eyes on the face (none in the UP-facing row; one eye toward the front in the LEFT row): pure white eye whites, dark plum lashes/outline and a round iris in mid grey #8c8c8c with a white shine dot. Eyebrows in dark grey. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-EYES-01-P: Eyes, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-EYES-01-W_pose.png`  
_Only the iris grey is tinted (6 eye colors); the whites stay white._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: a pair of friendly eyes on the face (none in the UP-facing row; one eye toward the front in the LEFT row): pure white eye whites, dark plum lashes/outline and a round iris in mid grey #8c8c8c with a white shine dot. Eyebrows in dark grey. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

### Hair

**PLY-HAIR-01-W: Hair style 1: Short, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-01-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: short neat hair with a soft side-swept fringe. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-01-P: Hair style 1: Short, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-01-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: short neat hair with a soft side-swept fringe. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-02-W: Hair style 2: Spiky, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-02-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: spiky hair with 5 chunky upward points (rounded and friendly, not one famous hero's flame shape). Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-02-P: Hair style 2: Spiky, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-02-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: spiky hair with 5 chunky upward points (rounded and friendly, not one famous hero's flame shape). Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-03-W: Hair style 3: Long, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-03-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: long straight hair falling past the shoulders, split into a part behind the head (back layer) and the fringe (front layer). Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-03-P: Hair style 3: Long, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-03-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: long straight hair falling past the shoulders, split into a part behind the head (back layer) and the fringe (front layer). Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-04-W: Hair style 4: Ponytail, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-04-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: hair pulled back into a high bouncy ponytail with a small fringe. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-04-P: Hair style 4: Ponytail, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-04-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: hair pulled back into a high bouncy ponytail with a small fringe. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-05-W: Hair style 5: Twin buns, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-05-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: two round buns on top of the head with a short fringe. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-05-P: Hair style 5: Twin buns, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-05-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: two round buns on top of the head with a short fringe. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-06-W: Hair style 6: Curly, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-06-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: big soft curly hair, rounded puffy shape. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-06-P: Hair style 6: Curly, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-06-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: big soft curly hair, rounded puffy shape. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-07-W: Hair style 7: Braids, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-07-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: two long braids hanging over the shoulders (back layer) and a short fringe (front layer). Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-07-P: Hair style 7: Braids, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-07-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: two long braids hanging over the shoulders (back layer) and a short fringe (front layer). Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-08-W: Hair style 8: Buzz, overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-HAIR-08-W.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: the hair only: very short buzz cut that hugs the head. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-HAIR-08-P: Hair style 8: Buzz, pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-HAIR-08-W_pose.png`  
_Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: the hair only: very short buzz cut that hugs the head. Seen from the back in the UP row, from the side in the LEFT row. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

### Clothes

**PLY-CLOTH-01-W: Base shirt (tinted), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-CLOTH-01-W.png`  
_Tinted to the 8 shirt colors. Worn when the Top slot is empty._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: a plain short-sleeved crew-neck t-shirt over the torso and upper arms, simple folds, a hem at the waist. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-CLOTH-01-P: Base shirt (tinted), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-CLOTH-01-W_pose.png`  
_Tinted to the 8 shirt colors. Worn when the Top slot is empty._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: a plain short-sleeved crew-neck t-shirt over the torso and upper arms, simple folds, a hem at the waist. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-CLOTH-02-W: Base pants (tinted), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-CLOTH-02-W.png`  
_Tinted to the 6 pants colors. Worn when the Bottom slot is empty._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: plain long pants with a waistband, covering the legs to the ankles, simple knee folds. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-CLOTH-02-P: Base pants (tinted), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-CLOTH-02-W_pose.png`  
_Tinted to the 6 pants colors. Worn when the Bottom slot is empty._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: plain long pants with a waistband, covering the legs to the ankles, simple knee folds. Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-CLOTH-03-W: Base shoes (tinted), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-CLOTH-03-W.png`  
_Tinted to the 5 shoe colors. Worn when the Shoes slot is empty._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: simple sneakers with a light sole stripe (the sole may stay light grey). Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

**PLY-CLOTH-03-P: Base shoes (tinted), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-CLOTH-03-W_pose.png`  
_Tinted to the 5 shoe colors. Worn when the Shoes slot is empty._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: simple sneakers with a light sole stripe (the sole may stay light grey). Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. Leave everything else untouched.
```

### Gear Sakuraden

**PLY-GEAR-SAK-01-W: Gear: Sakura Kimono Set (Full Outfit), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-01-W.png`  
_Gear piece GEAR-SAK-01 (Sakuraden). Icon: GEAR-SAK-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Sakura Kimono Set, worn as a full outfit covering the torso, arms, hips and legs: a sakura kimono set in Sakuraden style (design it from its name; in the game it gives: +10% Ink success in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-01-P: Gear: Sakura Kimono Set (Full Outfit), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-01-W_pose.png`  
_Gear piece GEAR-SAK-01 (Sakuraden). Icon: GEAR-SAK-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Sakura Kimono Set, worn as a full outfit covering the torso, arms, hips and legs: a sakura kimono set in Sakuraden style (design it from its name; in the game it gives: +10% Ink success in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-02-W: Gear: Dojo Hachimaki (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-02-W.png`  
_Gear piece GEAR-SAK-02 (Sakuraden). Icon: GEAR-SAK-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Dojo Hachimaki, worn on the head (over the hair; hats hide the hair top): a dojo hachimaki in Sakuraden style (design it from its name; in the game it gives: Ki-type Echoes earn +10% EXP in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-02-P: Gear: Dojo Hachimaki (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-02-W_pose.png`  
_Gear piece GEAR-SAK-02 (Sakuraden). Icon: GEAR-SAK-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Dojo Hachimaki, worn on the head (over the hair; hats hide the hair top): a dojo hachimaki in Sakuraden style (design it from its name; in the game it gives: Ki-type Echoes earn +10% EXP in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-03-W: Gear: Wave-Pattern Haori (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-03-W.png`  
_Gear piece GEAR-SAK-03 (Sakuraden). Icon: GEAR-SAK-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Wave-Pattern Haori, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a wave-pattern haori in Sakuraden style (design it from its name; in the game it gives: Wild Ki-type Echoes appear more often in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-03-P: Gear: Wave-Pattern Haori (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-03-W_pose.png`  
_Gear piece GEAR-SAK-03 (Sakuraden). Icon: GEAR-SAK-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Wave-Pattern Haori, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a wave-pattern haori in Sakuraden style (design it from its name; in the game it gives: Wild Ki-type Echoes appear more often in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-04-W: Gear: Kagemori Shadow Wrap (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-04-W.png`  
_Gear piece GEAR-SAK-04 (Sakuraden). Icon: GEAR-SAK-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Kagemori Shadow Wrap, worn on the torso and arms (over the shirt): a kagemori shadow wrap in Sakuraden style (design it from its name; in the game it gives: Patrols and wild Echoes notice you from shorter distances (stealth sections are easier; fewer random encounters while walking)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-04-P: Gear: Kagemori Shadow Wrap (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-04-W_pose.png`  
_Gear piece GEAR-SAK-04 (Sakuraden). Icon: GEAR-SAK-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Kagemori Shadow Wrap, worn on the torso and arms (over the shirt): a kagemori shadow wrap in Sakuraden style (design it from its name; in the game it gives: Patrols and wild Echoes notice you from shorter distances (stealth sections are easier; fewer random encounters while walking)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-05-W: Gear: Ward Watch Cloak (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-05-W.png`  
_Gear piece GEAR-SAK-05 (Sakuraden). Icon: GEAR-SAK-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Ward Watch Cloak, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a ward watch cloak in Sakuraden style (design it from its name; in the game it gives: Field ability Grapple Line: zip across the marked gaps in Kabegaki Ward and the Rerun Archive). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-05-P: Gear: Ward Watch Cloak (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-05-W_pose.png`  
_Gear piece GEAR-SAK-05 (Sakuraden). Icon: GEAR-SAK-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Ward Watch Cloak, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a ward watch cloak in Sakuraden style (design it from its name; in the game it gives: Field ability Grapple Line: zip across the marked gaps in Kabegaki Ward and the Rerun Archive). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-06-W: Gear: Rooftop Runners (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-06-W.png`  
_Gear piece GEAR-SAK-06 (Sakuraden). Icon: GEAR-SAK-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Rooftop Runners, worn on the feet: a rooftop runners in Sakuraden style (design it from its name; in the game it gives: Run 25% faster everywhere. Field ability Rooftop Dash: cross marked rooftop gaps in Kizuna City (5 hidden chests, 2 shortcuts)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-06-P: Gear: Rooftop Runners (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-06-W_pose.png`  
_Gear piece GEAR-SAK-06 (Sakuraden). Icon: GEAR-SAK-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Rooftop Runners, worn on the feet: a rooftop runners in Sakuraden style (design it from its name; in the game it gives: Run 25% faster everywhere. Field ability Rooftop Dash: cross marked rooftop gaps in Kizuna City (5 hidden chests, 2 shortcuts)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-07-W: Gear: Courier Broom Charm (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-07-W.png`  
_Gear piece GEAR-SAK-07 (Sakuraden). Icon: GEAR-SAK-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Courier Broom Charm, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a courier broom charm in Sakuraden style (design it from its name; in the game it gives: Field ability Broom Hop: glide off ledges and piers and hop short water gaps in Shiokaze Harbor without Surf). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-07-P: Gear: Courier Broom Charm (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-07-W_pose.png`  
_Gear piece GEAR-SAK-07 (Sakuraden). Icon: GEAR-SAK-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Courier Broom Charm, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a courier broom charm in Sakuraden style (design it from its name; in the game it gives: Field ability Broom Hop: glide off ledges and piers and hop short water gaps in Shiokaze Harbor without Surf). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-08-W: Gear: Starfall School Blazer (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-08-W.png`  
_Gear piece GEAR-SAK-08 (Sakuraden). Icon: GEAR-SAK-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Starfall School Blazer, worn on the torso and arms (over the shirt): a starfall school blazer in Sakuraden style (design it from its name; in the game it gives: 10% off at every shop in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-08-P: Gear: Starfall School Blazer (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-08-W_pose.png`  
_Gear piece GEAR-SAK-08 (Sakuraden). Icon: GEAR-SAK-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Starfall School Blazer, worn on the torso and arms (over the shirt): a starfall school blazer in Sakuraden style (design it from its name; in the game it gives: 10% off at every shop in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-09-W: Gear: Idol Stage Ribbon (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-09-W.png`  
_Gear piece GEAR-SAK-09 (Sakuraden). Icon: GEAR-SAK-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Idol Stage Ribbon, worn as a small accessory (neck, wrist, belt or chest): a idol stage ribbon in Sakuraden style (design it from its name; in the game it gives: Wild Radiant-type Echoes appear more often in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-09-P: Gear: Idol Stage Ribbon (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-09-W_pose.png`  
_Gear piece GEAR-SAK-09 (Sakuraden). Icon: GEAR-SAK-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Idol Stage Ribbon, worn as a small accessory (neck, wrist, belt or chest): a idol stage ribbon in Sakuraden style (design it from its name; in the game it gives: Wild Radiant-type Echoes appear more often in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-10-W: Gear: Pilot Goggles (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-10-W.png`  
_Gear piece GEAR-SAK-10 (Sakuraden). Icon: GEAR-SAK-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Pilot Goggles, worn on the head (over the hair; hats hide the hair top): a pilot goggles in Sakuraden style (design it from its name; in the game it gives: Wild Metal-type Echoes appear more often in Sakuraden; hidden items glint inside the Neon Hangar). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-10-P: Gear: Pilot Goggles (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-10-W_pose.png`  
_Gear piece GEAR-SAK-10 (Sakuraden). Icon: GEAR-SAK-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Pilot Goggles, worn on the head (over the hair; hats hide the hair top): a pilot goggles in Sakuraden style (design it from its name; in the game it gives: Wild Metal-type Echoes appear more often in Sakuraden; hidden items glint inside the Neon Hangar). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-11-W: Gear: Ronin Straw Hat (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-11-W.png`  
_Gear piece GEAR-SAK-11 (Sakuraden). Icon: GEAR-SAK-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Ronin Straw Hat, worn on the head (over the hair; hats hide the hair top): a ronin straw hat in Sakuraden style (design it from its name; in the game it gives: Brawl-type Echoes earn +10% EXP in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-11-P: Gear: Ronin Straw Hat (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-11-W_pose.png`  
_Gear piece GEAR-SAK-11 (Sakuraden). Icon: GEAR-SAK-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Ronin Straw Hat, worn on the head (over the hair; hats hide the hair top): a ronin straw hat in Sakuraden style (design it from its name; in the game it gives: Brawl-type Echoes earn +10% EXP in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-12-W: Gear: Winter Camp Beanie (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-12-W.png`  
_Gear piece GEAR-SAK-12 (Sakuraden). Icon: GEAR-SAK-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Winter Camp Beanie, worn on the head (over the hair; hats hide the hair top): a winter camp beanie in Sakuraden style (design it from its name; in the game it gives: No slowdown in deep snow; Blaze-type Echoes earn +10% EXP in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-12-P: Gear: Winter Camp Beanie (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-12-W_pose.png`  
_Gear piece GEAR-SAK-12 (Sakuraden). Icon: GEAR-SAK-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Winter Camp Beanie, worn on the head (over the hair; hats hide the hair top): a winter camp beanie in Sakuraden style (design it from its name; in the game it gives: No slowdown in deep snow; Blaze-type Echoes earn +10% EXP in Sakuraden). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-13-W: Gear: Many-Pocket Cargo Shorts (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-13-W.png`  
_Gear piece GEAR-SAK-13 (Sakuraden). Icon: GEAR-SAK-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Many-Pocket Cargo Shorts, worn on the hips and legs: a many-pocket cargo shorts in Sakuraden style (design it from its name; in the game it gives: After a battle, 10% chance to find a bonus item (Rice Ball, Fine Ink, Power Cell, Moon Mochi)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-13-P: Gear: Many-Pocket Cargo Shorts (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-13-W_pose.png`  
_Gear piece GEAR-SAK-13 (Sakuraden). Icon: GEAR-SAK-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Many-Pocket Cargo Shorts, worn on the hips and legs: a many-pocket cargo shorts in Sakuraden style (design it from its name; in the game it gives: After a battle, 10% chance to find a bonus item (Rice Ball, Fine Ink, Power Cell, Moon Mochi)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-14-W: Gear: Rerun Remote (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-14-W.png`  
_Gear piece GEAR-SAK-14 (Sakuraden). Icon: GEAR-SAK-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Rerun Remote, worn as a small accessory (neck, wrist, belt or chest): a rerun remote in Sakuraden style (design it from its name; in the game it gives: Rematch any Sakuraden trainer you've beaten, once per in-game day (their team uses your current tier)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-14-P: Gear: Rerun Remote (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-14-W_pose.png`  
_Gear piece GEAR-SAK-14 (Sakuraden). Icon: GEAR-SAK-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Rerun Remote, worn as a small accessory (neck, wrist, belt or chest): a rerun remote in Sakuraden style (design it from its name; in the game it gives: Rematch any Sakuraden trainer you've beaten, once per in-game day (their team uses your current tier)). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-15-W: Gear: Drift Geta (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-SAK-15-W.png`  
_Gear piece GEAR-SAK-15 (Sakuraden). Icon: GEAR-SAK-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Drift Geta, worn on the feet: a drift geta in Sakuraden style (design it from its name; in the game it gives: Field ability Step Slide: slide straight down the Ichiban Steps and Final Arc Peak's marked slopes). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-SAK-15-P: Gear: Drift Geta (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-SAK-15-W_pose.png`  
_Gear piece GEAR-SAK-15 (Sakuraden). Icon: GEAR-SAK-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Drift Geta, worn on the feet: a drift geta in Sakuraden style (design it from its name; in the game it gives: Field ability Step Slide: slide straight down the Ichiban Steps and Final Arc Peak's marked slopes). Realm style: Sakuraden (cherry-blossom pink, neon cyan, ink black and gold). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear Capeworth

**PLY-GEAR-CAP-01-W: Gear: Domino Mask (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-01-W.png`  
_Gear piece GEAR-CAP-01 (Capeworth). Icon: GEAR-CAP-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Domino Mask, worn on the head (over the hair; hats hide the hair top): A simple black eye mask with a teal stitch line.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-01-P: Gear: Domino Mask (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-01-W_pose.png`  
_Gear piece GEAR-CAP-01 (Capeworth). Icon: GEAR-CAP-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Domino Mask, worn on the head (over the hair; hats hide the hair top): A simple black eye mask with a teal stitch line.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-02-W: Gear: Newsie Cap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-02-W.png`  
_Gear piece GEAR-CAP-02 (Capeworth). Icon: GEAR-CAP-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Newsie Cap, worn on the head (over the hair; hats hide the hair top): A flat cap with a pencil tucked in the band.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-02-P: Gear: Newsie Cap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-02-W_pose.png`  
_Gear piece GEAR-CAP-02 (Capeworth). Icon: GEAR-CAP-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Newsie Cap, worn on the head (over the hair; hats hide the hair top): A flat cap with a pencil tucked in the band.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-03-W: Gear: Lab Goggles (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-03-W.png`  
_Gear piece GEAR-CAP-03 (Capeworth). Icon: GEAR-CAP-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Lab Goggles, worn on the head (over the hair; hats hide the hair top): Chunky safety goggles with orange straps.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-03-P: Gear: Lab Goggles (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-03-W_pose.png`  
_Gear piece GEAR-CAP-03 (Capeworth). Icon: GEAR-CAP-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Lab Goggles, worn on the head (over the hair; hats hide the hair top): Chunky safety goggles with orange straps.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-04-W: Gear: Ember-Stripe Helmet (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-04-W.png`  
_Gear piece GEAR-CAP-04 (Capeworth). Icon: GEAR-CAP-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Ember-Stripe Helmet, worn on the head (over the hair; hats hide the hair top): A round riding helmet with a single flame-orange stripe.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-04-P: Gear: Ember-Stripe Helmet (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-04-W_pose.png`  
_Gear piece GEAR-CAP-04 (Capeworth). Icon: GEAR-CAP-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Ember-Stripe Helmet, worn on the head (over the hair; hats hide the hair top): A round riding helmet with a single flame-orange stripe.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-05-W: Gear: Gumshoe Trench Coat (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-05-W.png`  
_Gear piece GEAR-CAP-05 (Capeworth). Icon: GEAR-CAP-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Gumshoe Trench Coat, worn on the torso and arms (over the shirt): A long, rain-darkened tan coat with the collar up.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-05-P: Gear: Gumshoe Trench Coat (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-05-W_pose.png`  
_Gear piece GEAR-CAP-05 (Capeworth). Icon: GEAR-CAP-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Gumshoe Trench Coat, worn on the torso and arms (over the shirt): A long, rain-darkened tan coat with the collar up.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-06-W: Gear: Masquerade Coat (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-06-W.png`  
_Gear piece GEAR-CAP-06 (Capeworth). Icon: GEAR-CAP-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Masquerade Coat, worn on the torso and arms (over the shirt): A swishy plum coat with silver buttons and a velvet collar.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-06-P: Gear: Masquerade Coat (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-06-W_pose.png`  
_Gear piece GEAR-CAP-06 (Capeworth). Icon: GEAR-CAP-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Masquerade Coat, worn on the torso and arms (over the shirt): A swishy plum coat with silver buttons and a velvet collar.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-07-W: Gear: Patchwork Cargo Pants (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-07-W.png`  
_Gear piece GEAR-CAP-07 (Capeworth). Icon: GEAR-CAP-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Patchwork Cargo Pants, worn on the hips and legs: Baggy pants with pockets on the pockets, every patch a different color.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-07-P: Gear: Patchwork Cargo Pants (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-07-W_pose.png`  
_Gear piece GEAR-CAP-07 (Capeworth). Icon: GEAR-CAP-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Patchwork Cargo Pants, worn on the hips and legs: Baggy pants with pockets on the pockets, every patch a different color.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-08-W: Gear: Comet Sneakers (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-08-W.png`  
_Gear piece GEAR-CAP-08 (Capeworth). Icon: GEAR-CAP-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Comet Sneakers, worn on the feet: White running shoes with an orange streak.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-08-P: Gear: Comet Sneakers (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-08-W_pose.png`  
_Gear piece GEAR-CAP-08 (Capeworth). Icon: GEAR-CAP-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Comet Sneakers, worn on the feet: White running shoes with an orange streak.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-09-W: Gear: Harbor Diving Boots (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-09-W.png`  
_Gear piece GEAR-CAP-09 (Capeworth). Icon: GEAR-CAP-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Harbor Diving Boots, worn on the feet: Heavy brass-toed boots with blue laces.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-09-P: Gear: Harbor Diving Boots (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-09-W_pose.png`  
_Gear piece GEAR-CAP-09 (Capeworth). Icon: GEAR-CAP-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Harbor Diving Boots, worn on the feet: Heavy brass-toed boots with blue laces.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-10-W: Gear: Reformer's Gloves (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-10-W.png`  
_Gear piece GEAR-CAP-10 (Capeworth). Icon: GEAR-CAP-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Reformer's Gloves, worn as a small accessory (neck, wrist, belt or chest): Soft grey gloves with one gold thread at each cuff.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-10-P: Gear: Reformer's Gloves (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-10-W_pose.png`  
_Gear piece GEAR-CAP-10 (Capeworth). Icon: GEAR-CAP-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Reformer's Gloves, worn as a small accessory (neck, wrist, belt or chest): Soft grey gloves with one gold thread at each cuff.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-11-W: Gear: Hotline Wristband (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-11-W.png`  
_Gear piece GEAR-CAP-11 (Capeworth). Icon: GEAR-CAP-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Hotline Wristband, worn as a small accessory (neck, wrist, belt or chest): A red rubber band with a tiny phone charm.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-11-P: Gear: Hotline Wristband (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-11-W_pose.png`  
_Gear piece GEAR-CAP-11 (Capeworth). Icon: GEAR-CAP-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Hotline Wristband, worn as a small accessory (neck, wrist, belt or chest): A red rubber band with a tiny phone charm.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-12-W: Gear: Snowline Scarf (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-12-W.png`  
_Gear piece GEAR-CAP-12 (Capeworth). Icon: GEAR-CAP-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Snowline Scarf, worn as a small accessory (neck, wrist, belt or chest): A long knitted scarf, white with pale blue zigzags.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-12-P: Gear: Snowline Scarf (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-12-W_pose.png`  
_Gear piece GEAR-CAP-12 (Capeworth). Icon: GEAR-CAP-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Snowline Scarf, worn as a small accessory (neck, wrist, belt or chest): A long knitted scarf, white with pale blue zigzags.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-13-W: Gear: Skyline Cape (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-13-W.png`  
_Gear piece GEAR-CAP-13 (Capeworth). Icon: GEAR-CAP-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Skyline Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A short, light cape of grey "rooftop silk.". Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-13-P: Gear: Skyline Cape (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-13-W_pose.png`  
_Gear piece GEAR-CAP-13 (Capeworth). Icon: GEAR-CAP-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Skyline Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A short, light cape of grey "rooftop silk.". Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-14-W: Gear: Two-Sided Cape (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-14-W.png`  
_Gear piece GEAR-CAP-14 (Capeworth). Icon: GEAR-CAP-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Two-Sided Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): Gold on one side, green-black on the other. Flip it in the Wardrobe.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-14-P: Gear: Two-Sided Cape (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-14-W_pose.png`  
_Gear piece GEAR-CAP-14 (Capeworth). Icon: GEAR-CAP-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Two-Sided Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): Gold on one side, green-black on the other. Flip it in the Wardrobe.. Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-15-W: Gear: Sentinel Flight Suit (Full Outfit), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-CAP-15-W.png`  
_Gear piece GEAR-CAP-15 (Capeworth). Icon: GEAR-CAP-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Sentinel Flight Suit, worn as a full outfit covering the torso, arms, hips and legs: a sentinel flight suit in Capeworth style (design it from its name; in the game it gives: Cape and Radiant +10% EXP (Everywhere); instant gravity flips on the Sentinel). Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-CAP-15-P: Gear: Sentinel Flight Suit (Full Outfit), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-CAP-15-W_pose.png`  
_Gear piece GEAR-CAP-15 (Capeworth). Icon: GEAR-CAP-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Sentinel Flight Suit, worn as a full outfit covering the torso, arms, hips and legs: a sentinel flight suit in Capeworth style (design it from its name; in the game it gives: Cape and Radiant +10% EXP (Everywhere); instant gravity flips on the Sentinel). Realm style: Capeworth (comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear Toonvale

**PLY-GEAR-TOO-01-W: Gear: Flickerframe Specs (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-01-W.png`  
_Gear piece GEAR-TOO-01 (Toonvale). Icon: GEAR-TOO-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Flickerframe Specs, worn as a small accessory (neck, wrist, belt or chest): a flickerframe specs in Toonvale style (design it from its name; in the game it gives: Toon-type wild Echoes appear 25% more often (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-01-P: Gear: Flickerframe Specs (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-01-W_pose.png`  
_Gear piece GEAR-TOO-01 (Toonvale). Icon: GEAR-TOO-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Flickerframe Specs, worn as a small accessory (neck, wrist, belt or chest): a flickerframe specs in Toonvale style (design it from its name; in the game it gives: Toon-type wild Echoes appear 25% more often (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-02-W: Gear: Inkdrop Bowtie (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-02-W.png`  
_Gear piece GEAR-TOO-02 (Toonvale). Icon: GEAR-TOO-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Inkdrop Bowtie, worn as a small accessory (neck, wrist, belt or chest): a inkdrop bowtie in Toonvale style (design it from its name; in the game it gives: +10% Ink success (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-02-P: Gear: Inkdrop Bowtie (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-02-W_pose.png`  
_Gear piece GEAR-TOO-02 (Toonvale). Icon: GEAR-TOO-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Inkdrop Bowtie, worn as a small accessory (neck, wrist, belt or chest): a inkdrop bowtie in Toonvale style (design it from its name; in the game it gives: +10% Ink success (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-03-W: Gear: Patchwork Carpetbag (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-03-W.png`  
_Gear piece GEAR-TOO-03 (Toonvale). Icon: GEAR-TOO-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Patchwork Carpetbag, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a patchwork carpetbag in Toonvale style (design it from its name; in the game it gives: 1-in-10 chance a gag item isn't used up). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-03-P: Gear: Patchwork Carpetbag (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-03-W_pose.png`  
_Gear piece GEAR-TOO-03 (Toonvale). Icon: GEAR-TOO-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Patchwork Carpetbag, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a patchwork carpetbag in Toonvale style (design it from its name; in the game it gives: 1-in-10 chance a gag item isn't used up). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-04-W: Gear: Napping Nightcap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-04-W.png`  
_Gear piece GEAR-TOO-04 (Toonvale). Icon: GEAR-TOO-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Napping Nightcap, worn on the head (over the hair; hats hide the hair top): a napping nightcap in Toonvale style (design it from its name; in the game it gives: Field ability Nap: rest on a bench to skip to dawn, day, evening or night). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-04-P: Gear: Napping Nightcap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-04-W_pose.png`  
_Gear piece GEAR-TOO-04 (Toonvale). Icon: GEAR-TOO-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Napping Nightcap, worn on the head (over the hair; hats hide the hair top): a napping nightcap in Toonvale style (design it from its name; in the game it gives: Field ability Nap: rest on a bench to skip to dawn, day, evening or night). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-05-W: Gear: Bandleader's Jacket (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-05-W.png`  
_Gear piece GEAR-TOO-05 (Toonvale). Icon: GEAR-TOO-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Bandleader's Jacket, worn on the torso and arms (over the shirt): a bandleader's jacket in Toonvale style (design it from its name; in the game it gives: Gale-type Echoes +10% EXP). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-05-P: Gear: Bandleader's Jacket (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-05-W_pose.png`  
_Gear piece GEAR-TOO-05 (Toonvale). Icon: GEAR-TOO-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Bandleader's Jacket, worn on the torso and arms (over the shirt): a bandleader's jacket in Toonvale style (design it from its name; in the game it gives: Gale-type Echoes +10% EXP). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-06-W: Gear: Kelp-Weave Swim Trunks (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-06-W.png`  
_Gear piece GEAR-TOO-06 (Toonvale). Icon: GEAR-TOO-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Kelp-Weave Swim Trunks, worn on the hips and legs: a kelp-weave swim trunks in Toonvale style (design it from its name; in the game it gives: +25% Surf speed; Tide-type Echoes +10% EXP). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-06-P: Gear: Kelp-Weave Swim Trunks (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-06-W_pose.png`  
_Gear piece GEAR-TOO-06 (Toonvale). Icon: GEAR-TOO-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Kelp-Weave Swim Trunks, worn on the hips and legs: a kelp-weave swim trunks in Toonvale style (design it from its name; in the game it gives: +25% Surf speed; Tide-type Echoes +10% EXP). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-07-W: Gear: Whirlitop Beanie (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-07-W.png`  
_Gear piece GEAR-TOO-07 (Toonvale). Icon: GEAR-TOO-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Whirlitop Beanie, worn on the head (over the hair; hats hide the hair top): a whirlitop beanie in Toonvale style (design it from its name; in the game it gives: Field ability Hover: cross small gaps, slow falls). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-07-P: Gear: Whirlitop Beanie (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-07-W_pose.png`  
_Gear piece GEAR-TOO-07 (Toonvale). Icon: GEAR-TOO-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Whirlitop Beanie, worn on the head (over the hair; hats hide the hair top): a whirlitop beanie in Toonvale style (design it from its name; in the game it gives: Field ability Hover: cross small gaps, slow falls). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-08-W: Gear: Boing-Boing Mitts (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-08-W.png`  
_Gear piece GEAR-TOO-08 (Toonvale). Icon: GEAR-TOO-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Boing-Boing Mitts, worn as a small accessory (neck, wrist, belt or chest): a boing-boing mitts in Toonvale style (design it from its name; in the game it gives: Falling hazards bounce off; missed gags don't flatten you (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-08-P: Gear: Boing-Boing Mitts (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-08-W_pose.png`  
_Gear piece GEAR-TOO-08 (Toonvale). Icon: GEAR-TOO-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Boing-Boing Mitts, worn as a small accessory (neck, wrist, belt or chest): a boing-boing mitts in Toonvale style (design it from its name; in the game it gives: Falling hazards bounce off; missed gags don't flatten you (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-09-W: Gear: Zoomline Sneakers (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-09-W.png`  
_Gear piece GEAR-TOO-09 (Toonvale). Icon: GEAR-TOO-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Zoomline Sneakers, worn on the feet: a zoomline sneakers in Toonvale style (design it from its name; in the game it gives: Run 25% faster). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-09-P: Gear: Zoomline Sneakers (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-09-W_pose.png`  
_Gear piece GEAR-TOO-09 (Toonvale). Icon: GEAR-TOO-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Zoomline Sneakers, worn on the feet: a zoomline sneakers in Toonvale style (design it from its name; in the game it gives: Run 25% faster). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-10-W: Gear: Soft-Shoe Slippers (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-10-W.png`  
_Gear piece GEAR-TOO-10 (Toonvale). Icon: GEAR-TOO-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Soft-Shoe Slippers, worn on the feet: a soft-shoe slippers in Toonvale style (design it from its name; in the game it gives: Field ability Sneak: runners wait until you're 2 steps away). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-10-P: Gear: Soft-Shoe Slippers (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-10-W_pose.png`  
_Gear piece GEAR-TOO-10 (Toonvale). Icon: GEAR-TOO-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Soft-Shoe Slippers, worn on the feet: a soft-shoe slippers in Toonvale style (design it from its name; in the game it gives: Field ability Sneak: runners wait until you're 2 steps away). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-11-W: Gear: Holiday Knit Sweater (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-11-W.png`  
_Gear piece GEAR-TOO-11 (Toonvale). Icon: GEAR-TOO-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Holiday Knit Sweater, worn on the torso and arms (over the shirt): a holiday knit sweater in Toonvale style (design it from its name; in the game it gives: Full speed in deep snow; Frost-type Echoes +10% EXP). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-11-P: Gear: Holiday Knit Sweater (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-11-W_pose.png`  
_Gear piece GEAR-TOO-11 (Toonvale). Icon: GEAR-TOO-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Holiday Knit Sweater, worn on the torso and arms (over the shirt): a holiday knit sweater in Toonvale style (design it from its name; in the game it gives: Full speed in deep snow; Frost-type Echoes +10% EXP). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-12-W: Gear: Paint-Splash Overalls (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-12-W.png`  
_Gear piece GEAR-TOO-12 (Toonvale). Icon: GEAR-TOO-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Paint-Splash Overalls, worn on the hips and legs: a paint-splash overalls in Toonvale style (design it from its name; in the game it gives: Wider Coral Paintbrush; spot blank spots from farther (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-12-P: Gear: Paint-Splash Overalls (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-12-W_pose.png`  
_Gear piece GEAR-TOO-12 (Toonvale). Icon: GEAR-TOO-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Paint-Splash Overalls, worn on the hips and legs: a paint-splash overalls in Toonvale style (design it from its name; in the game it gives: Wider Coral Paintbrush; spot blank spots from farther (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-13-W: Gear: Stoop-Sitter Cardigan (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-13-W.png`  
_Gear piece GEAR-TOO-13 (Toonvale). Icon: GEAR-TOO-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Stoop-Sitter Cardigan, worn on the torso and arms (over the shirt): a stoop-sitter cardigan in Toonvale style (design it from its name; in the game it gives: Party gains Bond whenever you finish a side quest). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-13-P: Gear: Stoop-Sitter Cardigan (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-13-W_pose.png`  
_Gear piece GEAR-TOO-13 (Toonvale). Icon: GEAR-TOO-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Stoop-Sitter Cardigan, worn on the torso and arms (over the shirt): a stoop-sitter cardigan in Toonvale style (design it from its name; in the game it gives: Party gains Bond whenever you finish a side quest). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-14-W: Gear: Animator's Beret (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-14-W.png`  
_Gear piece GEAR-TOO-14 (Toonvale). Icon: GEAR-TOO-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Animator's Beret, worn on the head (over the hair; hats hide the hair top): a animator's beret in Toonvale style (design it from its name; in the game it gives: Field ability Sketch Sight: hidden items and doors sparkle). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-14-P: Gear: Animator's Beret (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-14-W_pose.png`  
_Gear piece GEAR-TOO-14 (Toonvale). Icon: GEAR-TOO-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Animator's Beret, worn on the head (over the hair; hats hide the hair top): a animator's beret in Toonvale style (design it from its name; in the game it gives: Field ability Sketch Sight: hidden items and doors sparkle). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-15-W: Gear: Happy Accident Cape (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-TOO-15-W.png`  
_Gear piece GEAR-TOO-15 (Toonvale). Icon: GEAR-TOO-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Happy Accident Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a happy accident cape in Toonvale style (design it from its name; in the game it gives: 1-in-10 chance the lead Echo bounces back at 1 HP, once per battle (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-TOO-15-P: Gear: Happy Accident Cape (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-TOO-15-W_pose.png`  
_Gear piece GEAR-TOO-15 (Toonvale). Icon: GEAR-TOO-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Happy Accident Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a happy accident cape in Toonvale style (design it from its name; in the game it gives: 1-in-10 chance the lead Echo bounces back at 1 HP, once per battle (Toonvale)). Realm style: Toonvale (bright saturated cartoon colors with thick black outlines). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear Pantheos

**PLY-GEAR-PAN-01-W: Gear: Pilgrim's Sky Scarf (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-01-W.png`  
_Gear piece GEAR-PAN-01 (Pantheos). Icon: GEAR-PAN-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Pilgrim's Sky Scarf, worn as a small accessory (neck, wrist, belt or chest): a pilgrim's sky scarf in Pantheos style (design it from its name; in the game it gives: Cloud Skiff rides are free; wind gusts on the Sky Bridge Spans don't push you). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-01-P: Gear: Pilgrim's Sky Scarf (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-01-W_pose.png`  
_Gear piece GEAR-PAN-01 (Pantheos). Icon: GEAR-PAN-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Pilgrim's Sky Scarf, worn as a small accessory (neck, wrist, belt or chest): a pilgrim's sky scarf in Pantheos style (design it from its name; in the game it gives: Cloud Skiff rides are free; wind gusts on the Sky Bridge Spans don't push you). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-02-W: Gear: Victor's Laurel (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-02-W.png`  
_Gear piece GEAR-PAN-02 (Pantheos). Icon: GEAR-PAN-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Victor's Laurel, worn on the head (over the hair; hats hide the hair top): a victor's laurel in Pantheos style (design it from its name; in the game it gives: In Pantheos, the Rune Ring zone is 10% bigger). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-02-P: Gear: Victor's Laurel (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-02-W_pose.png`  
_Gear piece GEAR-PAN-02 (Pantheos). Icon: GEAR-PAN-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Victor's Laurel, worn on the head (over the hair; hats hide the hair top): a victor's laurel in Pantheos style (design it from its name; in the game it gives: In Pantheos, the Rune Ring zone is 10% bigger). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-03-W: Gear: Messenger's Wingsandals (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-03-W.png`  
_Gear piece GEAR-PAN-03 (Pantheos). Icon: GEAR-PAN-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Messenger's Wingsandals, worn on the feet: Flag PAN_RELAY_DONE. Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-03-P: Gear: Messenger's Wingsandals (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-03-W_pose.png`  
_Gear piece GEAR-PAN-03 (Pantheos). Icon: GEAR-PAN-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Messenger's Wingsandals, worn on the feet: Flag PAN_RELAY_DONE. Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-04-W: Gear: Skald's Snow Boots (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-04-W.png`  
_Gear piece GEAR-PAN-04 (Pantheos). Icon: GEAR-PAN-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Skald's Snow Boots, worn on the feet: a skald's snow boots in Pantheos style (design it from its name; in the game it gives: No slipping on ice; normal walking speed in blizzards; Frost-type Echoes in the party gain 10% more EXP). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-04-P: Gear: Skald's Snow Boots (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-04-W_pose.png`  
_Gear piece GEAR-PAN-04 (Pantheos). Icon: GEAR-PAN-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Skald's Snow Boots, worn on the feet: a skald's snow boots in Pantheos style (design it from its name; in the game it gives: No slipping on ice; normal walking speed in blizzards; Frost-type Echoes in the party gain 10% more EXP). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-05-W: Gear: Falcon-Feather Cloak (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-05-W.png`  
_Gear piece GEAR-PAN-05 (Pantheos). Icon: GEAR-PAN-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Falcon-Feather Cloak, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a falcon-feather cloak in Pantheos style (design it from its name; in the game it gives: Glide 50% farther and land softly; Gale-type Echoes gain 10% more EXP (does not stack with the Wingsandals)). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-05-P: Gear: Falcon-Feather Cloak (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-05-W_pose.png`  
_Gear piece GEAR-PAN-05 (Pantheos). Icon: GEAR-PAN-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Falcon-Feather Cloak, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a falcon-feather cloak in Pantheos style (design it from its name; in the game it gives: Glide 50% farther and land softly; Gale-type Echoes gain 10% more EXP (does not stack with the Wingsandals)). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-06-W: Gear: Falconsight Pendant (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-06-W.png`  
_Gear piece GEAR-PAN-06 (Pantheos). Icon: GEAR-PAN-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Falconsight Pendant, worn as a small accessory (neck, wrist, belt or chest): a falconsight pendant in Pantheos style (design it from its name; in the game it gives: Hidden items sparkle on the map; in Pantheos, wild Divine-type Echoes appear 20% more often). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-06-P: Gear: Falconsight Pendant (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-06-W_pose.png`  
_Gear piece GEAR-PAN-06 (Pantheos). Icon: GEAR-PAN-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Falconsight Pendant, worn as a small accessory (neck, wrist, belt or chest): a falconsight pendant in Pantheos style (design it from its name; in the game it gives: Hidden items sparkle on the map; in Pantheos, wild Divine-type Echoes appear 20% more often). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-07-W: Gear: Reed-Linen Wrap (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-07-W.png`  
_Gear piece GEAR-PAN-07 (Pantheos). Icon: GEAR-PAN-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Reed-Linen Wrap, worn on the hips and legs: a reed-linen wrap in Pantheos style (design it from its name; in the game it gives: Surf 25% faster; Tide-type Echoes in the party gain 10% more EXP). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-07-P: Gear: Reed-Linen Wrap (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-07-W_pose.png`  
_Gear piece GEAR-PAN-07 (Pantheos). Icon: GEAR-PAN-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Reed-Linen Wrap, worn on the hips and legs: a reed-linen wrap in Pantheos style (design it from its name; in the game it gives: Surf 25% faster; Tide-type Echoes in the party gain 10% more EXP). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-08-W: Gear: Wayfinder's Star Compass (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-08-W.png`  
_Gear piece GEAR-PAN-08 (Pantheos). Icon: GEAR-PAN-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Wayfinder's Star Compass, worn as a small accessory (neck, wrist, belt or chest): a wayfinder's star compass in Pantheos style (design it from its name; in the game it gives: Menu shows the direction of the nearest shrine not used today; the Cloud Skiff sails straight to any visited isle from any pier). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-08-P: Gear: Wayfinder's Star Compass (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-08-W_pose.png`  
_Gear piece GEAR-PAN-08 (Pantheos). Icon: GEAR-PAN-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Wayfinder's Star Compass, worn as a small accessory (neck, wrist, belt or chest): a wayfinder's star compass in Pantheos style (design it from its name; in the game it gives: Menu shows the direction of the nearest shrine not used today; the Cloud Skiff sails straight to any visited isle from any pier). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-09-W: Gear: Firebird Plume Cap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-09-W.png`  
_Gear piece GEAR-PAN-09 (Pantheos). Icon: GEAR-PAN-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Firebird Plume Cap, worn on the head (over the hair; hats hide the hair top): a firebird plume cap in Pantheos style (design it from its name; in the game it gives: A small glow in dark places (half the reach of Light); at night, wild Blaze-type Echoes appear 20% more often). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-09-P: Gear: Firebird Plume Cap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-09-W_pose.png`  
_Gear piece GEAR-PAN-09 (Pantheos). Icon: GEAR-PAN-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Firebird Plume Cap, worn on the head (over the hair; hats hide the hair top): a firebird plume cap in Pantheos style (design it from its name; in the game it gives: A small glow in dark places (half the reach of Light); at night, wild Blaze-type Echoes appear 20% more often). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-10-W: Gear: Terrace Weaver's Poncho (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-10-W.png`  
_Gear piece GEAR-PAN-10 (Pantheos). Icon: GEAR-PAN-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Terrace Weaver's Poncho, worn on the torso and arms (over the shirt): a terrace weaver's poncho in Pantheos style (design it from its name; in the game it gives: Warm in cold places; Verdant-type Echoes gain 10% more EXP; in Pantheos, Offerings found on the ground come in pairs). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-10-P: Gear: Terrace Weaver's Poncho (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-10-W_pose.png`  
_Gear piece GEAR-PAN-10 (Pantheos). Icon: GEAR-PAN-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Terrace Weaver's Poncho, worn on the torso and arms (over the shirt): a terrace weaver's poncho in Pantheos style (design it from its name; in the game it gives: Warm in cold places; Verdant-type Echoes gain 10% more EXP; in Pantheos, Offerings found on the ground come in pairs). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-11-W: Gear: Storyteller's Satchel (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-11-W.png`  
_Gear piece GEAR-PAN-11 (Pantheos). Icon: GEAR-PAN-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Storyteller's Satchel, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a storyteller's satchel in Pantheos style (design it from its name; in the game it gives: After each won battle, 10% chance to find an Offering; in Pantheos, shrine riddles show the answer's first letter). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-11-P: Gear: Storyteller's Satchel (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-11-W_pose.png`  
_Gear piece GEAR-PAN-11 (Pantheos). Icon: GEAR-PAN-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Storyteller's Satchel, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a storyteller's satchel in Pantheos style (design it from its name; in the game it gives: After each won battle, 10% chance to find an Offering; in Pantheos, shrine riddles show the answer's first letter). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-12-W: Gear: Lantern-Silk Sash (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-12-W.png`  
_Gear piece GEAR-PAN-12 (Pantheos). Icon: GEAR-PAN-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Lantern-Silk Sash, worn on the hips and legs: a lantern-silk sash in Pantheos style (design it from its name; in the game it gives: At night in Pantheos, the Rune Ring needle spins 10% slower). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-12-P: Gear: Lantern-Silk Sash (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-12-W_pose.png`  
_Gear piece GEAR-PAN-12 (Pantheos). Icon: GEAR-PAN-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Lantern-Silk Sash, worn on the hips and legs: a lantern-silk sash in Pantheos style (design it from its name; in the game it gives: At night in Pantheos, the Rune Ring needle spins 10% slower). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-13-W: Gear: Harper's Woolen Cap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-13-W.png`  
_Gear piece GEAR-PAN-13 (Pantheos). Icon: GEAR-PAN-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Harper's Woolen Cap, worn on the head (over the hair; hats hide the hair top): a harper's woolen cap in Pantheos style (design it from its name; in the game it gives: Echoes gain Bond 25% faster from walking). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-13-P: Gear: Harper's Woolen Cap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-13-W_pose.png`  
_Gear piece GEAR-PAN-13 (Pantheos). Icon: GEAR-PAN-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Harper's Woolen Cap, worn on the head (over the hair; hats hide the hair top): a harper's woolen cap in Pantheos style (design it from its name; in the game it gives: Echoes gain Bond 25% faster from walking). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-14-W: Gear: Ballcourt Hip Guards (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-14-W.png`  
_Gear piece GEAR-PAN-14 (Pantheos). Icon: GEAR-PAN-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Ballcourt Hip Guards, worn on the hips and legs: a ballcourt hip guards in Pantheos style (design it from its name; in the game it gives: Brawl-type Echoes gain 15% more EXP; Twindillo-line Echoes appear twice as often at the Ballcourt). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-14-P: Gear: Ballcourt Hip Guards (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-14-W_pose.png`  
_Gear piece GEAR-PAN-14 (Pantheos). Icon: GEAR-PAN-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Ballcourt Hip Guards, worn on the hips and legs: a ballcourt hip guards in Pantheos style (design it from its name; in the game it gives: Brawl-type Echoes gain 15% more EXP; Twindillo-line Echoes appear twice as often at the Ballcourt). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-15-W: Gear: Hall Archivist's Robe (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PAN-15-W.png`  
_Gear piece GEAR-PAN-15 (Pantheos). Icon: GEAR-PAN-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Hall Archivist's Robe, worn on the torso and arms (over the shirt): a hall archivist's robe in Pantheos style (design it from its name; in the game it gives: In Pantheos, shrine riddles cross out one wrong answer, and each Offering has a 20% chance not to be used up). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PAN-15-P: Gear: Hall Archivist's Robe (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PAN-15-W_pose.png`  
_Gear piece GEAR-PAN-15 (Pantheos). Icon: GEAR-PAN-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Hall Archivist's Robe, worn on the torso and arms (over the shirt): a hall archivist's robe in Pantheos style (design it from its name; in the game it gives: In Pantheos, shrine riddles cross out one wrong answer, and each Offering has a 20% chance not to be used up). Realm style: Pantheos (marble white, gold leaf, lapis blue, jade green and sunset red). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear Respawn Reach

**PLY-GEAR-RES-01-W: Gear: Pixel Shades (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-01-W.png`  
_Gear piece GEAR-RES-01 (Respawn Reach). Icon: GEAR-RES-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Pixel Shades, worn on the head (over the hair; hats hide the hair top): Big square sunglasses with chunky pixel edges. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-01-P: Gear: Pixel Shades (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-01-W_pose.png`  
_Gear piece GEAR-RES-01 (Respawn Reach). Icon: GEAR-RES-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Pixel Shades, worn on the head (over the hair; hats hide the hair top): Big square sunglasses with chunky pixel edges. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-02-W: Gear: Lucky 1-Up Cap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-02-W.png`  
_Gear piece GEAR-RES-02 (Respawn Reach). Icon: GEAR-RES-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Lucky 1-Up Cap, worn on the head (over the hair; hats hide the hair top): Round green cap with a white heart and a tiny "+1" stitched on the brim. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-02-P: Gear: Lucky 1-Up Cap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-02-W_pose.png`  
_Gear piece GEAR-RES-02 (Respawn Reach). Icon: GEAR-RES-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Lucky 1-Up Cap, worn on the head (over the hair; hats hide the hair top): Round green cap with a white heart and a tiny "+1" stitched on the brim. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-03-W: Gear: Retro Headset (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-03-W.png`  
_Gear piece GEAR-RES-03 (Respawn Reach). Icon: GEAR-RES-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Retro Headset, worn on the head (over the hair; hats hide the hair top): Chunky grey-and-teal headphones with a little antenna that blinks. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-03-P: Gear: Retro Headset (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-03-W_pose.png`  
_Gear piece GEAR-RES-03 (Respawn Reach). Icon: GEAR-RES-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Retro Headset, worn on the head (over the hair; hats hide the hair top): Chunky grey-and-teal headphones with a little antenna that blinks. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-04-W: Gear: Checkpoint Helm (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-04-W.png`  
_Gear piece GEAR-RES-04 (Respawn Reach). Icon: GEAR-RES-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Checkpoint Helm, worn on the head (over the hair; hats hide the hair top): Silver helm with a green save-icon crest. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-04-P: Gear: Checkpoint Helm (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-04-W_pose.png`  
_Gear piece GEAR-RES-04 (Respawn Reach). Icon: GEAR-RES-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Checkpoint Helm, worn on the head (over the hair; hats hide the hair top): Silver helm with a green save-icon crest. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-05-W: Gear: High Score Hoodie (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-05-W.png`  
_Gear piece GEAR-RES-05 (Respawn Reach). Icon: GEAR-RES-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the High Score Hoodie, worn on the torso and arms (over the shirt): Black arcade-staff hoodie with neon "HI" on the back. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-05-P: Gear: High Score Hoodie (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-05-W_pose.png`  
_Gear piece GEAR-RES-05 (Respawn Reach). Icon: GEAR-RES-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the High Score Hoodie, worn on the torso and arms (over the shirt): Black arcade-staff hoodie with neon "HI" on the back. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-06-W: Gear: Checkpoint Mail (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-06-W.png`  
_Gear piece GEAR-RES-06 (Respawn Reach). Icon: GEAR-RES-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Checkpoint Mail, worn on the torso and arms (over the shirt): Silver chest plate with a green flag emblem. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-06-P: Gear: Checkpoint Mail (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-06-W_pose.png`  
_Gear piece GEAR-RES-06 (Respawn Reach). Icon: GEAR-RES-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Checkpoint Mail, worn on the torso and arms (over the shirt): Silver chest plate with a green flag emblem. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-07-W: Gear: Checkpoint Greaves (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-07-W.png`  
_Gear piece GEAR-RES-07 (Respawn Reach). Icon: GEAR-RES-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Checkpoint Greaves, worn on the hips and legs: Silver leg plates with green trim. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-07-P: Gear: Checkpoint Greaves (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-07-W_pose.png`  
_Gear piece GEAR-RES-07 (Respawn Reach). Icon: GEAR-RES-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Checkpoint Greaves, worn on the hips and legs: Silver leg plates with green trim. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-08-W: Gear: Speedrun Track Pants (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-08-W.png`  
_Gear piece GEAR-RES-08 (Respawn Reach). Icon: GEAR-RES-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Speedrun Track Pants, worn on the hips and legs: Swishy blue track pants with a stopwatch patch. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-08-P: Gear: Speedrun Track Pants (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-08-W_pose.png`  
_Gear piece GEAR-RES-08 (Respawn Reach). Icon: GEAR-RES-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Speedrun Track Pants, worn on the hips and legs: Swishy blue track pants with a stopwatch patch. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-09-W: Gear: Turbo Sneakers (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-09-W.png`  
_Gear piece GEAR-RES-09 (Respawn Reach). Icon: GEAR-RES-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Turbo Sneakers, worn on the feet: Bright orange runners with tiny lightning bolts. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-09-P: Gear: Turbo Sneakers (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-09-W_pose.png`  
_Gear piece GEAR-RES-09 (Respawn Reach). Icon: GEAR-RES-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Turbo Sneakers, worn on the feet: Bright orange runners with tiny lightning bolts. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-10-W: Gear: Girder Boots (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-10-W.png`  
_Gear piece GEAR-RES-10 (Respawn Reach). Icon: GEAR-RES-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Girder Boots, worn on the feet: Red work boots with springy yellow soles. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-10-P: Gear: Girder Boots (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-10-W_pose.png`  
_Gear piece GEAR-RES-10 (Respawn Reach). Icon: GEAR-RES-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Girder Boots, worn on the feet: Red work boots with springy yellow soles. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-11-W: Gear: Combo Wristband (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-11-W.png`  
_Gear piece GEAR-RES-11 (Respawn Reach). Icon: GEAR-RES-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Combo Wristband, worn as a small accessory (neck, wrist, belt or chest): Red sweatband with a "x10" combo counter. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-11-P: Gear: Combo Wristband (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-11-W_pose.png`  
_Gear piece GEAR-RES-11 (Respawn Reach). Icon: GEAR-RES-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Combo Wristband, worn as a small accessory (neck, wrist, belt or chest): Red sweatband with a "x10" combo counter. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-12-W: Gear: Lucky Ticket Charm (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-12-W.png`  
_Gear piece GEAR-RES-12 (Respawn Reach). Icon: GEAR-RES-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Lucky Ticket Charm, worn as a small accessory (neck, wrist, belt or chest): A gold arcade ticket on a string. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-12-P: Gear: Lucky Ticket Charm (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-12-W_pose.png`  
_Gear piece GEAR-RES-12 (Respawn Reach). Icon: GEAR-RES-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Lucky Ticket Charm, worn as a small accessory (neck, wrist, belt or chest): A gold arcade ticket on a string. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-13-W: Gear: Night Guard Badge (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-13-W.png`  
_Gear piece GEAR-RES-13 (Respawn Reach). Icon: GEAR-RES-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Night Guard Badge, worn as a small accessory (neck, wrist, belt or chest): Star-shaped guard badge with a little flashlight. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-13-P: Gear: Night Guard Badge (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-13-W_pose.png`  
_Gear piece GEAR-RES-13 (Respawn Reach). Icon: GEAR-RES-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Night Guard Badge, worn as a small accessory (neck, wrist, belt or chest): Star-shaped guard badge with a little flashlight. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-14-W: Gear: Pixel Wing Cape (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-14-W.png`  
_Gear piece GEAR-RES-14 (Respawn Reach). Icon: GEAR-RES-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Pixel Wing Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): Short sky-blue cape that flaps in 2 frames. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-14-P: Gear: Pixel Wing Cape (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-14-W_pose.png`  
_Gear piece GEAR-RES-14 (Respawn Reach). Icon: GEAR-RES-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Pixel Wing Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): Short sky-blue cape that flaps in 2 frames. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-15-W: Gear: Boombox Pack (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-RES-15-W.png`  
_Gear piece GEAR-RES-15 (Respawn Reach). Icon: GEAR-RES-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Boombox Pack, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A small square speaker backpack with glowing rings. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-RES-15-P: Gear: Boombox Pack (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-RES-15-W_pose.png`  
_Gear piece GEAR-RES-15 (Respawn Reach). Icon: GEAR-RES-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Boombox Pack, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A small square speaker backpack with glowing rings. Realm style: Respawn Reach (8-bit primaries, neon arcade glow, CRT scanline feel). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear Hollowmere

**PLY-GEAR-HOL-01-W: Gear: Trail Cargo Pants (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-01-W.png`  
_Gear piece GEAR-HOL-01 (Hollowmere). Icon: GEAR-HOL-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Trail Cargo Pants, worn on the hips and legs: a trail cargo pants in Hollowmere style (design it from its name; in the game it gives: Run 20% faster on every Hollowmere route and in towns). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-01-P: Gear: Trail Cargo Pants (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-01-W_pose.png`  
_Gear piece GEAR-HOL-01 (Hollowmere). Icon: GEAR-HOL-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Trail Cargo Pants, worn on the hips and legs: a trail cargo pants in Hollowmere style (design it from its name; in the game it gives: Run 20% faster on every Hollowmere route and in towns). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-02-W: Gear: Moon Pendant (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-02-W.png`  
_Gear piece GEAR-HOL-02 (Hollowmere). Icon: GEAR-HOL-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Moon Pendant, worn as a small accessory (neck, wrist, belt or chest): a moon pendant in Hollowmere style (design it from its name; in the game it gives: Shows tonight's moon on screen. On full-moon and new-moon nights, Dread-type wild Echoes appear more often). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-02-P: Gear: Moon Pendant (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-02-W_pose.png`  
_Gear piece GEAR-HOL-02 (Hollowmere). Icon: GEAR-HOL-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Moon Pendant, worn as a small accessory (neck, wrist, belt or chest): a moon pendant in Hollowmere style (design it from its name; in the game it gives: Shows tonight's moon on screen. On full-moon and new-moon nights, Dread-type wild Echoes appear more often). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-03-W: Gear: Mud Boots (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-03-W.png`  
_Gear piece GEAR-HOL-03 (Hollowmere). Icon: GEAR-HOL-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Mud Boots, worn on the feet: a mud boots in Hollowmere style (design it from its name; in the game it gives: Walk full speed through bog mud and sticky reeds; Evidence shadows in Gloomwater Bog spook less). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-03-P: Gear: Mud Boots (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-03-W_pose.png`  
_Gear piece GEAR-HOL-03 (Hollowmere). Icon: GEAR-HOL-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Mud Boots, worn on the feet: a mud boots in Hollowmere style (design it from its name; in the game it gives: Walk full speed through bog mud and sticky reeds; Evidence shadows in Gloomwater Bog spook less). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-04-W: Gear: Snowshoes (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-04-W.png`  
_Gear piece GEAR-HOL-04 (Hollowmere). Icon: GEAR-HOL-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Snowshoes, worn on the feet: a snowshoes in Hollowmere style (design it from its name; in the game it gives: Walk full speed in deep snow; +10% EXP for Frost-type Echoes). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-04-P: Gear: Snowshoes (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-04-W_pose.png`  
_Gear piece GEAR-HOL-04 (Hollowmere). Icon: GEAR-HOL-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Snowshoes, worn on the feet: a snowshoes in Hollowmere style (design it from its name; in the game it gives: Walk full speed in deep snow; +10% EXP for Frost-type Echoes). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-05-W: Gear: Fisher's Cable-Knit (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-05-W.png`  
_Gear piece GEAR-HOL-05 (Hollowmere). Icon: GEAR-HOL-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Fisher's Cable-Knit, worn on the torso and arms (over the shirt): a fisher's cable-knit in Hollowmere style (design it from its name; in the game it gives: Fish bite twice as fast; rare fished Echoes more likely). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-05-P: Gear: Fisher's Cable-Knit (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-05-W_pose.png`  
_Gear piece GEAR-HOL-05 (Hollowmere). Icon: GEAR-HOL-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Fisher's Cable-Knit, worn on the torso and arms (over the shirt): a fisher's cable-knit in Hollowmere style (design it from its name; in the game it gives: Fish bite twice as fast; rare fished Echoes more likely). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-06-W: Gear: Storyteller's Cloak (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-06-W.png`  
_Gear piece GEAR-HOL-06 (Hollowmere). Icon: GEAR-HOL-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Storyteller's Cloak, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a storyteller's cloak in Hollowmere style (design it from its name; in the game it gives: +10% EXP for Dread-type Echoes). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-06-P: Gear: Storyteller's Cloak (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-06-W_pose.png`  
_Gear piece GEAR-HOL-06 (Hollowmere). Icon: GEAR-HOL-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Storyteller's Cloak, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a storyteller's cloak in Hollowmere style (design it from its name; in the game it gives: +10% EXP for Dread-type Echoes). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-07-W: Gear: Miner's Headlamp (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-07-W.png`  
_Gear piece GEAR-HOL-07 (Hollowmere). Icon: GEAR-HOL-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Miner's Headlamp, worn on the head (over the hair; hats hide the hair top): a miner's headlamp in Hollowmere style (design it from its name; in the game it gives: Lights a small circle in dark caves (not a full Light); hidden items glint from far away; Metal-type wild Echoes appear more in Redrock Mesa). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-07-P: Gear: Miner's Headlamp (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-07-W_pose.png`  
_Gear piece GEAR-HOL-07 (Hollowmere). Icon: GEAR-HOL-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Miner's Headlamp, worn on the head (over the hair; hats hide the hair top): a miner's headlamp in Hollowmere style (design it from its name; in the game it gives: Lights a small circle in dark caves (not a full Light); hidden items glint from far away; Metal-type wild Echoes appear more in Redrock Mesa). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-08-W: Gear: Lantern Pack (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-08-W.png`  
_Gear piece GEAR-HOL-08 (Hollowmere). Icon: GEAR-HOL-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Lantern Pack, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a lantern pack in Hollowmere style (design it from its name; in the game it gives: Field ability Lantern Glow: counts as Light in dark places (like the Night Lantern); Blaze-type wild Echoes appear more at night). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-08-P: Gear: Lantern Pack (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-08-W_pose.png`  
_Gear piece GEAR-HOL-08 (Hollowmere). Icon: GEAR-HOL-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Lantern Pack, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a lantern pack in Hollowmere style (design it from its name; in the game it gives: Field ability Lantern Glow: counts as Light in dark places (like the Night Lantern); Blaze-type wild Echoes appear more at night). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-09-W: Gear: Night-Vision Goggles (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-09-W.png`  
_Gear piece GEAR-HOL-09 (Hollowmere). Icon: GEAR-HOL-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Night-Vision Goggles, worn on the head (over the hair; hats hide the hair top): a night-vision goggles in Hollowmere style (design it from its name; in the game it gives: See hidden Echoes in fog: shadows in fog show as outlines; Evidence photos focus one step faster at night). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-09-P: Gear: Night-Vision Goggles (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-09-W_pose.png`  
_Gear piece GEAR-HOL-09 (Hollowmere). Icon: GEAR-HOL-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Night-Vision Goggles, worn on the head (over the hair; hats hide the hair top): a night-vision goggles in Hollowmere style (design it from its name; in the game it gives: See hidden Echoes in fog: shadows in fog show as outlines; Evidence photos focus one step faster at night). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-10-W: Gear: Hex Star Badge (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-10-W.png`  
_Gear piece GEAR-HOL-10 (Hollowmere). Icon: GEAR-HOL-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Hex Star Badge, worn as a small accessory (neck, wrist, belt or chest): a hex star badge in Hollowmere style (design it from its name; in the game it gives: Field ability: switch on to meet half as many wild Echoes (switch off any time)). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-10-P: Gear: Hex Star Badge (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-10-W_pose.png`  
_Gear piece GEAR-HOL-10 (Hollowmere). Icon: GEAR-HOL-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Hex Star Badge, worn as a small accessory (neck, wrist, belt or chest): a hex star badge in Hollowmere style (design it from its name; in the game it gives: Field ability: switch on to meet half as many wild Echoes (switch off any time)). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-11-W: Gear: Fog-Knit Scarf (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-11-W.png`  
_Gear piece GEAR-HOL-11 (Hollowmere). Icon: GEAR-HOL-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Fog-Knit Scarf, worn as a small accessory (neck, wrist, belt or chest): a fog-knit scarf in Hollowmere style (design it from its name; in the game it gives: Spirit-type wild Echoes appear more often in fog). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-11-P: Gear: Fog-Knit Scarf (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-11-W_pose.png`  
_Gear piece GEAR-HOL-11 (Hollowmere). Icon: GEAR-HOL-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Fog-Knit Scarf, worn as a small accessory (neck, wrist, belt or chest): a fog-knit scarf in Hollowmere style (design it from its name; in the game it gives: Spirit-type wild Echoes appear more often in fog). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-12-W: Gear: Ranger Hat (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-12-W.png`  
_Gear piece GEAR-HOL-12 (Hollowmere). Icon: GEAR-HOL-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Ranger Hat, worn on the head (over the hair; hats hide the hair top): a ranger hat in Hollowmere style (design it from its name; in the game it gives: +10% Ink success (wider Rune Ring zone) in Hollowmere). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-12-P: Gear: Ranger Hat (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-12-W_pose.png`  
_Gear piece GEAR-HOL-12 (Hollowmere). Icon: GEAR-HOL-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Ranger Hat, worn on the head (over the hair; hats hide the hair top): a ranger hat in Hollowmere style (design it from its name; in the game it gives: +10% Ink success (wider Rune Ring zone) in Hollowmere). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-13-W: Gear: Hip Waders (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-13-W.png`  
_Gear piece GEAR-HOL-13 (Hollowmere). Icon: GEAR-HOL-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Hip Waders, worn on the hips and legs: a hip waders in Hollowmere style (design it from its name; in the game it gives: Field ability: wade across shallow fords (marked on the map; never needed for the story) and fish from them). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-13-P: Gear: Hip Waders (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-13-W_pose.png`  
_Gear piece GEAR-HOL-13 (Hollowmere). Icon: GEAR-HOL-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Hip Waders, worn on the hips and legs: a hip waders in Hollowmere style (design it from its name; in the game it gives: Field ability: wade across shallow fords (marked on the map; never needed for the story) and fish from them). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-14-W: Gear: Straw Rain Hat (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-14-W.png`  
_Gear piece GEAR-HOL-14 (Hollowmere). Icon: GEAR-HOL-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Straw Rain Hat, worn on the head (over the hair; hats hide the hair top): a straw rain hat in Hollowmere style (design it from its name; in the game it gives: Evidence shadows don't flee in the rain; Tide-type wild Echoes appear more in rain). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-14-P: Gear: Straw Rain Hat (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-14-W_pose.png`  
_Gear piece GEAR-HOL-14 (Hollowmere). Icon: GEAR-HOL-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Straw Rain Hat, worn on the head (over the hair; hats hide the hair top): a straw rain hat in Hollowmere style (design it from its name; in the game it gives: Evidence shadows don't flee in the rain; Tide-type wild Echoes appear more in rain). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-15-W: Gear: Monster-Hunter Coat (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-15-W.png`  
_Gear piece GEAR-HOL-15 (Hollowmere). Icon: GEAR-HOL-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Monster-Hunter Coat, worn on the torso and arms (over the shirt): a monster-hunter coat in Hollowmere style (design it from its name; in the game it gives: Hunter's Instinct: the first photo of a species you've never photographed counts as two (in Hollowmere)). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-15-P: Gear: Monster-Hunter Coat (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-15-W_pose.png`  
_Gear piece GEAR-HOL-15 (Hollowmere). Icon: GEAR-HOL-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Monster-Hunter Coat, worn on the torso and arms (over the shirt): a monster-hunter coat in Hollowmere style (design it from its name; in the game it gives: Hunter's Instinct: the first photo of a species you've never photographed counts as two (in Hollowmere)). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-16-W: Gear: Tinfoil Hat (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-16-W.png`  
_Gear piece GEAR-HOL-16 (Hollowmere). Icon: GEAR-HOL-16 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Tinfoil Hat, worn on the head (over the hair; hats hide the hair top): a tinfoil hat in Hollowmere style (design it from its name; in the game it gives: +10% EXP for Mind-type Echoes. Also blocks mind rays. Probably.). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-16-P: Gear: Tinfoil Hat (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-16-W_pose.png`  
_Gear piece GEAR-HOL-16 (Hollowmere). Icon: GEAR-HOL-16 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Tinfoil Hat, worn on the head (over the hair; hats hide the hair top): a tinfoil hat in Hollowmere style (design it from its name; in the game it gives: +10% EXP for Mind-type Echoes. Also blocks mind rays. Probably.). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-17-W: Gear: Hunter's Trophy Cord (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-HOL-17-W.png`  
_Gear piece GEAR-HOL-17 (Hollowmere). Icon: GEAR-HOL-17 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Hunter's Trophy Cord, worn as a small accessory (neck, wrist, belt or chest): a hunter's trophy cord in Hollowmere style (design it from its name; in the game it gives: +10% EXP for Shadow-type Echoes). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-HOL-17-P: Gear: Hunter's Trophy Cord (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-HOL-17-W_pose.png`  
_Gear piece GEAR-HOL-17 (Hollowmere). Icon: GEAR-HOL-17 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Hunter's Trophy Cord, worn as a small accessory (neck, wrist, belt or chest): a hunter's trophy cord in Hollowmere style (design it from its name; in the game it gives: +10% EXP for Shadow-type Echoes). Realm style: Hollowmere (misty green, swamp brown, moonlight blue and campfire orange). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear The Midnight Marquee

**PLY-GEAR-MAR-01-W: Gear: Double-Feature 3D Glasses (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-01-W.png`  
_Gear piece GEAR-MAR-01 (The Midnight Marquee). Icon: GEAR-MAR-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Double-Feature 3D Glasses, worn on the head (over the hair; hats hide the hair top): Heavy chrome frames, one red lens and one blue lens, a little "STARLITE" stamp on the arm. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-01-P: Gear: Double-Feature 3D Glasses (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-01-W_pose.png`  
_Gear piece GEAR-MAR-01 (The Midnight Marquee). Icon: GEAR-MAR-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Double-Feature 3D Glasses, worn on the head (over the hair; hats hide the hair top): Heavy chrome frames, one red lens and one blue lens, a little "STARLITE" stamp on the arm. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-02-W: Gear: Usher's Pillbox Cap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-02-W.png`  
_Gear piece GEAR-MAR-02 (The Midnight Marquee). Icon: GEAR-MAR-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Usher's Pillbox Cap, worn on the head (over the hair; hats hide the hair top): A round red usher's cap with gold piping and a tiny brass flashlight clipped to the brim. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-02-P: Gear: Usher's Pillbox Cap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-02-W_pose.png`  
_Gear piece GEAR-MAR-02 (The Midnight Marquee). Icon: GEAR-MAR-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Usher's Pillbox Cap, worn on the head (over the hair; hats hide the hair top): A round red usher's cap with gold piping and a tiny brass flashlight clipped to the brim. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-03-W: Gear: Silent-Star Bowler (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-03-W.png`  
_Gear piece GEAR-MAR-03 (The Midnight Marquee). Icon: GEAR-MAR-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Silent-Star Bowler, worn on the head (over the hair; hats hide the hair top): A dusty black bowler hat with a sepia ribbon and a white film-strip band. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-03-P: Gear: Silent-Star Bowler (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-03-W_pose.png`  
_Gear piece GEAR-MAR-03 (The Midnight Marquee). Icon: GEAR-MAR-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Silent-Star Bowler, worn on the head (over the hair; hats hide the hair top): A dusty black bowler hat with a sepia ribbon and a white film-strip band. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-04-W: Gear: Letterman Jacket (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-04-W.png`  
_Gear piece GEAR-MAR-04 (The Midnight Marquee). Icon: GEAR-MAR-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Letterman Jacket, worn on the torso and arms (over the shirt): A maroon wool varsity jacket with cream sleeves and a big stitched "D" for Dreamlane, plus a patch of a running sneaker. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-04-P: Gear: Letterman Jacket (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-04-W_pose.png`  
_Gear piece GEAR-MAR-04 (The Midnight Marquee). Icon: GEAR-MAR-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Letterman Jacket, worn on the torso and arms (over the shirt): A maroon wool varsity jacket with cream sleeves and a big stitched "D" for Dreamlane, plus a patch of a running sneaker. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-05-W: Gear: Lighthouse Rain Slicker (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-05-W.png`  
_Gear piece GEAR-MAR-05 (The Midnight Marquee). Icon: GEAR-MAR-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Lighthouse Rain Slicker, worn on the torso and arms (over the shirt): A bright yellow fisherman's slicker with a hood and toggles, a tiny lighthouse embroidered on the pocket. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-05-P: Gear: Lighthouse Rain Slicker (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-05-W_pose.png`  
_Gear piece GEAR-MAR-05 (The Midnight Marquee). Icon: GEAR-MAR-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Lighthouse Rain Slicker, worn on the torso and arms (over the shirt): A bright yellow fisherman's slicker with a hood and toggles, a tiny lighthouse embroidered on the pocket. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-06-W: Gear: Stunt Double Cargo Pants (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-06-W.png`  
_Gear piece GEAR-MAR-06 (The Midnight Marquee). Icon: GEAR-MAR-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Stunt Double Cargo Pants, worn on the hips and legs: Padded khaki cargo pants with yellow knee pads and a stripe of reflective tape. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-06-P: Gear: Stunt Double Cargo Pants (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-06-W_pose.png`  
_Gear piece GEAR-MAR-06 (The Midnight Marquee). Icon: GEAR-MAR-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Stunt Double Cargo Pants, worn on the hips and legs: Padded khaki cargo pants with yellow knee pads and a stripe of reflective tape. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-07-W: Gear: Dreamwalker Pajama Pants (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-07-W.png`  
_Gear piece GEAR-MAR-07 (The Midnight Marquee). Icon: GEAR-MAR-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Dreamwalker Pajama Pants, worn on the hips and legs: Soft navy pajama trousers printed with little crescent moons and floating doors. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-07-P: Gear: Dreamwalker Pajama Pants (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-07-W_pose.png`  
_Gear piece GEAR-MAR-07 (The Midnight Marquee). Icon: GEAR-MAR-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Dreamwalker Pajama Pants, worn on the hips and legs: Soft navy pajama trousers printed with little crescent moons and floating doors. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-08-W: Gear: Carhop Roller Skates (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-08-W.png`  
_Gear piece GEAR-MAR-08 (The Midnight Marquee). Icon: GEAR-MAR-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Carhop Roller Skates, worn on the feet: Cherry-red roller skates with white laces and glittery wheels. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-08-P: Gear: Carhop Roller Skates (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-08-W_pose.png`  
_Gear piece GEAR-MAR-08 (The Midnight Marquee). Icon: GEAR-MAR-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Carhop Roller Skates, worn on the feet: Cherry-red roller skates with white laces and glittery wheels. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-09-W: Gear: Snowdrift Lodge Boots (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-09-W.png`  
_Gear piece GEAR-MAR-09 (The Midnight Marquee). Icon: GEAR-MAR-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Snowdrift Lodge Boots, worn on the feet: Tall fur-trimmed brown boots with red laces and spiky grip soles. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-09-P: Gear: Snowdrift Lodge Boots (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-09-W_pose.png`  
_Gear piece GEAR-MAR-09 (The Midnight Marquee). Icon: GEAR-MAR-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Snowdrift Lodge Boots, worn on the feet: Tall fur-trimmed brown boots with red laces and spiky grip soles. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-10-W: Gear: Tiptoe Slippers (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-10-W.png`  
_Gear piece GEAR-MAR-10 (The Midnight Marquee). Icon: GEAR-MAR-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Tiptoe Slippers, worn on the feet: Grey felt slippers with soft round toes, stitched with a little "shh". Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-10-P: Gear: Tiptoe Slippers (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-10-W_pose.png`  
_Gear piece GEAR-MAR-10 (The Midnight Marquee). Icon: GEAR-MAR-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Tiptoe Slippers, worn on the feet: Grey felt slippers with soft round toes, stitched with a little "shh". Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-11-W: Gear: Scream Queen Sash (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-11-W.png`  
_Gear piece GEAR-MAR-11 (The Midnight Marquee). Icon: GEAR-MAR-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Scream Queen Sash, worn as a small accessory (neck, wrist, belt or chest): A satin sash in midnight blue, embroidered with tiny silver film reels and the words SCREAM-OFF CHAMPION. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-11-P: Gear: Scream Queen Sash (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-11-W_pose.png`  
_Gear piece GEAR-MAR-11 (The Midnight Marquee). Icon: GEAR-MAR-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Scream Queen Sash, worn as a small accessory (neck, wrist, belt or chest): A satin sash in midnight blue, embroidered with tiny silver film reels and the words SCREAM-OFF CHAMPION. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-12-W: Gear: Counselor's Friendship Lanyard (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-12-W.png`  
_Gear piece GEAR-MAR-12 (The Midnight Marquee). Icon: GEAR-MAR-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Counselor's Friendship Lanyard, worn as a small accessory (neck, wrist, belt or chest): A braided lanyard in camp colors, green, orange and white, with a whistle-shaped wooden bead. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-12-P: Gear: Counselor's Friendship Lanyard (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-12-W_pose.png`  
_Gear piece GEAR-MAR-12 (The Midnight Marquee). Icon: GEAR-MAR-12 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Counselor's Friendship Lanyard, worn as a small accessory (neck, wrist, belt or chest): A braided lanyard in camp colors, green, orange and white, with a whistle-shaped wooden bead. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-13-W: Gear: Prop Master's Tool Belt (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-13-W.png`  
_Gear piece GEAR-MAR-13 (The Midnight Marquee). Icon: GEAR-MAR-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Prop Master's Tool Belt, worn as a small accessory (neck, wrist, belt or chest): A worn leather belt with a hammer loop, a roll of gaffer tape and a pocket of rubber bats. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-13-P: Gear: Prop Master's Tool Belt (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-13-W_pose.png`  
_Gear piece GEAR-MAR-13 (The Midnight Marquee). Icon: GEAR-MAR-13 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Prop Master's Tool Belt, worn as a small accessory (neck, wrist, belt or chest): A worn leather belt with a hammer loop, a roll of gaffer tape and a pocket of rubber bats. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-14-W: Gear: Final Survivor Flashlight Pack (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-14-W.png`  
_Gear piece GEAR-MAR-14 (The Midnight Marquee). Icon: GEAR-MAR-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Final Survivor Flashlight Pack, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A battered orange backpack with a big round flashlight strapped to each shoulder strap and a first-aid patch. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-14-P: Gear: Final Survivor Flashlight Pack (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-14-W_pose.png`  
_Gear piece GEAR-MAR-14 (The Midnight Marquee). Icon: GEAR-MAR-14 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Final Survivor Flashlight Pack, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A battered orange backpack with a big round flashlight strapped to each shoulder strap and a first-aid patch. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-15-W: Gear: Duskmoth Opera Cape (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-15-W.png`  
_Gear piece GEAR-MAR-15 (The Midnight Marquee). Icon: GEAR-MAR-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Duskmoth Opera Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A long cape shaped like folded moth wings, dusk-purple outside, lined with a starry gold movie-palace ceiling pattern. A moth-shaped clasp, no collar. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-15-P: Gear: Duskmoth Opera Cape (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-15-W_pose.png`  
_Gear piece GEAR-MAR-15 (The Midnight Marquee). Icon: GEAR-MAR-15 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Duskmoth Opera Cape, worn on the back (it shows behind the body facing down and left, and covers the back facing up): A long cape shaped like folded moth wings, dusk-purple outside, lined with a starry gold movie-palace ceiling pattern. A moth-shaped clasp, no collar. Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear Prologue Village

**PLY-GEAR-PRO-01-W: Gear: Echoweaver Cap (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-01-W.png`  
_Gear piece GEAR-PRO-01 (Prologue Village). Icon: GEAR-PRO-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Echoweaver Cap, worn on the head (over the hair; hats hide the hair top): a echoweaver cap in Prologue Village style (design it from its name; in the game it gives: None). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-01-P: Gear: Echoweaver Cap (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-01-W_pose.png`  
_Gear piece GEAR-PRO-01 (Prologue Village). Icon: GEAR-PRO-01 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Echoweaver Cap, worn on the head (over the hair; hats hide the hair top): a echoweaver cap in Prologue Village style (design it from its name; in the game it gives: None). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-02-W: Gear: Echoweaver Jacket (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-02-W.png`  
_Gear piece GEAR-PRO-02 (Prologue Village). Icon: GEAR-PRO-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Echoweaver Jacket, worn on the torso and arms (over the shirt): a echoweaver jacket in Prologue Village style (design it from its name; in the game it gives: None). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-02-P: Gear: Echoweaver Jacket (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-02-W_pose.png`  
_Gear piece GEAR-PRO-02 (Prologue Village). Icon: GEAR-PRO-02 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Echoweaver Jacket, worn on the torso and arms (over the shirt): a echoweaver jacket in Prologue Village style (design it from its name; in the game it gives: None). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-03-W: Gear: Baker's Scarf (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-03-W.png`  
_Gear piece GEAR-PRO-03 (Prologue Village). Icon: GEAR-PRO-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Baker's Scarf, worn as a small accessory (neck, wrist, belt or chest): a baker's scarf in Prologue Village style (design it from its name; in the game it gives: Healing items +10 HP [heal]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-03-P: Gear: Baker's Scarf (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-03-W_pose.png`  
_Gear piece GEAR-PRO-03 (Prologue Village). Icon: GEAR-PRO-03 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Baker's Scarf, worn as a small accessory (neck, wrist, belt or chest): a baker's scarf in Prologue Village style (design it from its name; in the game it gives: Healing items +10 HP [heal]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-04-W: Gear: Rival's Headband (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-04-W.png`  
_Gear piece GEAR-PRO-04 (Prologue Village). Icon: GEAR-PRO-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Rival's Headband, worn on the head (over the hair; hats hide the hair top): a rival's headband in Prologue Village style (design it from its name; in the game it gives: Ki +15% EXP [exp]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-04-P: Gear: Rival's Headband (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-04-W_pose.png`  
_Gear piece GEAR-PRO-04 (Prologue Village). Icon: GEAR-PRO-04 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Rival's Headband, worn on the head (over the hair; hats hide the hair top): a rival's headband in Prologue Village style (design it from its name; in the game it gives: Ki +15% EXP [exp]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-05-W: Gear: Sakura Sandals (Shoes), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-05-W.png`  
_Gear piece GEAR-PRO-05 (Prologue Village). Icon: GEAR-PRO-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Sakura Sandals, worn on the feet: a sakura sandals in Prologue Village style (design it from its name; in the game it gives: Run ×1.15 [run]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-05-P: Gear: Sakura Sandals (Shoes), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-05-W_pose.png`  
_Gear piece GEAR-PRO-05 (Prologue Village). Icon: GEAR-PRO-05 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Sakura Sandals, worn on the feet: a sakura sandals in Prologue Village style (design it from its name; in the game it gives: Run ×1.15 [run]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-06-W: Gear: Blossom Scarf (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-06-W.png`  
_Gear piece GEAR-PRO-06 (Prologue Village). Icon: GEAR-PRO-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Blossom Scarf, worn as a small accessory (neck, wrist, belt or chest): a blossom scarf in Prologue Village style (design it from its name; in the game it gives: Ink ×1.15 [ink]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-06-P: Gear: Blossom Scarf (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-06-W_pose.png`  
_Gear piece GEAR-PRO-06 (Prologue Village). Icon: GEAR-PRO-06 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Blossom Scarf, worn as a small accessory (neck, wrist, belt or chest): a blossom scarf in Prologue Village style (design it from its name; in the game it gives: Ink ×1.15 [ink]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-07-W: Gear: Petal Hairpin (Head), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-07-W.png`  
_Gear piece GEAR-PRO-07 (Prologue Village). Icon: GEAR-PRO-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Petal Hairpin, worn on the head (over the hair; hats hide the hair top): a petal hairpin in Prologue Village style (design it from its name; in the game it gives: Rare wild Echoes more often [luck ×1.5]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-07-P: Gear: Petal Hairpin (Head), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-07-W_pose.png`  
_Gear piece GEAR-PRO-07 (Prologue Village). Icon: GEAR-PRO-07 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Petal Hairpin, worn on the head (over the hair; hats hide the hair top): a petal hairpin in Prologue Village style (design it from its name; in the game it gives: Rare wild Echoes more often [luck ×1.5]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-08-W: Gear: Dojo Gi (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-08-W.png`  
_Gear piece GEAR-PRO-08 (Prologue Village). Icon: GEAR-PRO-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Dojo Gi, worn on the torso and arms (over the shirt): a dojo gi in Prologue Village style (design it from its name; in the game it gives: All Echoes +10% EXP [exp]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-08-P: Gear: Dojo Gi (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-08-W_pose.png`  
_Gear piece GEAR-PRO-08 (Prologue Village). Icon: GEAR-PRO-08 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Dojo Gi, worn on the torso and arms (over the shirt): a dojo gi in Prologue Village style (design it from its name; in the game it gives: All Echoes +10% EXP [exp]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-09-W: Gear: Ink Satchel (Back), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-09-W.png`  
_Gear piece GEAR-PRO-09 (Prologue Village). Icon: GEAR-PRO-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Ink Satchel, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a ink satchel in Prologue Village style (design it from its name; in the game it gives: Ink ×1.05 [ink]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-09-P: Gear: Ink Satchel (Back), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-09-W_pose.png`  
_Gear piece GEAR-PRO-09 (Prologue Village). Icon: GEAR-PRO-09 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Ink Satchel, worn on the back (it shows behind the body facing down and left, and covers the back facing up): a ink satchel in Prologue Village style (design it from its name; in the game it gives: Ink ×1.05 [ink]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-10-W: Gear: Merchant's Badge (Accessory), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-10-W.png`  
_Gear piece GEAR-PRO-10 (Prologue Village). Icon: GEAR-PRO-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Merchant's Badge, worn as a small accessory (neck, wrist, belt or chest): a merchant's badge in Prologue Village style (design it from its name; in the game it gives: Shop ×0.9 [shop]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-10-P: Gear: Merchant's Badge (Accessory), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-10-W_pose.png`  
_Gear piece GEAR-PRO-10 (Prologue Village). Icon: GEAR-PRO-10 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Merchant's Badge, worn as a small accessory (neck, wrist, belt or chest): a merchant's badge in Prologue Village style (design it from its name; in the game it gives: Shop ×0.9 [shop]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-11-W: Gear: Explorer Shorts (Bottom), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-PRO-11-W.png`  
_Gear piece GEAR-PRO-11 (Prologue Village). Icon: GEAR-PRO-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Explorer Shorts, worn on the hips and legs: a explorer shorts in Prologue Village style (design it from its name; in the game it gives: Run ×1.05 [run]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-PRO-11-P: Gear: Explorer Shorts (Bottom), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-PRO-11-W_pose.png`  
_Gear piece GEAR-PRO-11 (Prologue Village). Icon: GEAR-PRO-11 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Explorer Shorts, worn on the hips and legs: a explorer shorts in Prologue Village style (design it from its name; in the game it gives: Run ×1.05 [run]). Realm style: Prologue Village (cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

### Gear The Midnight Marquee

**PLY-GEAR-MAR-16-W: Gear: Marquee Tee (Top), overworld layer**  
Final size: 384 x 576. File: `assets/player/PLY-GEAR-MAR-16-W.png`  
_Gear piece GEAR-MAR-16 (The Midnight Marquee). Icon: GEAR-MAR-16 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step: ONLY the Marquee Tee, worn on the torso and arms (over the shirt): a marquee tee in The Midnight Marquee style (design it from its name; in the game it gives: Cosmetic, no power-up). Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

**PLY-GEAR-MAR-16-P: Gear: Marquee Tee (Top), pose layer**  
Final size: 512 x 768. File: `assets/player/PLY-GEAR-MAR-16-W_pose.png`  
_Gear piece GEAR-MAR-16 (The Midnight Marquee). Icon: GEAR-MAR-16 in Section 7._

```
Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, plain solid white background, no text, no letters, no numbers, no border, no watermark. EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it: ONLY the Marquee Tee, worn on the torso and arms (over the shirt): a marquee tee in The Midnight Marquee style (design it from its name; in the game it gives: Cosmetic, no power-up). Realm style: The Midnight Marquee (blood-moon red, midnight purple, old-film sepia and flickering projector white). An original design, no famous character's costume or emblem. Draw it in full color. Leave everything else untouched.
```

