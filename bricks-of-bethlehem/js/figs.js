/* Bricks of Bethlehem: the brick figures (Mary, Joseph, the angels, shepherds, wise men, Jesus, the disciples and
   everyone they meet), their faces, hats, robes, animation and portraits. */
(function (X) {
'use strict';
const T = THREE;
// everyone has the classic yellow brick-figure face and hands, like on the box cover
const S1 = '#f2c94a', S2 = '#f2c94a', S3 = '#f2c94a', S4 = '#f2c94a', S5 = '#f2c94a';

/* Powers (abilities):
   gentle     calms and leads animals (golden-paw puzzle spots)
   carpenter  fixes broken wooden things (hammer puzzle spots)
   glide      hold Jump in the air to glide over wide gaps
   hook       hooks golden rings with a shepherd's crook or a fishing line
   light      sends a beam of light to light unlit lamps and star stones
   hide       slips past lookouts and guards unseen
   strong     moves heavy cracked stones
   water      pours water to put out fires
   superjump  leaps up to high ledges
   wisdom     reads scrolls and answers the teachers
   all        Jesus: can do every one of them, and heals people too */
const C = (o) => Object.assign({ skin: S1, legs: '#5a4630', hat: { type: 'none' }, face: { mouth: 'smile' }, art: 'robe', hand: null, ability: 'none', color: '#c8a060', power: '', powerText: '', desc: '', ref: '' }, o);
X.CHARS = {
  mary: C({ name: 'Mary', short: 'Mary', torso: '#3d67ad', legs: '#2c4f8c', skin: S5, skirt: true, hat: { type: 'veil', color: '#4a7cc4' }, face: { lashes: true, brows: '#3a2414', mouth: 'smile' }, art: 'dress', sash: '#f2efe6', ability: 'gentle', color: '#5a8ad8',
    power: 'Gentle Heart', powerText: 'Calms animals and leads them out of the way (golden paw spots).', desc: 'A young woman from Nazareth. An angel told her she would be the mother of the Son of God, and she said yes.', ref: 'Luke 1:26-38' }),
  joseph: C({ name: 'Joseph', short: 'Joseph', torso: '#7a5232', legs: '#5a3c24', skin: S2, hat: { type: 'headcloth', color: '#d2bc8e', band: '#8a5a30' }, face: { beard: '#5e3a1c', brows: '#4a2c14', mouth: 'smile' }, art: 'robe', sash: '#a8845a', hand: 'hammer', ability: 'carpenter', color: '#c88a3a',
    power: "Carpenter's Hammer", powerText: 'Fixes broken wooden things: bridges, ladders, gates and carts (hammer spots).', desc: 'A carpenter from Nazareth, from the family of King David. A quiet, good man who listened when God spoke to him in dreams.', ref: 'Matthew 1:18-25' }),
  gabriel: C({ name: 'The Angel Gabriel', short: 'Gabriel', torso: '#f6f4ee', legs: '#f6f4ee', skin: S5, skirt: true, hat: { type: 'hair', color: '#e8c060' }, face: { brows: '#c89a40', mouth: 'smile' }, art: 'angel', wings: true, glow: true, ability: 'glide', color: '#ffe9a0',
    power: 'Wings of Heaven', powerText: 'Hold Jump in the air to glide across wide gaps.', desc: 'A messenger sent from God. Usually starts with "Do not be afraid," which is good advice when an angel shows up.', ref: 'Luke 1:19' }),
  angel: C({ name: 'Angel of the Lord', short: 'Angel', torso: '#f6f4ee', legs: '#f6f4ee', skin: S1, skirt: true, hat: { type: 'curly', color: '#3a2414' }, face: { brows: '#3a2414', mouth: 'smile' }, art: 'angel', wings: true, glow: true, ability: 'glide', color: '#ffe9a0',
    power: 'Wings of Heaven', powerText: 'Hold Jump in the air to glide across wide gaps.', desc: 'One of the heavenly host who sang to the shepherds: "Glory to God in the highest!"', ref: 'Luke 2:13-14' }),
  elizabeth: C({ name: 'Elizabeth', short: 'Elizabeth', torso: '#7a4a7a', legs: '#5a3a5a', skin: S2, skirt: true, hat: { type: 'veil', color: '#a07aa0' }, face: { brows: '#bbbbbb', mouth: 'smile', wrinkles: true }, art: 'dress', sash: '#e8dcc0', color: '#a07aa0',
    desc: "Mary's relative. Everyone thought she was too old to have a baby, but God gave her a son: John.", ref: 'Luke 1:39-45' }),
  zechariah: C({ name: 'Zechariah', short: 'Zechariah', torso: '#f2efe6', legs: '#d8d0c0', skin: S2, hat: { type: 'priest', color: '#f2efe6' }, face: { beard: '#e8e8e8', brows: '#dddddd', mouth: 'flat' }, art: 'priest', hand: 'tablet', color: '#d8d0c0',
    desc: "Elizabeth's husband, a priest. He couldn't speak a word until his son was born, so he wrote things down instead.", ref: 'Luke 1:5-25, 57-64' }),
  herald: C({ name: 'The Herald', short: 'Herald', torso: '#a0302a', legs: '#5a2a1a', hat: { type: 'roman', color: '#c8a040', crest: '#a0302a' }, face: { brows: '#3a2414', mouth: 'flat' }, art: 'armor', hand: 'scroll', color: '#a0302a',
    desc: "Reads out Caesar Augustus's order: everyone must go to their family's hometown to be counted.", ref: 'Luke 2:1-3' }),
  innkeeper: C({ name: 'The Innkeeper', short: 'Innkeeper', torso: '#9a7a4a', legs: '#5a4428', skin: S2, hat: { type: 'headcloth', color: '#a04a2a', band: '#3a2010' }, face: { mustache: '#2a1a10', brows: '#2a1a10', mouth: 'grin' }, art: 'tunic', sash: '#e8dcc0', hand: 'lamp', ability: 'light', color: '#e0a040',
    power: 'Oil Lamp', powerText: 'Sends a beam of lamplight to light unlit lamps.', desc: 'His inn was completely full. But he found a little room in the stable out back.', ref: 'Luke 2:7' }),
  asher: C({ name: 'Asher the Shepherd Boy', short: 'Asher', torso: '#c8b48a', legs: '#7a6040', skin: S2, hat: { type: 'headcloth', color: '#e8dcc0', band: '#5a3a1a' }, face: { freckles: true, brows: '#3a2414', mouth: 'grin' }, art: 'fleece', hand: 'staff', ability: 'hook', color: '#7ac85a',
    power: "Shepherd's Crook", powerText: 'Hooks golden rings to pull things down or swing gates open.', desc: 'The youngest shepherd in the hills near Bethlehem. He knows every one of his sheep by name.', ref: 'Luke 2:8-20' }),
  ezra: C({ name: 'Ezra the Old Shepherd', short: 'Ezra', torso: '#8a7a5a', legs: '#5a4a30', skin: S3, hat: { type: 'headcloth', color: '#9a8a6a', band: '#3a2a10' }, face: { beard: '#d8d8d8', brows: '#cccccc', mouth: 'smile' }, art: 'fleece', hand: 'staff', ability: 'gentle', color: '#a8c87a',
    power: 'Sheep Whisperer', powerText: 'Calms animals and leads them out of the way (golden paw spots).', desc: 'He has watched sheep under the stars for fifty years. He had never seen the sky do THAT before.', ref: 'Luke 2:8-20' }),
  melchior: C({ name: 'Melchior', short: 'Melchior', torso: '#7a2a8a', legs: '#4a1a5a', skin: S5, hat: { type: 'crown', color: '#e8c040' }, face: { beard: '#e8e8e8', brows: '#dddddd', mouth: 'smile' }, art: 'royal', sash: '#e8c040', hand: 'gift', ability: 'light', color: '#c87ae8',
    power: 'Starlight', powerText: 'Sends a beam of starlight to light unlit lamps and star stones.', desc: 'A wise man from the East who studied the stars. He brought a gift of gold for a king.', ref: 'Matthew 2:1-12' }),
  caspar: C({ name: 'Caspar', short: 'Caspar', torso: '#2a6a5a', legs: '#1a4a3a', skin: S3, hat: { type: 'turban', color: '#e8dcc0', gem: '#2ac8a0' }, face: { brows: '#2a1a10', mouth: 'smile' }, art: 'royal', sash: '#d8a030', hand: 'jar', ability: 'hide', color: '#4ad8b0',
    power: 'Desert Cloak', powerText: "Wraps up in his cloak to slip past Herod's lookouts and guards unseen.", desc: 'The youngest of the wise men, quick and quiet. He brought frankincense, used in worship.', ref: 'Matthew 2:1-12' }),
  balthazar: C({ name: 'Balthazar', short: 'Balthazar', torso: '#a8402a', legs: '#6a2a1a', skin: S4, hat: { type: 'tall', color: '#d8a030' }, face: { beard: '#1a1a1a', brows: '#1a1a1a', mouth: 'smile' }, art: 'royal', sash: '#e8c040', hand: 'chest', ability: 'strong', color: '#e8784a',
    power: 'Mighty Heave', powerText: 'Strong enough to move heavy cracked stones.', desc: 'A wise man who carried a heavy chest of myrrh across the desert. Very strong. Very patient.', ref: 'Matthew 2:1-12' }),
  herod: C({ name: 'King Herod', short: 'Herod', torso: '#5a1a6a', legs: '#3a1a4a', skin: S5, hat: { type: 'crown', color: '#e8c040' }, face: { beard: '#5a5a5a', brows: '#3a3a3a', mouth: 'smirk', angry: true }, art: 'royal', sash: '#e8c040', color: '#8a3aa8',
    desc: 'The king of Judea. When he heard a new king had been born, he was not happy about it at all.', ref: 'Matthew 2:1-18' }),
  soldier: C({ name: "Herod's Soldier", short: 'Soldier', torso: '#8a2a2a', legs: '#5a2a1a', skin: S2, hat: { type: 'roman', color: '#a8a8b0', crest: '#8a2a2a' }, face: { brows: '#2a1a10', mouth: 'flat' }, art: 'armor', hand: 'spear', color: '#a83a3a',
    desc: 'A guard on patrol. If he sees you, he will march you right back where you came from.', ref: '' }),
  templeguard: C({ name: 'Temple Guard', short: 'Guard', torso: '#4a4a6a', legs: '#2a2a3a', skin: S2, hat: { type: 'cap', color: '#3a3a4a' }, face: { brows: '#1a1a1a', mouth: 'flat' }, art: 'armor', hand: 'torch', color: '#6a6a8a',
    desc: 'Guards of the Temple in Jerusalem.', ref: '' }),
  baby: C({ name: 'Baby Jesus', short: 'Baby Jesus', torso: '#f2efe6', legs: '#f2efe6', skin: S5, skirt: true, hat: { type: 'swaddle', color: '#f2efe6' }, face: { mouth: 'smile', sleepy: true }, art: 'swaddle', big: 0.5, color: '#ffe9a0',
    desc: 'Wrapped in cloths and lying in a manger.', ref: 'Luke 2:7' }),
  boyjesus: C({ name: 'Jesus, age 12', short: 'Young Jesus', torso: '#f0e6cc', legs: '#a08a60', skin: S2, hat: { type: 'hair', color: '#6b3f1f' }, face: { brows: '#5a3418', mouth: 'smile' }, art: 'tunic', sash: '#3a6ab8', hand: 'scroll', ability: 'wisdom', big: 0.82, color: '#ffe9a0',
    power: 'Wisdom', powerText: 'Reads the scrolls and answers the teachers in the Temple (scroll spots).', desc: 'At twelve years old he amazed the teachers in the Temple with his questions and answers.', ref: 'Luke 2:41-52' }),
  jesus: C({ name: 'Jesus', short: 'Jesus', torso: '#f4ecd6', legs: '#e8dcc0', skin: S2, hat: { type: 'long', color: '#6b3f1f' }, face: { beard: '#6b3f1f', brows: '#5a3418', mouth: 'grin' }, art: 'robe', sash: '#a8262a', drape: true, ability: 'all', color: '#ffe9a0',
    power: 'Son of God', powerText: 'Can do anything: heal, calm the storm, walk on water, glide, light lamps, move stones, hook rings, put out fires and more.', desc: 'The Son of God, born in Bethlehem and raised in Nazareth. He healed the sick, taught about God\'s love, gave his life on the cross, and rose again.', ref: 'John 3:16' }),
  jesusrisen: C({ name: 'Jesus (Risen)', short: 'Risen Jesus', torso: '#ffffff', legs: '#f8f6f0', skin: S2, hat: { type: 'long', color: '#6b3f1f' }, face: { beard: '#6b3f1f', brows: '#5a3418', mouth: 'grin', scars: true }, art: 'robe', sash: '#efe6cf', glow: true, ability: 'all', color: '#fff2b0',
    power: 'Risen Lord', powerText: 'Can do anything. He is risen!', desc: 'On the third day, the tomb was empty. Jesus was alive again!', ref: 'Matthew 28:5-6' }),
  baptist: C({ name: 'John the Baptist', short: 'John the Baptist', torso: '#8a6a3a', legs: '#6a4a2a', skin: S3, hat: { type: 'wild', color: '#3a2414' }, face: { beard: '#3a2414', brows: '#3a2414', mouth: 'grin' }, art: 'camel', hand: 'shell', ability: 'water', color: '#5ab8e8',
    power: 'River Water', powerText: 'Pours river water to put out fires blocking the way.', desc: "Elizabeth's son, Jesus' cousin. He lived in the wilderness, wore camel hair, ate locusts and honey, and baptized people in the Jordan River.", ref: 'Matthew 3:1-17' }),
  peter: C({ name: 'Peter', short: 'Peter', torso: '#4a6a8a', legs: '#3a4a5a', skin: S3, hat: { type: 'headcloth', color: '#c8b890', band: '#4a3a2a' }, face: { beard: '#8a8a8a', brows: '#6a6a6a', mouth: 'grin' }, art: 'tunic', sash: '#8a3a2a', ability: 'strong', color: '#5a8ac8',
    power: 'Rock Strong', powerText: 'Jesus called him "the Rock." Strong enough to move heavy cracked stones.', desc: 'A fisherman named Simon. Jesus called him Peter, which means "rock." Loud, brave, and quick to speak.', ref: 'Matthew 16:18' }),
  andrew: C({ name: 'Andrew', short: 'Andrew', torso: '#6a8a4a', legs: '#4a5a3a', skin: S2, hat: { type: 'hair', color: '#5a3a1a' }, face: { beard: '#5a3a1a', brows: '#5a3a1a', mouth: 'smile' }, art: 'tunic', sash: '#d8c8a0', hand: 'rod', ability: 'hook', color: '#8ac85a',
    power: 'Fishing Line', powerText: 'Casts his line to hook golden rings.', desc: "Peter's brother, a fisherman. He was the one who brought Peter to meet Jesus.", ref: 'John 1:40-42' }),
  james: C({ name: 'James', short: 'James', torso: '#a8602a', legs: '#6a3a1a', skin: S2, hat: { type: 'curly', color: '#2a1a10' }, face: { beard: '#2a1a10', brows: '#2a1a10', mouth: 'grin' }, art: 'tunic', sash: '#e8dcc0', ability: 'superjump', color: '#e8904a',
    power: 'Son of Thunder', powerText: 'Leaps up onto high ledges.', desc: 'A fisherman and the brother of John. Jesus nicknamed the two of them "Sons of Thunder."', ref: 'Mark 3:17' }),
  john: C({ name: 'John', short: 'John', torso: '#c84a4a', legs: '#7a2a2a', skin: S5, hat: { type: 'hair', color: '#6a4220' }, face: { brows: '#6a4220', mouth: 'smile' }, art: 'tunic', sash: '#e8dcc0', hand: 'lamp', ability: 'light', color: '#ff8a7a',
    power: 'Lamp of Truth', powerText: 'Sends a beam of lamplight to light unlit lamps.', desc: 'The youngest disciple, a fisherman and the brother of James. He later wrote a Gospel about Jesus.', ref: 'John 21:20-24' }),
  matthew: C({ name: 'Matthew', short: 'Matthew', torso: '#3a7a7a', legs: '#2a4a4a', skin: S1, hat: { type: 'cap', color: '#2a5a5a' }, face: { mustache: '#3a2414', brows: '#3a2414', mouth: 'smile' }, art: 'royal', sash: '#d8a030', hand: 'scroll', ability: 'hide', color: '#4ac8c8',
    power: 'Blend In', powerText: 'An ex-tax collector knows how to slip past lookouts and guards unseen.', desc: 'A tax collector nobody liked, until Jesus said "Follow me." He got up, left his money table, and followed.', ref: 'Matthew 9:9' }),
  thomas: C({ name: 'Thomas', short: 'Thomas', torso: '#6a5a8a', legs: '#4a3a5a', skin: S3, hat: { type: 'hair', color: '#1a1a1a' }, face: { beard: '#1a1a1a', brows: '#1a1a1a', mouth: 'flat' }, art: 'tunic', sash: '#c8b890', ability: 'strong', color: '#9a8ac8',
    power: 'Steady Hands', powerText: 'Moves heavy cracked stones.', desc: 'The disciple who said he would not believe until he saw Jesus with his own eyes. Then he did.', ref: 'John 20:24-29' }),
  judas: C({ name: 'Judas', short: 'Judas', torso: '#6a6a3a', legs: '#4a4a2a', skin: S2, hat: { type: 'hair', color: '#5a1a10' }, face: { beard: '#5a1a10', brows: '#5a1a10', mouth: 'flat' }, art: 'tunic', sash: '#3a3a1a', hand: 'purse', color: '#8a8a4a',
    desc: 'One of the twelve. He kept the money bag, and he betrayed Jesus for thirty silver coins.', ref: 'Matthew 26:14-16' }),
  magdalene: C({ name: 'Mary Magdalene', short: 'Mary Magdalene', torso: '#a83a5a', legs: '#6a2a3a', skin: S2, skirt: true, hat: { type: 'veil', color: '#d8a0b0' }, face: { lashes: true, brows: '#2a1a10', mouth: 'smile' }, art: 'dress', sash: '#e8dcc0', hand: 'lamp', ability: 'light', color: '#e87a9a',
    power: 'Morning Lamp', powerText: 'Sends a beam of lamplight to light unlit lamps.', desc: 'A follower of Jesus who stayed with him at the cross and was the first to see him risen.', ref: 'John 20:1-18' }),
  zacchaeus: C({ name: 'Zacchaeus', short: 'Zacchaeus', torso: '#c8902a', legs: '#7a5a1a', skin: S1, hat: { type: 'cap', color: '#8a3a2a' }, face: { beard: '#3a2414', brows: '#3a2414', mouth: 'grin' }, art: 'royal', sash: '#8a3a2a', big: 0.8, ability: 'superjump', color: '#f0c040',
    power: 'Tree Climber', powerText: 'Too short to see over the crowd, so he leaps up to high ledges.', desc: 'A rich tax collector in Jericho, and a very short man. He climbed a sycamore tree to see Jesus, and his life was changed.', ref: 'Luke 19:1-10' }),
  bartimaeus: C({ name: 'Bartimaeus', short: 'Bartimaeus', torso: '#8a7a6a', legs: '#5a4a3a', skin: S3, hat: { type: 'headcloth', color: '#7a6a5a', band: '#3a2a1a' }, face: { beard: '#5a4a3a', blind: true, mouth: 'flat' }, art: 'tunic', sash: '#5a4a3a', color: '#a89a8a',
    desc: 'A blind man who sat by the road outside Jericho, shouting "Jesus, Son of David, have mercy on me!"', ref: 'Mark 10:46-52' }),
  lazarus: C({ name: 'Lazarus', short: 'Lazarus', torso: '#ece6d6', legs: '#ece6d6', skin: S2, hat: { type: 'wrap', color: '#ece6d6' }, face: { mouth: 'smile', bandage: true }, art: 'wrapped', color: '#e8e0d0',
    desc: 'A good friend of Jesus from Bethany. He had been in the tomb four days when Jesus called him out.', ref: 'John 11:1-44' }),
  martha: C({ name: 'Martha', short: 'Martha', torso: '#8a5a2a', legs: '#5a3a1a', skin: S2, skirt: true, hat: { type: 'veil', color: '#c89a5a' }, face: { lashes: true, brows: '#2a1a10', mouth: 'smile' }, art: 'dress', sash: '#e8dcc0', color: '#c89a5a',
    desc: 'Lazarus\'s sister, always busy getting things ready.', ref: 'Luke 10:38-42' }),
  marybethany: C({ name: 'Mary of Bethany', short: 'Mary of Bethany', torso: '#5a8a6a', legs: '#3a5a4a', skin: S1, skirt: true, hat: { type: 'veil', color: '#8ab89a' }, face: { lashes: true, brows: '#2a1a10', mouth: 'smile' }, art: 'dress', sash: '#e8dcc0', color: '#8ab89a',
    desc: 'Lazarus\'s other sister. She loved to sit and listen to Jesus.', ref: 'Luke 10:38-42' }),
  pilate: C({ name: 'Pontius Pilate', short: 'Pilate', torso: '#f2efe6', legs: '#d8d0c0', skin: S5, hat: { type: 'hair', color: '#6a6a6a' }, face: { brows: '#5a5a5a', mouth: 'flat' }, art: 'toga', sash: '#8a2a2a', color: '#c8c0b0',
    desc: 'The Roman governor. He found no fault in Jesus, but gave in to the crowd and washed his hands.', ref: 'Matthew 27:11-26' }),
  centurion: C({ name: 'The Centurion', short: 'Centurion', torso: '#8a2a2a', legs: '#5a2a1a', skin: S1, hat: { type: 'roman', color: '#b4b4bc', crest: '#d02a2a', side: true }, face: { brows: '#2a1a10', mouth: 'flat' }, art: 'armor', hand: 'spear', ability: 'strong', color: '#d04a3a',
    power: 'Roman Strength', powerText: 'Moves heavy cracked stones.', desc: 'A Roman officer who stood at the cross and said, "Surely this man was the Son of God!"', ref: 'Mark 15:39' }),
  simon: C({ name: 'Simon of Cyrene', short: 'Simon', torso: '#4a7a3a', legs: '#3a4a2a', skin: S4, hat: { type: 'headcloth', color: '#e8dcc0', band: '#3a5a2a' }, face: { beard: '#1a1a1a', brows: '#1a1a1a', mouth: 'flat' }, art: 'tunic', sash: '#e8dcc0', ability: 'strong', color: '#6ac85a',
    power: 'Strong Shoulders', powerText: 'Moves heavy cracked stones.', desc: 'A man coming in from the country, who was made to carry the cross for Jesus.', ref: 'Mark 15:21' }),
  arimathea: C({ name: 'Joseph of Arimathea', short: 'Joseph of Arimathea', torso: '#3a3a6a', legs: '#2a2a4a', skin: S1, hat: { type: 'headcloth', color: '#5a5a8a', band: '#d8a030' }, face: { beard: '#e0e0e0', brows: '#cccccc', mouth: 'flat' }, art: 'royal', sash: '#d8a030', color: '#6a6aa8',
    desc: 'A rich man and a secret follower of Jesus. He gave his own new tomb for Jesus\' body.', ref: 'John 19:38-42' }),
  nicodemus: C({ name: 'Nicodemus', short: 'Nicodemus', torso: '#2a2a3a', legs: '#1a1a2a', skin: S2, hat: { type: 'priest', color: '#3a3a5a' }, face: { beard: '#8a8a8a', brows: '#8a8a8a', mouth: 'flat' }, art: 'priest', hand: 'jar', color: '#5a5a7a',
    desc: 'A teacher who came to Jesus at night with questions. Jesus told him, "For God so loved the world..."', ref: 'John 3:1-21' }),
  caiaphas: C({ name: 'Caiaphas', short: 'Caiaphas', torso: '#3a3a8a', legs: '#2a2a5a', skin: S1, hat: { type: 'priest', color: '#e8dcc0' }, face: { beard: '#3a3a3a', brows: '#2a2a2a', mouth: 'smirk', angry: true }, art: 'priest', color: '#5a5aa8',
    desc: 'The high priest in Jerusalem, who plotted against Jesus.', ref: 'John 11:49-53' }),
  tempter: C({ name: 'The Tempter', short: 'Tempter', torso: '#1a1a22', legs: '#1a1a22', skin: '#2a2a34', skirt: true, hat: { type: 'hood', color: '#121218' }, face: { shadow: true, mouth: 'none' }, art: 'plain', color: '#5a2a3a',
    desc: 'The devil, who tried three times to tempt Jesus in the wilderness. Three times Jesus answered with the words of Scripture.', ref: 'Matthew 4:1-11' }),
  teacher: C({ name: 'Temple Teacher', short: 'Teacher', torso: '#e8dcc0', legs: '#c8b890', skin: S2, hat: { type: 'priest', color: '#f2efe6' }, face: { beard: '#bbbbbb', brows: '#aaaaaa', mouth: 'smile' }, art: 'priest', hand: 'scroll', color: '#e8dcc0',
    desc: 'A teacher of the law in the Temple courts.', ref: 'Luke 2:46-47' }),
  villager: C({ name: 'Villager', short: 'Villager', torso: '#a87a4a', legs: '#6a4a2a', skin: S2, hat: { type: 'headcloth', color: '#d8c8a0', band: '#5a3a1a' }, face: { mustache: '#2a1a10', brows: '#2a1a10', mouth: 'smile' }, art: 'tunic', sash: '#5a3a1a', color: '#c89a6a', desc: 'Just someone from town.' }),
  villager2: C({ name: 'Villager', short: 'Villager', torso: '#6a8a5a', legs: '#4a5a3a', skin: S3, skirt: true, hat: { type: 'veil', color: '#c8a06a' }, face: { lashes: true, brows: '#2a1a10', mouth: 'smile' }, art: 'dress', sash: '#e8dcc0', hand: 'jar', color: '#8ab87a', desc: 'Just someone from town.' }),
  villager3: C({ name: 'Villager', short: 'Villager', torso: '#5a5a8a', legs: '#3a3a5a', skin: S1, hat: { type: 'hair', color: '#2a1a10' }, face: { beard: '#2a1a10', brows: '#2a1a10', mouth: 'grin' }, art: 'tunic', sash: '#d8a030', color: '#7a7ab8', desc: 'Just someone from town.' }),
  child: C({ name: 'A Boy with a Lunch', short: 'Boy', torso: '#d8a040', legs: '#8a6a30', skin: S2, hat: { type: 'curly', color: '#2a1a10' }, face: { freckles: true, brows: '#2a1a10', mouth: 'grin' }, art: 'tunic', sash: '#5a3a1a', hand: 'bread', big: 0.72, color: '#e8b850',
    desc: 'He shared his five little loaves and two fish, and Jesus fed five thousand people with them.', ref: 'John 6:8-13' }),
  moneychanger: C({ name: 'Money Changer', short: 'Money Changer', torso: '#7a5a2a', legs: '#4a3a1a', skin: S1, hat: { type: 'turban', color: '#7a2a2a', gem: '#e8c040' }, face: { mustache: '#1a1a1a', brows: '#1a1a1a', mouth: 'smirk' }, art: 'royal', sash: '#e8c040', hand: 'purse', color: '#a87a3a', desc: 'Doing business in the Temple courts.' }),
  servant: C({ name: 'Servant Girl', short: 'Servant Girl', torso: '#8a6a5a', legs: '#5a4a3a', skin: S2, skirt: true, hat: { type: 'veil', color: '#a88a7a' }, face: { lashes: true, brows: '#2a1a10', mouth: 'flat' }, art: 'dress', sash: '#e8dcc0', color: '#a88a7a', desc: 'She was sure she had seen Peter with Jesus.', ref: 'Mark 14:66-72' }),
  cleopas: C({ name: 'Cleopas', short: 'Cleopas', torso: '#7a6a4a', legs: '#4a3a2a', skin: S3, hat: { type: 'headcloth', color: '#b8a880', band: '#4a3a2a' }, face: { beard: '#5a5a5a', brows: '#4a4a4a', mouth: 'smile' }, art: 'tunic', sash: '#4a3a2a', hand: 'staff', color: '#a89a7a',
    desc: 'A follower of Jesus who met a stranger on the road to Emmaus. The stranger was Jesus!', ref: 'Luke 24:13-35' }),
  paralytic: C({ name: 'The Man on the Mat', short: 'Paralyzed Man', torso: '#9a8a6a', legs: '#6a5a4a', skin: S2, hat: { type: 'hair', color: '#3a2414' }, face: { beard: '#3a2414', brows: '#3a2414', mouth: 'flat' }, art: 'tunic', sash: '#5a4a3a', color: '#b8a888',
    desc: 'His four friends lowered him through a roof so Jesus could heal him.', ref: 'Mark 2:1-12' })
};
X.HEROES = ['mary', 'joseph', 'gabriel', 'asher', 'ezra', 'melchior', 'caspar', 'balthazar', 'boyjesus', 'baptist', 'jesus', 'peter', 'andrew', 'james', 'john', 'matthew', 'zacchaeus', 'thomas', 'magdalene', 'jesusrisen'];
// which character's portrait shows on a puzzle that needs a power, when a level doesn't say
X.SOLVER = { gentle: 'mary', carpenter: 'joseph', glide: 'gabriel', hook: 'asher', light: 'melchior', hide: 'caspar', strong: 'peter', water: 'baptist', superjump: 'james', wisdom: 'boyjesus', heal: 'jesus' };

/* ---------- faces ---------- */
function faceTexture(def) {
  const f = def.face || {};
  return X.canvasTex(256, 72, (g) => {
    g.fillStyle = def.skin; g.fillRect(0, 0, 256, 72);
    const cx = 128;
    if (f.bandage) {
      g.strokeStyle = 'rgba(150,140,120,0.5)'; g.lineWidth = 2;
      for (let y = 4; y < 72; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 5); g.stroke(); }
    }
    if (f.shadow) {
      g.fillStyle = '#0a0a10'; g.fillRect(0, 0, 256, 72);
      [cx - 14, cx + 14].forEach(x => { g.fillStyle = '#c02a2a'; g.beginPath(); g.ellipse(x, 30, 6, 3, 0, 0, 7); g.fill(); });
      return;
    }
    if (f.sideburns) { g.fillStyle = f.sideburns; g.fillRect(cx - 44, 10, 9, 34); g.fillRect(cx + 35, 10, 9, 34); }
    if (f.beard) {
      g.fillStyle = f.beard; g.beginPath(); g.moveTo(cx - 42, 18); g.quadraticCurveTo(cx - 40, 72, cx, 72); g.quadraticCurveTo(cx + 40, 72, cx + 42, 18);
      g.lineTo(cx + 30, 40); g.quadraticCurveTo(cx, 34, cx - 30, 40); g.closePath(); g.fill();
    }
    // eyes
    if (f.sleepy || f.blind) {
      g.strokeStyle = '#111'; g.lineWidth = 3; g.lineCap = 'round';
      [cx - 13, cx + 13].forEach(x => { g.beginPath(); g.arc(x, f.blind ? 27 : 26, 5, 0.2, Math.PI - 0.2); g.stroke(); });
    } else {
      [cx - 13, cx + 13].forEach(x => { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 29, 4, 5.5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.5, 27, 1.5, 0, 7); g.fill(); });
      if (f.lashes) { g.strokeStyle = '#111'; g.lineWidth = 2; [cx - 13, cx + 13].forEach((x, i) => { g.beginPath(); g.moveTo(x - 5, 24); g.lineTo(x + 5 * (i ? 1.4 : -0.2), 21); g.stroke(); }); }
    }
    if (f.brows) {
      g.strokeStyle = f.brows; g.lineWidth = f.angry ? 4 : 3;
      g.beginPath(); g.moveTo(cx - 20, f.angry ? 17 : 20); g.lineTo(cx - 7, f.angry ? 23 : 19); g.stroke();
      g.beginPath(); g.moveTo(cx + 20, f.angry ? 17 : 20); g.lineTo(cx + 7, f.angry ? 23 : 19); g.stroke();
    }
    if (f.wrinkles) { g.strokeStyle = 'rgba(80,40,20,0.35)'; g.lineWidth = 1.5; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(cx + s * 22, 26); g.lineTo(cx + s * 27, 24); g.stroke(); g.beginPath(); g.moveTo(cx + s * 22, 30); g.lineTo(cx + s * 27, 31); g.stroke(); }); }
    if (f.freckles) { g.fillStyle = '#8a4a2a'; [[-20, 38], [-15, 41], [-22, 43], [20, 38], [15, 41], [22, 43]].forEach(p => { g.beginPath(); g.arc(cx + p[0], p[1], 1.3, 0, 7); g.fill(); }); }
    if (f.mustache) { g.fillStyle = f.mustache; g.beginPath(); g.ellipse(cx - 9, 42, 12, 4, -0.2, 0, 7); g.ellipse(cx + 9, 42, 12, 4, 0.2, 0, 7); g.fill(); }
    // mouth
    g.lineCap = 'round';
    const m = f.mouth || 'smile';
    if (m === 'none') return;
    if (f.lips && m !== 'flat') { g.strokeStyle = '#8a2030'; g.lineWidth = 3.5; g.beginPath(); g.arc(cx, 41, 10, 0.4, Math.PI - 0.4); g.stroke(); }
    else if (m === 'smile') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 40, 11, 0.35, Math.PI - 0.35); g.stroke(); }
    else if (m === 'grin') { g.fillStyle = '#111'; g.beginPath(); g.arc(cx, 42, 12, 0.1, Math.PI - 0.1); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 10, 43, 20, 4); }
    else if (m === 'smirk') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 9, 49); g.quadraticCurveTo(cx + 4, 52, cx + 11, 45); g.stroke(); }
    else if (m === 'flat') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 8, 50); g.lineTo(cx + 8, 50); g.stroke(); }
    else if (m === 'sad') { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 58, 9, Math.PI + 0.5, -0.5); g.stroke(); }
  }, false);
}

