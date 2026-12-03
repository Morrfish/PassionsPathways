/* =====================================================================
   CODE CLAW PRIZE LIST  -  add, remove or change prizes here.

   Each prize is one line:
     { name: 'Rubber Chicken', emoji: '🐔', rarity: 'common', kind: 'funny', note: 'Squeaks when sad.' },

   rarity:  common | uncommon | rare | epic | legendary | class | golden
            (rarer prizes show up less often and hide in harder spots)
            class  = one prize for each person in class
            golden = the 10 golden prizes; collecting all 10 earns the Pirate Token
   kind:    funny | brainrot | cool | food | gross | class | golden  (just a label on the card)
   note:    a short joke shown when a student wins it (optional)
   art:     the name of a hand-drawn picture in prize-art.js, used instead of the emoji (optional)
   goldTint: true turns the picture to gold (optional)

   Never rename or delete a prize students may already have: their shelf remembers prizes by name.
   ===================================================================== */
window.PRIZES = [
  // ---------- COMMON ----------
  { name: 'Rubber Chicken', emoji: '🐔', rarity: 'common', kind: 'funny', note: 'Squeaks when it is sad.' },
  { name: 'Single Lost Sock', emoji: '🧦', rarity: 'common', kind: 'funny', note: 'Its partner is still out there somewhere.' },
  { name: 'Slightly Damp Sandwich', emoji: '🥪', rarity: 'common', kind: 'gross', note: 'Why is it damp? Nobody knows.' },
  { name: 'Expired Coupon', emoji: '🎟️', rarity: 'common', kind: 'funny', note: '10% off one (1) sadness. Expired in 2009.' },
  { name: 'Mystery Rock', emoji: '🪨', rarity: 'common', kind: 'funny', note: 'It is a rock. Or is it?' },
  { name: 'Bouncy Ball', emoji: '🔴', rarity: 'common', kind: 'cool', note: 'Will bounce away the second you drop it.' },
  { name: 'Used Pencil Stub', emoji: '✏️', rarity: 'common', kind: 'funny', note: 'Perfect for one more math test.' },
  { name: 'Plastic Spoon', emoji: '🥄', rarity: 'common', kind: 'funny', note: 'Spoon. Just spoon.' },
  { name: 'Banana', emoji: '🍌', rarity: 'common', kind: 'food', note: 'For scale.' },
  { name: 'Wet Napkin', emoji: '🧻', rarity: 'common', kind: 'gross', note: 'Do not ask where it has been.' },
  { name: 'Mini Rubber Duck', emoji: '🦆', rarity: 'common', kind: 'cool', note: 'A loyal debugging buddy.' },
  { name: 'Dino Nugget', emoji: '🍗', rarity: 'common', kind: 'food', note: 'Shaped like a T-rex. Tastes like victory.' },

  // ---------- UNCOMMON ----------
  { name: 'Fanum Tax Receipt', emoji: '🧾', rarity: 'uncommon', kind: 'brainrot', note: 'Someone took a bite of your fries. It is the law.' },
  { name: 'Mewing Cat', emoji: '😼', rarity: 'uncommon', kind: 'brainrot', note: 'Jawline: unmatched.' },
  { name: '+1000 Aura', emoji: '✨', rarity: 'uncommon', kind: 'brainrot', note: 'Your aura just went up. Do not spend it all at once.' },
  { name: 'Six Seven', emoji: '🤷', rarity: 'uncommon', kind: 'brainrot', note: '6… 7… (do the hands)' },
  { name: 'Rizz Potion', emoji: '🧪', rarity: 'uncommon', kind: 'brainrot', note: 'Side effects include unspoken rizz.' },
  { name: 'Grumpy Cactus', emoji: '🌵', rarity: 'uncommon', kind: 'funny', note: 'Do not hug.' },
  { name: 'Toaster With Feelings', emoji: '🍞', rarity: 'uncommon', kind: 'funny', note: 'It just wants to be loved. And to toast.' },
  { name: 'Party Pickle', emoji: '🥒', rarity: 'uncommon', kind: 'food', note: 'The life of the party.' },
  { name: 'Pet Brick', emoji: '🧱', rarity: 'uncommon', kind: 'funny', note: 'Very low maintenance.' },
  { name: 'Wiggly Worm', emoji: '🪱', rarity: 'uncommon', kind: 'gross', note: 'It wiggles. That is all it does.' },

  // ---------- RARE ----------
  { name: 'Tung Tung Tung Sahur', emoji: '🪵', rarity: 'rare', kind: 'brainrot', note: 'Tung tung tung tung tung tung tung tung tung…' },
  { name: 'Tralalero Tralala', emoji: '🦈', rarity: 'rare', kind: 'brainrot', note: 'A shark. In sneakers. Of course.' },
  { name: 'Ballerina Cappuccina', emoji: '🩰', rarity: 'rare', kind: 'brainrot', note: 'Spins on one toe, smells like coffee.' },
  { name: 'Ohio Final Boss', emoji: '🌽', rarity: 'rare', kind: 'brainrot', note: 'Only in Ohio.' },
  { name: 'Sigma Sunglasses', emoji: '🕶️', rarity: 'rare', kind: 'brainrot', note: 'Grindset activated.' },
  { name: 'Robot Hamster', emoji: '🐹', rarity: 'rare', kind: 'cool', note: 'Runs on a tiny wheel of pure code.' },
  { name: 'Lava Lamp', emoji: '🫧', rarity: 'rare', kind: 'cool', note: 'Groovy.' },
  { name: 'Alien Plushie', emoji: '👽', rarity: 'rare', kind: 'cool', note: 'Came in peace. Stayed for the snacks.' },

  // ---------- EPIC ----------
  { name: 'Bombardiro Crocodilo', emoji: '🐊', rarity: 'epic', kind: 'brainrot', note: 'Half crocodile, half airplane, all chaos.' },
  { name: 'Brr Brr Patapim', emoji: '🌳', rarity: 'epic', kind: 'brainrot', note: 'A tree with feet. Brr brr.' },
  { name: 'Skibidi Plunger', emoji: '🪠', rarity: 'epic', kind: 'brainrot', note: 'Dop dop yes yes.' },
  { name: 'Mini Robot Arm', emoji: '🦾', rarity: 'epic', kind: 'cool', note: 'A claw machine prize that is also a claw. Whoa.' },
  { name: 'Crown of Rizz', emoji: '👑', rarity: 'epic', kind: 'brainrot', note: 'Bow down.' },
  { name: 'Pocket Volcano', emoji: '🌋', rarity: 'epic', kind: 'cool', note: 'Keep away from your backpack.' },

  // ---------- LEGENDARY ----------
  { name: 'Golden Robot', emoji: '🤖', rarity: 'legendary', kind: 'cool', note: 'The rarest bot in the machine. Coders only.' },
  { name: 'Diamond Duck', emoji: '💎', rarity: 'legendary', kind: 'cool', note: 'Worth more than the whole arcade.' },
  { name: 'Unicorn Taco', emoji: '🦄', rarity: 'legendary', kind: 'food', note: 'Sparkly. Crunchy. Legendary.' },
  { name: 'Lirili Larila', emoji: '🐘', rarity: 'legendary', kind: 'brainrot', note: 'An elephant cactus in sandals. The final form.' },

  // ---------- CLASS PRIZES (one for everyone in class) ----------
  { name: "Abel's Happy Jeff", emoji: '🙂', art: 'happyJeff', rarity: 'class', kind: 'class', note: 'Jeff is always happy. Always.' },
  { name: "Alijah's Tardy Slip", emoji: '🧾', art: 'tardySlip', rarity: 'class', kind: 'class', note: 'Signed, stamped, and late as usual.' },
  { name: "Amity's Horse Saddle", emoji: '🐎', art: 'horseSaddle', rarity: 'class', kind: 'class', note: 'Giddy up!' },
  { name: "Avery's Peanut Butter Sandwich", emoji: '🥪', art: 'pbSandwich', rarity: 'class', kind: 'class', note: 'Extra crunchy. Do not share with anyone allergic.' },
  { name: "Calder's Smash Bros. Trophy", emoji: '🏆', art: 'smashTrophy', rarity: 'class', kind: 'class', note: 'Undefeated. Final destination, no items.' },
  { name: "Chris's Missing Homework", emoji: '📄', art: 'missingHomework', rarity: 'class', kind: 'class', note: 'Found it! It was in the claw machine the whole time.' },
  { name: "Colton's Rare Baseball Card", emoji: '⚾', art: 'baseballCard', rarity: 'class', kind: 'class', note: 'Mint condition. Worth a fortune. Probably.' },
  { name: "Holden's Chef Hat", emoji: '👨‍🍳', art: 'chefHat', rarity: 'class', kind: 'class', note: 'Let him cook.' },
  { name: "Isaiah's Amazing Fred", emoji: '🪨', art: 'amazingFred', rarity: 'class', kind: 'class', note: 'A rock with a top hat and a sword. Truly amazing.' },
  { name: "Izzy's Can of Monster", emoji: '🥤', art: 'monsterCan', rarity: 'class', kind: 'class', note: 'Zero sleep. Maximum energy.' },
  { name: "Jason's Broken Chromebook", emoji: '💻', art: 'brokenChromebook', rarity: 'class', kind: 'class', note: 'It was like that when he got it. Supposedly.' },
  { name: "Liam's Blue Marker", emoji: '🖊️', art: 'blueMarker', rarity: 'class', kind: 'class', note: 'Do not borrow without asking.' },
  { name: "Lucy's Missing Cheerleading Shoes", emoji: '👟', art: 'cheerShoes', rarity: 'class', kind: 'class', note: 'Red and white and finally found. Go team!' },
  { name: "Ryker's Dirty Glasses", emoji: '👓', art: 'dirtyGlasses', rarity: 'class', kind: 'class', note: 'Has he ever cleaned them? Scientists are still studying.' },
  { name: "Teegan's 6-7", emoji: '🤷', art: 'sixSeven', rarity: 'class', kind: 'class', note: '6… 7…' },
  { name: "Tommy's Tough Knuckles", emoji: '👊', art: 'toughKnuckles', rarity: 'class', kind: 'class', note: 'Taped up and ready for anything.' },
  { name: "Tyler's Big Boy", emoji: '🐘', art: 'bigBoy', rarity: 'class', kind: 'class', note: 'Just a baby elephant, sitting there. Big boy.' },
  { name: "Tysen's Winning Chess Piece", emoji: '♟️', art: 'chessKing', rarity: 'class', kind: 'class', note: 'Checkmate.' },
  { name: "Squibbs' Demon Cat", emoji: '🐈‍⬛', art: 'demonCat', rarity: 'class', kind: 'class', note: 'Do not pet. It bites. Hard.' },
  { name: "Jay's AI Cheat Sheet", emoji: '📝', art: 'aiCheatSheet', rarity: 'class', kind: 'class', note: 'The student helper has all the answers.' },
  { name: "Mr. Morris's Incredible Hulk Figure", emoji: '💪', art: 'hulkFigure', rarity: 'class', kind: 'class', note: 'Don\'t make Mr. Morris angry. You wouldn\'t like him when he\'s angry.' },

  // ---------- GOLDEN PRIZES (collect all 10 to earn the Pirate Token) ----------
  { name: "Liam's Gold Edition Blue Marker", emoji: '🖊️', art: 'goldMarker', rarity: 'golden', kind: 'golden', note: 'Limited edition. Liam will want this back.' },
  { name: "Mr. Morris's Laptop", emoji: '💻', art: 'laptop', goldTint: true, rarity: 'golden', kind: 'golden', note: 'All the answers are on here. Do NOT open it.' },
  { name: "Mr. Westrick's Truck", emoji: '🛻', art: 'truck', goldTint: true, rarity: 'golden', kind: 'golden', note: 'Solid gold and still gets better gas mileage.' },
  { name: "Pirate Pete's Peg Leg", emoji: '🦵', art: 'pegLeg', goldTint: true, rarity: 'golden', kind: 'golden', note: 'Arrr, he\'s been hopping around looking for this.' },
  { name: "The Cafeteria's Mystery Meat", emoji: '🍖', art: 'mysteryMeat', goldTint: true, rarity: 'golden', kind: 'golden', note: 'Nobody knows what it is. Not even the cafeteria.' },
  { name: 'The C.R.E.W. House Belt', emoji: '🏆', art: 'crewBelt', rarity: 'golden', kind: 'golden', note: 'And NEW house champion!' },
  { name: 'Golden Game Controller', emoji: '🎮', art: 'controller', goldTint: true, rarity: 'golden', kind: 'golden', note: 'Plus ten to every game you play.' },
  { name: 'Golden 3D Printer', emoji: '🖨️', art: 'printer3d', goldTint: true, rarity: 'golden', kind: 'golden', note: 'It prints more gold. Probably.' },
  { name: 'Golden Mech', emoji: '🤖', art: 'goldenMech', rarity: 'golden', kind: 'golden', note: 'A giant battle robot. You are the pilot now.' },
  { name: 'Golden Rolly Chair', emoji: '🪑', art: 'rollyChair', goldTint: true, rarity: 'golden', kind: 'golden', note: 'The chair everyone fights over. It\'s yours now.' },
];

/* How often each rarity shows up when the machine is filled (bigger = more often). */
window.PRIZE_WEIGHTS = { common: 50, uncommon: 27, rare: 14, epic: 7, legendary: 2.5, class: 12, golden: 4 };
/* The most of each rarity that can be in the machine at once. */
window.PRIZE_CAPS = { legendary: 2, epic: 4, golden: 3 };
window.RARITY_INFO = {
  common: { label: 'Common', color: '#b8c0cc' },
  uncommon: { label: 'Uncommon', color: '#3ddc84' },
  rare: { label: 'Rare', color: '#5b8cff' },
  epic: { label: 'Epic', color: '#c45bff' },
  legendary: { label: 'Legendary', color: '#ffc21a' },
  class: { label: 'Class', color: '#2ee6d0' },
  golden: { label: 'Golden', color: '#ffd700' }
};
