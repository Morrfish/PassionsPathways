/* ===== CONTENT FOR THE OTHER 16 GAMES: edit these lists to add your own jokes ===== */

/* Sounds Fake: true facts with a blank. "a" is the real answer, "no" is wrong answers the TV adds when it needs more. */
const FACTS = [
  { q: 'Scotland\'s national animal is the _____.', a: 'unicorn', no: ['angry sheep', 'haggis', 'swamp cow'] },
  { q: 'Wombats are famous for poop that is shaped like _____.', a: 'cubes', no: ['little hearts', 'donuts', 'spaghetti'] },
  { q: 'Some of the ashes of the man who designed the Pringles can were buried in _____.', a: 'a Pringles can', no: ['a potato field', 'a mustache cup', 'a snack aisle'] },
  { q: 'In the 1830s, ketchup was sold as _____.', a: 'medicine', no: ['house paint', 'shampoo', 'lipstick'] },
  { q: 'In Switzerland, it\'s against the law to own just one _____.', a: 'guinea pig', no: ['ski', 'cuckoo clock', 'goldfish cracker'] },
  { q: 'A group of flamingos is called a _____.', a: 'flamboyance', no: ['blushing', 'wobble', 'lawn party'] },
  { q: 'The first thing ever scanned with a grocery store barcode, in Troy, Ohio, was a pack of _____.', a: 'chewing gum', no: ['hot dogs', 'batteries', 'baloney'] },
  { q: 'In 1932, Australia sent soldiers to fight a "war" against _____, and lost.', a: 'emus', no: ['rabbits', 'one kangaroo', 'New Zealand'] },
  { q: 'The dot over a lowercase i is called a _____.', a: 'tittle', no: ['dinkle', 'speck', 'jot-dot'] },
  { q: 'Before it was packing material, Bubble Wrap was supposed to be _____.', a: 'wallpaper', no: ['a mattress', 'a raincoat', 'a snack'] },
  { q: 'Before it was a toy, Play-Doh was sold to clean _____.', a: 'wallpaper', no: ['dentures', 'horses', 'carburetors'] },
  { q: 'Cap\'n Crunch\'s first name is _____.', a: 'Horatio', no: ['Gerald', 'Captain', 'Crispin'] },
  { q: 'When they sleep, sea otters sometimes hold _____.', a: 'hands', no: ['their breath', 'grudges', 'a favorite fish'] },
  { q: 'The very long word hippopotomonstrosesquippedaliophobia means a fear of _____.', a: 'long words', no: ['hippos', 'monster trucks', 'spelling bees'] },
  { q: 'The lunar module on NASA\'s Apollo 10 mission was nicknamed _____.', a: 'Snoopy', no: ['Moon Buggy', 'Big Cheese', 'Kevin'] },
  { q: 'The world\'s first webcam was set up to watch a _____.', a: 'coffee pot', no: ['sleeping cat', 'parking space', 'suspicious janitor'] },
  { q: 'The official state sport of Maryland is _____.', a: 'jousting', no: ['crab racing', 'competitive napping', 'log rolling'] },
  { q: 'For about 20 years, the honorary mayor of Talkeetna, Alaska was a _____.', a: 'cat', no: ['moose', 'snowplow', 'ghost'] },
  { q: 'The Eiffel Tower can get several inches taller because of _____.', a: 'heat', no: ['tourists', 'pigeons', 'fresh paint'] },
  { q: 'In 1965, an astronaut got in trouble for sneaking a _____ into space.', a: 'corned beef sandwich', no: ['harmonica', 'hamster', 'bowling ball'] },
  { q: 'Ohio is the only state whose flag isn\'t _____.', a: 'a rectangle', no: ['machine washable', 'a real flag', 'legal in Michigan'] },
  { q: 'Ohio\'s official state beverage is _____.', a: 'tomato juice', no: ['pickle water', 'buckeye milk', 'warm root beer'] },
  { q: 'An octopus has three _____.', a: 'hearts', no: ['stomachs', 'personalities', 'elbows'] },
  { q: 'After he died, the ashes of the man who perfected the Frisbee were made into _____.', a: 'Frisbees', no: ['fireworks', 'a birdbath', 'a bowling ball'] },
  { q: 'When Nintendo started in 1889, it made _____.', a: 'playing cards', no: ['umbrellas', 'soup', 'tiny mustaches'] },
  { q: 'Counted by number made, LEGO is one of the world\'s biggest makers of _____.', a: 'tires', no: ['foot injuries', 'windows', 'helmets'] },
  { q: 'About once a week, a sloth climbs all the way down its tree to _____.', a: 'poop', no: ['apologize', 'stretch', 'check the mail'] },
  { q: 'The plastic tip of a shoelace is called an _____.', a: 'aglet', no: ['endling', 'nubbin', 'lacecap'] },
  { q: 'A baby porcupine is called a _____.', a: 'porcupette', no: ['pokelet', 'needle nugget', 'quillson'] },
  { q: 'Before it was called Google, the search engine was named _____.', a: 'BackRub', no: ['FindyPants', 'WebGoose', 'LookBook'] },
  { q: 'Frogs help push food down their throats with their _____.', a: 'eyeballs', no: ['elbows', 'burps', 'ankles'] }
];