/* ---------- torso prints ---------- */
function torsoTexture(def) {
  return X.canvasTex(64, 64, (g) => {
    const c = def.torso; g.fillStyle = c; g.fillRect(0, 0, 64, 64);
    const dark = 'rgba(0,0,0,0.22)', light = 'rgba(255,255,255,0.3)', sash = def.sash || '#c8a060';
    const vneck = (col) => { g.fillStyle = col || def.skin; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 13); g.lineTo(40, 0); g.fill(); };
    const folds = () => { g.strokeStyle = dark; g.lineWidth = 1.5; [18, 30, 44].forEach(x => { g.beginPath(); g.moveTo(x, 18); g.quadraticCurveTo(x + 3, 40, x - 1, 64); g.stroke(); }); };
    const belt = (y, col) => { g.fillStyle = col || sash; g.fillRect(0, y, 64, 6); g.fillRect(40, y + 4, 5, 12); g.fillRect(46, y + 4, 4, 10); };
    switch (def.art) {
      case 'robe':
        folds(); vneck();
        if (def.drape) { // a wide mantle draped over one shoulder, with folds (like Jesus on the box cover)
          g.fillStyle = sash; g.save(); g.translate(30, 30); g.rotate(-0.8); g.fillRect(-46, -11, 92, 22);
          g.fillStyle = 'rgba(0,0,0,0.22)'; for (let k = -8; k <= 8; k += 6) g.fillRect(-46, k, 92, 2);
          g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-46, -11, 92, 3); g.restore();
        } else { g.fillStyle = sash; g.save(); g.translate(32, 32); g.rotate(-0.75); g.fillRect(-44, -5, 88, 9); g.restore(); }
        break;
      case 'tunic':
        g.fillStyle = def.skin; g.beginPath(); g.arc(32, 0, 9, 0, Math.PI); g.fill();
        g.fillStyle = dark; g.fillRect(20, 10, 2, 54); g.fillRect(42, 10, 2, 54);
        belt(40);
        break;
      case 'dress':
        g.fillStyle = sash; g.beginPath(); g.moveTo(18, 0); g.lineTo(32, 18); g.lineTo(46, 0); g.fill();
        g.fillStyle = def.skin; g.beginPath(); g.moveTo(24, 0); g.lineTo(32, 10); g.lineTo(40, 0); g.fill();
        g.fillStyle = dark; g.beginPath(); g.moveTo(32, 20); g.lineTo(16, 64); g.lineTo(48, 64); g.fill();
        g.fillStyle = sash; g.fillRect(8, 40, 48, 4);
        break;
      case 'angel':
        g.fillStyle = '#e8c040'; g.beginPath(); g.moveTo(20, 0); g.lineTo(32, 16); g.lineTo(44, 0); g.lineTo(40, 0); g.lineTo(32, 11); g.lineTo(24, 0); g.fill();
        g.fillStyle = 'rgba(232,192,64,0.9)'; g.fillRect(0, 44, 64, 4);
        g.strokeStyle = 'rgba(180,170,150,0.5)'; g.lineWidth = 1.5; [16, 32, 48].forEach(x => { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 64); g.stroke(); });
        break;
      case 'royal':
        g.fillStyle = sash; g.fillRect(28, 0, 8, 64); g.fillRect(0, 0, 64, 5);
        g.fillStyle = light; g.beginPath(); g.moveTo(14, 0); g.lineTo(26, 40); g.lineTo(22, 40); g.lineTo(10, 2); g.fill(); g.beginPath(); g.moveTo(50, 0); g.lineTo(38, 40); g.lineTo(42, 40); g.lineTo(54, 2); g.fill();
        ['#d02a2a', '#2a8ad0', '#2ab84a'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(32, 16 + i * 14, 3.5, 0, 7); g.fill(); });
        belt(46, '#6a3a10');
        break;
      case 'armor':
        g.fillStyle = '#b8b0a0'; g.fillRect(10, 2, 44, 40);
        g.fillStyle = 'rgba(0,0,0,0.25)'; [12, 22, 32].forEach(y => g.fillRect(10, y, 44, 2));
        g.fillStyle = '#e8c860'; g.beginPath(); g.arc(32, 16, 5, 0, 7); g.fill();
        g.fillStyle = '#5a3a1a'; for (let i = 0; i < 6; i++) g.fillRect(8 + i * 8, 44, 5, 20);
        break;
      case 'camel':
        g.fillStyle = '#6a4a2a'; for (let i = 0; i < 70; i++) { g.fillRect(Math.random() * 64, Math.random() * 64, 2, 4); }
        g.fillStyle = def.skin; g.beginPath(); g.moveTo(0, 0); g.lineTo(26, 0); g.lineTo(8, 30); g.lineTo(0, 30); g.fill();
        belt(42, '#3a2414');
        break;
      case 'fleece':
        g.fillStyle = '#f2ede0'; g.fillRect(0, 0, 18, 64); g.fillRect(46, 0, 18, 64);
        g.fillStyle = '#d8d0c0'; for (let i = 0; i < 26; i++) { const x = i % 2 ? rndI(0, 16) : rndI(48, 62); g.beginPath(); g.arc(x, rndI(0, 64), 3, 0, 7); g.fill(); }
        g.fillStyle = def.skin; g.beginPath(); g.arc(32, 0, 8, 0, Math.PI); g.fill();
        belt(40, '#5a3a1a');
        break;
      case 'priest':
        g.fillStyle = '#3a5ab8'; g.fillRect(14, 0, 36, 64);
        g.fillStyle = '#e8c040'; g.fillRect(18, 14, 28, 24);
        ['#d02a2a', '#2a8ad0', '#2ab84a', '#e8e040'].forEach((col, i) => { g.fillStyle = col; g.fillRect(20 + (i % 2) * 13, 16 + Math.floor(i / 2) * 11, 10, 8); });
        g.fillStyle = def.torso; g.fillRect(14, 44, 36, 4);
        break;
      case 'toga':
        g.fillStyle = sash; g.save(); g.translate(32, 32); g.rotate(0.7); g.fillRect(-44, -6, 88, 10); g.restore();
        folds();
        break;
      case 'swaddle':
        g.strokeStyle = 'rgba(160,150,130,0.6)'; g.lineWidth = 3;
        for (let y = -10; y < 80; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 14); g.stroke(); }
        break;
      case 'wrapped':
        g.strokeStyle = 'rgba(150,140,120,0.6)'; g.lineWidth = 2;
        for (let y = -10; y < 80; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 10); g.stroke(); }
        break;
      case 'plain':
        folds();
        break;
    }
  }, false);
}
function rndI(a, b) { return a + Math.random() * (b - a); }

