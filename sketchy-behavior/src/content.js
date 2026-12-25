/* ===== CONTENT: edit these lists to add your own jokes ===== */
const LIES_PROMPTS = `a chicken filing its taxes
a grandma winning a dance battle
a very disappointed toaster
a cow on its first day of school
two squirrels in a custody battle over a nut
a snowman at the beach making bad choices
a burrito having an identity crisis
a shark who is afraid of water
a ghost who forgot to wear pants
a horse trying to use a computer
the moon after a big lunch
a dentist who is also a crocodile
a potato on a job interview
a llama directing traffic
Santa stuck in a drive-thru window
a pigeon with a business degree
an octopus putting on socks
a wizard who only knows one bad spell
a T. rex trying to make the bed
a haunted sandwich
a cat being arrested
a cactus asking for a hug
a principal riding a tiny scooter
a banana that has seen too much
a dog driving himself to the vet
a sneeze that changed history
an elephant hiding badly
a werewolf at a pet groomer
a marching band stuck in an elevator
a baby running a meeting
a penguin in a tanning bed
a goose guarding a parking spot
a pirate with a paper cut
a cheeseburger proposing marriage
the world's worst superhero landing
a unicorn failing its driving test
a sloth being chased by a turtle
a bus driver who is a bee
an alien ordering pizza
a mermaid on an escalator
a dragon with a tiny fire extinguisher
a gym teacher haunted by a dodgeball
a worm with big dreams
a frog on a first date
a vampire at a blood drive
an egg afraid of breakfast
a moose stuck in a porta-potty
a robot learning to cry
a nap that got out of control
a giraffe in a smart car
a bear returning a sweater without a receipt
a knight fighting a leaf blower
a lobster getting a manicure
a clown stuck in regular traffic
a hot dog winning a dog show
a raccoon running for mayor
a caveman discovering glitter
a lunch lady with a secret
a duck who is tired of your excuses
a fish climbing the corporate ladder
a turkey hiding on Thanksgiving
an angry cloud with a grudge
a bodybuilder afraid of a butterfly
a mummy who ran out of toilet paper
a wedding cake falling in slow motion
a goat who ate the homework
a scarecrow making friends
a magician whose rabbit quit
a hamster lifting weights
a yeti with a sunburn
a hippo on a trampoline
grandpa versus the smart TV
a snail getting a speeding ticket
a pancake having a bad flip
a lizard selling insurance
an opera singer with hiccups
a stapler that wants revenge
a cowboy riding a Roomba
a parrot who tells secrets
a spider knitting a sweater`.split('\n');

const DECOYS = `my uncle at the buffet
the reason we can't have nice things
Tuesday
a cry for help
gas station sushi
what the dog threw up
a lawsuit waiting to happen
the substitute teacher's true form
a sad noodle
somebody's cousin Gary
the last thing you see before bedtime
a potato with ambition
the forbidden casserole
homework, but emotionally
an oops
three raccoons in a trench coat
the ghost of leftovers
a very expensive mistake
how babies think cars work
the lost and found
a mystery stain
when the Wi-Fi goes out
Grandma's screensaver
a disappointed meatball
the sock that got away
evidence
a haunted corn dog
Monday in human form
a horse, allegedly
what's under the couch
the group project
a turtle with regrets
soup that went to college
lumpy Steve
the world's okayest wizard
a pickle in distress`.split('\n');

const MONSTER_BITS = `a pirate
a ballerina
a T. rex
a lunch lady
a robot
a chicken
a wizard
a football player
an octopus
a baby
a cowboy
a mermaid
a snowman
a werewolf
a grandma
a ninja
a clown
a giant spider
a unicorn
an astronaut
a frog
a bodybuilder
a vampire
a taco
a king
a scarecrow
a penguin
a rock star
a caveman
a duck
an alien
a gorilla
a horse
a superhero
a chef
a flamingo
a goat
a knight
a crab
a cactus
a disco dancer
an elf
a lobster
a swamp creature`.split('\n');