/* Smart Mouths: finish the prompt with something funny */
const MOUTHS = `The worst thing to say when you walk in late to a wedding
A terrible name for a hospital
What the dog is really thinking during your phone calls
The worst thing to find in your lunchbox
A bad slogan for a dentist
Something you should never yell in a library
The real reason dinosaurs went extinct
What Santa does on December 26
The worst superpower to get
A sign you should not eat at this restaurant
The least popular ride at the amusement park
What the principal keeps in the locked drawer
A rejected flavor of toothpaste
The worst thing to hear your pilot say
A bad excuse for missing homework
The worst name for a pet snake
What the moon would say if it could talk
A terrible thing to write in a birthday card
The worst theme for a school dance
What your refrigerator says about you behind your back
A bad thing to bring to show and tell
The world's most disappointing museum
What cats are planning
An unhelpful fortune cookie
The worst thing to glue to your forehead
A terrible new Olympic sport
What the tooth fairy does with all those teeth
The worst song to play at a funeral
A bad name for a cruise ship
Something Bigfoot is embarrassed about
What you would find under Grandpa's recliner
The worst advice ever given by a coach
A new holiday nobody asked for
The last thing you want to hear from your barber
What the lunch lady puts in the chili
The worst thing to be allergic to
A terrible name for a boy band
The real reason the chicken crossed the road
A weird thing to collect
What a snowman worries about
The worst thing to sell door to door
A bad first line for a love letter
What the GPS says when it gives up
The worst present to give a teacher
Something a pirate would never admit
A bad place to take a nap
What aliens would put in their review of Earth
The worst way to end a prayer
A warning label that should exist
What the mascot does when nobody is looking`.split('\n');
const MOUTH_BOTS = `Honestly? Soup.
My cousin Dale
A coupon for one free regret
Ask me again after my nap
Eleven raccoons and a dream
It was like that when I got here
Moist
Grandma's secret tattoo
Nobody panic, but bees
Gravy, but emotional
That's between me and the goose
Wet socks
Legally, I can't say
A medium amount of ham
Whatever that smell is
Two thumbs and no plan`.split('\n');

/* Show and Tell: a title for the speech, and quick things to draw for the slides */
const TALKS = `How I Became the World's Greatest Babysitter
Why We Should Cancel Tuesday
My Plan to Defeat the Squirrels
The Secret History of Sandwiches
What Really Happened on My Vacation
How to Be Cool in Three Easy Steps
Why I Should Be Mayor
The Future of Pants
How to Survive a Family Reunion
My Award-Winning Science Fair Project
Things Your Dentist Won't Tell You
How I Lost My Job at the Zoo
The True Meaning of Friendship
A Beginner's Guide to Haunted Houses
Why Grandma Is Banned From Bingo
How to Get Rich by Next Friday
The Worst Restaurant I Ever Loved
What I Learned From a Goose`.split('\n');
const SLIDES = `something on fire
a very nervous animal
the wrong tool for the job
a suspicious sandwich
a graph that makes no sense
someone's uncle
a vehicle that should not exist
a tiny king
the inside of a pocket
an accident waiting to happen
a haunted appliance
the world's worst hat
a baby with a job
a map to nowhere
a celebration gone wrong
something with too many legs
a secret weapon
a vegetable with feelings
two things that don't belong together
a before and after picture
a trophy for something dumb
an unhappy cloud`.split('\n');