/* ---------- shared figure geometry ---------- */
const G = {};
function geo() {
  if (G.leg) return G;
  G.leg = new T.BoxGeometry(0.21, 0.42, 0.25); G.leg.translate(0, -0.21, 0);
  G.foot = new T.BoxGeometry(0.21, 0.1, 0.31); G.foot.translate(0, -0.47, 0.03);
  G.hip = new T.BoxGeometry(0.46, 0.12, 0.25);
  const t = new T.BoxGeometry(0.46, 0.5, 0.25); const p = t.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.8);
  t.computeVertexNormals(); G.torso = t;
  G.arm = new T.BoxGeometry(0.12, 0.34, 0.14); G.arm.translate(0, -0.15, 0);
  G.hand = new T.CylinderGeometry(0.055, 0.055, 0.1, 10); G.hand.translate(0, -0.36, 0.04);
  G.neck = new T.CylinderGeometry(0.07, 0.07, 0.06, 10);
  G.head = new T.CylinderGeometry(0.155, 0.155, 0.27, 24);
  G.headStud = new T.CylinderGeometry(0.085, 0.085, 0.05, 14);
  G.skirt = new T.CylinderGeometry(0.2, 0.31, 0.58, 10);
  // the smoother, rounder parts modeled in Blender (js/figmodels.js); the boxes above are the fallback
  const P = X.FIGPARTS;
  if (P) {
    const part = (k, remap) => {
      const d = P[k]; if (!d) return null;
      const g = new T.BufferGeometry();
      const sc = (a, k) => Float32Array.from(a, v => v / k); // stored as whole numbers to keep the file small
      g.setAttribute('position', new T.BufferAttribute(sc(d.p, 10000), 3));
      g.setAttribute('normal', new T.BufferAttribute(sc(d.n, 100), 3));
      g.setAttribute('uv', new T.BufferAttribute(d.uv ? sc(d.uv, 1000) : new Float32Array(d.p.length / 3 * 2), 2));
      g.setIndex(d.i);
      d.g.forEach(r => g.addGroup(r[0], r[1], remap ? remap[r[2]] : r[2]));
      g.computeBoundingSphere();
      return g;
    };
    const use = (k, remap) => { const g = part(k, remap); if (g) G[k] = g; };
    use('head'); use('torso', [0, 4]); use('hip'); use('arm'); use('hand'); use('skirt');
    const leg = part('leg'); if (leg) { G.leg = leg; G.foot = null; }
    G.hats = {}; ['hair', 'long', 'veil', 'headcloth', 'crown', 'turban', 'roman', 'crest', 'tall', 'priest'].forEach(k => { const g = part(k); if (g) G.hats[k] = g; });
  }
  return G;
}