const MONSTER_NAMES = `Big Todd
Sir Wobbles
Debra, Destroyer of Snacks
The Gravy Baron
Linda from Accounting
Lord Noodleknees
Crunchy Pete
Professor Damp
Uncle Hoof
Brenda the Unavoidable
Kevin, But Worse
Captain Elbows
Moist Gerald
Tammy Two-Ply
Baron Von Oops
Chunk`.split('\n');
const MONSTER_POWERS = `can smell your browser history
turns milk into slightly older milk
always knows where the good chips are
screams at exactly 3 a.m.
can park anywhere
never says excuse me
sweats ranch dressing
wins every staring contest
eats only left shoes
has never once returned a shopping cart
cries on command
can fit nine hot dogs in one cheek
makes every room smell like soup
is legally a boat`.split('\n');

const AWARDS = `Most likely to bite you
Best thing to find in your cereal
Most likely to be banned from Walmart
Would look best as a tattoo on Grandma
Most in need of a hug
Most likely to run for president
Worst thing to wake up next to
Most likely to steal your lunch
Would make the best school mascot
Most likely to smell terrible
Best thing to yell about in church
Most likely to go viral
Should be locked in a museum
Worst babysitter
Most likely to be hiding in your closet
Would win in a fight against a goose
Best new flavor of ice cream
Most likely to have a podcast
Looks the most like someone in this room
Most likely to get lost in a corn maze`.split('\n');

const SQUIGGLE_TITLES = `I Panicked
Untitled, Please Don't Ask
My Therapist Said Draw It
Close Enough
Greg
It Looked Better In My Head
Honestly, A Triumph
The Lump
No Further Questions
Art Is Subjective, Karen`.split('\n');

const CLUELESS = {
  'Animals doing things': ['a cat taking a bath','a dog flying a kite','a monkey on a bicycle','a pig in the mud','a bear eating honey','a fish in a bowl','a bird building a nest','a cow jumping over the moon'],
  'Food': ['a slice of pizza','an ice cream cone','a hamburger','spaghetti and meatballs','a birthday cake','a taco','a stack of pancakes','a hot dog'],
  'At school': ['a school bus','a cafeteria tray','a pop quiz','a locker','a teacher at the board','a gym class','a backpack','a science experiment'],
  'Christmas': ['a Christmas tree','Santa on the roof','a snowman','a reindeer','a stocking on the fireplace','a gingerbread house','wrapping paper everywhere','an elf on a shelf'],
  'Places': ['the beach','a haunted house','a farm','the moon','a zoo','a castle','a gas station','a campground'],
  'Things in a house': ['a toilet','a couch','a refrigerator','a bathtub','a bunk bed','a washing machine','a ceiling fan','a front door'],
  'Jobs': ['a firefighter','a dentist','a farmer','a chef','a police officer','a mail carrier','a clown','a barber'],
  'Things that go': ['a rocket ship','a pirate ship','a race car','a hot air balloon','a train','a helicopter','a skateboard','a tractor'],
  'Scary stuff': ['a spider','a ghost','a vampire','a shark','a thunderstorm','a skeleton','a dark basement','a roller coaster'],
  'Sports': ['a touchdown','a slam dunk','a home run','bowling a strike','a golf ball in the water','a ski jump','a boxing match','a fishing trip']
};

const QUIPS = `Got it. The TV has concerns.
Received. We've alerted the authorities.
Sent! Your mother would be proud. Probably.
Bold choice.
Wow. Okay. Submitted.
That's going on the fridge whether we like it or not.
Locked in. No take-backs.
Our lawyers are reviewing it.
Museum quality. A bad museum.
Done! Now stare at the slow people.`.split('\n');

const LOSER_TITLES = ['Participation Ribbon Recipient','Technically Also Here','Champion of Trying','Best at Holding a Phone','Emotionally a Winner'];

/* words that get swapped for something sillier */
const BLEEP = /\b(f+u+c+k+\w*|s+h+i+t+\w*|b+i+t+c+h+\w*|a+s+s+h+o+l+e+\w*|c+u+n+t+\w*|d+i+c+k+s?|p+u+s+s+y+|n+i+g+g+\w*|f+a+g+\w*|w+h+o+r+e+\w*|s+l+u+t+\w*|r+e+t+a+r+d+\w*|p+o+r+n+\w*|penis\w*|vagina\w*)\b/gi;
const BLEEPED = ['waffles','pickles','tube socks','gravy','meatloaf','bagpipes'];