/* Raise Your Hand: yes or no questions about the people in the room */
const HANDS = `Have you ever pretended to be asleep?
Have you ever blamed a pet for something you did?
Do you talk to yourself out loud?
Have you eaten food off the floor this month?
Do you sing in the shower?
Have you ever walked into a glass door?
Do you put ketchup on eggs?
Have you ever laughed so hard that a drink came out of your nose?
Would you eat a bug for 50 dollars?
Have you ever waved at someone who wasn't waving at you?
Do you think you could win a fight with a goose?
Have you ever worn socks that didn't match on purpose?
Do you believe in Bigfoot, even a little?
Have you ever regifted a present?
Do you sleep with a stuffed animal or a special pillow?
Have you ever cried at a cartoon?
Does pineapple belong on pizza?
Have you ever forgotten someone's name while talking to them?
Do you snoop in other people's medicine cabinets?
Have you ever gotten stuck in a piece of clothing?
Do you think you're a good dancer?
Have you ever pushed a door that said pull this week?
Would you go to space if the trip was free?
Have you ever clapped when a plane landed or a movie ended?
Do you still have leftovers in the fridge that scare you?
Have you ever texted something to the wrong person?
Would you rather be too hot than too cold?
Have you ever hidden food so you didn't have to share?
Do you know all the words to a song you hate?
Is a hot dog a sandwich?`.split('\n');

/* Split Decision: the player fills in the blank and tries to divide the room */
const SPLITS = [
  { q: 'You win a million dollars, but every time you sneeze, _____.', ask: 'Do you take the money?' },
  { q: 'You can fly, but only while you are _____.', ask: 'Do you want this power?' },
  { q: 'You never have to sleep again, but you must always carry _____.', ask: 'Do you take the deal?' },
  { q: 'Your dream house is free, but it is haunted by _____.', ask: 'Do you move in?' },
  { q: 'You get free pizza for life, but it always comes with _____.', ask: 'Do you eat it?' },
  { q: 'You can talk to animals, but they only want to talk about _____.', ask: 'Do you want this power?' },
  { q: 'You become famous, but only for _____.', ask: 'Do you want to be famous?' },
  { q: 'You can time travel, but you always arrive _____.', ask: 'Do you use the time machine?' },
  { q: 'You get a new sports car, but the horn sounds like _____.', ask: 'Do you drive it?' },
  { q: 'You get straight A\'s forever, but everyone at school calls you _____.', ask: 'Is it worth it?' },
  { q: 'You can have any pet in the world, but you must name it _____.', ask: 'Do you get the pet?' },
  { q: 'You get to be king or queen for a day, but your crown is made of _____.', ask: 'Do you wear it?' },
  { q: 'A robot does all your chores, but it constantly _____.', ask: 'Do you keep the robot?' },
  { q: 'You get a private island, but the only other person there is _____.', ask: 'Do you go?' },
  { q: 'You never get sick again, but your sweat smells like _____.', ask: 'Do you take the deal?' },
  { q: 'You can be invisible, but you can\'t stop _____.', ask: 'Do you want this power?' },
  { q: 'You get your own TV show, but it\'s called _____.', ask: 'Do you sign the contract?' },
  { q: 'You are the best athlete alive, but your uniform is _____.', ask: 'Do you join the team?' },
  { q: 'You find a genie, but all three wishes must be about _____.', ask: 'Do you rub the lamp?' },
  { q: 'You can eat anything and stay healthy, but once a day you must _____.', ask: 'Do you take the deal?' }
];
const SPLIT_BOTS = `a loud goose
yodeling in public
my old gym teacher
wearing wet jeans
ten thousand crickets
warm mayonnaise
screaming politely
a clown named Doug
crying at commercials
slightly damp bread
apologizing to furniture
your mom's car keys`.split('\n');