function hatMesh(h, skin) {
  const g = new T.Group(); if (!h || h.type === 'none') return g;
  const m = X.mat(h.color, 'shiny');
  const add = (geom, x, y, z, mat) => { const me = new T.Mesh(geom, mat || m); me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; g.add(me); return me; };
  const cap = (r, len) => new T.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI * (len || 0.5));
  const bl = geo().hats && geo().hats[h.type];
  if (bl) { // a Blender-modeled hair piece or head covering
    const gold = X.mat('#e8c040', 'shiny');
    const mats = { // material slots of each modeled piece, in the order tools/figparts.py exports them
      headcloth: [m, X.mat(h.band || '#5a3a1a', 'shiny')],
      crown: [m, X.mat(h.hair || '#4a3a2a', 'shiny'), X.mat('#d02a2a', 'shiny'), X.mat('#2a9a5a', 'shiny')],
      turban: [m, X.mat(h.gem || '#d0102a', 'shiny'), gold],
      tall: [m, gold],
      priest: [m, gold],
    }[h.type] || m;
    add(bl, 0, 0, 0, mats).receiveShadow = true;
    if (h.type === 'roman' && geo().hats.crest) add(geo().hats.crest, 0, 0, 0, X.mat(h.crest || '#a0302a', 'shiny')).rotation.y = h.side ? Math.PI / 2 : 0;
    return g;
  }
  switch (h.type) {
    case 'veil': // a head covering draped down the back and sides
      add(cap(0.18, 0.55), 0, -0.01, 0).scale.set(1, 1.05, 1.05);
      add(new T.BoxGeometry(0.36, 0.42, 0.06), 0, -0.2, -0.15);
      add(new T.BoxGeometry(0.05, 0.36, 0.26), -0.17, -0.16, -0.03); add(new T.BoxGeometry(0.05, 0.36, 0.26), 0.17, -0.16, -0.03);
      add(new T.TorusGeometry(0.17, 0.02, 6, 20, Math.PI), 0, -0.01, 0.05).rotation.x = -0.2;
      break;
    case 'headcloth': // a cloth headdress held on by a band
      add(cap(0.18, 0.55), 0, -0.01, 0).scale.set(1, 1, 1.05);
      add(new T.BoxGeometry(0.38, 0.4, 0.06), 0, -0.2, -0.14);
      add(new T.BoxGeometry(0.05, 0.34, 0.22), -0.18, -0.16, -0.04); add(new T.BoxGeometry(0.05, 0.34, 0.22), 0.18, -0.16, -0.04);
      add(new T.TorusGeometry(0.176, 0.025, 6, 20), 0, 0.03, 0, X.mat(h.band || '#5a3a1a', 'shiny')).rotation.x = Math.PI / 2;
      break;
    case 'hair': add(cap(0.168, 0.48), 0, -0.01, 0); add(new T.BoxGeometry(0.3, 0.16, 0.07), 0, -0.08, -0.12); break;
    case 'curly': add(cap(0.17, 0.5), 0, -0.01, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(new T.SphereGeometry(0.055, 8, 6), Math.cos(a) * 0.15, 0.04 + (i % 2) * 0.04, Math.sin(a) * 0.15 - 0.01); } break;
    case 'long': add(cap(0.172, 0.52), 0, -0.01, 0); add(new T.BoxGeometry(0.36, 0.42, 0.1), 0, -0.19, -0.12); add(new T.BoxGeometry(0.08, 0.38, 0.16), -0.16, -0.17, -0.03); add(new T.BoxGeometry(0.08, 0.38, 0.16), 0.16, -0.17, -0.03); add(new T.BoxGeometry(0.1, 0.12, 0.12), -0.17, -0.37, 0.02); add(new T.BoxGeometry(0.1, 0.12, 0.12), 0.17, -0.37, 0.02); break;
    case 'crown':
      add(cap(0.168, 0.45), 0, -0.01, 0, X.mat('#4a3a2a', 'shiny'));
      add(new T.CylinderGeometry(0.18, 0.17, 0.1, 16, 1, true), 0, 0.06, 0).material.side = T.DoubleSide;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new T.ConeGeometry(0.035, 0.1, 4), Math.cos(a) * 0.175, 0.15, Math.sin(a) * 0.175); }
      add(new T.SphereGeometry(0.03, 6, 4), 0, 0.07, 0.18, X.mat('#d02a2a', 'shiny'));
      break;
    case 'turban': add(cap(0.19, 0.55), 0, 0.0, 0).scale.set(1, 1.1, 1); add(new T.TorusGeometry(0.16, 0.05, 8, 20), 0, 0.03, 0).rotation.x = Math.PI / 2; add(new T.SphereGeometry(0.035, 8, 8), 0, 0.1, 0.18, X.mat(h.gem || '#d0102a', 'shiny')); break;
    case 'tall': add(new T.CylinderGeometry(0.12, 0.18, 0.3, 16), 0, 0.1, 0); add(new T.TorusGeometry(0.17, 0.03, 6, 18), 0, -0.02, 0, X.mat('#e8c040', 'shiny')).rotation.x = Math.PI / 2; add(new T.SphereGeometry(0.05, 8, 6), 0, 0.27, 0, X.mat('#e8c040', 'shiny')); break;
    case 'priest': add(new T.CylinderGeometry(0.17, 0.18, 0.18, 16), 0, 0.06, 0); add(new T.TorusGeometry(0.17, 0.035, 6, 18), 0, 0.0, 0).rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.12, 0.05, 0.02), 0, 0.08, 0.18, X.mat('#e8c040', 'shiny')); break;
    case 'roman':
      add(cap(0.18, 0.5), 0, 0.0, 0).scale.set(1, 1.1, 1.05);
      add(new T.BoxGeometry(0.04, 0.12, 0.2), -0.18, -0.08, 0.02); add(new T.BoxGeometry(0.04, 0.12, 0.2), 0.18, -0.08, 0.02);
      add(new T.BoxGeometry(h.side ? 0.34 : 0.05, 0.1, h.side ? 0.05 : 0.34), 0, 0.22, 0, X.mat(h.crest || '#a0302a', 'shiny'));
      break;
    case 'cap': add(cap(0.172, 0.4), 0, 0.02, 0).scale.set(1, 0.75, 1.05); break;
    case 'swaddle': add(cap(0.19, 0.6), 0, -0.02, -0.01).scale.set(1, 1.1, 1.1); break;
    case 'wrap': add(cap(0.172, 0.55), 0, -0.02, 0); add(new T.TorusGeometry(0.16, 0.02, 6, 18), 0, -0.05, 0).rotation.x = Math.PI / 2; break;
    case 'hood': add(cap(0.2, 0.62), 0, -0.04, -0.01).scale.set(1, 1.2, 1.15); add(new T.BoxGeometry(0.42, 0.42, 0.08), 0, -0.2, -0.16); break;
    case 'wild': add(cap(0.172, 0.55), 0, -0.02, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const c = add(new T.ConeGeometry(0.05, 0.16, 6), Math.cos(a) * 0.11, 0.09, Math.sin(a) * 0.11 - 0.02); c.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); } break;
  }
  return g;
}

