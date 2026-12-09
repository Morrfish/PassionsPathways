// Ink Dojo — brush packs, brush tips and screentone patterns.
//
// A brush is a plain object. Every field is optional except id, name and pack:
//   size        width in page pixels at full pressure
//   minSize     width at zero pressure, as a fraction of size (1 = no pressure change)
//   curve       pressure curve; <1 gets thick sooner, >1 stays thin longer
//   opacity     whole-stroke opacity (overlaps inside one stroke never get darker)
//   flow        how much each dab adds (low = airbrush build-up)
//   pressOpacity  pressure also changes opacity
//   spacing     distance between dabs, as a fraction of the dab width
//   tip         a tip shape from TIP_NAMES (round, soft, grain, star, ... skyline, pine, books ...)
//   flippable   offer the 'Flip stamp' option (eyes: one stamp for both sides of the face)
//   backfill    paint white inside the stamp's outline first, so it covers whatever is behind it
//   variants    n differently-drawn copies of the tip picked at random per dab (skylines, trees, crowds)
//   angleFollow turn the tip with the stroke direction;  angle  fixed tip angle in degrees
//   jitterSize, jitterAngle (0..1), scatter (fraction of size)
//   taperIn, taperOut   length of the thin start and end, in page pixels
//   taperFrac   taper as a fraction of the whole line (speed lines)
//   tool        paint | erase
//   color       null = the current color, or a fixed color such as '#ffffff' (white-out)
//   tone        {kind:'dots'|'lines'|'diag'|'cross'|'noise', cell, value}  paints a screentone pattern
//   halftone    {cell}  soft build-up that turns into a dot screentone when you lift the pen
//   straight    always a straight line from where you start to where you lift (speed lines)
//   magnet      suggested Ink Magnet setting for this brush (true/false)

export const PACKS = [
  {id:'basics',  name:'Basics',            icon:'✒️', blurb:'Everyday inking, white-out and erasers',
   about:'The everyday kit every page needs: a reliable inking pen, white-out for fixes, black fill and erasers.',
   tips:'Sketch with the Sketch Pencil on the Sketch layer, then ink on the Inks layer with Magnet on.'},
  {id:'shonen',  name:'Shōnen Action',     icon:'🔥', blurb:'Bold G-pen lines, heavy blacks, speed and impact',
   about:'Battle and adventure manga: thick-to-thin G-pen outlines, big solid blacks, speed lines, impact bursts and cracked ground.',
   tips:'Press hard on the outside contour and lightly inside. Put effects on their own layer so you can erase where they cross faces.'},
  {id:'shojo',   name:'Shōjo Romance',     icon:'🌸', blurb:'Delicate maru-pen lines, long hair strokes, sparkles and soft tone',
   about:'Romance and drama: very fine maru-pen lines, long flowing hair, sparkling eyes, petals, bubbles and soft glowing tone backgrounds.',
   tips:'Keep lines thin and light. Use Soft Glow Tone and Flower Bokeh behind characters during emotional moments.'},
  {id:'seinen',  name:'Seinen Grit',       icon:'🗡️', blurb:'Scratchy dip pen, dry brush and crosshatching',
   about:'Older-reader drama and action: scratchy dip-pen lines, dry brush, dense crosshatching, stipple and gritty textures for realism.',
   tips:'Build shadows with Hatching Lines first, then crosshatch the darkest parts.'},
  {id:'gekiga',  name:'Gekiga Classic',    icon:'🖌️', blurb:'Swelling fude brush and sumi ink like classic dramatic manga',
   about:'Classic dramatic manga with a brush: big swelling fude strokes, sumi chisel marks, heavy contours and ink drips.',
   tips:'Turn Steady down a little so the brush keeps its lively swell.'},
  {id:'horror',  name:'Horror',            icon:'👁️', blurb:'Trembling lines, gloom, drips, cracks and dark stipple',
   about:'Horror manga: nervous trembling lines, dense black, gloom lines over faces, dripping ink, cracks and creeping stipple shadows.',
   tips:'Use Gloom Lines over a character\'s eyes for dread. Shiver Line works best slowly with Steady at 0.'},
  {id:'josei',   name:'Josei & Slice of Life', icon:'☕', blurb:'Gentle liners, soft pencil tone and everyday textures',
   about:'Everyday and grown-up stories: calm, even liners, soft pencil-like shading, plants, light through windows and gentle tones.',
   tips:'Soft Pencil Tone on a Multiply layer gives a warm, hand-made look.'},
  {id:'fantasy', name:'Fantasy & Isekai',  icon:'🐉', blurb:'Magic sparkles, flames, feathers, clouds and leaves',
   about:'Fantasy and other-world adventures: magic sparkles and runes, flames, feathers, leaves, clouds and starry skies.',
   tips:'Paint Magic Glow on a layer set to Screen blend in white over dark areas.'},
  {id:'mecha',   name:'Mecha & Sci-fi',    icon:'🤖', blurb:'Ruler-straight tech pens, panel lines, rivets and grid tone',
   about:'Robots and space: hard even tech-pen lines, ruler-straight panel lines, rivets, lasers and grid tones.',
   tips:'Turn on 📐 Perspective and Hold-to-straighten for machinery.'},
  {id:'sports',  name:'Sports',            icon:'🏀', blurb:'Motion streaks, sweat, dust kicks and speed blur',
   about:'Sports manga: motion streaks behind fast moves, sweat drops, dust kicked up, speed-blur tone and impact hits.',
   tips:'Drag Motion Streak in the direction the body moves; use the Speed lines tool (U) for whole panels.'},
  {id:'gag',     name:'Gag & Yonkoma',     icon:'😂', blurb:'Bouncy lines, sweat drops, anger veins, swirls and blush',
   about:'Comedy and four-panel strips: bouncy marker lines and all the emotion symbols — sweat drops, anger veins, dizzy swirls, blush and music notes.',
   tips:'Stamp the emotion marks big and slightly overlapping the head.'},
  {id:'chibi',   name:'Chibi & Kodomo',    icon:'⭐', blurb:'Round even lines and cute stamps',
   about:'Cute and kids\' manga: round, even, friendly lines, stars, hearts and pastel tones.',
   tips:'Mono Line with Steady at 6+ gives super-smooth round shapes.'},
  {id:'webtoon', name:'Webtoon Clean',     icon:'📱', blurb:'Clean digital liners, cel shading and airbrush for color',
   about:'Scrolling color comics: clean digital lines, flat cel shading, soft airbrush and glow.',
   tips:'Put colors on a layer under the Inks, and shading on a Multiply layer clipped to the colors.'},
  {id:'tones',   name:'Screentones',       icon:'▦',  blurb:'Dot, line, hatch, sand, pattern and gradient tones',
   about:'Every kind of screentone: dots from light to dark, lines, hatching, sand, patterns (brick, wood, scales, checks, hearts, stars) and gradient tone.',
   tips:'Lasso (L) or Fill (F) can also fill with any of these: set "Fill with → Screentone".'},
  {id:'textures',name:'Textures',          icon:'🪵', blurb:'Wood, brick, scales, grass, fur, rock, clouds, rain and more',
   about:'Surfaces and nature: wood grain, bricks, scales, grass, fur, rocks, clouds, smoke, rain, snow, charcoal and stipple.',
   tips:'Paint textures on their own layer, then use "Keep inside existing ink" or clip them to the shape below.'},
  {id:'effects', name:'Effects & Emotions',icon:'💥', blurb:'Bursts, sparkles, lightning, petals, bubbles and emotion marks',
   about:'Manga symbols and effects: impact bursts, sparkles, light rays, lightning, petals, bubbles, and emotion marks like sweat, anger veins, blush, gloom and swirls.',
   tips:'Also try the 💨 Speed lines (U) and 🎯 Focus lines (O) tools for whole-panel effects.'},
  {id:'eyes',    name:'Eyes & Expressions', icon:'👀', blurb:'Eyes in every style and mood, brows, noses, mouths and expression marks',
   about:'Faces in one place: eyes for shōjo, shōnen, realistic and chibi styles and for every mood (sharp, sleepy, shocked, angry, worried, crying, happy, closed, wink, heart, star, dizzy, knocked-out, blank), eyebrows, noses, mouths (smile, grin, shout, frown, cat, nervous, smirk, surprised, fang, gritted teeth, tongue out) and expression marks (tear streams, shock lines, !, ?, Zzz, steam, sighs, soul leaving, face shadow).',
   tips:'Tap to place an eye, then turn on "↔ Flip stamp" for the other eye. Press lightly for smaller, harder for bigger. Mix any eye with any brow and mouth: worried brows + a smile reads as nervous, angry brows + a grin reads as cocky.'},
  {id:'hair',    name:'Hair & Faces', icon:'💇', blurb:'Hair strands, locks, clumps, shine, braids, lashes, irises and face lines',
   about:'Everything for drawing characters\' hair and faces: fine strands with long tapers, locks that swell in the middle, clumps of strands that pinch together, flyaways, white hair shine for black hair, braids, eyebrows, lash lines, iris stamps and a clean face-line pen.',
   tips:'Draw each lock from the root outward with a quick flick so the end tapers. Fill dark hair with Black Hair Fill, then drag Hair Shine (white) around the curve of the head.'},
  {id:'clothing',name:'Clothing & Folds', icon:'👘', blurb:'Fold lines, drapery hatching, stitches, zippers, lace, ruffles, buttons and fabric patterns',
   about:'Clothing details: fold lines that swell in the middle, fold accents, fine creases, drapery hatching to shade inside folds, seam stitches, zippers, lace trim, ruffles, buttons, chains, and fabric patterns: school plaid, denim, knit, houndstooth, pinstripe and polka dots.',
   tips:'Folds start where cloth is pulled (shoulders, elbows, knees, waist) and fan out. Press hard at the start of a fold and lift into the tail. Use "Keep inside existing ink" to keep patterns inside a skirt or jacket.'},
  {id:'city',    name:'Cities & Buildings', icon:'🏙️', blurb:'Skylines, houses, towers, poles and wires, street props, crowds and city patterns',
   about:'Everything for town and city backgrounds: skylines you drag along the horizon (every building comes out different), towers, Japanese houses, apartments, shops, utility poles and power lines, lamps, vending machines, traffic lights, cars, crowds, railway tracks, fences, crosswalks, plus window, roof-tile, stone, cobblestone and chain-link patterns.',
   tips:'Turn on 📐 Perspective with Tech Pen 0.3 (Mecha pack) for buildings close up; use these stamps for the far background. Put the background on its own layer under the characters.'},
  {id:'nature',  name:'Landscapes & Nature', icon:'🏔️', blurb:'Mountains, forests, trees, bamboo, water, waves, clouds, sky and shrine gates',
   about:'Outdoor backgrounds: mountain ranges and distant silhouettes, rolling hills, forest lines, pine, leafy, cherry-blossom, winter and palm trees, bamboo, bushes, reeds, wildflowers, cliffs, ocean waves, choppy sea, waterfalls, clouds, fog, sun, moon, birds, night stars and a shrine gate.',
   tips:'Build depth in layers: Distant Mountains in light grey at the back, Forest Line in the middle, detailed trees in front. Lower the back layers\' opacity for atmosphere.'},
  {id:'interior',name:'Interiors & School', icon:'🛋️', blurb:'Floors, tatami, shoji, wallpaper, bookshelves, windows, doors, desks and props',
   about:'Rooms and classrooms: wood floors, tatami, shoji screens, tiles, herringbone, striped and polka-dot wallpaper, carpet, blinds, rows of books for shelves, windows with curtains, doors and sliding doors, school desks, potted plants, wall clocks and ceiling lamps.',
   tips:'Draw the room\'s lines with the perspective ruler, then fill floors and walls with a pattern using Lasso (L) → "Fill with: Screentone" or a pattern brush with "Keep inside existing ink".'},
  {id:'body',    name:'Hands & Poses', icon:'✋', blurb:'Hand gestures, feet, full-body pose figures, head guides and anatomy',
   about:'Hands in 16 gestures (open, spread, back of hand, relaxed, fist, pointing, peace, thumbs up, rock, OK, claw, grab, finger gun, wave, stop, pinch), feet and a sneaker, 20 full-body pose figures (standing, hands on hips, walking, running, jumping, cheering, waving, pointing, thinking, arms crossed, fighting stance, punch, kick, sitting, kneeling, crouching, falling, flying, lying down), chibi poses, silhouette crowds, head construction guides and anatomy marks (abs, collarbones, arm muscles, knuckles).',
   tips:'Pose figures are best on the Sketch layer: stamp one, lower the opacity and draw your character over it. Turn on "↔ Flip stamp" (A) for a left hand or a figure facing the other way. Hands are drawn palm-out; flip them for the other hand.'},
  {id:'mine',    name:'My Brushes',        icon:'💾', blurb:'Brushes you saved or imported', about:'Brushes you saved with ⚙ Edit brush or imported from a friend.', tips:''},
];