/* Word Salad: what each player is asked for, and headlines that use two of the answers */
const SALAD_ASKS = [
  { label: 'Something in your junk drawer', pool: ['a dead battery', 'a mystery key', 'nine rubber bands', 'soy sauce packets'] },
  { label: 'A food that should be illegal', pool: ['shrimp pudding', 'hot milk soup', 'fish jello', 'a wet hot dog'] },
  { label: 'An animal with an attitude', pool: ['a sassy llama', 'an angry swan', 'a rude hamster', 'a smug cat'] },
  { label: 'A person nobody trusts', pool: ['a magician', 'my cousin Rick', 'a mime', 'the ice cream man'] },
  { label: 'Something you would never lick', pool: ['a flagpole', 'the bus floor', 'a battery', 'a bowling shoe'] },
  { label: 'Something Grandma would knit', pool: ['a sweater for a turkey', 'a sock with three toes', 'a hat for the car', 'a very long scarf'] }
];
const HEADLINES = `Local Man Elected Mayor After Mistaking {a} for {b}
Scientists Prove {a} Is Just {b} in Disguise
School Replaces All Desks With {a}; Students Prefer {b}
Police Chase Ends When {a} Crashes Into {b}
New Diet Lets You Eat Only {a} and {b}
Area Couple Names Baby After {a} and {b}
{a} Wins Talent Show, {b} Demands Recount
President Trades {a} for {b} in Historic Deal
Farmer Shocked to Find {a} Married to {b}
Doctors Warn: Never Put {a} Near {b}
Museum Opens Wing for {a}, Guarded by {b}
Astronauts Discover {a} on Mars, Along With {b}
Man Sues {a} for Emotional Damage, Calls {b} as Witness
Super Bowl Halftime Show to Feature {a} Riding {b}
{a} Named Teacher of the Year Despite {b}
Restaurant Closed After Chef Swaps {a} With {b}
Grandmother Defends Home From {a} Using Only {b}
Weather Report: Cloudy With a Chance of {a}, Followed by {b}
Zoo Apologizes After {a} Escapes Inside {b}
World Record Broken for Balancing {a} on {b}`.split('\n');

/* Terrible Inventions: problems that need solving */
const PROBLEMS = `Your socks keep disappearing
Birds will not respect your car
Soup is too slow
Your arms get tired from waving
The dog knows your passwords
Nobody claps when you enter a room
Your sandwich keeps falling apart
You can't tell if your cousin is mad at you
Showers are boring
Your homework is lonely
Pillows get warm too fast
Your neighbor's leaf blower
Stairs
You always sit on the wet spot
Babies can't drive
Your hat blows away
You forget why you walked into the room
Mondays
The last cookie is always gone
Grandpa keeps losing his glasses
Cats ignore you
You get stuck behind slow walkers
Your ice cream melts
It is too quiet at funerals`.split('\n');
const INVENTION_NAMES = `The Sock Jail
Soup Cannon 3000
Whoops-B-Gone
Hands-Free Hands
The Regret Button
Gary's Helper
Mister Squeegee Jr.
The Lazy Goose`.split('\n');
const INVENTION_SLOGANS = `It works until it doesn't!
Now with 40% fewer injuries
As seen on a van
You'll ask why. We'll ask why not.
Batteries and lawyer not included
Your neighbors will move away
Smells better every day
Technically legal in Ohio`.split('\n');

/* Worst Shirt Ever */
const SHIRT_IDEAS = `an animal that thinks it is cool
your enemy, but as a vegetable
a food with muscles
something your dad would think is funny
a tiny guy with big problems
a monster on vacation
an extremely proud bug
a household object with a face
the worst team mascot
something you saw in a dream
a fish out of water, emotionally
a very bad tattoo`.split('\n');
const SLOGANS = `World's Okayest Uncle
I Paused My Game for This
Property of the Lost and Found
Ask Me About My Goose
Feral Since Birth
Born to Nap
Too Sweaty to Quit
I Peaked in Kindergarten
Not Today, Gary
Emotionally a Lasagna
Local Legend, Unpaid
Certified Pre-Owned
This Shirt Was Free
Powered by Ranch`.split('\n');