function itemMesh(type) {
  const g = new T.Group(); if (!type) return g;
  const add = (geom, color, x, y, z, kind) => { const me = new T.Mesh(geom, X.mat(color, kind || 'shiny')); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
  switch (type) {
    case 'staff': add(new T.CylinderGeometry(0.025, 0.025, 1.4, 8), '#7a5228', 0, 0.2, 0.04); add(new T.TorusGeometry(0.1, 0.025, 6, 12, Math.PI * 1.2), '#7a5228', 0.09, 0.9, 0.04); break;
    case 'hammer': add(new T.CylinderGeometry(0.02, 0.02, 0.35, 8), '#8a5a2a', 0, 0, 0.12).rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.16, 0.07, 0.07), '#6a6a70', 0, 0, 0.3); break;
    case 'tablet': add(new T.BoxGeometry(0.22, 0.28, 0.03), '#c8a060', 0, 0.05, 0.08); add(new T.BoxGeometry(0.18, 0.02, 0.031), '#5a3a1a', 0, 0.08, 0.08); break;
    case 'scroll': add(new T.CylinderGeometry(0.04, 0.04, 0.26, 10), '#efe4c4', 0, 0, 0.06).rotation.z = Math.PI / 2; [-0.15, 0.15].forEach(x => add(new T.CylinderGeometry(0.02, 0.02, 0.06, 6), '#6a4220', x, 0, 0.06).rotation.z = Math.PI / 2); break;
    case 'gift': add(new T.BoxGeometry(0.18, 0.14, 0.14), '#e8c040', 0, 0, 0.08); add(new T.BoxGeometry(0.19, 0.03, 0.15), '#d02a2a', 0, 0.02, 0.08); break;
    case 'jar': add(new T.CylinderGeometry(0.06, 0.08, 0.2, 10), '#e0d8c0', 0, 0.02, 0.08); add(new T.CylinderGeometry(0.04, 0.04, 0.05, 8), '#e8c040', 0, 0.14, 0.08); break;
    case 'chest': add(new T.BoxGeometry(0.22, 0.14, 0.16), '#6a3a1a', 0, 0, 0.1); add(new T.BoxGeometry(0.23, 0.04, 0.17), '#e8c040', 0, 0.06, 0.1); break;
    case 'lamp': add(new T.SphereGeometry(0.07, 10, 6), '#b8703a', 0, 0, 0.1).scale.set(1.4, 0.6, 1); add(new T.SphereGeometry(0.035, 6, 4), '#ffc040', 0.1, 0.05, 0.1, 'glow'); break;
    case 'torch': add(new T.CylinderGeometry(0.025, 0.03, 0.5, 6), '#5a3a1a', 0, 0.1, 0.06); add(new T.ConeGeometry(0.07, 0.18, 6), '#ffa020', 0, 0.42, 0.06, 'add'); break;
    case 'spear': add(new T.CylinderGeometry(0.02, 0.02, 1.6, 6), '#7a5228', 0, 0.25, 0.04); add(new T.ConeGeometry(0.04, 0.16, 6), '#c8c8d0', 0, 1.12, 0.04); break;
    case 'shell': add(new T.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#f0e0d0', 0, 0, 0.12).rotation.x = Math.PI; break;
    case 'rod': add(new T.CylinderGeometry(0.015, 0.02, 1.1, 6), '#a07a40', 0, 0.05, 0.25).rotation.x = 0.9; break;
    case 'purse': add(new T.SphereGeometry(0.08, 10, 8), '#6a4a2a', 0, -0.06, 0.06); add(new T.CylinderGeometry(0.03, 0.04, 0.05, 6), '#4a2a10', 0, 0.03, 0.06); break;
    case 'bread': add(new T.SphereGeometry(0.08, 10, 6), '#d8a050', 0, 0, 0.08).scale.set(1.3, 0.7, 1); break;
  }
  return g;
}