const B = (pack, id, name, o) => ({pack, id, name, size:8, minSize:.2, curve:1, opacity:1, flow:1, spacing:.08, tip:'round', taperIn:12, taperOut:20, ...o});

export const BUILTIN_BRUSHES = [
  // ---- basics
  B('basics', 'ink-pen', 'Ink Pen', {size:6, minSize:.15, taperIn:20, taperOut:30, magnet:true, desc:'All-round inking pen with a gentle taper'}),
  B('basics', 'whiteout', 'White-out Pen', {size:10, minSize:.35, color:'#ffffff', taperIn:4, taperOut:8, desc:'Paints white to fix lines, add hair shine or gaps'}),
  B('basics', 'beta', 'Black Fill Marker', {size:40, minSize:.85, taperIn:0, taperOut:0, spacing:.05, desc:'Fill in big black areas (beta)'}),
  B('basics', 'eraser', 'Hard Eraser', {tool:'erase', size:24, minSize:.6, taperIn:0, taperOut:0, desc:'Erases cleanly'}),
  B('basics', 'eraser-soft', 'Soft Eraser', {tool:'erase', tip:'soft', size:80, minSize:.6, flow:.5, taperIn:0, taperOut:0, spacing:.12}),
  B('basics', 'pencil', 'Sketch Pencil', {tip:'pencil', size:5, minSize:.5, opacity:.85, flow:.6, pressOpacity:true, taperIn:0, taperOut:0, spacing:.15, desc:'Rough pencil for sketching before you ink'}),

  // ---- shonen
  B('shonen', 'g-pen', 'G-Pen (Bold)', {size:10, minSize:.06, curve:.85, taperIn:28, taperOut:50, spacing:.06, magnet:true, desc:'The classic shōnen pen: thin to thick with pressure'}),
  B('shonen', 'kabura', 'Kabura Pen', {size:5, minSize:.5, taperIn:10, taperOut:16, magnet:true, desc:'Steady, even weight for backgrounds and machines'}),
  B('shonen', 'brush-pen', 'Thick Brush Pen', {size:26, minSize:.04, curve:1.1, taperIn:40, taperOut:90, spacing:.05, magnet:true, desc:'Big confident outer contours and hair'}),
  B('shonen', 'speed-line', 'Speed Line', {size:5, minSize:.6, straight:true, taperFrac:.45, taperIn:0, taperOut:0, desc:'Always straight, tapered both ends; drag fast for action lines'}),
  B('shonen', 'impact', 'Impact Splatter', {tip:'splatter', size:70, minSize:.6, spacing:1.1, jitterSize:.6, jitterAngle:1, scatter:.8, taperIn:0, taperOut:0, desc:'Ink splats for hits and explosions'}),
  B('shonen', 'rough-ink', 'Rough Ink Edge', {tip:'grain', size:12, minSize:.2, taperIn:15, taperOut:30, spacing:.05, angleFollow:true, magnet:true}),

  // ---- shojo
  B('shojo', 'maru', 'Maru Pen', {size:3.2, minSize:.18, taperIn:16, taperOut:28, spacing:.05, magnet:true, desc:'Fine, delicate faces and eyes'}),
  B('shojo', 'saji', 'Saji Pen', {size:5, minSize:.35, taperIn:10, taperOut:20, magnet:true}),
  B('shojo', 'hair', 'Hair Strand', {magnet:true, size:4, minSize:.02, curve:1.4, taperIn:10, taperOut:140, spacing:.05, desc:'Long flowing hair strands with a needle-thin end'}),
  B('shojo', 'sparkle', 'Sparkle Stamp', {tip:'sparkle', size:56, minSize:.4, spacing:2.4, jitterSize:.7, jitterAngle:.25, scatter:.9, taperIn:0, taperOut:0}),
  B('shojo', 'flower', 'Flower Bokeh', {tip:'flower', size:90, minSize:.5, spacing:1.8, jitterSize:.5, jitterAngle:1, scatter:1, opacity:.9, taperIn:0, taperOut:0}),
  B('shojo', 'glow-tone', 'Soft Glow Tone', {tip:'soft', size:180, minSize:.7, flow:.07, spacing:.1, halftone:{cell:7}, taperIn:0, taperOut:0, desc:'Airbrush that turns into dot screentone when you lift the pen'}),
  B('shojo', 'fine-tone', 'Fine Dot Tone 10%', {size:60, minSize:.8, tone:{kind:'dots', cell:6, value:.1}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- seinen
  B('seinen', 'dip', 'Scratchy Dip Pen', {tip:'grain', size:7, minSize:.1, taperIn:15, taperOut:40, jitterSize:.08, spacing:.05, angleFollow:true, magnet:true}),
  B('seinen', 'dry-brush', 'Dry Brush', {tip:'bristle', size:34, minSize:.3, angleFollow:true, spacing:.04, flow:.8, taperIn:20, taperOut:60}),
  B('seinen', 'hatch-tone', 'Crosshatch Shade', {size:70, minSize:.8, tone:{kind:'cross', cell:8, value:.14}, taperIn:0, taperOut:0, spacing:.1}),
  B('seinen', 'hatch-lines', 'Hatching Lines', {size:70, minSize:.8, tone:{kind:'diag', cell:7, value:.16}, taperIn:0, taperOut:0, spacing:.1}),
  B('seinen', 'wash', 'Ink Wash', {tip:'soft', size:60, minSize:.5, flow:.25, opacity:.45, pressOpacity:true, taperIn:0, taperOut:0, spacing:.1}),
  B('seinen', 'grit', 'Grit Noise Tone', {size:80, minSize:.8, tone:{kind:'noise', cell:64, value:.22}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- gekiga
  B('gekiga', 'fude', 'Fude Brush', {size:20, minSize:.03, curve:1.6, taperIn:30, taperOut:80, spacing:.05, magnet:true, desc:'Big swell in the middle of the stroke'}),
  B('gekiga', 'sumi', 'Sumi Chisel Brush', {tip:'chisel', size:22, minSize:.25, angle:35, spacing:.04, taperIn:15, taperOut:40}),
  B('gekiga', 'contour', 'Heavy Contour', {size:12, minSize:.6, taperIn:8, taperOut:14, magnet:true}),
  B('gekiga', 'tone30', 'Dot Tone 30%', {size:80, minSize:.8, tone:{kind:'dots', cell:8, value:.3}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- chibi
  B('chibi', 'mono', 'Mono Line', {size:6, minSize:1, taperIn:0, taperOut:0, magnet:true, desc:'Perfectly even line'}),
  B('chibi', 'bubbly', 'Bubbly Outline', {size:10, minSize:.7, taperIn:5, taperOut:6, magnet:true}),
  B('chibi', 'star', 'Star Stamp', {tip:'star', size:50, minSize:.5, spacing:2, jitterSize:.5, jitterAngle:1, scatter:.7, taperIn:0, taperOut:0}),
  B('chibi', 'heart', 'Heart Stamp', {tip:'heart', size:50, minSize:.5, spacing:2, jitterSize:.5, jitterAngle:.2, scatter:.7, taperIn:0, taperOut:0}),
  B('chibi', 'pastel-tone', 'Pastel Dot Tone 20%', {size:80, minSize:.8, tone:{kind:'dots', cell:11, value:.2}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- webtoon
  B('webtoon', 'tech', 'Tech Pen', {size:3, minSize:1, taperIn:0, taperOut:0, magnet:true}),
  B('webtoon', 'liner', 'Smooth Liner', {size:5, minSize:.25, taperIn:12, taperOut:22, magnet:true}),
  B('webtoon', 'cel', 'Cel Shade Brush', {size:34, minSize:.8, taperIn:0, taperOut:0, spacing:.05}),
  B('webtoon', 'airbrush', 'Soft Airbrush', {tip:'soft', size:140, minSize:.6, flow:.08, spacing:.1, taperIn:0, taperOut:0}),

  // ---- screentones
  B('tones', 'dot10', 'Dot Tone 10%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.1}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot20', 'Dot Tone 20%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.2}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot40', 'Dot Tone 40%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.4}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot60', 'Dark Tone 60%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.6}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'lines', 'Line Tone', {size:80, minSize:.8, tone:{kind:'lines', cell:6, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'diag', 'Diagonal Lines', {size:80, minSize:.8, tone:{kind:'diag', cell:7, value:.18}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'cross', 'Crosshatch', {size:80, minSize:.8, tone:{kind:'cross', cell:8, value:.14}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'sand', 'Sand / Noise', {size:80, minSize:.8, tone:{kind:'noise', cell:64, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'gradient', 'Gradient Tone (airbrush)', {tip:'soft', size:200, minSize:.7, flow:.06, spacing:.1, halftone:{cell:7}, taperIn:0, taperOut:0, desc:'Spray softly; lifts into a real dot gradient'}),
  B('tones', 'tone-erase', 'Tone Scraper', {tool:'erase', tip:'soft', size:60, minSize:.5, flow:.35, spacing:.1, taperIn:0, taperOut:0, desc:'Soft eraser for fading tones out'}),
  // ---- shonen extras
  B('shonen', 'burst', 'Impact Burst', {tip:'burst', size:180, minSize:.7, spacing:3, jitterSize:.3, jitterAngle:.3, taperIn:0, taperOut:0, desc:'Spiky flash for punches and hits — tap to stamp'}),
  B('shonen', 'crack', 'Ground Crack', {tip:'crack', size:160, minSize:.7, spacing:.9, angleFollow:true, jitterAngle:.08, taperIn:0, taperOut:0, desc:'Drag across the ground where something slammed down'}),
  B('shonen', 'lightning', 'Lightning Bolt', {tip:'lightning', size:150, minSize:.6, spacing:.85, angleFollow:true, angle:90, taperIn:0, taperOut:0, desc:'Energy and electric attacks'}),
  B('shonen', 'aura', 'Energy Aura', {tip:'soft', size:120, minSize:.6, flow:.12, spacing:.1, halftone:{cell:6}, taperIn:0, taperOut:0, desc:'Glowing power aura that turns into dots'}),
  B('shonen', 'dust', 'Battle Dust', {tip:'scribble', size:110, minSize:.5, spacing:.9, jitterSize:.4, jitterAngle:1, scatter:.6, taperIn:0, taperOut:0, desc:'Dust clouds around running feet and crashes'}),
  B('shonen', 'scratch', 'Battle Scratch', {tip:'grain', size:5, minSize:.05, curve:1.3, taperIn:6, taperOut:60, spacing:.05, angleFollow:true, desc:'Fast scratchy hair and claw marks'}),

  // ---- shojo extras
  B('shojo', 'petals', 'Falling Petals', {tip:'petal', size:46, minSize:.5, spacing:2.6, jitterSize:.6, jitterAngle:1, scatter:1.4, taperIn:0, taperOut:0, desc:'Cherry blossom petals drifting through the panel'}),
  B('shojo', 'bubbles', 'Bubbles', {tip:'ring', size:60, minSize:.3, spacing:2, jitterSize:.75, scatter:1.2, taperIn:0, taperOut:0, desc:'Floating bubbles for dreamy moments'}),
  B('shojo', 'eye-shine', 'Eye Shine', {tip:'round', color:'#ffffff', size:14, minSize:.4, spacing:.05, taperIn:0, taperOut:0, desc:'White highlight dots for sparkling eyes'}),
  B('shojo', 'lace', 'Lace Tone', {size:80, minSize:.8, tone:{kind:'flowers', cell:16, value:.6}, taperIn:0, taperOut:0, spacing:.1, desc:'Tiny flower pattern for dresses and backgrounds'}),
  B('shojo', 'heart-tone', 'Heart Tone', {size:80, minSize:.8, tone:{kind:'hearts', cell:16, value:.6}, taperIn:0, taperOut:0, spacing:.1, desc:'Pattern of little hearts'}),
  B('shojo', 'eyelash', 'Eyelash Pen', {size:3.5, minSize:.02, curve:1.6, taperIn:2, taperOut:40, spacing:.05, magnet:true, desc:'Thick at the root, needle-thin tips'}),

  // ---- seinen extras
  B('seinen', 'stipple', 'Stipple Shade', {tip:'stipple', size:70, minSize:.6, spacing:.35, jitterAngle:1, flow:.9, taperIn:0, taperOut:0, desc:'Dotted shading like a technical pen'}),
  B('seinen', 'charcoal', 'Charcoal', {tip:'charcoal', size:40, minSize:.4, flow:.6, pressOpacity:true, spacing:.08, angleFollow:true, taperIn:0, taperOut:0, desc:'Rough charcoal shading'}),
  B('seinen', 'blood', 'Blood Splatter', {tip:'splatter', size:60, minSize:.5, spacing:1.4, jitterSize:.6, jitterAngle:1, scatter:1.2, taperIn:0, taperOut:0}),
  B('seinen', 'fine-hatch', 'Fine Hatch Pen', {size:2.2, minSize:.15, taperIn:10, taperOut:22, spacing:.06, desc:'Thin quick strokes for building hatching by hand'}),

  // ---- gekiga extras
  B('gekiga', 'drip', 'Ink Drip', {tip:'drip', size:90, minSize:.6, spacing:1.6, jitterSize:.4, taperIn:0, taperOut:0, desc:'Dripping ink for drama and blood'}),
  B('gekiga', 'rough-brush', 'Rough Sumi Brush', {tip:'bristle', size:24, minSize:.15, curve:1.3, angleFollow:true, spacing:.04, taperIn:25, taperOut:70, magnet:true}),
  B('gekiga', 'splash', 'Sumi Splash', {tip:'splatter', size:120, minSize:.5, spacing:1.3, jitterSize:.5, jitterAngle:1, scatter:.5, taperIn:0, taperOut:0}),

  // ---- horror
  B('horror', 'shiver', 'Shiver Line', {size:4, minSize:.2, scatter:.18, jitterSize:.3, spacing:.15, taperIn:10, taperOut:30, magnet:true, desc:'Trembling, nervous line'}),
  B('horror', 'gloom', 'Gloom Lines', {tip:'gloom', size:110, minSize:.6, spacing:1.1, taperIn:0, taperOut:0, desc:'Vertical lines of dread over a face — drag sideways'}),
  B('horror', 'h-drip', 'Dripping Ink', {tip:'drip', size:70, minSize:.5, spacing:1.2, jitterSize:.5, taperIn:0, taperOut:0}),
  B('horror', 'h-crack', 'Creeping Cracks', {tip:'crack', size:120, minSize:.5, spacing:.8, angleFollow:true, jitterAngle:.2, taperIn:0, taperOut:0}),
  B('horror', 'dark-stipple', 'Dark Stipple', {tip:'stipple', size:90, minSize:.6, spacing:.25, jitterAngle:1, taperIn:0, taperOut:0}),
  B('horror', 'veins', 'Vein Texture', {tip:'veins', size:110, minSize:.6, spacing:.9, jitterAngle:1, taperIn:0, taperOut:0, desc:'Creepy veins and roots'}),
  B('horror', 'dark-tone', 'Dread Tone 70%', {size:80, minSize:.8, tone:{kind:'noise', cell:64, value:.7}, taperIn:0, taperOut:0, spacing:.1}),
  B('horror', 'h-hair', 'Wild Hair Pen', {size:3, minSize:.02, curve:1.2, scatter:.05, taperIn:5, taperOut:120, spacing:.05, magnet:true}),

  // ---- josei / slice of life
  B('josei', 'fine-liner', 'Fine Liner', {size:3, minSize:.55, taperIn:6, taperOut:10, magnet:true, desc:'Calm, even everyday line'}),
  B('josei', 'soft-pencil', 'Soft Pencil Tone', {tip:'pencil', size:40, minSize:.5, flow:.35, opacity:.7, pressOpacity:true, spacing:.12, taperIn:0, taperOut:0, desc:'Gentle hand-shaded look'}),
  B('josei', 'leaf', 'Plant Leaves', {tip:'leaf', size:50, minSize:.5, spacing:1.3, jitterSize:.5, jitterAngle:1, scatter:.7, taperIn:0, taperOut:0, desc:'House plants, trees and bushes'}),
  B('josei', 'window-light', 'Window Light', {tip:'soft', color:'#ffffff', size:200, minSize:.8, flow:.06, spacing:.1, taperIn:0, taperOut:0, desc:'Soft white light falling into a room'}),
  B('josei', 'light-tone', 'Light Dot Tone 15%', {size:80, minSize:.8, tone:{kind:'dots', cell:6, value:.15}, taperIn:0, taperOut:0, spacing:.1}),
  B('josei', 'check-tone', 'Gingham Tone', {size:80, minSize:.8, tone:{kind:'checker', cell:10, value:.5}, taperIn:0, taperOut:0, spacing:.1, desc:'Check pattern for clothes and tablecloths'}),

  // ---- fantasy
  B('fantasy', 'magic', 'Magic Sparkle', {tip:'sparkle', size:40, minSize:.3, spacing:1.5, jitterSize:.8, jitterAngle:.3, scatter:1.6, taperIn:0, taperOut:0}),
  B('fantasy', 'magic-glow', 'Magic Glow', {tip:'soft', size:140, minSize:.6, flow:.1, spacing:.1, taperIn:0, taperOut:0, desc:'Soft glow — paint in white on a Screen layer'}),
  B('fantasy', 'flame', 'Flames', {tip:'flame', size:90, minSize:.5, spacing:.7, jitterSize:.4, jitterAngle:.12, taperIn:0, taperOut:0, desc:'Fire and magic flames (drag upward)'}),
  B('fantasy', 'feather', 'Feathers', {tip:'feather', size:70, minSize:.5, spacing:2, jitterSize:.4, jitterAngle:1, scatter:1, taperIn:0, taperOut:0}),
  B('fantasy', 'cloud', 'Puffy Clouds', {backfill:true, tip:'cloud', size:160, minSize:.6, spacing:.6, jitterSize:.35, jitterAngle:.15, taperIn:0, taperOut:0, desc:'Cloud outlines for skies and smoke'}),
  B('fantasy', 'rune', 'Rune Circle', {tip:'rune', size:220, minSize:.8, spacing:4, taperIn:0, taperOut:0, desc:'Magic circle — tap to stamp'}),
  B('fantasy', 'starfield', 'Star Field', {tip:'star', size:22, minSize:.2, spacing:1.2, jitterSize:.8, jitterAngle:1, scatter:3, taperIn:0, taperOut:0}),
  B('fantasy', 'scale-tone', 'Dragon Scale Tone', {size:80, minSize:.8, tone:{kind:'scales', cell:18, value:.12}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- mecha
  B('mecha', 'tech-fine', 'Tech Pen 0.3', {size:2, minSize:1, taperIn:0, taperOut:0, magnet:true}),
  B('mecha', 'tech-bold', 'Tech Pen 0.8', {size:5, minSize:1, taperIn:0, taperOut:0, magnet:true}),
  B('mecha', 'panel-line', 'Panel Line (straight)', {size:3, minSize:1, straight:true, taperIn:0, taperOut:0, desc:'Always a ruler-straight line'}),
  B('mecha', 'rivet', 'Rivets', {tip:'round', size:8, minSize:1, spacing:4, taperIn:0, taperOut:0, desc:'Evenly spaced rivet dots along a line'}),
  B('mecha', 'laser', 'Laser Beam', {size:18, minSize:.8, straight:true, taperFrac:.2, taperIn:0, taperOut:0}),
  B('mecha', 'grid-tone', 'Grid Tone', {size:80, minSize:.8, tone:{kind:'grid', cell:12, value:.1}, taperIn:0, taperOut:0, spacing:.1}),
  B('mecha', 'metal-tone', 'Metal Line Tone', {size:80, minSize:.8, tone:{kind:'vlines', cell:5, value:.3}, taperIn:0, taperOut:0, spacing:.1, desc:'Vertical lines for shiny metal'}),
  B('mecha', 'glow-white', 'Hard Highlight', {size:10, minSize:.6, color:'#ffffff', taperIn:6, taperOut:20}),

  // ---- sports
  B('sports', 'motion', 'Motion Streak', {size:6, minSize:.5, straight:true, taperFrac:.5, taperIn:0, taperOut:0, desc:'Straight streaks behind fast motion'}),
  B('sports', 's-sweat', 'Sweat Drops', {tip:'sweat', size:44, minSize:.5, spacing:2.2, jitterSize:.5, jitterAngle:.3, scatter:1, taperIn:0, taperOut:0}),
  B('sports', 'kick-dust', 'Kicked-up Dust', {tip:'smoke', size:120, minSize:.6, flow:.7, spacing:.6, jitterSize:.4, jitterAngle:1, scatter:.5, taperIn:0, taperOut:0}),
  B('sports', 'blur-tone', 'Speed Blur Tone', {size:90, minSize:.8, tone:{kind:'lines', cell:4, value:.35}, taperIn:0, taperOut:0, spacing:.1}),
  B('sports', 's-impact', 'Hit Spark', {tip:'burst', size:110, minSize:.6, spacing:3, jitterAngle:.4, taperIn:0, taperOut:0}),
  B('sports', 'swish', 'Swish Arc', {size:7, minSize:.2, taperIn:40, taperOut:120, spacing:.05, desc:'Curved arc of a swing or kick'}),

  // ---- gag
  B('gag', 'bouncy', 'Bouncy Marker', {size:9, minSize:.85, taperIn:3, taperOut:3, magnet:true}),
  B('gag', 'g-sweat', 'Sweat Drop', {tip:'sweat', size:70, minSize:.6, spacing:4, taperIn:0, taperOut:0, desc:'The big embarrassed sweat drop — tap'}),
  B('gag', 'anger', 'Anger Vein', {tip:'vein', size:70, minSize:.6, spacing:4, jitterAngle:.1, taperIn:0, taperOut:0, desc:'Cross-shaped anger mark — tap'}),
  B('gag', 'swirl', 'Dizzy Swirl', {tip:'swirl', size:60, minSize:.6, spacing:4, jitterAngle:1, taperIn:0, taperOut:0}),
  B('gag', 'blush', 'Blush Lines', {tip:'blush', size:60, minSize:.6, spacing:3, taperIn:0, taperOut:0, desc:'Hatched cheeks — tap on each cheek'}),
  B('gag', 'puff', 'Dust Puff', {backfill:true, tip:'cloud', size:90, minSize:.6, spacing:.8, jitterSize:.4, jitterAngle:1, scatter:.4, taperIn:0, taperOut:0, desc:'Cartoon dust cloud when someone dashes off'}),
  B('gag', 'note', 'Music Notes', {tip:'note', size:50, minSize:.5, spacing:2.5, jitterSize:.4, jitterAngle:.25, scatter:.8, taperIn:0, taperOut:0}),
  B('gag', 'g-gloom', 'Gloom Cloud', {tip:'gloom', size:80, minSize:.6, spacing:1, taperIn:0, taperOut:0}),

  // ---- chibi extras
  B('chibi', 'chibi-tone', 'Star Pattern Tone', {size:80, minSize:.8, tone:{kind:'stars', cell:16, value:.6}, taperIn:0, taperOut:0, spacing:.1}),
  B('chibi', 'round-marker', 'Round Marker', {size:16, minSize:.9, taperIn:0, taperOut:0, spacing:.05}),
  B('chibi', 'c-sparkle', 'Twinkles', {tip:'sparkle', size:34, minSize:.5, spacing:2, jitterSize:.5, scatter:1, taperIn:0, taperOut:0}),

  // ---- webtoon extras
  B('webtoon', 'line-s', 'Lineart S', {size:2.5, minSize:.3, taperIn:8, taperOut:14, magnet:true}),
  B('webtoon', 'line-l', 'Lineart L', {size:8, minSize:.3, taperIn:16, taperOut:28, magnet:true}),
  B('webtoon', 'glow', 'Glow Brush', {tip:'soft', size:90, minSize:.5, flow:.15, spacing:.1, taperIn:0, taperOut:0}),
  B('webtoon', 'flat', 'Flat Fill Brush', {size:50, minSize:1, taperIn:0, taperOut:0, spacing:.04}),

  // ---- screentone extras
  B('tones', 'dot5', 'Dot Tone 5%', {size:80, minSize:.8, tone:{kind:'dots', cell:6, value:.05}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot30c', 'Coarse Dots 30%', {size:80, minSize:.8, tone:{kind:'dots', cell:12, value:.3}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'dot80', 'Near-black 80%', {size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.8}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'white-dots', 'White Dots (on black)', {color:'#ffffff', size:80, minSize:.8, tone:{kind:'dots', cell:7, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'vlines', 'Vertical Lines', {size:80, minSize:.8, tone:{kind:'vlines', cell:6, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'grid', 'Grid', {size:80, minSize:.8, tone:{kind:'grid', cell:10, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'checker', 'Checks', {size:80, minSize:.8, tone:{kind:'checker', cell:8, value:.5}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'wave', 'Wave Lines', {size:80, minSize:.8, tone:{kind:'wave', cell:10, value:.2}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'brick-t', 'Brick Pattern', {size:80, minSize:.8, tone:{kind:'brick', cell:14, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'scales-t', 'Scale Pattern', {size:80, minSize:.8, tone:{kind:'scales', cell:14, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'stars-t', 'Star Pattern', {size:80, minSize:.8, tone:{kind:'stars', cell:18, value:.6}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'hearts-t', 'Heart Pattern', {size:80, minSize:.8, tone:{kind:'hearts', cell:18, value:.6}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'flowers-t', 'Flower Pattern', {size:80, minSize:.8, tone:{kind:'flowers', cell:18, value:.6}, taperIn:0, taperOut:0, spacing:.1}),
  B('tones', 'coarse-sand', 'Coarse Sand', {size:80, minSize:.8, tone:{kind:'stipple', cell:96, value:.25}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- textures
  B('textures', 'wood', 'Wood Grain', {size:90, minSize:.8, tone:{kind:'wood', cell:9, value:.12}, taperIn:0, taperOut:0, spacing:.1, desc:'Floors, tables, doors'}),
  B('textures', 'brick', 'Brick Wall', {size:90, minSize:.8, tone:{kind:'brick', cell:16, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('textures', 'scales', 'Scales', {size:90, minSize:.8, tone:{kind:'scales', cell:16, value:.12}, taperIn:0, taperOut:0, spacing:.1, desc:'Roof tiles, fish, dragons'}),
  B('textures', 'fabric', 'Fabric Weave', {size:90, minSize:.8, tone:{kind:'grid', cell:5, value:.18}, taperIn:0, taperOut:0, spacing:.1}),
  B('textures', 'grass', 'Grass Tufts', {tip:'grass', size:70, minSize:.5, spacing:.5, jitterSize:.4, jitterAngle:.08, taperIn:0, taperOut:0, desc:'Drag along the ground line'}),
  B('textures', 'fur', 'Fur', {tip:'fur', size:60, minSize:.5, spacing:.3, angleFollow:true, angle:90, jitterAngle:.1, taperIn:0, taperOut:0, desc:'Animal fur and fuzzy edges'}),
  B('textures', 'rock', 'Rocks & Pebbles', {tip:'rock', size:60, minSize:.3, spacing:1.2, jitterSize:.7, jitterAngle:1, scatter:1, taperIn:0, taperOut:0}),
  B('textures', 't-cloud', 'Cloud Outline', {backfill:true, tip:'cloud', size:180, minSize:.6, spacing:.55, jitterSize:.35, jitterAngle:.15, taperIn:0, taperOut:0}),
  B('textures', 'smoke', 'Smoke', {tip:'smoke', size:140, minSize:.6, flow:.5, spacing:.5, jitterSize:.4, jitterAngle:1, scatter:.4, taperIn:0, taperOut:0}),
  B('textures', 'rain', 'Rain', {tip:'streak', size:60, minSize:.5, angle:-15, spacing:.6, jitterSize:.5, scatter:3, taperIn:0, taperOut:0, desc:'Paint loosely across the panel'}),
  B('textures', 'snow', 'Snow', {tip:'flake', size:22, minSize:.3, spacing:1, jitterSize:.7, jitterAngle:1, scatter:3, taperIn:0, taperOut:0}),
  B('textures', 'stipple-t', 'Stipple', {tip:'stipple', size:70, minSize:.6, spacing:.3, jitterAngle:1, taperIn:0, taperOut:0}),
  B('textures', 'charcoal-t', 'Charcoal Grain', {tip:'charcoal', size:60, minSize:.5, flow:.5, pressOpacity:true, spacing:.08, angleFollow:true, taperIn:0, taperOut:0}),
  B('textures', 'leaves', 'Leaves', {tip:'leaf', size:40, minSize:.4, spacing:1, jitterSize:.5, jitterAngle:1, scatter:1.2, taperIn:0, taperOut:0, desc:'Tree crowns and bushes'}),
  B('textures', 'water', 'Water Ripples', {size:80, minSize:.8, tone:{kind:'wave', cell:14, value:.15}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- effects & emotions
  B('effects', 'e-burst', 'Impact Burst', {tip:'burst', size:200, minSize:.7, spacing:3, jitterAngle:.3, taperIn:0, taperOut:0}),
  B('effects', 'e-sparkle', 'Big Sparkle', {tip:'sparkle', size:90, minSize:.5, spacing:3, jitterSize:.4, taperIn:0, taperOut:0}),
  B('effects', 'rays', 'Light Rays', {size:30, minSize:.6, straight:true, taperFrac:.5, opacity:.5, taperIn:0, taperOut:0, desc:'Straight soft beams from a light source'}),
  B('effects', 'e-lightning', 'Lightning', {tip:'lightning', size:160, minSize:.6, spacing:.85, angleFollow:true, angle:90, taperIn:0, taperOut:0}),
  B('effects', 'e-petals', 'Petals', {tip:'petal', size:40, minSize:.5, spacing:2.5, jitterSize:.6, jitterAngle:1, scatter:1.4, taperIn:0, taperOut:0}),
  B('effects', 'e-bubbles', 'Bubbles', {tip:'ring', size:50, minSize:.3, spacing:2, jitterSize:.75, scatter:1.2, taperIn:0, taperOut:0}),
  B('effects', 'e-sweat', 'Sweat Drop', {tip:'sweat', size:60, minSize:.6, spacing:4, taperIn:0, taperOut:0}),
  B('effects', 'e-anger', 'Anger Vein', {tip:'vein', size:60, minSize:.6, spacing:4, taperIn:0, taperOut:0}),
  B('effects', 'e-blush', 'Blush', {tip:'blush', size:56, minSize:.6, spacing:3, taperIn:0, taperOut:0}),
  B('effects', 'e-gloom', 'Gloom Lines', {tip:'gloom', size:100, minSize:.6, spacing:1.1, taperIn:0, taperOut:0}),
  B('effects', 'e-swirl', 'Dizzy Swirl', {tip:'swirl', size:56, minSize:.6, spacing:4, jitterAngle:1, taperIn:0, taperOut:0}),
  B('effects', 'e-hearts', 'Floating Hearts', {tip:'heart', size:40, minSize:.4, spacing:2, jitterSize:.6, jitterAngle:.3, scatter:1, taperIn:0, taperOut:0}),
  B('effects', 'e-notes', 'Music Notes', {tip:'note', size:44, minSize:.5, spacing:2.4, jitterSize:.4, jitterAngle:.25, scatter:.8, taperIn:0, taperOut:0}),
  B('effects', 'e-flame', 'Fire', {tip:'flame', size:80, minSize:.5, spacing:.7, jitterSize:.4, jitterAngle:.12, taperIn:0, taperOut:0}),
  B('effects', 'e-smoke', 'Smoke Puff', {tip:'smoke', size:120, minSize:.6, flow:.6, spacing:.6, jitterSize:.4, jitterAngle:1, scatter:.5, taperIn:0, taperOut:0}),
  B('effects', 'e-crack', 'Crack', {tip:'crack', size:140, minSize:.6, spacing:.85, angleFollow:true, jitterAngle:.1, taperIn:0, taperOut:0}),
  // ---- cities & buildings
  B('city', 'skyline', 'City Skyline', {tip:'skyline', variants:6, size:420, minSize:1, spacing:.98, taperIn:0, taperOut:0, desc:'Drag along the horizon — every building comes out different'}),
  B('city', 'skyline-line', 'Skyline (line art)', {backfill:true, tip:'skylineLine', variants:6, size:420, minSize:1, spacing:1, taperIn:0, taperOut:0, desc:'Outlined buildings with windows — drag along the horizon'}),
  B('city', 'tower', 'Office Tower', {backfill:true, tip:'tower', variants:4, size:520, minSize:.5, spacing:4, taperIn:0, taperOut:0, desc:'Tap to place; press harder for a bigger one'}),
  B('city', 'house', 'Japanese House', {backfill:true, tip:'house', variants:6, size:420, minSize:.5, spacing:4, taperIn:0, taperOut:0, desc:'Two-storey house — gable, hip or flat roof'}),
  B('city', 'apartment', 'Apartment Block', {backfill:true, tip:'apartment', variants:3, size:480, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('city', 'shop', 'Shop Front', {backfill:true, tip:'shop', variants:3, size:400, minSize:.5, spacing:4, taperIn:0, taperOut:0, desc:'Store with an awning and sign'}),
  B('city', 'pole', 'Utility Pole', {tip:'pole', size:600, minSize:.5, spacing:4, taperIn:0, taperOut:0, desc:'The classic manga street pole with a transformer'}),
  B('city', 'wires', 'Power Lines', {tip:'wires', angleFollow:true, size:120, minSize:1, spacing:.25, taperIn:0, taperOut:0, desc:'Drag from pole to pole — a slight sag looks real'}),
  B('city', 'lamp', 'Street Lamp', {tip:'lamp', size:360, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('city', 'vending', 'Vending Machine', {backfill:true, tip:'vending', size:260, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('city', 'traffic', 'Traffic Light', {backfill:true, tip:'traffic', size:300, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('city', 'car', 'Car (side view)', {backfill:true, tip:'car', variants:4, size:300, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('city', 'crowd', 'Crowd Silhouettes', {tip:'crowd', variants:6, size:260, minSize:.7, spacing:.9, taperIn:0, taperOut:0, desc:'Drag for a background crowd'}),
  B('city', 'crowd-line', 'Crowd (outlines)', {backfill:true, tip:'crowdLine', variants:6, size:260, minSize:.7, spacing:.9, taperIn:0, taperOut:0}),
  B('city', 'lit-windows', 'Night Windows (white)', {tip:'litWindows', variants:4, color:'#ffffff', size:220, minSize:.8, spacing:1, scatter:.3, taperIn:0, taperOut:0, desc:'Lit windows over a black night skyline'}),
  B('city', 'road-dash', 'Road Markings', {tip:'dash', angleFollow:true, size:60, minSize:1, spacing:1.6, taperIn:0, taperOut:0, desc:'Dashed centre line — also good for dotted cut lines'}),
  B('city', 'crosswalk', 'Crosswalk', {tip:'bar', angleFollow:true, angle:90, size:160, minSize:1, spacing:.7, taperIn:0, taperOut:0, desc:'Drag across the road'}),
  B('city', 'rail', 'Railway Track', {tip:'rail', angleFollow:true, size:120, minSize:1, spacing:.45, taperIn:0, taperOut:0}),
  B('city', 'fence', 'Picket Fence', {backfill:true, tip:'fence', size:160, minSize:1, spacing:1, taperIn:0, taperOut:0, desc:'Drag along the ground'}),
  B('city', 'guardrail', 'Guardrail', {tip:'guardrail', angleFollow:true, size:140, minSize:1, spacing:1, taperIn:0, taperOut:0}),
  B('city', 'windows-t', 'Building Windows', {size:90, minSize:.8, tone:{kind:'windows', cell:14, value:.2}, taperIn:0, taperOut:0, spacing:.1, desc:'Fill a building face with windows'}),
  B('city', 'kawara-t', 'Roof Tiles', {size:90, minSize:.8, tone:{kind:'kawara', cell:12, value:.2}, taperIn:0, taperOut:0, spacing:.1, desc:'Japanese clay roof tiles'}),
  B('city', 'stone-t', 'Stone Wall', {size:90, minSize:.8, tone:{kind:'stone', cell:22, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('city', 'cobble-t', 'Cobblestones', {size:90, minSize:.8, tone:{kind:'cobble', cell:18, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('city', 'city-brick', 'Small Bricks', {size:90, minSize:.8, tone:{kind:'brick', cell:10, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('city', 'chain-t', 'Chain-link Fence', {size:90, minSize:.8, tone:{kind:'chain', cell:14, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('city', 'concrete-t', 'Concrete', {size:90, minSize:.8, tone:{kind:'concrete', cell:8, value:.5}, taperIn:0, taperOut:0, spacing:.1}),

  // ---- landscapes & nature
  B('nature', 'mountains', 'Mountain Range', {backfill:true, tip:'mountains', variants:6, size:600, minSize:1, spacing:1, taperIn:0, taperOut:0, desc:'Drag along the horizon; snow caps on the tall peaks'}),
  B('nature', 'mountains-fill', 'Distant Mountains', {tip:'mountainsFill', variants:6, size:600, minSize:1, spacing:1, taperIn:0, taperOut:0, desc:'Solid silhouette — use grey on a back layer'}),
  B('nature', 'hills', 'Rolling Hills', {backfill:true, tip:'hills', variants:4, size:500, minSize:1, spacing:1, taperIn:0, taperOut:0}),
  B('nature', 'treeline', 'Forest Line', {tip:'treeline', variants:6, size:300, minSize:1, spacing:.7, taperIn:0, taperOut:0, desc:'Distant forest silhouette — drag along'}),
  B('nature', 'pine', 'Pine Tree', {tip:'pine', variants:4, size:360, minSize:.4, jitterSize:.2, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'tree', 'Leafy Tree', {backfill:true, tip:'tree', variants:5, size:400, minSize:.4, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'cherry', 'Cherry Blossom Tree', {backfill:true, tip:'cherry', variants:4, size:440, minSize:.4, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'bare-tree', 'Winter Tree', {tip:'bareTree', variants:6, size:420, minSize:.4, spacing:4, taperIn:0, taperOut:0, desc:'Bare branches — spooky or wintry'}),
  B('nature', 'palm', 'Palm Tree', {tip:'palm', variants:3, size:440, minSize:.4, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'bamboo', 'Bamboo', {tip:'bamboo', angleFollow:true, size:120, minSize:.8, spacing:1, taperIn:0, taperOut:0, desc:'Drag upward for each stalk'}),
  B('nature', 'bush', 'Bushes', {backfill:true, tip:'bush', variants:5, size:260, minSize:.5, spacing:.8, taperIn:0, taperOut:0, desc:'Drag along the ground'}),
  B('nature', 'reeds', 'Reeds & Tall Grass', {tip:'reeds', variants:5, size:220, minSize:.6, spacing:.5, taperIn:0, taperOut:0}),
  B('nature', 'wildflowers', 'Wildflowers', {tip:'wildflowers', variants:5, size:160, minSize:.6, spacing:.8, scatter:.4, taperIn:0, taperOut:0}),
  B('nature', 'cliff', 'Cliff Face', {tip:'cliff', variants:4, size:260, minSize:1, spacing:.5, taperIn:0, taperOut:0, desc:'Drag downward'}),
  B('nature', 'ocean-wave', 'Ocean Wave', {backfill:true, tip:'wave', variants:2, size:360, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'sea', 'Choppy Sea', {tip:'sea', variants:6, size:200, minSize:.6, spacing:.7, scatter:.3, taperIn:0, taperOut:0, desc:'Paint over the water surface'}),
  B('nature', 'waterfall', 'Waterfall', {tip:'waterfall', variants:4, size:200, minSize:1, spacing:.6, taperIn:0, taperOut:0, desc:'Drag downward'}),
  B('nature', 'cumulus', 'Big Clouds', {backfill:true, tip:'cumulus', variants:5, size:380, minSize:.5, jitterSize:.3, spacing:.8, taperIn:0, taperOut:0}),
  B('nature', 'wisp', 'Wispy Clouds & Fog', {tip:'wisp', variants:4, size:300, minSize:.6, spacing:.8, scatter:.3, taperIn:0, taperOut:0}),
  B('nature', 'sun', 'Sun', {tip:'sun', size:240, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'moon', 'Crescent Moon', {tip:'moon', size:200, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'birds', 'Flying Birds', {tip:'birds', variants:5, size:200, minSize:.5, spacing:2, scatter:.8, taperIn:0, taperOut:0}),
  B('nature', 'night-stars', 'Night Stars (white)', {tip:'star', color:'#ffffff', size:16, minSize:.2, spacing:1, jitterSize:.85, jitterAngle:1, scatter:4, taperIn:0, taperOut:0, desc:'Paint over a black sky'}),
  B('nature', 'torii', 'Shrine Gate', {backfill:true, tip:'torii', size:420, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('nature', 'gravel-t', 'Gravel Path', {size:90, minSize:.8, tone:{kind:'gravel', cell:10, value:.3}, taperIn:0, taperOut:0, spacing:.1}),
  B('nature', 'sky-tone', 'Sky Gradient Tone', {tip:'soft', size:400, minSize:.7, flow:.08, spacing:.1, halftone:{cell:8}, taperIn:0, taperOut:0, desc:'Build up dark at the top of the sky; turns into dots'}),

  // ---- interiors & school
  B('interior', 'planks-t', 'Wood Floor', {size:90, minSize:.8, tone:{kind:'planks', cell:14, value:.15}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'tatami-t', 'Tatami', {size:90, minSize:.8, tone:{kind:'tatami', cell:14, value:.2}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'shoji-t', 'Shoji Screen', {size:90, minSize:.8, tone:{kind:'shoji', cell:22, value:.15}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'tiles-t', 'Floor Tiles', {size:90, minSize:.8, tone:{kind:'tiles', cell:24, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'herring-t', 'Herringbone Floor', {size:90, minSize:.8, tone:{kind:'herring', cell:14, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'stripes-t', 'Striped Wallpaper', {size:90, minSize:.8, tone:{kind:'stripes', cell:12, value:.15}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'polka-t', 'Polka-dot Wallpaper', {size:90, minSize:.8, tone:{kind:'dots', cell:22, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'carpet-t', 'Carpet', {size:90, minSize:.8, tone:{kind:'noise', cell:64, value:.25}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'blinds-t', 'Window Blinds', {size:90, minSize:.8, tone:{kind:'lines', cell:10, value:.3}, taperIn:0, taperOut:0, spacing:.1}),
  B('interior', 'hex-t', 'Hexagon Panels', {size:90, minSize:.8, tone:{kind:'hex', cell:20, value:.12}, taperIn:0, taperOut:0, spacing:.1, desc:'Sci-fi walls and floors'}),
  B('interior', 'books', 'Bookshelf Row', {backfill:true, tip:'books', variants:6, size:220, minSize:1, spacing:1, taperIn:0, taperOut:0, desc:'Drag along each shelf'}),
  B('interior', 'window-i', 'Window & Curtains', {backfill:true, tip:'window', size:400, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('interior', 'door', 'Door', {backfill:true, tip:'door', size:440, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('interior', 'sliding-door', 'Sliding Shoji Door', {backfill:true, tip:'slidingDoor', size:440, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('interior', 'desk', 'School Desk & Chair', {tip:'desk', size:300, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('interior', 'plant', 'Potted Plant', {backfill:true, tip:'plant', variants:4, size:240, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('interior', 'clock', 'Wall Clock', {backfill:true, tip:'clock', size:160, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  B('interior', 'pendant', 'Ceiling Lamp', {tip:'pendant', size:200, minSize:.5, spacing:4, taperIn:0, taperOut:0}),
  // ---- hair & faces
  B('hair', 'hair-fine', 'Hair Strand Fine', {size:2.2, minSize:.03, curve:1.4, taperIn:10, taperOut:160, spacing:.05, magnet:true, desc:'One fine strand with a long, needle-thin tail'}),
  B('hair', 'hair-lock', 'Hair Lock Pen', {size:9, minSize:.04, curve:1.5, taperIn:30, taperOut:140, spacing:.05, magnet:true, desc:'Swells in the middle — the outline of each lock'}),
  B('hair', 'hair-clump', 'Hair Clump', {tip:'hairClump', angleFollow:true, size:40, minSize:.3, curve:1.2, spacing:.04, taperIn:40, taperOut:120, desc:'Several strands at once that pinch together at the ends'}),
  B('hair', 'flyaways', 'Flyaway Strands', {size:1.4, minSize:.1, taperIn:6, taperOut:70, spacing:.05, desc:'Loose single hairs around the outline'}),
  B('hair', 'hair-shine', 'Hair Shine (white)', {tip:'hairShine', color:'#ffffff', angleFollow:true, size:70, minSize:.6, spacing:.95, taperIn:0, taperOut:0, desc:'Drag around the curve of the head over black hair'}),
  B('hair', 'hair-black', 'Black Hair Fill', {size:30, minSize:.9, taperIn:0, taperOut:0, spacing:.04, desc:'Solid black for dark hair (beta)'}),
  B('hair', 'hair-tone', 'Hair Gradient Tone', {tip:'soft', size:90, minSize:.6, flow:.1, spacing:.1, halftone:{cell:6}, taperIn:0, taperOut:0, desc:'Soft shading that turns into dots — for lighter hair'}),
  B('hair', 'braid', 'Braid', {tip:'braid', angleFollow:true, size:60, minSize:.6, spacing:.9, taperIn:0, taperOut:0, desc:'Drag down the length of the braid'}),
  B('hair', 'eyebrow', 'Eyebrow Pen', {size:5, minSize:.1, taperIn:6, taperOut:40, spacing:.05, magnet:true}),
  B('hair', 'lash-line', 'Lash Line', {tip:'lashes', angleFollow:true, size:30, minSize:.5, spacing:.9, taperIn:0, taperOut:0, desc:'Drag along the upper eyelid'}),
  B('hair', 'iris', 'Iris', {tip:'iris', size:60, minSize:.6, spacing:4, taperIn:0, taperOut:0, desc:'Tap in each eye; add Eye Shine on top'}),
  B('hair', 'face-line', 'Face Line Pen', {size:3.2, minSize:.25, taperIn:12, taperOut:24, spacing:.05, magnet:true, desc:'Clean, even line for faces and hands'}),

  // ---- clothing & folds
  B('clothing', 'fold', 'Fold Line', {size:6, minSize:.1, curve:1.3, taperIn:40, taperOut:60, spacing:.05, magnet:true, desc:'Thick in the middle, thin at both ends'}),
  B('clothing', 'fold-hook', 'Fold Accent', {size:9, minSize:.05, curve:1.6, taperIn:10, taperOut:90, spacing:.05, magnet:true, desc:'Press hard where the fold starts, lift into the tail'}),
  B('clothing', 'crease', 'Fine Crease', {size:2.5, minSize:.1, taperIn:15, taperOut:30, spacing:.05}),
  B('clothing', 'drape-hatch', 'Drapery Hatching', {tip:'hatchSet', angleFollow:true, size:26, minSize:.6, spacing:.95, taperIn:0, taperOut:0, desc:'Drag along a fold to shade inside it'}),
  B('clothing', 'stitch', 'Seam Stitch', {tip:'stitch', angleFollow:true, size:12, minSize:1, spacing:1.3, taperIn:0, taperOut:0}),
  B('clothing', 'stitch2', 'Double Stitch', {tip:'stitch2', angleFollow:true, size:18, minSize:1, spacing:1.3, taperIn:0, taperOut:0, desc:'Jeans and jacket seams'}),
  B('clothing', 'zipper', 'Zipper', {tip:'zipper', angleFollow:true, size:22, minSize:1, spacing:1, taperIn:0, taperOut:0}),
  B('clothing', 'lace-trim', 'Lace Trim', {tip:'lace', angleFollow:true, size:50, minSize:1, spacing:1, taperIn:0, taperOut:0, desc:'Drag along a hem or collar'}),
  B('clothing', 'ruffle', 'Ruffle / Frill', {tip:'ruffle', angleFollow:true, size:50, minSize:.8, spacing:1, taperIn:0, taperOut:0}),
  B('clothing', 'buttons', 'Buttons', {tip:'button', size:26, minSize:.8, spacing:3.5, taperIn:0, taperOut:0, desc:'Drag down the front for evenly spaced buttons'}),
  B('clothing', 'chain-trim', 'Chain', {tip:'chain', angleFollow:true, size:22, minSize:1, spacing:1, taperIn:0, taperOut:0}),
  B('clothing', 'plaid-t', 'School Plaid', {size:90, minSize:.8, tone:{kind:'plaid', cell:10, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('clothing', 'denim-t', 'Denim', {size:90, minSize:.8, tone:{kind:'denim', cell:8, value:.1}, taperIn:0, taperOut:0, spacing:.1}),
  B('clothing', 'knit-t', 'Knit', {size:90, minSize:.8, tone:{kind:'knit', cell:8, value:.12}, taperIn:0, taperOut:0, spacing:.1}),
  B('clothing', 'hound-t', 'Houndstooth', {size:90, minSize:.8, tone:{kind:'houndstooth', cell:8, value:.5}, taperIn:0, taperOut:0, spacing:.1}),
  B('clothing', 'pinstripe-t', 'Pinstripe', {size:90, minSize:.8, tone:{kind:'vlines', cell:12, value:.08}, taperIn:0, taperOut:0, spacing:.1}),
  B('clothing', 'polka-cloth', 'Polka Dots', {size:90, minSize:.8, tone:{kind:'dots', cell:14, value:.15}, taperIn:0, taperOut:0, spacing:.1}),
  B('clothing', 'cloth-shadow', 'Cloth Shadow Tone', {size:90, minSize:.8, tone:{kind:'dots', cell:6, value:.3}, taperIn:0, taperOut:0, spacing:.1, desc:'Shade the inside of folds'}),
  B('nature', 'pine-detail', 'Pine Tree (detailed)', {backfill:true, tip:'pineDetail', variants:4, size:380, minSize:.4, spacing:4, taperIn:0, taperOut:0}),
  // ---- eyes & expressions
  B('eyes', 'eye-shojo', 'Shōjo Eye', {tip:'eyeShojo', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Big sparkling eye with lashes'}),
  B('eyes', 'eye-shonen', 'Shōnen Eye', {tip:'eyeShonen', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Sharp, confident eye'}),
  B('eyes', 'eye-real', 'Realistic Eye', {tip:'eyeReal', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Seinen style with a lid crease'}),
  B('eyes', 'eye-chibi', 'Chibi Eye', {tip:'eyeChibi', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-sharp', 'Sharp / Villain Eye', {tip:'eyeSharp', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Narrow, tiny pupil, angry brow'}),
  B('eyes', 'eye-sleepy', 'Sleepy Eye', {tip:'eyeSleepy', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Half-closed'}),
  B('eyes', 'eye-shock', 'Shocked Eye', {tip:'eyeShock', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Tiny pupil, brows up'}),
  B('eyes', 'eye-angry', 'Angry Eye', {tip:'eyeAngry', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-worried', 'Worried Eye', {tip:'eyeWorried', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-tears', 'Teary Eye', {tip:'eyeTears', size:130, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'Welling up with a tear'}),
  B('eyes', 'eye-happy', 'Happy Closed Eye (^)', {tip:'eyeHappy', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-closed', 'Closed Eye', {tip:'eyeClosed', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-wink', 'Wink (>)', {tip:'eyeWink', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-heart', 'Heart Eye', {tip:'eyeHeart', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-star', 'Star Eye', {tip:'eyeStar', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-spiral', 'Dizzy Spiral Eye', {tip:'eyeSpiral', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-x', 'Knocked-out X Eye', {tip:'eyeX', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-blank', 'Blank Eye (shock / comedy)', {tip:'eyeBlank', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-dots', 'Dot Eye (simple)', {tip:'eyeDots', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('eyes', 'eye-sparkle-w', 'Eye Sparkle (white)', {tip:'sparkle', color:'#ffffff', size:26, minSize:.5, spacing:4, taperIn:0, taperOut:0, desc:'Extra shine on top of an iris'}),
  B('eyes', 'eye-line', 'Eye Line Pen', {size:7, minSize:.08, curve:1.5, taperIn:8, taperOut:30, spacing:.05, magnet:true, desc:'Draw your own upper lash line'}),
  B('eyes', 'lower-lash', 'Lower Lash Pen', {size:2.4, minSize:.1, taperIn:6, taperOut:16, spacing:.05, magnet:true}),
  B('eyes', 'brow-calm', 'Brow — Calm', {tip:'browCalm', size:120, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'brow-angry', 'Brow — Angry', {tip:'browAngry', size:120, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'brow-worried', 'Brow — Worried', {tip:'browWorried', size:120, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'brow-up', 'Brow — Surprised', {tip:'browUp', size:120, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'nose', 'Nose', {tip:'nose', variants:4, size:44, minSize:.7, spacing:4, taperIn:0, taperOut:0, desc:'Four simple manga noses'}),
  B('eyes', 'mouth-smile', 'Mouth — Smile', {tip:'mouthSmile', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'mouth-grin', 'Mouth — Big Grin', {tip:'mouthGrin', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true, backfill:true}),
  B('eyes', 'mouth-shout', 'Mouth — Shout', {tip:'mouthShout', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'mouth-frown', 'Mouth — Frown', {tip:'mouthFrown', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'mouth-cat', 'Mouth — Cat (ω)', {tip:'mouthCat', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'mouth-wavy', 'Mouth — Nervous', {tip:'mouthWavy', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'mouth-smirk', 'Mouth — Smirk', {tip:'mouthSmirk', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('eyes', 'mouth-o', 'Mouth — Surprised (o)', {tip:'mouthO', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true, backfill:true}),
  B('eyes', 'mouth-fang', 'Mouth — Fang Smile', {tip:'mouthFang', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true, backfill:true}),
  B('eyes', 'mouth-teeth', 'Mouth — Gritted Teeth', {tip:'mouthTeeth', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true, backfill:true}),
  B('eyes', 'mouth-tongue', 'Mouth — Tongue Out', {tip:'mouthTongue', size:70, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true, backfill:true}),
  B('eyes', 'tear-stream', 'Tear Streams', {tip:'tearStream', angleFollow:true, size:30, minSize:.8, spacing:1, taperIn:0, taperOut:0, desc:'Drag down from the eye for comedy crying'}),
  B('eyes', 'tear-drop', 'Tear Drop', {tip:'tearDrop', size:40, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true}),
  B('eyes', 'shock-lines', 'Shock Lines', {tip:'shockLines', size:220, minSize:.7, spacing:4, taperIn:0, taperOut:0, desc:'Around the head when someone is startled'}),
  B('eyes', 'ticks', 'Surprise Ticks', {tip:'ticks', size:80, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('eyes', 'exclaim', '! Mark', {tip:'exclaim', size:90, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('eyes', 'question', '? Mark', {tip:'question', size:90, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('eyes', 'zzz', 'Zzz', {tip:'zzz', size:110, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('eyes', 'steam', 'Anger Steam', {tip:'steam', size:120, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true}),
  B('eyes', 'sigh', 'Sigh Puff', {tip:'sigh', size:100, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true}),
  B('eyes', 'soul', 'Soul Leaving', {tip:'soul', size:140, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true}),
  B('eyes', 'face-shade', 'Face Shadow Lines', {tip:'faceShade', size:140, minSize:1, spacing:.95, taperIn:0, taperOut:0, desc:'Drag across the forehead for dread or embarrassment'}),
  B('body', 'hand-open', 'Hand — Open', {tip:'handOpen', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-spread', 'Hand — Fingers Spread', {tip:'handSpread', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-back', 'Hand — Back of Hand', {tip:'handBack', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-relaxed', 'Hand — Relaxed', {tip:'handRelaxed', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-fist', 'Hand — Fist', {tip:'handFist', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-point', 'Hand — Pointing', {tip:'handPoint', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-peace', 'Hand — Peace Sign', {tip:'handPeace', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-thumb', 'Hand — Thumbs Up', {tip:'handThumbUp', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-rock', 'Hand — Rock On', {tip:'handRock', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-ok', 'Hand — OK', {tip:'handOK', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-claw', 'Hand — Claw', {tip:'handClaw', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-grab', 'Hand — Reaching / Grab', {tip:'handGrab', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-gun', 'Hand — Finger Gun', {tip:'handGun', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-wave', 'Hand — Wave', {tip:'handWave', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-stop', 'Hand — Stop', {tip:'handStop', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'hand-pinch', 'Hand — Pinch', {tip:'handPinch', size:180, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'foot-side', 'Foot — Side', {tip:'footSide', size:160, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'foot-front', 'Foot — Front', {tip:'footFront', size:160, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'sneaker', 'Sneaker', {tip:'sneaker', size:160, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true}),
  B('body', 'pose-stand', 'Pose — Standing', {tip:'pose_stand', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-relaxed', 'Pose — Relaxed (weight on one leg)', {tip:'pose_relaxed', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-hips', 'Pose — Hands on Hips', {tip:'pose_hips', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-walk', 'Pose — Walking', {tip:'pose_walk', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-run', 'Pose — Running', {tip:'pose_run', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-jump', 'Pose — Jumping', {tip:'pose_jump', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-cheer', 'Pose — Fist Up / Cheer', {tip:'pose_cheer', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-wave', 'Pose — Waving', {tip:'pose_wave', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-point', 'Pose — Pointing', {tip:'pose_point', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-think', 'Pose — Thinking', {tip:'pose_think', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-crossed', 'Pose — Arms Crossed', {tip:'pose_crossed', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-fight', 'Pose — Fighting Stance', {tip:'pose_fight', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-punch', 'Pose — Punch', {tip:'pose_punch', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-kick', 'Pose — High Kick', {tip:'pose_kick', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-sit', 'Pose — Sitting', {tip:'pose_sit', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-kneel', 'Pose — Kneeling', {tip:'pose_kneel', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-crouch', 'Pose — Crouching', {tip:'pose_crouch', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-fall', 'Pose — Falling', {tip:'pose_fall', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-fly', 'Pose — Flying', {tip:'pose_fly', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-lie', 'Pose — Lying Down', {tip:'pose_lie', size:700, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A figure to draw over'}),
  B('body', 'pose-chibi', 'Chibi Poses', {tip:'chibiPose', variants:8, size:360, minSize:.7, spacing:4, taperIn:0, taperOut:0, backfill:true, flippable:true, desc:'A different chibi pose each tap'}),
  B('body', 'crowd', 'Silhouette Crowd', {tip:'crowd', variants:10, size:420, minSize:.6, spacing:.45, jitterSize:.15, taperIn:0, taperOut:0, desc:'Drag for a row of background people'}),
  B('body', 'head-front', 'Head Guide — Front', {tip:'headFront', size:260, minSize:.7, spacing:4, taperIn:0, taperOut:0, color:'#5aa0e6', desc:'Blue construction lines'}),
  B('body', 'head-34', 'Head Guide — ¾ View', {tip:'headThreeQ', size:260, minSize:.7, spacing:4, taperIn:0, taperOut:0, color:'#5aa0e6', flippable:true}),
  B('body', 'head-side', 'Head Guide — Side', {tip:'headSide', size:260, minSize:.7, spacing:4, taperIn:0, taperOut:0, color:'#5aa0e6', flippable:true}),
  B('body', 'abs', 'Abs', {tip:'abs', size:220, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('body', 'collarbone', 'Collarbones & Neck', {tip:'collarbone', size:240, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('body', 'muscle-arm', 'Arm Muscle Lines', {tip:'muscleArm', size:220, minSize:.7, spacing:4, taperIn:0, taperOut:0, flippable:true}),
  B('body', 'knuckles', 'Knuckle Marks', {tip:'knuckles', size:90, minSize:.7, spacing:4, taperIn:0, taperOut:0}),
  B('body', 'gesture', 'Gesture Line (blue)', {size:10, minSize:.4, taperIn:20, taperOut:40, spacing:.05, color:'#5aa0e6', opacity:.7, desc:'Loose action line to plan a pose'}),
  B('body', 'body-contour', 'Body Contour Pen', {size:6, minSize:.15, curve:1.3, taperIn:12, taperOut:24, spacing:.05, magnet:true, desc:'Smooth line for skin and muscle'}),
  B('body', 'muscle-hatch', 'Muscle Shading Hatch', {size:2.2, minSize:.1, taperIn:6, taperOut:14, spacing:.05, desc:'Short strokes that follow the muscle'}),
];

// ---------------------------------------------------------------- tips
import {BG_TIPS as BG_BASE, BG_TIP_NAMES, BG_TONES as BG_TONES_BASE, FILL_FROM_BOTTOM} from './bgtips.js';
import {PRO_TIPS, PRO_TIP_NAMES, PRO_TONES} from './bgpro.js';
import {FACE_TIPS, FACE_TIP_NAMES} from './facetips.js';
import {BODY_TIPS, BODY_TIP_NAMES} from './bodytips.js';
const BG_TIPS = {...BG_BASE, ...PRO_TIPS, ...FACE_TIPS, ...BODY_TIPS}, BG_TONES = {...BG_TONES_BASE, ...PRO_TONES};
const TIP = 128, HI = 2; // tips are drawn in a 128 box at 2× resolution so big stamps stay crisp
const tipCache = new Map();
export const TIP_NAMES = ['round', 'soft', 'grain', 'pencil', 'charcoal', 'bristle', 'chisel', 'stipple', 'splatter', 'drip', 'star', 'sparkle', 'heart', 'flower', 'petal', 'leaf', 'feather', 'ring', 'cloud', 'smoke', 'scribble', 'flame', 'burst', 'lightning', 'crack', 'veins', 'rune', 'streak', 'flake', 'grass', 'fur', 'rock', 'sweat', 'vein', 'blush', 'gloom', 'swirl', 'note', ...new Set([...BG_TIP_NAMES, ...PRO_TIP_NAMES, ...FACE_TIP_NAMES, ...BODY_TIP_NAMES])];
function rng(seed){ let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

function drawTip(full){
  // "name#k" is variant k of a tip: same shape family, different random seed
  const [name, vk = '0'] = full.split('#');
  const hi = BG_TIPS[name] ? 4 : HI; // background stamps are drawn at 4× so big stamps keep fine lines
  const c = document.createElement('canvas'); c.width = c.height = TIP*hi;
  const g = c.getContext('2d'), r = TIP/2, R = rng(name.length * 7919 + name.charCodeAt(0) + (+vk)*104729);
  g.scale(hi, hi); g.fillStyle = '#000'; g.strokeStyle = '#000';
  if (BG_TIPS[name]){ g.lineCap = 'round'; g.lineJoin = 'round'; BG_TIPS[name](g, R); return c; }
  const star = (pts, inner, rot = -Math.PI/2) => {
    g.beginPath();
    for (let i = 0; i < pts*2; i++){ const a = rot + i*Math.PI/pts, rr = i % 2 ? r*inner : r*.96; g.lineTo(r + Math.cos(a)*rr, r + Math.sin(a)*rr); }
    g.closePath(); g.fill();
  };
  switch (name){
    case 'soft': {
      const gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, TIP, TIP); break;
    }
    case 'grain': {
      g.beginPath(); g.arc(r, r, r*.92, 0, 7); g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 260; i++){ const a = R()*7, d = r*(.55 + R()*.5); g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, 1 + R()*4, 0, 7); g.fill(); }
      for (let i = 0; i < 25; i++){ g.beginPath(); g.arc(R()*TIP, R()*TIP, R()*2.2, 0, 7); g.fill(); }
      break;
    }
    case 'pencil': {
      for (let i = 0; i < 900; i++){ const a = R()*7, d = Math.sqrt(R())*r*.95; g.globalAlpha = .3 + R()*.7; g.fillRect(r + Math.cos(a)*d, r + Math.sin(a)*d, 2, 2); }
      break;
    }
    case 'bristle': {
      for (let i = 0; i < 46; i++){ const y = (R()*2 - 1)*r*.9, w = 2 + R()*5; g.globalAlpha = .55 + R()*.45; g.beginPath(); g.ellipse(r + (R()-.5)*r*.4, r + y, r*.22, w/2, 0, 0, 7); g.fill(); }
      break;
    }
    case 'chisel': g.beginPath(); g.ellipse(r, r, r*.95, r*.28, 0, 0, 7); g.fill(); break;
    case 'splatter': {
      g.beginPath(); g.arc(r, r, r*.38, 0, 7); g.fill();
      for (let i = 0; i < 18; i++){ const a = R()*7, d = r*(.3 + R()*.6), s = 2 + R()*r*.16; g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, s, 0, 7); g.fill();
        g.lineWidth = s*.8; g.beginPath(); g.moveTo(r, r); g.lineTo(r + Math.cos(a)*d, r + Math.sin(a)*d); g.stroke(); }
      for (let i = 0; i < 30; i++){ const a = R()*7, d = r*(.6 + R()*.38); g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, 1 + R()*3, 0, 7); g.fill(); }
      break;
    }
    case 'star': star(5, .45); break;
    case 'sparkle': {
      star(4, .12);
      g.globalAlpha = .9; g.beginPath(); g.arc(r, r, r*.12, 0, 7); g.fill();
      break;
    }
    case 'heart': {
      g.beginPath(); g.moveTo(r, TIP*.88);
      g.bezierCurveTo(TIP*.02, TIP*.52, TIP*.12, TIP*.08, r, TIP*.3);
      g.bezierCurveTo(TIP*.88, TIP*.08, TIP*.98, TIP*.52, r, TIP*.88); g.fill(); break;
    }
    case 'flower': {
      g.globalAlpha = .9;
      for (let i = 0; i < 5; i++){ const a = i*Math.PI*2/5 - Math.PI/2; g.beginPath(); g.ellipse(r + Math.cos(a)*r*.45, r + Math.sin(a)*r*.45, r*.42, r*.3, a, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
      g.beginPath(); g.arc(r, r, r*.16, 0, 7); g.fill();
      for (let i = 0; i < 5; i++){ const a = i*Math.PI*2/5 - Math.PI/2; g.beginPath(); g.ellipse(r + Math.cos(a)*r*.48, r + Math.sin(a)*r*.48, r*.26, r*.14, a, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      break;
    }
    case 'ring': {
      g.lineWidth = TIP*.07; g.strokeStyle = '#000'; g.beginPath(); g.arc(r, r, r*.88, 0, 7); g.stroke();
      g.beginPath(); g.arc(r, r, r*.62, Math.PI*1.1, Math.PI*1.45); g.stroke(); break;
    }
    case 'petal': {
      g.beginPath(); g.moveTo(r, TIP*.92); g.bezierCurveTo(TIP*.05, TIP*.6, TIP*.2, TIP*.1, r*.82, TIP*.12);
      g.lineTo(r, TIP*.24); g.lineTo(r*1.18, TIP*.12); g.bezierCurveTo(TIP*.8, TIP*.1, TIP*.95, TIP*.6, r, TIP*.92); g.fill(); break;
    }
    case 'leaf': {
      g.beginPath(); g.moveTo(r, TIP*.04); g.quadraticCurveTo(TIP*.98, r, r, TIP*.96); g.quadraticCurveTo(TIP*.02, r, r, TIP*.04); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.lineWidth = TIP*.035; g.beginPath(); g.moveTo(r, TIP*.12); g.lineTo(r, TIP*.9);
      for (let k = 0; k < 4; k++){ const y = TIP*(.28 + k*.16); g.moveTo(r, y + 10); g.lineTo(r - 22, y - 6); g.moveTo(r, y + 10); g.lineTo(r + 22, y - 6); }
      g.stroke(); g.globalCompositeOperation = 'source-over'; break;
    }
    case 'cloud': case 'smoke': {
      const blobs = [[.5,.58,.3],[.28,.62,.2],[.72,.62,.21],[.38,.4,.22],[.62,.38,.2],[.5,.3,.16],[.18,.7,.13],[.84,.7,.13]];
      if (name === 'smoke'){ g.filter = `blur(${6*HI}px)`; g.globalAlpha = .55; }
      g.beginPath(); for (const [x, y, q] of blobs){ g.moveTo(TIP*x + TIP*q, TIP*y); g.arc(TIP*x, TIP*y, TIP*q, 0, 7); } g.fill();
      if (name === 'cloud'){ g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (const [x, y, q] of blobs){ g.moveTo(TIP*x + TIP*q - 7, TIP*y); g.arc(TIP*x, TIP*y, TIP*q - 7, 0, 7); } g.fill(); g.globalCompositeOperation = 'source-over'; }
      g.filter = 'none'; g.globalAlpha = 1; break;
    }
    case 'vein': {
      g.lineWidth = TIP*.09; g.lineCap = 'round';
      for (let k = 0; k < 4; k++){ g.save(); g.translate(r, r); g.rotate(k*Math.PI/2 + Math.PI/4); g.beginPath(); g.moveTo(r*.18, -r*.55); g.quadraticCurveTo(r*.2, -r*.2, r*.55, -r*.18); g.stroke(); g.restore(); }
      break;
    }
    case 'sweat': {
      g.beginPath(); g.moveTo(r, TIP*.06); g.bezierCurveTo(TIP*.82, TIP*.5, TIP*.86, TIP*.94, r, TIP*.94); g.bezierCurveTo(TIP*.14, TIP*.94, TIP*.18, TIP*.5, r, TIP*.06); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(r, TIP*.18); g.bezierCurveTo(TIP*.72, TIP*.52, TIP*.76, TIP*.86, r, TIP*.86); g.bezierCurveTo(TIP*.24, TIP*.86, TIP*.28, TIP*.52, r, TIP*.18); g.fill();
      g.globalCompositeOperation = 'source-over'; g.beginPath(); g.ellipse(TIP*.42, TIP*.66, 5, 10, -.4, 0, 7); g.fill(); break;
    }
    case 'blush': {
      g.lineWidth = TIP*.05; g.lineCap = 'round';
      for (let k = 0; k < 5; k++){ const x = TIP*(.18 + k*.16); g.beginPath(); g.moveTo(x + 10, TIP*.3); g.lineTo(x - 10, TIP*.7); g.stroke(); }
      break;
    }
    case 'gloom': {
      g.lineWidth = TIP*.025; g.lineCap = 'round';
      for (let k = 0; k < 9; k++){ const x = TIP*(.08 + k*.105); g.beginPath(); g.moveTo(x, TIP*.04); for (let y = 0; y <= 1; y += .1) g.lineTo(x + Math.sin(y*9 + k)*2.5, TIP*(.04 + y*.82*(.75 + R()*.25))); g.stroke(); }
      break;
    }
    case 'swirl': {
      g.lineWidth = TIP*.06; g.lineCap = 'round'; g.beginPath();
      for (let t = 0; t < Math.PI*5; t += .1){ const rr = r*.9*t/(Math.PI*5); g.lineTo(r + Math.cos(t)*rr, r + Math.sin(t)*rr); } g.stroke(); break;
    }
    case 'note': {
      g.beginPath(); g.ellipse(TIP*.32, TIP*.78, TIP*.15, TIP*.11, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(TIP*.76, TIP*.68, TIP*.15, TIP*.11, -.4, 0, 7); g.fill();
      g.fillRect(TIP*.44, TIP*.18, TIP*.06, TIP*.6); g.fillRect(TIP*.88, TIP*.08, TIP*.06, TIP*.6);
      g.beginPath(); g.moveTo(TIP*.44, TIP*.18); g.lineTo(TIP*.94, TIP*.08); g.lineTo(TIP*.94, TIP*.2); g.lineTo(TIP*.44, TIP*.3); g.fill(); break;
    }
    case 'burst': {
      g.beginPath(); for (let k = 0; k < 44; k++){ const a = k/44*Math.PI*2, rr = k % 2 ? r*(.3 + R()*.15) : r*(.7 + R()*.3); g.lineTo(r + Math.cos(a)*rr, r + Math.sin(a)*rr); } g.closePath(); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (let k = 0; k < 44; k++){ const a = k/44*Math.PI*2, rr = k % 2 ? r*.22 : r*(.45 + R()*.15); g.lineTo(r + Math.cos(a)*rr, r + Math.sin(a)*rr); } g.closePath(); g.fill();
      g.globalCompositeOperation = 'source-over'; break;
    }
    case 'crack': {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const branch = (x, y, a, len, w) => { if (len < 6 || w < .6) return; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); let px = x, py = y;
        for (let k = 0; k < 4; k++){ a += (R() - .5)*.9; px += Math.cos(a)*len/4; py += Math.sin(a)*len/4; g.lineTo(px, py); } g.stroke();
        branch(px, py, a + (R() - .5)*1.2, len*.6, w*.7); if (R() < .6) branch(px, py, a + (R() < .5 ? .9 : -.9), len*.45, w*.55); };
      branch(4, r, 0, TIP*.55, 7); branch(r, r, -1.2, TIP*.3, 4); branch(r, r, 1.2, TIP*.3, 4); break;
    }
    case 'lightning': {
      g.beginPath(); const pts = [[.0,.5],[.3,.38],[.28,.5],[.62,.36],[.58,.5],[1,.48],[.6,.6],[.64,.5],[.3,.66],[.34,.56]];
      pts.forEach(([x, y], k) => k ? g.lineTo(x*TIP, y*TIP) : g.moveTo(x*TIP, y*TIP)); g.closePath(); g.fill(); break;
    }
    case 'drip': {
      g.beginPath(); g.ellipse(r, TIP*.12, r*.85, TIP*.1, 0, 0, 7); g.fill();
      for (let k = 0; k < 5; k++){ const x = TIP*(.15 + k*.18 + (R() - .5)*.05), w = 4 + R()*9, len = TIP*(.25 + R()*.6);
        g.fillRect(x - w/2, TIP*.1, w, len); g.beginPath(); g.arc(x, TIP*.1 + len, w*.8, 0, 7); g.fill(); }
      break;
    }
    case 'flame': {
      g.beginPath(); g.moveTo(r, TIP*.98); g.bezierCurveTo(TIP*.05, TIP*.9, TIP*.1, TIP*.5, TIP*.32, TIP*.28); g.quadraticCurveTo(TIP*.3, TIP*.55, TIP*.44, TIP*.58);
      g.quadraticCurveTo(TIP*.38, TIP*.25, r*1.05, TIP*.02); g.quadraticCurveTo(TIP*.7, TIP*.4, TIP*.72, TIP*.45); g.quadraticCurveTo(TIP*.8, TIP*.35, TIP*.78, TIP*.22);
      g.bezierCurveTo(TIP*.98, TIP*.5, TIP*.95, TIP*.9, r, TIP*.98); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(r, TIP*.9); g.bezierCurveTo(TIP*.3, TIP*.85, TIP*.35, TIP*.65, r, TIP*.45); g.bezierCurveTo(TIP*.65, TIP*.65, TIP*.7, TIP*.85, r, TIP*.9); g.fill();
      g.globalCompositeOperation = 'source-over'; break;
    }
    case 'feather': {
      g.lineWidth = 3; g.beginPath(); g.moveTo(TIP*.15, TIP*.9); g.quadraticCurveTo(r, r, TIP*.9, TIP*.1); g.stroke();
      for (let k = 2; k < 18; k++){ const t = k/18, x = TIP*(.15 + .75*t), y = TIP*(.9 - .8*t) + Math.sin(t*3)*6, L = TIP*.2*Math.sin(t*Math.PI);
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L*.7, y - L*.2); g.moveTo(x, y); g.lineTo(x + L*.2, y + L*.7); g.stroke(); }
      break;
    }
    case 'rune': {
      g.lineWidth = 3; g.beginPath(); g.arc(r, r, r*.95, 0, 7); g.stroke(); g.beginPath(); g.arc(r, r, r*.78, 0, 7); g.stroke();
      g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 5; k++){ const a = -Math.PI/2 + k*Math.PI*4/5; g.lineTo(r + Math.cos(a)*r*.78, r + Math.sin(a)*r*.78); } g.stroke();
      g.font = 'bold 13px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 0; k < 16; k++){ const a = k/16*Math.PI*2; g.save(); g.translate(r + Math.cos(a)*r*.865, r + Math.sin(a)*r*.865); g.rotate(a + Math.PI/2); g.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ'[k], 0, 0); g.restore(); }
      break;
    }
    case 'streak': {
      const gr = g.createLinearGradient(0, 0, 0, TIP); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.7, '#000'); gr.addColorStop(1, '#000');
      g.fillStyle = gr; g.beginPath(); g.moveTo(r - 1, 0); g.lineTo(r + 1, 0); g.lineTo(r + 3, TIP); g.lineTo(r - 3, TIP); g.fill(); break;
    }
    case 'flake': {
      g.lineWidth = TIP*.06; g.lineCap = 'round';
      for (let k = 0; k < 6; k++){ g.save(); g.translate(r, r); g.rotate(k*Math.PI/3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r*.9); g.moveTo(0, -r*.55); g.lineTo(-r*.22, -r*.75); g.moveTo(0, -r*.55); g.lineTo(r*.22, -r*.75); g.stroke(); g.restore(); }
      break;
    }
    case 'grass': {
      g.lineCap = 'round';
      for (let k = 0; k < 14; k++){ const x = TIP*(.1 + R()*.8), h = TIP*(.35 + R()*.55), lean = (R() - .5)*TIP*.35; g.lineWidth = 2 + R()*3;
        g.beginPath(); g.moveTo(x, TIP); g.quadraticCurveTo(x + lean*.3, TIP - h*.6, x + lean, TIP - h); g.stroke(); }
      break;
    }
    case 'fur': {
      g.lineCap = 'round';
      for (let k = 0; k < 26; k++){ const x = TIP*(.05 + R()*.9), h = TIP*(.3 + R()*.5); g.lineWidth = 1 + R()*1.8;
        g.beginPath(); g.moveTo(x, r + h/2); g.quadraticCurveTo(x + (R() - .5)*12, r, x + (R() - .5)*18, r - h/2); g.stroke(); }
      break;
    }
    case 'rock': {
      g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
      for (let k = 0; k < 9; k++){ const a = k/9*Math.PI*2, rr = r*(.6 + R()*.3); g.lineTo(r + Math.cos(a)*rr, r + Math.sin(a)*rr*.75); } g.closePath(); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); g.moveTo(r*.6, r*1.25); g.lineTo(r*1.1, r*1.3); g.lineTo(r*1.4, r*1.05); g.stroke(); break;
    }
    case 'scribble': {
      g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
      for (let t = 0; t < 30; t += .12){ const rr = r*(.45 + Math.sin(t*1.7)*.25 + R()*.12); g.lineTo(r + Math.cos(t)*rr, r + Math.sin(t)*rr*.75); } g.stroke(); break;
    }
    case 'stipple': {
      for (let k = 0; k < 120; k++){ const a = R()*7, d = Math.sqrt(R())*r*.95; g.beginPath(); g.arc(r + Math.cos(a)*d, r + Math.sin(a)*d, 1.6 + R()*1.4, 0, 7); g.fill(); }
      break;
    }
    case 'charcoal': {
      for (let k = 0; k < 2200; k++){ const x = R()*TIP, y = (R() + R() + R())/3*TIP; if (Math.hypot(x - r, (y - r)*1.6) > r) continue; g.globalAlpha = .2 + R()*.6; g.fillRect(x, y, 1 + R()*2.5, 1 + R()*1.2); }
      break;
    }
    case 'veins': {
      g.lineCap = 'round';
      const br = (x, y, a, len, w) => { if (len < 5) return; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); const nx = x + Math.cos(a)*len, ny = y + Math.sin(a)*len;
        g.quadraticCurveTo(x + Math.cos(a + .5)*len*.5, y + Math.sin(a + .5)*len*.5, nx, ny); g.stroke(); br(nx, ny, a + (R() - .5)*1.3, len*.7, w*.7); if (R() < .5) br(nx, ny, a + (R() - .5)*2, len*.5, w*.6); };
      br(r, TIP, -Math.PI/2, TIP*.3, 5); break;
    }
    default: g.beginPath(); g.arc(r, r, r, 0, 7); g.fill();
  }
  return c;
}
export function tipCanvas(name, color){
  const key = name + '|' + color;
  let c = tipCache.get(key);
  if (c) return c;
  const base = tipCache.get(name + '|mask') || (() => { const m = drawTip(name); tipCache.set(name + '|mask', m); return m; })();
  if (color === 'mask') return base;
  c = document.createElement('canvas'); c.width = c.height = base.width;
  const g = c.getContext('2d'); g.drawImage(base, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  tipCache.set(key, c);
  return c;
}

// solid silhouette of a line-art tip: the lines plus everything they enclose. Used for `backfill`, which
// paints this in white under the stamp so a house or tree covers what's behind it, like real inked
// backgrounds. "Outside" is whatever can be reached from the top edge, so stamps that stand on the bottom
// edge (open at the ground) and ridge lines (mountains, hills) still fill in below.
export function tipFill(name, color = '#ffffff'){
  const key = name + '|fill|' + color;
  if (tipCache.has(key)) return tipCache.get(key);
  const m = tipCanvas(name, 'mask'), W = m.width, H = m.height;
  const src = m.getContext('2d').getImageData(0, 0, W, H).data;
  const out = new Uint8Array(W*H), stack = [];
  const seeds = FILL_FROM_BOTTOM.has(name.split('#')[0]) ? [0, H - 1] : [0];
  for (const y of seeds) for (let x = 0; x < W; x++){ const i = y*W + x; if (src[i*4 + 3] < 100){ out[i] = 1; stack.push(i); } }
  while (stack.length){
    const i = stack.pop(), x = i % W, y = (i - x)/W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1])
      if (j >= 0 && !out[j] && src[j*4 + 3] < 100){ out[j] = 1; stack.push(j); }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  for (let i = 0; i < W*H; i++) d[i*4 + 3] = out[i] ? src[i*4 + 3] : 255;
  g.putImageData(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, W, H);
  tipCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- screentones
const patCache = new Map();
export function toneTile(tone, color){
  const key = JSON.stringify(tone) + color;
  if (patCache.has(key)) return patCache.get(key);
  const cell = Math.max(3, tone.cell || 7), v = Math.max(.01, Math.min(.95, tone.value ?? .2));
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.fillStyle = color; g.strokeStyle = color;
  if (BG_TONES[tone.kind]){ BG_TONES[tone.kind](c, g, cell, v, rng(cell*31 + 7)); g.fillStyle = color; patCache.set(key, c); return c; }
  switch (tone.kind){
    case 'lines': {
      c.width = 4; c.height = cell; g.fillRect(0, 0, 4, Math.max(1, v*cell)); break;
    }
    case 'diag': case 'cross': {
      c.width = c.height = cell; g.lineWidth = Math.max(1, v*cell*1.2); g.lineCap = 'square';
      const L = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
      L(-1, cell + 1, cell + 1, -1); L(-cell - 1, cell + 1, 1, -1 - 0); L(cell - 1, 2*cell + 1, 2*cell + 1, cell - 1);
      if (tone.kind === 'cross'){ L(-1, -1, cell + 1, cell + 1); L(-cell - 1, -1, 1, cell + 1); L(cell - 1, -1, 2*cell + 1, cell + 1); }
      break;
    }
    case 'noise': {
      c.width = c.height = 96; const R = rng(99);
      const n = Math.round(96*96*v/4);
      for (let i = 0; i < n; i++) g.fillRect(Math.floor(R()*96), Math.floor(R()*96), 2, 2);
      break;
    }
    case 'vlines': { c.width = cell; c.height = 4; g.fillRect(0, 0, Math.max(1, v*cell), 4); break; }
    case 'grid': { c.width = c.height = cell; const w = Math.max(1, v*cell); g.fillRect(0, 0, cell, w); g.fillRect(0, 0, w, cell); break; }
    case 'checker': { c.width = c.height = cell*2; g.globalAlpha = Math.min(1, v*1.6); g.fillRect(0, 0, cell, cell); g.fillRect(cell, cell, cell, cell); break; }
    case 'brick': {
      c.width = cell*4; c.height = cell*2; const w = Math.max(1.5, v*cell);
      g.fillRect(0, 0, c.width, w); g.fillRect(0, cell, c.width, w); g.fillRect(0, 0, w, cell); g.fillRect(cell*2, 0, w, cell); g.fillRect(cell, cell, w, cell); g.fillRect(cell*3, cell, w, cell); break;
    }
    case 'wood': case 'wave': {
      c.width = 120; c.height = cell*(tone.kind === 'wood' ? 3 : 1); g.lineWidth = Math.max(1, v*cell);
      const rows = tone.kind === 'wood' ? 3 : 1, amp = tone.kind === 'wood' ? cell*.35 : cell*.3;
      for (let k = 0; k < rows; k++){ const y0 = (k + .5)*cell; g.beginPath(); for (let x = 0; x <= 120; x += 2) g.lineTo(x, y0 + Math.sin(x/120*Math.PI*2*(tone.kind === 'wood' ? 1 + k : 2))*amp); g.stroke(); }
      break;
    }
    case 'scales': {
      c.width = cell*2; c.height = cell; g.lineWidth = Math.max(1, v*cell);
      for (const [x, y] of [[0, 0], [cell*2, 0], [cell, cell/2], [0, cell], [cell*2, cell], [cell, -cell/2]]){ g.beginPath(); g.arc(x, y, cell, .15*Math.PI, .85*Math.PI); g.stroke(); }
      break;
    }
    case 'stars': case 'hearts': case 'flowers': {
      c.width = cell*2; c.height = cell*2; const t = tipCanvas(tone.kind === 'stars' ? 'star' : tone.kind === 'hearts' ? 'heart' : 'flower', color), sz = cell*v*1.1;
      for (const [x, y] of [[cell/2, cell/2], [cell*1.5, cell*1.5]]) g.drawImage(t, x - sz/2, y - sz/2, sz, sz);
      break;
    }
    case 'stipple': {
      c.width = c.height = 96; const R = rng(7); const n = Math.round(96*96*v/14);
      for (let i = 0; i < n; i++){ g.beginPath(); g.arc(R()*96, R()*96, .8 + R()*1.6, 0, 7); g.fill(); }
      break;
    }
    default: { // 45° dot screen
      const t = Math.max(4, Math.round(cell*Math.SQRT2)); c.width = c.height = t;
      const rad = Math.sqrt(v*t*t/(2*Math.PI));
      for (const [x, y] of [[0,0],[t,0],[0,t],[t,t],[t/2,t/2]]){ g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
    }
  }
  patCache.set(key, c);
  return c;
}

// halftone: turn a soft grey mask (alpha) into a 45° dot screen. Works in place on a region of ctx.
export function halftoneRegion(ctx, x, y, w, h, cell, color){
  if (w <= 0 || h <= 0) return;
  const src = ctx.getImageData(x, y, w, h), d = src.data;
  ctx.clearRect(x, y, w, h);
  ctx.save(); ctx.fillStyle = color;
  const s = cell, cos = Math.SQRT1_2, sin = Math.SQRT1_2;
  // walk a rotated grid that covers the region
  const cx = x + w/2, cy = y + h/2, ext = Math.hypot(w, h)/2 + s;
  for (let u = -ext; u <= ext; u += s){
    for (let v = -ext; v <= ext; v += s){
      // grid anchored to page origin so neighbouring strokes line up
      const gx0 = cx + u*cos - v*sin, gy0 = cy + u*sin + v*cos;
      const ru = Math.round((gx0*cos + gy0*sin)/s)*s, rv = Math.round((-gx0*sin + gy0*cos)/s)*s;
      const gx = ru*cos - rv*sin, gy = ru*sin + rv*cos;
      const px = Math.round(gx - x), py = Math.round(gy - y);
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const a = d[(py*w + px)*4 + 3]/255;
      if (a < .03) continue;
      const rad = Math.sqrt(a*s*s/Math.PI)*.98;
      ctx.beginPath(); ctx.arc(gx, gy, rad, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

export function allBrushes(custom = []){ return [...BUILTIN_BRUSHES, ...custom.map(b => ({...b, pack:'mine'}))]; }