/* Doodle Dome: what to draw, then what they compete at */
const FIGHTERS = `the world's worst superhero
a professional wrestler who is also a food
a monster that lives in a school
a pet nobody should own
a villain with a very small plan
the toughest grandma alive
a robot built by a five-year-old
a mythical beast from your hometown
a mascot for a terrible team
an athlete who does not know the rules`.split('\n');
const MATCHES = `Who wins in a food fight?
Who would you trust to drive the bus?
Who wins the staring contest?
Who survives one day of middle school?
Who gives the best hugs?
Who is louder at the movies?
Who would win a dance battle?
Who would you hide behind?
Who eats more pancakes?
Who gets kicked out of the wedding first?
Who is secretly crying?
Who wins, no rules, in a parking lot?`.split('\n');
const FIGHTER_NAMES = `Meat Kevin
The Whiffler
Doom Nancy
Big Sad Randy
Punchatella
Sir Slaps-a-Lot
Lil Thunder Butt
The Dampener`.split('\n');

/* Whisper Doodle: first sentences, used by bots and slow people */
const WHISPERS = `a cow stealing a police car
a wizard stuck in a dryer
two penguins robbing a bank
a ghost at the dentist
a baby lifting a truck
a snowman on a hot date
a shark in a bathtub
a chicken who won the lottery
an alien at a yard sale
a dinosaur brushing its teeth
a pirate afraid of the ocean
a cat driving a school bus`.split('\n');

/* Not a Real Word */
const FAKE_WORDS = `snorfle
blunderpuff
quibbleton
flumpish
grobnozzle
wizzlewump
spladoodle
crumbustle
mooflegarb
twerpnado
squonkle
glibberjack
fnord-a-lator
bamboozlement pie
schnozzwaggle
dribblequist
plonktastic
yammerfluff
hobbledeegoo
zoinkery`.split('\n');
const FAKE_DEFS = `the crumbs that live in a keyboard
a sneeze that changes its mind
when you wave and nobody waves back
the last inch of a warm soda
a dance done only by uncles
the smell of a school bus in May
fear of being next in line
a hug that goes on too long`.split('\n');
const FAKE_USES = `Grandpa got arrested for it, twice.
My doctor says mine is getting bigger.
We don't use that word in this house.
It ruined Thanksgiving again.
I left mine on the bus and now the bus is gone.
The mayor is known for it.`.split('\n');

/* Wrong Question: everybody answers the first one, except one person who gets the second */
const WRONG_QS = [
  ['Name a food you could eat every day', 'Name a food you would feed to a dog'],
  ['How many hours of sleep do you need?', 'How many hot dogs could you eat in one sitting?'],
  ['Name something you find at the beach', 'Name something you find in a cat\'s litter box'],
  ['What would you grab if your house was on fire?', 'What would you buy at a yard sale?'],
  ['Name something people do at a wedding', 'Name something people do at a wrestling match'],
  ['What is a good gift for your mom?', 'What is a good gift for your worst enemy?'],
  ['Name a job that seems fun', 'Name a job that seems dangerous'],
  ['Name something that smells great', 'Name something that smells strange'],
  ['What do you say when you stub your toe?', 'What do you say when you win the lottery?'],
  ['Name an animal you would like as a pet', 'Name an animal you could beat in a race'],
  ['What is something you do before bed?', 'What is something you do when nobody is home?'],
  ['How old is too old for trick-or-treating?', 'How old were you when you learned to ride a bike?'],
  ['Name something in your refrigerator', 'Name something in your garage'],
  ['Name something you would take camping', 'Name something you would use to fight a bear'],
  ['Name a famous person you would invite to dinner', 'Name a famous person who would be a terrible babysitter'],
  ['Name something that is hard to clean', 'Name something that is hard to swallow'],
  ['Name something you say to a baby', 'Name something you say to a car that won\'t start'],
  ['What is the best thing about summer?', 'What is the best thing about being grounded?'],
  ['How many pillows are on your bed?', 'How many times have you fallen down this year?'],
  ['Name something that makes you scream', 'Name something you would ride at a fair'],
  ['Name something people do in the car', 'Name something people do in the bathroom'],
  ['What would you do with an extra hour every day?', 'What would you do if you were invisible?']
];
const WRONG_BOTS = ['Pizza', 'Probably four', 'A towel', 'Screaming', 'My phone', 'A nice potato', 'Sleeping', 'About ten', 'The dog', 'Snacks', 'Running away', 'Socks'];