// angel wings: two white feathered fans on the back
function wingsMesh() {
  const g = new T.Group();
  const shape = new T.Shape(); shape.moveTo(0, 0); shape.quadraticCurveTo(0.35, 0.45, 0.62, 0.38); shape.quadraticCurveTo(0.5, 0.1, 0.55, -0.12); shape.quadraticCurveTo(0.3, -0.05, 0.36, -0.36); shape.quadraticCurveTo(0.15, -0.2, 0, 0);
  const geom = new T.ShapeGeometry(shape);
  const mat = new T.MeshPhongMaterial({ color: 0xffffff, emissive: 0x4a4430, side: T.DoubleSide, shininess: 50 });
  [-1, 1].forEach(s => { const w = new T.Mesh(geom, mat); w.scale.set(s, 1, 1); w.rotation.y = s * -0.5; w.position.set(s * 0.05, 0, 0); g.add(w); });
  g.position.set(0, 1.0, -0.16);
  return g;
}

/* build a figure. Its feet are at y=0 and it faces +z. */
X.makeFig = function (id, opts) {
  opts = opts || {};
  const def = typeof id === 'string' ? X.CHARS[id] : id;
  const g0 = geo();
  const root = new T.Group();
  const body = new T.Group(); root.add(body);
  const mats = [];
  const M = (c, kind) => { const m = X.mat(c, kind || 'shiny').clone(); mats.push(m); return m; };
  const legM = M(def.legs), torsoM = M(def.torso), skinM = M(def.skin), hipM = M(def.legs);
  const mesh = (geom, mat, parent, x, y, z) => { const me = new T.Mesh(geom, mat); me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; (parent || body).add(me); return me; };
  const f = { def, id: typeof id === 'string' ? id : def.id, root, body, mats };
  // legs
  f.legL = new T.Group(); f.legR = new T.Group();
  f.legL.position.set(-0.115, 0.52, 0); f.legR.position.set(0.115, 0.52, 0);
  if (def.skirt) {
    mesh(g0.skirt, legM, body, 0, 0.29, 0);
  } else {
    body.add(f.legL, f.legR);
    [f.legL, f.legR].forEach(l => { mesh(g0.leg, legM, l); if (g0.foot) mesh(g0.foot, legM, l); });
  }
  mesh(g0.hip, hipM, body, 0, 0.57, 0);
  // torso with its print on the front
  const tt = torsoTexture(def);
  const front = new T.MeshPhongMaterial({ map: tt, shininess: 40 }); mats.push(front);
  f.torso = new T.Mesh(g0.torso, [torsoM, torsoM, torsoM, torsoM, front, torsoM]); f.torso.position.y = 0.88; f.torso.castShadow = true; body.add(f.torso);
  if (def.key) { const k = new T.Group(); const km = M('#e8c860'); mesh(new T.CylinderGeometry(0.025, 0.025, 0.18, 8), km, k, 0, 0, -0.09).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(0.08, 0.025, 6, 12), km, k, 0, 0, -0.2); k.position.set(0, 0.92, -0.12); body.add(k); f.key = k; }
  // arms
  f.armL = new T.Group(); f.armR = new T.Group();
  f.armL.position.set(-0.27, 1.06, 0); f.armR.position.set(0.27, 1.06, 0);
  f.armL.rotation.z = -0.12; f.armR.rotation.z = 0.12;
  body.add(f.armL, f.armR);
  [f.armL, f.armR].forEach(a => { mesh(g0.arm, torsoM, a); mesh(g0.hand, skinM, a); });
  const item = itemMesh(def.hand); item.position.set(0, -0.37, 0.05); f.armR.add(item); f.item = item;
  // head
  mesh(g0.neck, skinM, body, 0, 1.15, 0);
  f.head = new T.Group(); f.head.position.y = 1.32; body.add(f.head);
  const faceM = new T.MeshPhongMaterial({ map: faceTexture(def), shininess: 30 }); mats.push(faceM);
  const hm = new T.Mesh(g0.head, [faceM, skinM, skinM]); hm.rotation.y = Math.PI; hm.castShadow = true; f.head.add(hm);
  if (!(g0.hats && def.hat && g0.hats[def.hat.type])) mesh(g0.headStud, skinM, f.head, 0, 0.16, 0); // modeled hair covers the stud
  const hat = hatMesh(def.hat, def.skin); hat.position.y = 0.13; f.head.add(hat);
  hat.traverse(o => { if (!o.material) return; if (Array.isArray(o.material)) { o.material = o.material.map(m => m.clone()); mats.push(...o.material); } else { o.material = o.material.clone(); mats.push(o.material); } });
  item.traverse(o => { if (o.material) { o.material = o.material.clone(); mats.push(o.material); } });
  if (f.key) f.key.traverse(o => { if (o.material && mats.indexOf(o.material) < 0) mats.push(o.material); });
  if (def.wings) { const w = wingsMesh(); body.add(w); f.wings = w; }
  if (def.glow) mats.forEach(m => { if (m.emissive) { m.emissive.setHex(0x3a3420); } });
  if (def.big) { root.scale.setScalar(def.big); if (def.big > 1) { f.torso.scale.x = 1.15; f.armL.position.x = -0.3; f.armR.position.x = 0.3; } }
  f.scale = def.big || 1;
  f.t = Math.random() * 10;
  return f;
};