/* Close Enough: the answer is always a number */
const NUMBERS = [
  { q: 'What year did the first iPhone go on sale?', a: 2007, min: 1980, max: 2025 },
  { q: 'What year did the Titanic sink?', a: 1912, min: 1800, max: 2000 },
  { q: 'What year did people first walk on the Moon?', a: 1969, min: 1920, max: 2010 },
  { q: 'What year did Super Mario Bros. first come out?', a: 1985, min: 1960, max: 2010 },
  { q: 'What year was the first Super Bowl played?', a: 1967, min: 1900, max: 2000 },
  { q: 'What year was the first video uploaded to YouTube?', a: 2005, min: 1985, max: 2020 },
  { q: 'What year did Ohio become a state?', a: 1803, min: 1700, max: 1950 },
  { q: 'What year did the first Toy Story movie come out?', a: 1995, min: 1960, max: 2020 },
  { q: 'What year did the first Star Wars movie come out?', a: 1977, min: 1940, max: 2010 },
  { q: 'What year was the Statue of Liberty dedicated?', a: 1886, min: 1750, max: 1980 },
  { q: 'What year did the Wright brothers first fly at Kitty Hawk?', a: 1903, min: 1800, max: 1960 },
  { q: 'What year did Disneyland open?', a: 1955, min: 1900, max: 2000 },
  { q: 'What year was sliced bread first sold?', a: 1928, min: 1700, max: 1980 },
  { q: 'What year did the Berlin Wall come down?', a: 1989, min: 1930, max: 2015 },
  { q: 'How many bones does an adult human have?', a: 206, min: 1, max: 600 },
  { q: 'How many teeth does an adult have, counting wisdom teeth?', a: 32, min: 1, max: 80 },
  { q: 'How many keys are on a full-size piano?', a: 88, min: 20, max: 200 },
  { q: 'How many dots are on a pair of dice?', a: 42, min: 10, max: 100 },
  { q: 'How many counties are in Ohio?', a: 88, min: 5, max: 250 },
  { q: 'How many feet are in a mile?', a: 5280, min: 500, max: 10000 },
  { q: 'How many minutes are in a day?', a: 1440, min: 100, max: 5000 },
  { q: 'How many floors does the Empire State Building have?', a: 102, min: 20, max: 250 },
  { q: 'How many squares are on a chessboard, counting only the small ones?', a: 64, min: 10, max: 200 },
  { q: 'How many hot dogs did Joey Chestnut eat to win the 2021 Nathan\'s contest?', a: 76, min: 5, max: 200 },
  { q: 'How many spaces are around a Monopoly board?', a: 40, min: 10, max: 100 },
  { q: 'How many letter tiles are in a standard English Scrabble game, counting blanks?', a: 100, min: 20, max: 300 },
  { q: 'How many Earth days does Mercury take to go around the Sun?', a: 88, min: 5, max: 700 },
  { q: 'At what temperature does water boil at sea level, in Fahrenheit?', a: 212, min: 50, max: 500 },
  { q: 'How many ribs do most people have?', a: 24, min: 2, max: 60 },
  { q: 'How many holes are in a Connect Four board?', a: 42, min: 10, max: 120 }
];

/* Line 'Em Up: each list is already in the right order */
const LINEUPS = [
  { q: 'Closest to the Sun to farthest', l: ['Venus', 'Mars', 'Jupiter', 'Saturn', 'Neptune'] },
  { q: 'Video games, oldest to newest', l: ['Pong', 'Pac-Man', 'Super Mario Bros.', 'Minecraft', 'Fortnite'] },
  { q: 'Lightest to heaviest', l: ['Mouse', 'House cat', 'Wolf', 'Grizzly bear', 'Elephant'] },
  { q: 'Slowest to fastest', l: ['Garden snail', 'Chicken', 'Olympic sprinter', 'Cheetah', 'Diving peregrine falcon'] },
  { q: 'Smallest state to biggest', l: ['Rhode Island', 'Ohio', 'California', 'Texas', 'Alaska'] },
  { q: 'Invented first to invented last', l: ['The wheel', 'Paper', 'Telescope', 'Telephone', 'Television'] },
  { q: 'Earliest in the year to latest', l: ['Valentine\'s Day', 'St. Patrick\'s Day', 'Independence Day', 'Halloween', 'Thanksgiving'] },
  { q: 'Shortest time to longest', l: ['A blink', 'Microwaving popcorn', 'A movie', 'Summer vacation', 'A president\'s term'] },
  { q: 'Disney movies, oldest to newest', l: ['Snow White', 'Cinderella', 'The Lion King', 'Frozen', 'Encanto'] },
  { q: 'Shortest to tallest', l: ['Statue of Liberty', 'Great Pyramid', 'Eiffel Tower', 'Empire State Building', 'Burj Khalifa'] },
  { q: 'Shortest length to longest', l: ['Centimeter', 'Inch', 'Foot', 'Meter', 'Mile'] },
  { q: 'Presidents, first to last', l: ['Washington', 'Lincoln', 'Franklin Roosevelt', 'Kennedy', 'Obama'] },
  { q: 'Launched first to launched last', l: ['Facebook', 'YouTube', 'Instagram', 'Snapchat', 'TikTok'] },
  { q: 'U.S. coins, narrowest to widest', l: ['Dime', 'Penny', 'Nickel', 'Quarter', 'Half dollar'] },
  { q: 'Coldest to hottest', l: ['Dry ice', 'An ice cube', 'You', 'Boiling water', 'Lava'] },
  { q: 'Closest to Earth to farthest', l: ['Space Station', 'The Moon', 'The Sun', 'Pluto', 'Andromeda Galaxy'] },
  { q: 'Fewest legs to most', l: ['Snake', 'Chicken', 'Dog', 'Ant', 'Spider'] },
  { q: 'Fewest people to most', l: ['Iceland', 'Canada', 'Japan', 'United States', 'India'] },
  { q: 'Game consoles, oldest to newest', l: ['Atari 2600', 'NES', 'PlayStation', 'Xbox', 'Nintendo Switch'] }
];

/* The Blame Game: who in this room... */
const BLAMES = `Who would get lost in their own house?
Who would survive the longest in a zombie movie?
Who would cry at a dog food commercial?
Who would accidentally join a circus?
Who would be the first to eat something off the floor?
Who would talk their way out of a speeding ticket?
Who would bring a sword to a pillow fight?
Who would laugh at the worst possible time?
Who would adopt twelve cats by accident?
Who would win a pie eating contest?
Who would fall asleep on a roller coaster?
Who would become a famous villain?
Who would argue with a robot and lose?
Who would forget their own birthday?
Who would get banned from a buffet?
Who would befriend a ghost?
Who would lock their keys in the car while it's running?
Who would start a fire making cereal?
Who would clap for themselves?
Who would show up to the wrong wedding and stay?
Who would be the worst secret agent?
Who would trip over nothing on live TV?
Who would name their boat something embarrassing?
Who would spend their last dollar on candy?`.split('\n');