X.setFigOpacity = function (f, o) {
  f.mats.forEach(m => { m.transparent = o < 1; m.opacity = o; m.depthWrite = o >= 1; });
};
X.tintFig = function (f, hex, amt) {
  if (f.def.glow && !amt) hex = 0x3a3420, amt = 1;
  f.mats.forEach(m => { if (m.emissive) m.emissive.setHex(hex); if (m.emissiveIntensity !== undefined) m.emissiveIntensity = amt; });
};

/* pose the figure. s = {speed, air, attack (0..1), glide, cheer, stun} */
X.animFig = function (f, s, dt) {
  f.t += dt;
  const sp = Math.min(1, (s.speed || 0) / 6);
  const w = Math.sin(f.t * 13) * sp;
  let lL = w * 0.8, lR = -w * 0.8, aL = -w * 0.7, aR = w * 0.7, az = 0.12;
  let bob = Math.abs(Math.cos(f.t * 13)) * 0.05 * sp;
  if (s.air) { lL = -0.7; lR = 0.4; aL = -2.6; aR = -2.4; bob = 0; }
  if (s.glide) { aL = 0; aR = 0; az = 1.45; lL = 0.3; lR = 0.3; }
  if (s.cheer && !s.kneel) { aL = -2.9; aR = -2.9; bob = Math.abs(Math.sin(f.t * 8)) * 0.15; }
  if (s.aim) { aR = -1.5; }
  if (s.attack > 0) { const p = s.attack; aR = -2.4 * Math.sin(p * Math.PI) - 0.3; if (s.big) aL = -2.0 * Math.sin(p * Math.PI); }
  if (s.stun) { aL = -0.3; aR = -0.3; f.body.rotation.z = Math.sin(f.t * 4) * 0.15; } else f.body.rotation.z = 0;
  if (!s.speed && !s.air && !s.attack && !s.cheer) { bob = Math.sin(f.t * 2) * 0.01; aL = Math.sin(f.t * 1.5) * 0.05; aR = -aL; }
  const k = Math.min(1, dt * 18);
  f.legL.rotation.x += (lL - f.legL.rotation.x) * k; f.legR.rotation.x += (lR - f.legR.rotation.x) * k;
  f.armL.rotation.x += (aL - f.armL.rotation.x) * k; f.armR.rotation.x += (aR - f.armR.rotation.x) * k;
  f.armL.rotation.z += (-az - f.armL.rotation.z) * k; f.armR.rotation.z += (az - f.armR.rotation.z) * k;
  f.body.position.y = bob;
  if (f.wings) { const fl = s.glide || s.air ? Math.sin(f.t * 10) * 0.35 : Math.sin(f.t * 2) * 0.08; f.wings.children[0].rotation.y = 0.5 + fl; f.wings.children[1].rotation.y = -0.5 - fl; }
  if (s.kneel) { f.legL.rotation.x = -1.4; f.legR.rotation.x = -1.4; f.body.position.y = -0.38; }
  // riding an animal: sit astride the saddle (s.lift raises the whole figure onto it), hands forward on the reins, bobbing with the gait
  if (s.ride) {
    const g = Math.min(1, (s.rideSpeed || 0) / 6), bb = Math.abs(Math.sin(f.t * 9)) * 0.07 * g;
    f.body.position.y = (s.lift || 0) + bb;
    if (!f.def.skirt) { f.legL.rotation.x = -1.35; f.legR.rotation.x = -1.35; f.legL.rotation.z = -0.28; f.legR.rotation.z = 0.28; }
    f.armL.rotation.x = -0.7; f.armR.rotation.x = -0.7; f.armL.rotation.z = 0.15; f.armR.rotation.z = -0.15;
  } else if (f.legL.rotation.z) { f.legL.rotation.z *= 0.8; f.legR.rotation.z *= 0.8; if (Math.abs(f.legL.rotation.z) < 0.01) f.legL.rotation.z = f.legR.rotation.z = 0; }
  // a friendly wave (town folk greeting you)
  if (s.wave) { f.armR.rotation.x = -2.7; f.armR.rotation.z = 0.35 + Math.sin(f.t * 12) * 0.35; }
  if (s.pray) { f.armL.rotation.x = -1.2; f.armR.rotation.x = -1.2; f.armL.rotation.z = 0.35; f.armR.rotation.z = -0.35; }
  if (s.lie) { f.root.rotation.x = -Math.PI / 2; }
};

/* draw each character's portrait once, for the HUD, menus and hint icons */
X.portraits = {}; X.portraitTex = {};
X.makePortraits = function () {
  const size = 160;
  let r;
  try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
  r.setSize(size, size); r.setPixelRatio(1);
  const sc = new T.Scene();
  sc.add(new T.HemisphereLight(0xffffff, 0x554433, 0.75));
  const dl = new T.DirectionalLight(0xffffff, 0.75); dl.position.set(2, 3, 4); sc.add(dl);
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 20);
  Object.keys(X.CHARS).forEach(id => {
    const f = X.makeFig(id);
    const s = f.scale;
    sc.add(f.root);
    cam.position.set(0.55 * s, 1.35 * s, 2.0 * s); cam.lookAt(0, 1.12 * s, 0);
    f.root.rotation.y = 0.25;
    r.render(sc, cam);
    const c = document.createElement('canvas'); c.width = c.height = size;
    c.getContext('2d').drawImage(r.domElement, 0, 0);
    X.portraits[id] = c.toDataURL();
    const t = new T.CanvasTexture(c); X.portraitTex[id] = t;
    sc.remove(f.root);
  });
  r.dispose(); try { r.forceContextLoss(); } catch (e) {}
};
})(window.XB);