/* Spoiled Rotten: the first answer is the right one (the TV shuffles them) */
const TRIVIA = [
  ['What color is a polar bear\'s skin?', 'Black', 'White', 'Pink', 'Blue'],
  ['Which planet spins on its side?', 'Uranus', 'Mars', 'Venus', 'Jupiter'],
  ['What is the largest organ of the human body?', 'Skin', 'Liver', 'Brain', 'Lungs'],
  ['How many sides does a stop sign have?', 'Eight', 'Six', 'Seven', 'Ten'],
  ['Which fruit wears its seeds on the outside?', 'Strawberry', 'Kiwi', 'Blueberry', 'Fig'],
  ['What do you call a baby kangaroo?', 'Joey', 'Kit', 'Cub', 'Hopper'],
  ['What is the hardest natural material?', 'Diamond', 'Gold', 'Granite', 'Iron'],
  ['Which ocean is the biggest?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'],
  ['Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Vincent van Gogh', 'Pablo Picasso', 'Michelangelo'],
  ['What is the main ingredient in guacamole?', 'Avocado', 'Lime', 'Green pepper', 'Cucumber'],
  ['Which bird can fly backward?', 'Hummingbird', 'Owl', 'Penguin', 'Crow'],
  ['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
  ['How many strings does a standard violin have?', 'Four', 'Five', 'Six', 'Eight'],
  ['What gas do plants take in from the air to make food?', 'Carbon dioxide', 'Oxygen', 'Helium', 'Nitrogen'],
  ['Which animal is the tallest?', 'Giraffe', 'Elephant', 'Moose', 'Ostrich'],
  ['What is a group of crows called?', 'A murder', 'A gang', 'A scream', 'A parliament'],
  ['Which month has the fewest days?', 'February', 'April', 'June', 'November'],
  ['Which U.S. state is made entirely of islands?', 'Hawaii', 'Florida', 'Alaska', 'Rhode Island'],
  ['What is the smallest country in the world?', 'Vatican City', 'Monaco', 'San Marino', 'Malta'],
  ['How many players from one team are on a basketball court?', 'Five', 'Six', 'Seven', 'Nine'],
  ['What is the capital of Ohio?', 'Columbus', 'Cleveland', 'Cincinnati', 'Toledo'],
  ['Which planet is called the Red Planet?', 'Mars', 'Venus', 'Mercury', 'Saturn'],
  ['What kind of animal is a Komodo dragon?', 'Lizard', 'Snake', 'Crocodile', 'Actual dragon'],
  ['Who wrote Romeo and Juliet?', 'William Shakespeare', 'Charles Dickens', 'Mark Twain', 'Jane Austen'],
  ['What is frozen carbon dioxide called?', 'Dry ice', 'Black ice', 'Sleet', 'Freon'],
  ['Which of these is not a real dinosaur?', 'Carlosaurus', 'Stegosaurus', 'Brachiosaurus', 'Ankylosaurus'],
  ['In what country were the Olympic Games invented?', 'Greece', 'Italy', 'Egypt', 'France'],
  ['What is the fastest land animal?', 'Cheetah', 'Lion', 'Horse', 'Greyhound'],
  ['How many zeros are in one million?', 'Six', 'Five', 'Seven', 'Nine'],
  ['Which vitamin does sunlight help your skin make?', 'Vitamin D', 'Vitamin A', 'Vitamin C', 'Vitamin K'],
  ['What is a male duck called?', 'Drake', 'Gander', 'Buck', 'Tom'],
  ['What are baby goats called?', 'Kids', 'Calves', 'Lambs', 'Pups'],
  ['Which country gave the Statue of Liberty to the United States?', 'France', 'England', 'Spain', 'Italy'],
  ['Which instrument has black and white keys?', 'Piano', 'Trumpet', 'Cello', 'Harp'],
  ['What is the longest bone in the human body?', 'Thigh bone', 'Shin bone', 'Upper arm bone', 'Spine'],
  ['Which mammal can truly fly?', 'Bat', 'Flying squirrel', 'Sugar glider', 'Flying lemur'],
  ['What does a caterpillar turn into?', 'Butterfly or moth', 'Dragonfly', 'Beetle', 'Worm'],
  ['Which sea creature has eight arms?', 'Octopus', 'Starfish', 'Lobster', 'Jellyfish'],
  ['What is the only even prime number?', 'Two', 'Four', 'Six', 'Zero'],
  ['Which metal is liquid at room temperature?', 'Mercury', 'Silver', 'Lead', 'Tin']
];
