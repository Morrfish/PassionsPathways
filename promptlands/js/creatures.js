/* Promptlands: creatures. Reads a description ("friendly purple dragon with wings") into a creature,
   builds it out of boxes, and makes it walk, hop, fly or swim around the world.
   PL.parseCreature(text, variant) -> { spec, name, understood, unknown, traits }
   PL.buildCreature(spec) -> THREE.Group      PL.Mobs: the creatures living in the world */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util;

  /* ---------- the words ---------- */
  const A = (plan, skin, f) => Object.assign({ plan, skin }, f || {});
  const ANIMALS = {
    dog: A('quad', 'brown fur', { ears: 'floppy', tail: 'long', snout: 'muzzle', act: 'follow' }), puppy: A('quad', 'tan fur', { ears: 'floppy', tail: 'long', snout: 'muzzle', act: 'follow', size: .6 }),
    cat: A('quad', 'orange striped fur', { ears: 'pointy', tail: 'long', size: .8 }), kitten: A('quad', 'gray striped fur', { ears: 'pointy', tail: 'long', size: .5 }),
    cow: A('quad', 'white black spotted fur', { horns: 2, snout: 'muzzle', tail: 'long', fat: 1.25, size: 1.3 }), bull: A('quad', 'brown fur', { horns: 2, snout: 'muzzle', tail: 'long', fat: 1.3, size: 1.4 }),
    pig: A('quad', 'pink smooth', { ears: 'pointy', tail: 'short', snout: 'snout', fat: 1.2 }), piglet: A('quad', 'pink smooth', { ears: 'pointy', tail: 'short', snout: 'snout', size: .55 }),
    sheep: A('quad', 'white wool', { ears: 'floppy', tail: 'short', fat: 1.35 }), lamb: A('quad', 'white wool', { ears: 'floppy', tail: 'short', size: .6 }), goat: A('quad', 'white fur', { horns: 2, tail: 'short', ears: 'floppy' }),
    horse: A('quad', 'brown fur', { ears: 'pointy', mane: true, tail: 'fluffy', legs: 1.6, neck: .35, size: 1.4, snout: 'muzzle' }), pony: A('quad', 'tan fur', { ears: 'pointy', mane: true, tail: 'fluffy', legs: 1.3, neck: .25, snout: 'muzzle' }),
    zebra: A('quad', 'white black striped', { ears: 'pointy', mane: true, tail: 'long', legs: 1.6, neck: .35, size: 1.4, snout: 'muzzle' }),
    unicorn: A('quad', 'white sparkly fur', { ears: 'pointy', mane: true, tail: 'fluffy', legs: 1.6, neck: .35, size: 1.4, horns: 1, snout: 'muzzle' }),
    deer: A('quad', 'tan fur', { ears: 'pointy', horns: 2, tail: 'short', legs: 1.6, neck: .25, act: 'flee' }), moose: A('quad', 'brown fur', { horns: 2, legs: 1.7, size: 1.7, snout: 'muzzle' }), llama: A('quad', 'cream wool', { ears: 'pointy', legs: 1.4, neck: .6 }), camel: A('quad', 'tan fur', { legs: 1.6, neck: .5, spikes: true, size: 1.5 }),
    bear: A('quad', 'brown fur', { ears: 'round', tail: 'short', fat: 1.35, size: 1.5, snout: 'muzzle' }), panda: A('quad', 'white black spotted fur', { ears: 'round', tail: 'short', fat: 1.35, size: 1.3 }),
    wolf: A('quad', 'gray fur', { ears: 'pointy', tail: 'fluffy', snout: 'muzzle', size: 1.1 }), fox: A('quad', 'orange fur', { ears: 'pointy', tail: 'fluffy', snout: 'muzzle', size: .8, act: 'flee' }),
    lion: A('quad', 'tan fur', { ears: 'round', mane: true, tail: 'long', size: 1.3, snout: 'muzzle' }), tiger: A('quad', 'orange black striped fur', { ears: 'round', tail: 'long', size: 1.3, snout: 'muzzle' }), leopard: A('quad', 'yellow black spotted fur', { ears: 'round', tail: 'long', size: 1.1 }), cheetah: A('quad', 'yellow black spotted fur', { ears: 'round', tail: 'long', speed: 2 }),
    elephant: A('quad', 'gray rough', { ears: 'big', snout: 'trunk', tail: 'long', fat: 1.4, size: 2.1, horns: 0 }), rhino: A('quad', 'gray rough', { horns: 1, fat: 1.4, size: 1.7, ears: 'pointy' }), hippo: A('quad', 'purple smooth', { fat: 1.5, size: 1.6, ears: 'round', snout: 'muzzle' }),
    giraffe: A('quad', 'yellow brown spotted', { horns: 2, neck: 1.3, legs: 1.9, tail: 'long', size: 1.5 }),
    mouse: A('quad', 'gray fur', { ears: 'round', tail: 'long', size: .3, act: 'flee' }), rat: A('quad', 'gray fur', { ears: 'round', tail: 'long', size: .35 }), hamster: A('quad', 'tan fur', { ears: 'round', fat: 1.3, size: .3 }), squirrel: A('quad', 'orange fur', { ears: 'pointy', tail: 'fluffy', size: .4, act: 'flee' }),
    turtle: A('quad', 'green scales', { shell: true, tail: 'short', legs: .5, speed: .4, size: .8 }), tortoise: A('quad', 'olive scales', { shell: true, tail: 'short', legs: .5, speed: .35 }), crocodile: A('quad', 'green scales', { tail: 'long', legs: .45, len: 1.7, snout: 'muzzle', spikes: true, size: 1.3 }), alligator: A('quad', 'olive scales', { tail: 'long', legs: .45, len: 1.7, snout: 'muzzle', spikes: true, size: 1.3 }), lizard: A('quad', 'green scales', { tail: 'long', legs: .45, len: 1.4, size: .5 }),
    frog: A('quad', 'green smooth', { legs: .6, move: 'hop', size: .45, eyesTop: true }), toad: A('quad', 'olive rough', { legs: .6, move: 'hop', size: .5, eyesTop: true }),
    rabbit: A('quad', 'white fur', { ears: 'long', tail: 'short', move: 'hop', size: .5 }), bunny: A('quad', 'white fur', { ears: 'long', tail: 'short', move: 'hop', size: .5 }),
    dragon: A('quad', 'red scales', { wings: true, horns: 2, spikes: true, tail: 'long', neck: .35, size: 1.7, move: 'fly', snout: 'muzzle' }),
    chicken: A('bird', 'white', { comb: true }), hen: A('bird', 'brown', { comb: true }), rooster: A('bird', 'red', { comb: true }), duck: A('bird', 'yellow', {}), goose: A('bird', 'white', { neck: .3, size: 1.2 }), turkey: A('bird', 'brown', { comb: true, size: 1.3 }),
    bird: A('bird', 'blue', { move: 'fly' }), parrot: A('bird', 'red', { move: 'fly' }), owl: A('bird', 'brown', { move: 'fly', fat: 1.3 }), eagle: A('bird', 'brown', { move: 'fly', size: 1.4 }), crow: A('bird', 'black', { move: 'fly' }), flamingo: A('bird', 'pink', { legs: 3, neck: .5, size: 1.2 }), ostrich: A('bird', 'black', { legs: 3, neck: .7, size: 1.8 }), phoenix: A('bird', 'orange fire glowing', { move: 'fly', size: 1.6 }),
    bat: A('bird', 'black', { move: 'fly', size: .6, ears: 'pointy', nobeak: true }), bee: A('bird', 'yellow black striped', { move: 'fly', size: .4, antennae: true, nobeak: true }), butterfly: A('bird', 'pink spotted', { move: 'fly', size: .4, antennae: true, bigwings: true, nobeak: true }), fairy: A('biped', 'pink sparkly', { wings: true, move: 'fly', size: .5 }),
    penguin: A('biped', 'black white spotted smooth', { snout: 'beak', arms: 'flipper', legs: .35, fat: 1.2, size: .7 }),
    monkey: A('biped', 'brown fur', { tail: 'long', ears: 'round', size: .8 }), gorilla: A('biped', 'black fur', { fat: 1.4, size: 1.5 }), kangaroo: A('biped', 'tan fur', { tail: 'long', ears: 'long', move: 'hop', size: 1.2 }),
    dinosaur: A('biped', 'green scales', { tail: 'long', spikes: true, size: 2, snout: 'muzzle' }), dino: A('biped', 'green scales', { tail: 'long', spikes: true, size: 2, snout: 'muzzle' }), trex: A('biped', 'olive scales', { tail: 'long', spikes: true, size: 2.4, snout: 'muzzle' }), raptor: A('biped', 'teal scales', { tail: 'long', size: 1.1, snout: 'muzzle', speed: 1.8 }),
    robot: A('biped', 'gray metal', { antennae: true }), android: A('biped', 'silver metal', { antennae: true }), alien: A('biped', 'green smooth', { eyes: 3, antennae: true }), zombie: A('biped', 'green cracked', { speed: .5 }), skeleton: A('biped', 'white bone', {}), person: A('biped', 'tan smooth', {}), human: A('biped', 'tan smooth', {}), villager: A('biped', 'brown woven', {}), knight: A('biped', 'silver metal', {}), wizard: A('biped', 'purple starry', { horns: 1 }), monster: A('biped', 'purple fur', { horns: 2, size: 1.5 }), ogre: A('biped', 'green rough', { fat: 1.4, size: 1.8 }), troll: A('biped', 'green rough', { fat: 1.3, size: 1.6, ears: 'pointy' }), goblin: A('biped', 'green rough', { ears: 'pointy', size: .7 }), golem: A('biped', 'gray mossy stone', { fat: 1.4, size: 1.9, speed: .5 }), yeti: A('biped', 'white fur', { fat: 1.3, size: 1.8 }), snowman: A('biped', 'white snow', { fat: 1.4, snout: 'beak' }), gnome: A('biped', 'red woven', { horns: 1, size: .5 }), elf: A('biped', 'green woven', { ears: 'pointy', size: .8 }), ninja: A('biped', 'black woven', { speed: 1.8 }), pirate: A('biped', 'red striped', {}),
    fish: A('fish', 'orange scales', {}), goldfish: A('fish', 'gold scales', { size: .5 }), shark: A('fish', 'gray smooth', { size: 2.2, spikes: true }), whale: A('fish', 'blue smooth', { size: 3.2, fat: 1.4 }), dolphin: A('fish', 'gray smooth', { size: 1.6, spikes: true }), eel: A('snake', 'yellow smooth', { move: 'swim' }), jellyfish: A('ghost', 'pink jelly glowing', { move: 'swim' }), seahorse: A('fish', 'yellow scales', { size: .5 }),
    snake: A('snake', 'green scales', {}), worm: A('snake', 'pink smooth', { size: .4 }), caterpillar: A('snake', 'green spotted', { size: .5, antennae: true }), centipede: A('snake', 'red', { size: .6, antennae: true }),
    spider: A('spider', 'black fur', { eyes: 4 }), crab: A('spider', 'red', { size: .7 }), ant: A('spider', 'black smooth', { size: .3, antennae: true }), beetle: A('spider', 'green shiny metal', { size: .4, antennae: true }), bug: A('spider', 'green', { size: .35, antennae: true }), ladybug: A('spider', 'red black spotted', { size: .35, antennae: true }), scorpion: A('spider', 'brown', { tail: 'long', size: .6 }), octopus: A('spider', 'purple smooth', { size: 1.1 }), squid: A('spider', 'pink smooth', {}),
    slime: A('blob', 'green slime', { move: 'hop' }), blob: A('blob', 'blue slime', { move: 'hop' }), jelly: A('blob', 'pink jelly', { move: 'hop' }), cube: A('blob', 'gray stone', { move: 'hop' }),
    ghost: A('ghost', 'white cloud', { move: 'fly' }), spirit: A('ghost', 'cyan cloud glowing', { move: 'fly' }), phantom: A('ghost', 'purple cloud', { move: 'fly' }), genie: A('ghost', 'blue smooth', { move: 'fly' }), wisp: A('ghost', 'cyan glowing cloud', { move: 'fly', size: .4 })
  };
  const MORE = {
    otter: A('quad', 'brown smooth fur', { tail: 'long', legs: .5, len: 1.4, ears: 'round', size: .7 }), beaver: A('quad', 'brown fur', { tail: 'short', legs: .5, fat: 1.3, ears: 'round', size: .7 }), raccoon: A('quad', 'gray black striped fur', { tail: 'fluffy', ears: 'pointy', size: .7 }), skunk: A('quad', 'black white striped fur', { tail: 'fluffy', ears: 'round', size: .6 }),
    badger: A('quad', 'gray white striped fur', { legs: .6, fat: 1.2, ears: 'round', size: .7 }), hedgehog: A('quad', 'brown rough', { spikes: true, legs: .5, size: .35, snout: 'muzzle' }), porcupine: A('quad', 'black white rough', { spikes: true, legs: .6, size: .6 }), armadillo: A('quad', 'tan scales', { shell: true, tail: 'long', legs: .5, size: .5, ears: 'pointy' }),
    sloth: A('biped', 'tan fur', { speed: .3, size: .8 }), koala: A('biped', 'gray fur', { ears: 'round', fat: 1.2, size: .6, speed: .5 }), lemur: A('biped', 'gray white striped fur', { tail: 'long', ears: 'round', size: .6 }), meerkat: A('biped', 'tan fur', { tail: 'long', size: .45 }),
    hyena: A('quad', 'tan black spotted fur', { ears: 'round', tail: 'short', snout: 'muzzle', mane: true }), jaguar: A('quad', 'gold black spotted fur', { ears: 'round', tail: 'long', size: 1.2 }), lynx: A('quad', 'tan spotted fur', { ears: 'pointy', tail: 'short' }), panther: A('quad', 'black smooth fur', { ears: 'round', tail: 'long', size: 1.2 }), sabertooth: A('quad', 'orange striped fur', { ears: 'round', tail: 'short', horns: 2, size: 1.5, snout: 'muzzle' }),
    bison: A('quad', 'brown wool', { horns: 2, mane: true, fat: 1.4, size: 1.6 }), buffalo: A('quad', 'black fur', { horns: 2, fat: 1.35, size: 1.6 }), yak: A('quad', 'brown wool', { horns: 2, fat: 1.4, size: 1.5, tail: 'fluffy' }), donkey: A('quad', 'gray fur', { ears: 'long', tail: 'long', legs: 1.3, snout: 'muzzle' }), alpaca: A('quad', 'white wool', { ears: 'pointy', legs: 1.3, neck: .55, fat: 1.2 }),
    antelope: A('quad', 'tan fur', { horns: 2, legs: 1.6, tail: 'short', speed: 1.7, act: 'flee' }), gazelle: A('quad', 'tan white fur', { horns: 2, legs: 1.7, speed: 1.9, act: 'flee', size: .9 }), reindeer: A('quad', 'brown fur', { horns: 2, legs: 1.5, tail: 'short', neck: .25, size: 1.2 }), elk: A('quad', 'brown fur', { horns: 2, legs: 1.7, neck: .3, size: 1.6 }),
    boar: A('quad', 'brown rough fur', { horns: 2, snout: 'snout', fat: 1.2, mane: true }), warthog: A('quad', 'gray rough', { horns: 2, snout: 'snout', mane: true }), mammoth: A('quad', 'brown wool', { ears: 'big', snout: 'trunk', horns: 2, fat: 1.4, size: 2.4 }), capybara: A('quad', 'brown fur', { fat: 1.3, legs: .7, ears: 'round', size: .8 }),
    ferret: A('quad', 'cream fur', { len: 1.6, legs: .5, tail: 'long', size: .4 }), weasel: A('quad', 'brown fur', { len: 1.6, legs: .5, tail: 'long', size: .35 }), mole: A('quad', 'black fur', { legs: .4, snout: 'snout', size: .3 }), chipmunk: A('quad', 'tan striped fur', { tail: 'fluffy', ears: 'round', size: .3 }), opossum: A('quad', 'gray fur', { tail: 'long', snout: 'muzzle', size: .45 }),
    platypus: A('quad', 'brown smooth', { snout: 'beak', tail: 'short', legs: .45, size: .5 }), axolotl: A('quad', 'pink smooth', { legs: .45, tail: 'long', spikes: true, size: .4, move: 'swim' }), salamander: A('quad', 'orange black spotted smooth', { legs: .4, len: 1.5, tail: 'long', size: .35 }), gecko: A('quad', 'green spotted scales', { legs: .4, len: 1.4, tail: 'long', size: .3 }),
    iguana: A('quad', 'green scales', { legs: .5, len: 1.5, tail: 'long', spikes: true, size: .7 }), chameleon: A('quad', 'rainbow scales', { legs: .5, tail: 'long', eyesTop: true, size: .45 }), komodo: A('quad', 'gray scales', { legs: .5, len: 1.8, tail: 'long', size: 1.4, snout: 'muzzle' }),
    triceratops: A('quad', 'green scales', { horns: 2, shell: true, tail: 'long', fat: 1.4, size: 2 }), stegosaurus: A('quad', 'olive scales', { spikes: true, tail: 'long', fat: 1.4, size: 2.1 }), brontosaurus: A('quad', 'teal scales', { neck: 1.5, tail: 'long', fat: 1.4, legs: 1.3, size: 2.6 }), ankylosaurus: A('quad', 'brown scales', { shell: true, spikes: true, tail: 'long', legs: .6, size: 1.8 }),
    griffin: A('quad', 'gold fur', { wings: true, snout: 'beak', tail: 'long', size: 1.5, move: 'fly' }), pegasus: A('quad', 'white sparkly fur', { wings: true, mane: true, tail: 'fluffy', legs: 1.6, neck: .35, size: 1.4, move: 'fly', snout: 'muzzle' }), chimera: A('quad', 'tan fur', { wings: true, mane: true, horns: 2, tail: 'long', size: 1.6 }), cerberus: A('quad', 'black fur', { eyes: 4, ears: 'pointy', tail: 'long', size: 1.7, snout: 'muzzle' }), hydra: A('quad', 'green scales', { neck: 1.2, eyes: 4, spikes: true, tail: 'long', size: 2.2 }), kirin: A('quad', 'gold scales glowing', { horns: 1, mane: true, tail: 'fluffy', legs: 1.5, size: 1.4 }),
    yeti: A('biped', 'white wool', { fat: 1.4, size: 1.9 }), bigfoot: A('biped', 'brown fur', { fat: 1.3, size: 2 }), troll: A('biped', 'green rough', { ears: 'big', fat: 1.4, size: 1.8 }), ogre: A('biped', 'olive rough', { fat: 1.5, size: 2, horns: 1 }), goblin: A('biped', 'green smooth', { ears: 'big', size: .6 }), gnome: A('biped', 'red woven', { size: .45, mane: true }), golem: A('biped', 'gray stone cracked', { fat: 1.5, size: 2 }), cyclops: A('biped', 'tan rough', { eyes: 1, size: 2, horns: 1 }), minotaur: A('biped', 'brown fur', { horns: 2, snout: 'muzzle', size: 1.7, fat: 1.3 }),
    imp: A('biped', 'red smooth', { horns: 2, wings: true, tail: 'long', size: .5 }), mummy: A('biped', 'cream woven', { speed: .5 }), scarecrow: A('biped', 'tan woven', {}), snowman: A('biped', 'white snow', { fat: 1.5, legs: .3 }), gingerbread: A('biped', 'brown smooth', { fat: 1.1, size: .6 }), astronaut: A('biped', 'white metal', { antennae: true }), ninja: A('biped', 'black woven', { speed: 1.8 }), pirate: A('biped', 'red striped woven', {}), wizard: A('biped', 'purple sparkly woven', { mane: true }), elf: A('biped', 'green woven', { ears: 'pointy', size: .8 }),
    swan: A('bird', 'white', { neck: .6, size: 1.2 }), peacock: A('bird', 'blue green shiny', { comb: true, size: 1.2, bigwings: true }), pelican: A('bird', 'white', { neck: .3, size: 1.3, move: 'fly' }), toucan: A('bird', 'black yellow', { move: 'fly' }), hummingbird: A('bird', 'green shiny', { move: 'fly', size: .3, speed: 2 }), woodpecker: A('bird', 'red black', { move: 'fly', comb: true, size: .6 }), seagull: A('bird', 'white gray', { move: 'fly' }), pigeon: A('bird', 'gray', { move: 'fly', size: .7 }), dove: A('bird', 'white', { move: 'fly', size: .7 }),
    vulture: A('bird', 'black', { move: 'fly', neck: .3, size: 1.4 }), hawk: A('bird', 'brown', { move: 'fly', size: 1.1, speed: 1.7 }), falcon: A('bird', 'gray', { move: 'fly', speed: 2.2 }), raven: A('bird', 'black shiny', { move: 'fly' }), kiwi: A('bird', 'brown fur', { size: .5 }), dodo: A('bird', 'gray', { fat: 1.4, size: 1.1 }), puffin: A('bird', 'black white', { size: .6, move: 'fly' }), emu: A('bird', 'brown', { legs: 2.6, neck: .6, size: 1.6 }), stork: A('bird', 'white', { legs: 2.8, neck: .5, move: 'fly', size: 1.2 }), pterodactyl: A('bird', 'olive scales', { move: 'fly', size: 2, bigwings: true, comb: true }),
    dragonfly: A('bird', 'cyan shiny', { move: 'fly', size: .35, antennae: true, bigwings: true, nobeak: true, len: 1.6 }), moth: A('bird', 'tan spotted', { move: 'fly', size: .4, antennae: true, bigwings: true, nobeak: true }), wasp: A('bird', 'yellow black striped', { move: 'fly', size: .35, antennae: true, nobeak: true }), firefly: A('bird', 'yellow glowing', { move: 'fly', size: .25, antennae: true, nobeak: true }), mosquito: A('bird', 'gray', { move: 'fly', size: .2, antennae: true, nobeak: true }),
    lobster: A('spider', 'red shiny', { tail: 'long', size: .7, antennae: true, len: 1.5 }), shrimp: A('spider', 'pink', { tail: 'long', size: .3, antennae: true }), tarantula: A('spider', 'brown fur', { eyes: 4, fat: 1.3, size: 1.1 }), tick: A('spider', 'brown', { size: .2 }), mantis: A('spider', 'green', { size: .5, antennae: true, len: 1.6 }), grasshopper: A('spider', 'green', { size: .35, antennae: true, move: 'hop' }), cricket: A('spider', 'brown', { size: .3, antennae: true, move: 'hop' }),
    stingray: A('fish', 'gray smooth', { fat: 1.6, size: 1.3 }), swordfish: A('fish', 'blue smooth', { size: 1.8, spikes: true, len: 1.5 }), pufferfish: A('fish', 'yellow spotted', { fat: 1.7, spikes: true, size: .7 }), clownfish: A('fish', 'orange white striped', { size: .5 }), piranha: A('fish', 'red scales', { size: .5, spikes: true }), narwhal: A('fish', 'gray spotted smooth', { size: 2, horns: 1 }), orca: A('fish', 'black white spotted smooth', { size: 2.6, spikes: true }), tuna: A('fish', 'blue shiny', { size: 1.3 }), koi: A('fish', 'white orange spotted', { size: .7 }), anglerfish: A('fish', 'black glowing', { size: .8, antennae: true }),
    seal: A('fish', 'gray smooth', { size: 1.2, fat: 1.3 }), walrus: A('fish', 'brown rough', { size: 1.8, fat: 1.5, horns: 2 }), manatee: A('fish', 'gray smooth', { size: 1.9, fat: 1.5, speed: .5 }),
    cobra: A('snake', 'yellow black scales', { size: 1.1 }), python: A('snake', 'olive spotted scales', { size: 1.6, fat: 1.3 }), viper: A('snake', 'green scales', { size: .8, speed: 1.6 }), anaconda: A('snake', 'green spotted scales', { size: 2.2, fat: 1.4 }), snail: A('snake', 'tan smooth', { shell: true, size: .4, speed: .25, antennae: true }), slug: A('snake', 'yellow slime', { size: .35, speed: .25, antennae: true }), leech: A('snake', 'black slime', { size: .3 }),
    octopus: A('octo', 'purple smooth', { size: 1.1 }), squid: A('octo', 'pink smooth', { len: 1.5 }), kraken: A('octo', 'teal rough', { size: 3 }), jellyfish: A('octo', 'pink jelly glowing', { move: 'swim', size: .8 }), cuttlefish: A('octo', 'tan spotted', { size: .7 }), nautilus: A('octo', 'orange striped', { shell: true, size: .7 }),
    flower: A('plant', 'green smooth', { top: 'petals' }), sunflower: A('plant', 'green smooth', { top: 'petals', size: 1.4 }), daisy: A('plant', 'green smooth', { top: 'petals', size: .6 }), rose: A('plant', 'green smooth', { top: 'petals', spikes: true }), tulip: A('plant', 'green smooth', { top: 'petals', size: .7 }),
    mushroom: A('plant', 'cream smooth', { top: 'cap' }), toadstool: A('plant', 'white smooth', { top: 'cap', size: .6 }), cactus: A('plant', 'green rough', { top: 'cactus', spikes: true }), tree: A('plant', 'brown bark', { top: 'bush', size: 2 }), treant: A('plant', 'brown bark', { top: 'bush', size: 2.4 }), ent: A('plant', 'brown bark', { top: 'bush', size: 2.4 }), bush: A('plant', 'brown bark', { top: 'bush', legs: .4 }), sprout: A('plant', 'green smooth', { top: 'bush', size: .4 }), flytrap: A('plant', 'green spotted', { top: 'jaws' }), pumpkin: A('plant', 'green smooth', { top: 'gourd', legs: .4 }), carrot: A('plant', 'orange smooth', { top: 'bush', size: .6 }), pineapple: A('plant', 'yellow rough', { top: 'bush', fat: 1.5, size: .7 }),
    car: A('wheels', 'red shiny metal', {}), truck: A('wheels', 'blue metal', { size: 1.5, len: 1.4 }), bus: A('wheels', 'yellow metal', { size: 1.6, len: 1.6 }), tank: A('wheels', 'olive metal', { size: 1.5, horns: 1 }), train: A('wheels', 'black metal', { len: 1.7, size: 1.4, antennae: true }), rover: A('wheels', 'silver metal', { antennae: true, size: .8 }), kart: A('wheels', 'orange metal', { size: .6, speed: 2 }), tractor: A('wheels', 'green metal', { size: 1.3 }), skateboard: A('wheels', 'brown wood planks', { fat: .5, size: .6, speed: 1.8 }), wagon: A('wheels', 'brown wood planks', {}), drone: A('wheels', 'gray metal', { move: 'fly', size: .5, antennae: true })
  };
  Object.assign(MORE, {
    tyrannosaurus: A('biped', 'olive scales', { tail: 'long', spikes: true, size: 2.5, snout: 'muzzle' }), rex: A('biped', 'olive scales', { tail: 'long', spikes: true, size: 2.5, snout: 'muzzle' }), velociraptor: A('biped', 'teal striped scales', { tail: 'long', size: 1, snout: 'muzzle', speed: 2 }), spinosaurus: A('biped', 'red scales', { tail: 'long', spikes: true, size: 2.6, snout: 'muzzle', len: 1.2 }),
    allosaurus: A('biped', 'brown striped scales', { tail: 'long', size: 2.1, snout: 'muzzle' }), carnotaurus: A('biped', 'red spotted scales', { tail: 'long', horns: 2, size: 2, snout: 'muzzle' }), parasaurolophus: A('biped', 'green striped scales', { tail: 'long', horns: 1, size: 1.8, snout: 'muzzle' }), pachycephalosaurus: A('biped', 'tan scales', { tail: 'long', spikes: true, size: 1.4 }), iguanodon: A('biped', 'olive scales', { tail: 'long', size: 1.8, snout: 'muzzle' }), compy: A('biped', 'green scales', { tail: 'long', size: .35, speed: 1.8 }),
    diplodocus: A('quad', 'gray scales', { neck: 1.6, tail: 'long', legs: 1.2, fat: 1.3, size: 2.8 }), brachiosaurus: A('quad', 'olive scales', { neck: 1.9, tail: 'long', legs: 1.7, fat: 1.4, size: 3 }), sauropod: A('quad', 'teal scales', { neck: 1.6, tail: 'long', legs: 1.3, fat: 1.4, size: 2.7 }), dimetrodon: A('quad', 'orange scales', { spikes: true, tail: 'long', legs: .6, len: 1.4, size: 1.4, snout: 'muzzle' }), styracosaurus: A('quad', 'brown scales', { horns: 1, shell: true, spikes: true, tail: 'long', fat: 1.4, size: 1.9 }),
    pteranodon: A('bird', 'tan scales', { move: 'fly', size: 2, bigwings: true, comb: true }), archaeopteryx: A('bird', 'blue black', { move: 'fly', size: .8, comb: true }), plesiosaur: A('fish', 'teal smooth', { size: 2.4, neck: .9, len: 1.3 }), mosasaurus: A('fish', 'gray scales', { size: 3, spikes: true, len: 1.4 }), ichthyosaur: A('fish', 'blue smooth', { size: 1.8, spikes: true }),
    wyvern: A('bird', 'green scales', { move: 'fly', size: 2.2, bigwings: true, comb: true, neck: .4 }), drake: A('quad', 'orange scales', { horns: 2, spikes: true, tail: 'long', neck: .2, size: 1.5, snout: 'muzzle' }), wyrm: A('snake', 'red scales', { size: 2.2, fat: 1.3, horns: 2, spikes: true }), lindworm: A('snake', 'green scales', { size: 1.8, wings: true, horns: 2, move: 'fly' }), serpent: A('snake', 'teal scales', { size: 2.4, spikes: true, move: 'swim' }), leviathan: A('snake', 'navy scales', { size: 3.2, spikes: true, move: 'swim', fat: 1.4 }),
    lung: A('snake', 'gold scales', { size: 2.2, horns: 2, mane: true, move: 'fly' }), dragonling: A('quad', 'purple scales', { wings: true, horns: 2, tail: 'long', size: .6, move: 'fly', snout: 'muzzle', head: 1.3 }), hatchling: A('quad', 'green scales', { wings: true, horns: 2, tail: 'long', size: .5, move: 'fly', head: 1.3 }), amphithere: A('snake', 'cyan scales', { size: 1.6, wings: true, move: 'fly' }), dragonturtle: A('quad', 'green scales', { shell: true, horns: 2, tail: 'long', legs: .6, size: 2 }), firedrake: A('quad', 'red lava glowing scales', { wings: true, horns: 2, spikes: true, tail: 'long', neck: .35, size: 2, move: 'fly', snout: 'muzzle' }), frostdragon: A('quad', 'white ice scales', { wings: true, horns: 2, spikes: true, tail: 'long', neck: .35, size: 1.9, move: 'fly', snout: 'muzzle' }), stormdragon: A('quad', 'navy glowing scales', { wings: true, horns: 2, spikes: true, tail: 'long', neck: .35, size: 2, move: 'fly', snout: 'muzzle' }), bonedragon: A('quad', 'white bone', { wings: true, horns: 2, spikes: true, tail: 'long', neck: .35, size: 1.9, move: 'fly' }), seadragon: A('fish', 'teal scales glowing', { size: 2, horns: 2, spikes: true, len: 1.5 })
  });
  for (const k in MORE) if (!ANIMALS[k] || MORE[k].plan === 'octo') ANIMALS[k] = MORE[k];
  const FEATS = {
    wings: ['wings', 'wing', 'winged'], horns2: ['horns', 'horned', 'antlers'], horns1: ['horn'], spikes: ['spikes', 'spiky', 'spiked', 'spines', 'spiny', 'mohawk', 'fin'], mane: ['mane', 'maned', 'beard', 'bearded'],
    shell: ['shell', 'shelled', 'armor', 'armored', 'saddle', 'backpack'], trunk: ['trunk'], beak: ['beak', 'beaked'], antennae: ['antenna', 'antennae', 'antennas'], tail: ['tail', 'tailed'],
    eyes1: ['cyclops', 'oneeyed'], eyes3: ['threeeyed'], eyes4: ['foureyed', 'manyeyed'], longears: ['longeared'], bigears: ['bigeared']
  };
  const SIZES = { tiny: .4, mini: .45, teeny: .4, small: .6, little: .6, baby: .55, short: .7, big: 1.6, large: 1.6, huge: 2, giant: 2.5, gigantic: 2.8, enormous: 2.8, massive: 2.6, colossal: 3, mega: 2.6 };
  const SHAPES = { fat: ['fat', 1.4], chubby: ['fat', 1.4], round: ['fat', 1.4], chonky: ['fat', 1.5], skinny: ['fat', .7], thin: ['fat', .7], slim: ['fat', .75], long: ['len', 1.5], stretchy: ['len', 1.7], tall: ['legs', 1.6], leggy: ['legs', 1.7], stubby: ['legs', .6] };
  const MOVES = { fly: ['flying', 'flies', 'fly', 'floating', 'floats', 'hovering', 'soaring'], swim: ['swimming', 'swims', 'swim', 'underwater'], hop: ['hopping', 'hops', 'hop', 'jumping', 'jumps', 'jumpy', 'bouncing', 'bouncy', 'leaping'], walk: ['walking', 'walks'] };
  const ACTS = { follow: ['friendly', 'loyal', 'pet', 'tame', 'follows', 'following', 'follow', 'buddy', 'cuddly', 'loving', 'helper', 'best'], flee: ['shy', 'scared', 'timid', 'wild', 'nervous', 'skittish', 'sneaky'], dance: ['dancing', 'dances', 'dance', 'spinning', 'spins', 'dizzy', 'silly', 'crazy'], lazy: ['lazy', 'sleepy', 'calm', 'chill', 'tired'], hunt: ['mean', 'angry', 'evil', 'fierce', 'hostile', 'aggressive', 'attacking', 'attacks', 'grumpy', 'dangerous'] };
  const SPEEDS = { fast: 1.8, speedy: 1.9, quick: 1.7, zooming: 2.2, racing: 2, turbo: 2.4, slow: .45, sluggish: .4 };
  /* skills: special things a creature can do */
  const SKILLS = {
    ride: ['rideable', 'ridable', 'ride', 'riding', 'rides', 'mount', 'steed', 'taxi', 'saddle', 'saddled'], dig: ['digging', 'digger', 'digs', 'dig', 'miner', 'mining', 'drilling', 'burrowing', 'tunneling'],
    sing: ['singing', 'sings', 'singer', 'musical', 'noisy', 'loud', 'chirping', 'howling'], fire: ['firebreathing', 'flamethrower'], blink: ['teleporting', 'teleports', 'teleporter', 'blinking', 'warping'],
    babies: ['layseggs', 'mama', 'mommy', 'mother', 'multiplying'], superjump: ['springy', 'pogo', 'superjumping'], grows: ['growing', 'grows', 'hungry'], rainbow: ['rainbowtrail'], lovetrail: ['hearttrail']
  };
  const SKILL_INFO = PL.SKILL_INFO = {
    ride: ['🐎', 'You can ride it', 'Rideable'], dig: ['⛏️', 'Digs through blocks in its way', 'Digger'], sing: ['🎵', 'Sings little tunes', 'Singer'], fire: ['🔥', 'Breathes fire (just for show)', 'Fire breath'],
    blink: ['🌀', 'Blinks from place to place', 'Teleports'], babies: ['🥚', 'Sometimes has a baby', 'Has babies'], superjump: ['🦘', 'Jumps really high', 'Super jump'], grows: ['🌱', 'Grows a little each time you pet it', 'Grows'],
    rainbow: ['🌈', 'Leaves a rainbow trail', 'Rainbow trail'], lovetrail: ['💕', 'Gives off little hearts', 'Heart trail']
  };
  const GENERIC = new Set('creature animal pet beast critter mob friend thing being'.split(' '));
  const find = (table, w) => { for (const k in table) if (table[k].indexOf(w) >= 0) return k; return null; };
  const PLAN_TEXT = { quad: 'Walks on four legs', biped: 'Walks on two legs', bird: 'A bird body with a beak', fish: 'A fish body with fins', snake: 'A long wiggly body', spider: 'Eight legs', blob: 'A wobbly cube', ghost: 'A floating body', octo: 'A round head with wiggly arms', plant: 'A plant that walks', wheels: 'Rolls on wheels' };

  PL.parseCreature = function (text, variant) {
    variant = variant | 0;
    const raw = String(text || '').toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/['-]/g, '');
    let words = raw.split(/\s+/).filter(Boolean).slice(0, 40);
    // "long ears", "three eyes", "one eye", "long neck": read the pair as one idea
    const pairs = { 'long ears': 'longeared', 'big ears': 'bigeared', 'huge ears': 'bigeared', 'three eyes': 'threeeyed', 'one eye': 'oneeyed', 'four eyes': 'foureyed', 'many eyes': 'manyeyed', 'long neck': 'longneck', 'long tail': 'longtail', 'fluffy tail': 'fluffytail', 'long legs': 'leggy', 'short legs': 'stubby', 'no tail': 'notail', 'fire breathing': 'firebreathing', 'breathes fire': 'firebreathing', 'breathing fire': 'firebreathing', 'lays eggs': 'layseggs', 'has babies': 'layseggs', 'rainbow trail': 'rainbowtrail', 'heart trail': 'hearttrail', 'super jump': 'superjumping', 'super jumping': 'superjumping' };
    for (let i = 0; i < words.length - 1; i++) { const p = pairs[words[i] + ' ' + words[i + 1]]; if (p) { words.splice(i, 2, p); } }
    const understood = [], skip = new Set(), f = {}, skills = {};
    let animal = null, animalWord = '', size = null, sizeWord = '', move = null, act = null, speed = 1;
    const note = (w, what) => { understood.push({ word: w, what }); skip.add(w); };
    words.forEach(function (w0) {
      const tries = [w0]; if (w0.endsWith('ies')) tries.push(w0.slice(0, -3) + 'y'); if (w0.endsWith('s')) tries.push(w0.slice(0, -1)); if (w0.endsWith('es')) tries.push(w0.slice(0, -2));
      for (const w of tries) {
        if (ANIMALS[w]) { animal = ANIMALS[w]; animalWord = w; note(w0, 'animal'); return; }
        if (GENERIC.has(w)) { skip.add(w0); return; }
      }
      const w = w0;
      const sk = find(SKILLS, w); if (sk) { skills[sk] = true; if (w.startsWith('saddle')) f.shell = true; note(w, 'skill'); return; }
      if (SIZES[w]) { size = SIZES[w]; sizeWord = w; note(w, 'size'); return; }
      if (SHAPES[w]) { f[SHAPES[w][0]] = SHAPES[w][1]; note(w, 'body'); return; }
      if (SPEEDS[w]) { speed = SPEEDS[w]; note(w, 'acts'); return; }
      const ft = find(FEATS, w);
      if (ft) { if (ft === 'horns2') f.horns = 2; else if (ft === 'horns1') f.horns = 1; else if (ft.startsWith('eyes')) f.eyes = +ft.slice(4); else if (ft === 'longears') f.ears = 'long'; else if (ft === 'bigears') f.ears = 'big'; else if (ft === 'trunk') f.snout = 'trunk'; else if (ft === 'beak') f.snout = 'beak'; else if (ft === 'tail') f.tail = f.tail || 'long'; else f[ft] = true; note(w, 'body'); return; }
      if (w === 'longneck') { f.neck = 1.1; note(w, 'body'); return; } if (w === 'longtail') { f.tail = 'long'; note(w, 'body'); return; } if (w === 'fluffytail') { f.tail = 'fluffy'; note(w, 'body'); return; } if (w === 'notail') { f.tail = 'none'; note(w, 'body'); return; }
      const mv = find(MOVES, w); if (mv) { move = mv; if (mv !== 'hop') skip.add(w); understood.push({ word: w, what: 'acts' }); return; }
      const ac = find(ACTS, w); if (ac) { act = ac; note(w, 'acts'); return; }
    });
    const seed = (U.hashStr(words.join(' ')) + variant * 7919) >>> 0, r = U.rng(seed);
    const plans = ['quad', 'biped', 'blob', 'bird', 'quad', 'biped'];
    const base = animal || { plan: plans[Math.floor(r() * plans.length)], skin: '' };
    const mystery = !animal;
    if (mystery) { if (r() < .5) base.ears = ['pointy', 'round', 'long', 'floppy'][Math.floor(r() * 4)]; if (r() < .5) base.tail = ['long', 'short', 'fluffy'][Math.floor(r() * 3)]; if (r() < .3) base.horns = 1 + Math.floor(r() * 2); if (r() < .25) base.eyes = r() < .5 ? 1 : 3; if (r() < .2) base.spikes = true; }
    const skinR = PL.parsePrompt(words.join(' '), variant, { base: base.skin, skip, noStamp: true });
    const skin = skinR.spec;
    if (skin.alpha < .6) skin.alpha = .6;
    delete skin.faces; delete skin.cap;
    skinR.understood.forEach(u => { if (!understood.some(x => x.word === u.word)) understood.push(u); });
    const spec = Object.assign({}, base, f);
    delete spec.skin; delete spec.act; delete spec.move; delete spec.size; delete spec.speed;
    spec.plan = base.plan; spec.skin = skin; spec.seed = seed;
    spec.size = U.clamp((size || 1) * (size && base.size ? Math.sqrt(base.size) : (base.size || 1)) * (.92 + r() * .16), .25, 3.4);
    spec.fat = (base.fat || 1) * (f.fat || 1); spec.len = (base.len || 1) * (f.len || 1); spec.legs = (base.legs || 1) * (f.legs || 1);
    spec.move = move || base.move || (spec.plan === 'fish' ? 'swim' : spec.plan === 'ghost' ? 'fly' : spec.plan === 'blob' ? 'hop' : 'walk');
    if (spec.move === 'fly' && spec.plan !== 'ghost' && spec.plan !== 'bird') spec.wings = true;
    if (spec.move === 'walk' && spec.plan === 'fish') spec.move = 'swim';
    spec.act = act || base.act || 'wander';
    spec.speed = speed * (base.speed || 1);
    if (variant) { spec.fat *= .85 + r() * .4; spec.legs *= .8 + r() * .5; spec.head = .85 + r() * .4; if (variant % 2 && !f.tail) spec.tail = ['long', 'short', 'fluffy', 'none'][Math.floor(r() * 4)]; if (variant % 3 === 2 && !f.ears) spec.ears = ['pointy', 'round', 'long', 'floppy'][Math.floor(r() * 4)]; }
    spec.skills = skills;
    const unknown = skinR.unknown;
    const keep = words.filter(w => !/^(a|an|the|with|and|that|of|who|is|has|very|you|can|it|to|i)$/.test(w)).slice(0, 4).map(w => ({ longeared: 'long-eared', threeeyed: 'three-eyed', oneeyed: 'one-eyed', longneck: 'long-neck', bigeared: 'big-eared', firebreathing: 'fire-breathing', layseggs: 'egg-laying', rainbowtrail: 'rainbow', hearttrail: 'heart', superjumping: 'super-jumping' }[w] || w));
    let name = ''; for (const w of keep) { const n = (name ? name + ' ' : '') + w[0].toUpperCase() + w.slice(1); if (n.length > 26 && name) break; name = n; }
    return { spec, name: name || 'Mystery Creature', understood, unknown, traits: PL.creatureTraits(spec), mystery };
  };
  /* what a creature is like, in words, for the Forge */
  PL.creatureTraits = function (spec) {
    const traits = [], skin = spec.skin;
    traits.push(['🐾', PLAN_TEXT[spec.plan] || 'Built out of blocks']);
    traits.push(['📏', spec.size < .5 ? 'Tiny' : spec.size < .8 ? 'Small' : spec.size < 1.45 ? 'Medium sized' : spec.size < 2.2 ? 'Big' : 'Giant']);
    traits.push({ walk: ['🚶', 'Walks around'], hop: ['🦘', 'Hops around'], fly: ['🕊️', 'Flies'], swim: ['🌊', 'Swims in water (and flops on land)'] }[spec.move]);
    traits.push({ wander: ['🧭', 'Wanders wherever it likes'], follow: ['💛', 'Friendly: follows you'], flee: ['🙈', 'Shy: runs away from you'], dance: ['💃', 'Loves to spin and dance'], lazy: ['😴', 'Lazy: mostly rests'], hunt: ['😈', 'Mean: chases you and bonks you'] }[spec.act]);
    if (spec.speed > 1.3) traits.push(['⚡', 'Fast']); if (spec.speed < .7) traits.push(['🐢', 'Slow']);
    if (skin.props.glow) traits.push(['💡', 'Glows in the dark']);
    if (skin.props.sparkle) traits.push(['✨', 'Leaves sparkles']);
    const sk = spec.skills || {}; for (const k in sk) if (sk[k] && SKILL_INFO[k]) traits.push([SKILL_INFO[k][0], SKILL_INFO[k][1]]);
    return traits;
  };
  /* ---------- the designer: choices the player clicked, laid over what the words said ---------- */
  const TW_FIELDS = ['plan', 'ears', 'tail', 'snout', 'horns', 'eyes', 'wings', 'spikes', 'mane', 'shell', 'antennae', 'size', 'fat', 'len', 'legs', 'head', 'move', 'act', 'speed'];
  PL.PLANS = Object.keys(PLAN_TEXT);
  PL.applyCreatureTweak = function (spec, tw) {
    if (!tw) return spec;
    TW_FIELDS.forEach(k => { if (tw[k] != null) spec[k] = tw[k]; });
    if (tw.plan && tw.move == null) { const fits = { fish: 'swim', ghost: 'fly', blob: 'hop' }[tw.plan]; if (fits) spec.move = fits; else if (spec.move === 'swim') spec.move = 'walk'; }
    if (spec.move === 'fly' && spec.plan !== 'ghost' && spec.plan !== 'bird' && tw.wings == null) spec.wings = true;
    spec.size = U.clamp(+spec.size || 1, .25, 3.4); spec.speed = U.clamp(+spec.speed || 1, .3, 2.6);
    spec.skills = Object.assign({}, spec.skills); if (tw.skills) for (const k in tw.skills) { if (!SKILL_INFO[k]) continue; if (tw.skills[k]) spec.skills[k] = true; else delete spec.skills[k]; }
    if (tw.skin) { PL.applyTweak(spec.skin, tw.skin); if (spec.skin.alpha < .6) spec.skin.alpha = .6; delete spec.skin.faces; delete spec.skin.cap; }
    return spec;
  };
  PL.CREATURE_IDEAS = ['friendly purple dragon', 'tiny glowing rabbit', 'giant striped cat with wings', 'rainbow unicorn', 'shy robot', 'flying pink pig', 'three-eyed alien', 'sparkly ghost', 'lava spider', 'fast blue chicken', 'dancing green dinosaur', 'fluffy golden dog', 'rideable giant horse', 'fire breathing red dragon', 'digging brown mole', 'singing yellow bird', 'teleporting purple alien', 'rainbow trail unicorn you can ride'];
  PL.CREATURE_IDEAS = PL.CREATURE_IDEAS.concat(['giant purple octopus', 'dancing sunflower', 'grumpy cactus', 'speedy red race car', 'tiny glowing mushroom', 'friendly yeti', 'flying pegasus', 'spiky blue hedgehog', 'golden griffin', 'huge brontosaurus', 'shy axolotl', 'rainbow chameleon', 'robot rover with antennae', 'walking treant', 'glowing jellyfish', 'baby mammoth', 'fire-breathing triceratops', 'sparkly narwhal', 'hungry flytrap', 'sleepy snail']);
  PL.CREATURE_IDEAS = PL.CREATURE_IDEAS.concat(['giant tyrannosaurus', 'speedy velociraptor', 'spinosaurus with spikes', 'gentle brachiosaurus', 'flying pteranodon', 'armored ankylosaurus', 'stegosaurus', 'tiny compy', 'frostdragon', 'firedrake', 'stormdragon', 'golden lung', 'friendly dragonling', 'sea serpent', 'green wyvern', 'bonedragon', 'rideable drake']);
  PL.CREATURE_HINTS = {
    'An animal': ['dog', 'cat', 'dragon', 'bird', 'fish', 'rabbit', 'spider', 'robot', 'dinosaur', 'ghost'],
    'A body part': ['wings', 'horns', 'spikes', 'long tail', 'mane', 'shell', 'long ears', 'three eyes'],
    'How it acts': ['friendly', 'shy', 'flying', 'hopping', 'dancing', 'fast', 'giant', 'tiny'],
    'A skill': ['rideable', 'digging', 'singing', 'fire breathing', 'teleporting', 'lays eggs', 'super jump', 'growing', 'rainbow trail', 'heart trail']
  };

  /* ---------- building the body out of boxes ---------- */
  const WHITE = new THREE.MeshBasicMaterial({ color: 0xffffff }), BLACK = new THREE.MeshBasicMaterial({ color: 0x15151c });
  /* a creature the player built out of blocks. S.vox = [x, y, z, which color, ...], S.pal = [[r, g, b, kind], ...]; kind 1 glows, kind 2 is an eye. Its face looks toward +z. */
  PL.VOX = { R: 4, H: 10, MAX: 320, U: .22 };
  function buildVox(S) {
    const g = new THREE.Group(), body = new THREE.Group(), V = S.vox || [], pal = S.pal || [], u = PL.VOX.U, has = new Set(); g.add(body);
    for (let i = 0; i + 3 < V.length; i += 4) has.add(V[i] + ',' + V[i + 1] + ',' + V[i + 2]);
    const pos = [], col = [], nor = [], gpos = [], gcol = [], gnor = [], eyes = [], F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], shade = [.86, .86, 1, .62, .94, .78];
    let x0 = 9, x1 = -9, y1 = 0, z0 = 9, z1 = -9;
    for (let i = 0; i + 3 < V.length; i += 4) {
      const x = V[i], y = V[i + 1], z = V[i + 2], p = pal[V[i + 3]] || [150, 150, 160, 0], glow = p[3] === 1, P2 = glow ? gpos : pos, C2 = glow ? gcol : col, N2 = glow ? gnor : nor, j = .94 + ((x * 7 + y * 13 + z * 5) & 3) * .03;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      F.forEach((f, fi) => {
        if (has.has((x + f[0]) + ',' + (y + f[1]) + ',' + (z + f[2]))) return;
        const a = f[0] ? [0, 1, 0] : [1, 0, 0], b = f[0] ? [0, 0, 1] : f[1] ? [0, 0, 1] : [0, 1, 0], c = [x + .5 + f[0] * .5, y + .5 + f[1] * .5, z + .5 + f[2] * .5];
        const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => [(c[0] + a[0] * k[0] * .5 + b[0] * k[1] * .5 - .5) * u, (c[1] + a[1] * k[0] * .5 + b[1] * k[1] * .5) * u, (c[2] + a[2] * k[0] * .5 + b[2] * k[1] * .5 - .5) * u]);
        const flip = (f[0] + f[1] + f[2] > 0) !== (f[1] === 0 && f[0] === 0 ? true : f[1] !== 0 ? false : true), o = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
        o.forEach(k => { P2.push(q[k][0], q[k][1], q[k][2]); N2.push(f[0], f[1], f[2]); const s2 = (glow ? 1 : shade[fi]) * j; C2.push(p[0] / 255 * s2, p[1] / 255 * s2, p[2] / 255 * s2); });
      });
      if (p[3] === 2 && !has.has(x + ',' + y + ',' + (z + 1))) { const e = new THREE.Group(); e.position.set(x * u, (y + .5) * u, (z + .5) * u + .004); const w = new THREE.Mesh(new THREE.PlaneGeometry(u * .78, u * .78), WHITE), k = new THREE.Mesh(new THREE.PlaneGeometry(u * .4, u * .46), BLACK); k.position.set(0, -u * .04, .004); e.add(w, k); body.add(e); eyes.push(e); }
    }
    const mats = [], mk = (P2, C2, N2, M) => { if (!P2.length) return; const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(C2, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); const m = new M({ vertexColors: true, side: THREE.DoubleSide }); mats.push(m); body.add(new THREE.Mesh(ge, m)); };
    mk(pos, col, nor, THREE.MeshBasicMaterial); mk(gpos, gcol, gnor, THREE.MeshBasicMaterial);
    g.userData.mats = mats; g.userData.tex = { dispose() { } }; g.userData.parts = { legs: [], arms: [], wings: [], segs: [], tail: null, head: null, body, eyes };
    g.scale.setScalar(S.size); const H = (y1 + 1) * u, R = Math.max(x1 - x0 + 1, z1 - z0 + 1, 1) * u / 2;
    g.userData.h = Math.max(.25, H * S.size); g.userData.r = U.clamp(R * S.size, .12, 1.1); return g;
  }
  PL.buildCreature = function (S) {
    if (S.plan === 'built') return buildVox(S);
    const g = new THREE.Group(), parts = { legs: [], arms: [], wings: [], segs: [], tail: null, head: null, body: null };
    const px = PL.renderTileHi(S.skin, 'side', 0), cv = document.createElement('canvas'); cv.width = cv.height = 32;
    cv.getContext('2d').putImageData(new ImageData(px, 32, 32), 0, 0);
    const tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    const glow = !!S.skin.props.glow, clear = S.skin.alpha < 1 || S.plan === 'ghost';
    const Mat = glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
    const skin = new Mat({ map: tex, transparent: clear, opacity: clear ? Math.min(S.skin.alpha, S.plan === 'ghost' ? .8 : 1) : 1 });
    const c2 = new THREE.Color(S.skin.c2[0] / 255, S.skin.c2[1] / 255, S.skin.c2[2] / 255), hs2 = {}; c2.getHSL(hs2);
    const second = new Mat({ color: c2, transparent: clear, opacity: skin.opacity });
    const accent = new Mat({ color: new THREE.Color().setHSL(hs2.h, Math.min(hs2.s, .35), hs2.l > .5 ? .22 : .86) });
    g.userData.mats = [skin, second, accent]; g.userData.tex = tex;
    const box = (parent, w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };
    const piv = (parent, x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
    const fat = S.fat || 1, len = S.len || 1, legK = S.legs || 1, hk = S.head || 1;
    function eyes(head, w, y, z, n, top) {
      n = n || 2; const e = Math.max(.05, w * .2), xs = n === 1 ? [0] : n === 2 ? [-w * .24, w * .24] : n === 3 ? [-w * .3, 0, w * .3] : [-w * .32, -w * .11, w * .11, w * .32];
      xs.forEach((x, i) => { const yy = y + (n === 3 && i === 1 ? e * .9 : 0) + (top ? w * .28 : 0), s = n === 1 ? e * 1.6 : e; box(head, s, s, .03, WHITE, x, yy, z + .012); box(head, s * .5, s * .55, .03, BLACK, x, yy - s * .05, z + .028); });
    }
    function headBits(head, w, h, d) {            // ears, horns, nose and so on
      const top = h / 2, front = d / 2;
      if (S.ears === 'pointy') [-1, 1].forEach(s => box(head, w * .24, w * .3, w * .14, skin, s * w * .32, top + w * .12, -d * .15));
      else if (S.ears === 'round') [-1, 1].forEach(s => box(head, w * .3, w * .26, w * .12, skin, s * w * .4, top + w * .05, -d * .1));
      else if (S.ears === 'long') [-1, 1].forEach(s => box(head, w * .2, w * .85, w * .12, skin, s * w * .26, top + w * .4, -d * .15));
      else if (S.ears === 'floppy') [-1, 1].forEach(s => box(head, w * .14, w * .5, w * .32, second, s * (w * .5 + w * .06), top - w * .32, -d * .05));
      else if (S.ears === 'big') [-1, 1].forEach(s => box(head, w * .12, w * .9, w * .8, skin, s * (w * .5 + w * .06), 0, -d * .2));
      if (S.horns === 1) { const hn = box(head, w * .14, w * .14, w * .6, accent, 0, top * .6, front + w * .2); hn.rotation.x = -.7; }
      else if (S.horns === 2) [-1, 1].forEach(s => { const hn = box(head, w * .13, w * .5, w * .13, accent, s * w * .3, top + w * .22, -d * .05); hn.rotation.z = -s * .3; });
      if (S.antennae) [-1, 1].forEach(s => { box(head, .03, w * .5, .03, BLACK, s * w * .2, top + w * .25, 0); box(head, .08, .08, .08, second, s * w * .2, top + w * .5, 0); });
      if (S.comb) box(head, w * .16, w * .3, d * .6, new THREE.MeshLambertMaterial({ color: 0xd8302a }), 0, top + w * .12, 0);
      if (S.snout === 'muzzle') { box(head, w * .6, h * .45, d * .4, second, 0, -h * .2, front + d * .18); box(head, w * .2, h * .14, .04, BLACK, 0, -h * .08, front + d * .39); }
      else if (S.snout === 'snout') { box(head, w * .5, h * .36, d * .22, second, 0, -h * .15, front + d * .1); [-1, 1].forEach(s => box(head, w * .1, h * .12, .03, BLACK, s * w * .12, -h * .15, front + d * .22)); }
      else if (S.snout === 'beak') box(head, w * .34, h * .22, d * .5, new THREE.MeshLambertMaterial({ color: 0xf2a52a }), 0, -h * .12, front + d * .22);
      else if (S.snout === 'trunk') { const t = piv(head, 0, -h * .1, front); box(t, w * .26, h * 1.5, w * .26, skin, 0, -h * .7, w * .1); parts.trunk = t; [-1, 1].forEach(s => box(head, w * .1, w * .1, w * .5, WHITE, s * w * .3, -h * .35, front + w * .2)); }
    }
    let H = 1, R = .3;
    if (S.plan === 'quad') {
      const L = .9 * len, BH = .46 * fat, W = .46 * fat, lh = .34 * legK, lw = Math.min(.17 * Math.sqrt(fat), W * .4), by = lh + BH / 2;
      const body = parts.body = box(g, W, BH, L, skin, 0, by, 0);
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(o => { const p = piv(g, o[0] * (W / 2 - lw / 2), lh, o[1] * (L / 2 - lw / 2 - .02)); box(p, lw, lh, lw, skin, 0, -lh / 2, 0); parts.legs.push(p); });
      const nk = S.neck || 0, hw = .38 * hk * Math.sqrt(fat), hy = by + BH * .32 + nk * .9, hz = L / 2 + hw * .28 + nk * .12;
      if (nk) { const n = box(g, hw * .5, nk * 1.05 + BH * .4, hw * .5, skin, 0, by + BH * .2 + nk * .45, L / 2 - hw * .12 + nk * .06); n.rotation.x = .12; }
      const head = parts.head = piv(g, 0, hy, hz); box(head, hw, hw * .92, hw, skin, 0, 0, 0); eyes(head, hw, hw * .12, hw / 2, S.eyes, S.eyesTop); headBits(head, hw, hw * .92, hw);
      if (S.mane) { box(g, hw * 1.25, hw * 1.25, hw * .5, second, 0, hy, hz - hw * .45); if (nk) box(g, hw * .2, nk + BH * .3, hw * .3, second, 0, by + BH * .3 + nk * .5, L / 2 - hw * .42); }
      if (S.tail !== 'none' && S.tail) { const t = parts.tail = piv(g, 0, by + BH * .25, -L / 2); if (S.tail === 'short') box(t, .12, .12, .14, second, 0, 0, -.06); else if (S.tail === 'fluffy') { box(t, .2, .2, .42, second, 0, .05, -.2); t.rotation.x = .5; } else { box(t, .09, .09, .6 * Math.max(1, len * .8), skin, 0, 0, -.3); t.rotation.x = -.5; } }
      if (S.spikes) for (let i = 0; i < 4; i++) box(g, .08, .16, .14, accent, 0, by + BH / 2 + .07, L * (.32 - i * .2));
      if (S.shell) box(g, W * 1.25, BH * .8, L * .9, second, 0, by + BH * .3, 0);
      if (S.wings) [-1, 1].forEach(s => { const w = piv(g, s * W / 2, by + BH * .4, L * .1); box(w, .75 * Math.max(1, fat * .8), .05, .5, second, s * .38, 0, 0); parts.wings.push(w); });
      H = hy + hw * .6 + (S.ears === 'long' ? hw * .7 : 0) + (S.horns === 2 ? hw * .4 : 0); R = Math.max(W / 2, .24);
    } else if (S.plan === 'biped') {
      const lh = .42 * legK, TW = .44 * fat, TH = .52, TD = .26 * fat, ty = lh + TH / 2, hw = .42 * hk;
      parts.body = box(g, TW, TH, TD, skin, 0, ty, 0);
      [-1, 1].forEach(s => { const p = piv(g, s * TW * .25, lh, 0); box(p, TW * .38, lh, TD * .8, second, 0, -lh / 2, 0); parts.legs.push(p); });
      if (S.arms === 'flipper') [-1, 1].forEach(s => { const p = piv(g, s * (TW / 2 + .04), ty + TH * .35, 0); box(p, .07, TH * .75, TD * .7, skin, 0, -TH * .34, 0); parts.wings.push(p); });
      else [-1, 1].forEach(s => { const p = piv(g, s * (TW / 2 + .08), ty + TH * .38, 0); box(p, .15, TH * .9, .15, skin, 0, -TH * .4, 0); parts.arms.push(p); });
      const head = parts.head = piv(g, 0, ty + TH / 2 + hw * .46, 0); box(head, hw, hw * .92, hw, skin, 0, 0, 0); eyes(head, hw, hw * .1, hw / 2, S.eyes); headBits(head, hw, hw * .92, hw);
      if (S.mane) box(g, hw * 1.2, hw * .5, hw * 1.1, second, 0, ty + TH / 2 + hw * .06, -.02);
      if (S.tail && S.tail !== 'none') { const t = parts.tail = piv(g, 0, lh + TH * .15, -TD / 2); box(t, .12, .12, S.tail === 'short' ? .16 : .6, skin, 0, 0, S.tail === 'short' ? -.08 : -.3); t.rotation.x = -.45; }
      if (S.spikes) for (let i = 0; i < 3; i++) box(g, .08, .15, .12, accent, 0, ty + TH * (.4 - i * .32), -TD / 2 - .05);
      if (S.shell) box(g, TW * .9, TH * .8, .2, second, 0, ty, -TD / 2 - .1);
      if (S.wings) [-1, 1].forEach(s => { const w = piv(g, s * .08, ty + TH * .3, -TD / 2); box(w, .7, .5, .04, second, s * .38, .1, 0); parts.wings.push(w); w.userData.back = true; });
      H = ty + TH / 2 + hw + (S.horns ? hw * .4 : 0); R = Math.max(TW / 2, .22);
    } else if (S.plan === 'bird') {
      const lh = .2 * legK, BW = .3 * fat, BH = .3 * fat, BL = .44 * len, by = lh + BH / 2, nk = S.neck || 0, hw = .25 * hk;
      parts.body = box(g, BW, BH, BL, skin, 0, by, 0);
      [-1, 1].forEach(s => { const p = piv(g, s * BW * .22, lh, 0); box(p, .05, lh, .05, accent, 0, -lh / 2, 0); box(p, .12, .03, .16, accent, 0, -lh + .015, .04); parts.legs.push(p); });
      if (nk) box(g, hw * .45, nk, hw * .45, skin, 0, by + BH * .3 + nk / 2, BL / 2 - .05);
      const head = parts.head = piv(g, 0, by + BH * .45 + nk + hw * .2, BL / 2 + hw * .1); box(head, hw, hw, hw, skin, 0, 0, 0); eyes(head, hw, hw * .12, hw / 2, S.eyes);
      const sn = S.snout; if (!S.nobeak) S.snout = 'beak'; headBits(head, hw, hw, hw); S.snout = sn;
      const ww = S.bigwings ? .6 : .42; [-1, 1].forEach(s => { const w = piv(g, s * BW / 2, by + BH * .25, 0); box(w, ww, S.bigwings ? .03 : .05, BL * (S.bigwings ? 1.3 : .75), second, s * ww / 2, 0, 0); parts.wings.push(w); });
      const t = parts.tail = piv(g, 0, by + BH * .1, -BL / 2); box(t, BW * .6, .04, .2, second, 0, .03, -.1); t.rotation.x = .4;
      H = by + BH * .45 + nk + hw * .75; R = Math.max(BW / 2, .16);
    } else if (S.plan === 'fish') {
      const W = .2 * fat, BH = .38 * fat, L = .7 * len, by = BH / 2 + .05;
      parts.body = box(g, W, BH, L, skin, 0, by, 0);
      const t = parts.tail = piv(g, 0, by, -L / 2); box(t, .04, BH * .9, .26, second, 0, 0, -.13);
      box(g, .04, BH * (S.spikes ? .7 : .35), L * .35, second, 0, by + BH / 2 + BH * (S.spikes ? .3 : .12), -L * .05);
      [-1, 1].forEach(s => { const w = piv(g, s * W / 2, by - BH * .2, L * .12); box(w, .16, .03, .14, second, s * .08, 0, 0); parts.wings.push(w); w.userData.fin = true; });
      const n = S.eyes === 1 ? 1 : 2; [-1, 1].slice(0, 2).forEach(s => { if (n === 1 && s < 0) return; box(g, .03, .09, .09, WHITE, s * (W / 2 + .012), by + BH * .15, L * .3); box(g, .03, .05, .05, BLACK, s * (W / 2 + .026), by + BH * .14, L * .31); });
      if (n === 1) { box(g, .03, .09, .09, WHITE, -(W / 2 + .012), by + BH * .15, L * .3); box(g, .03, .05, .05, BLACK, -(W / 2 + .026), by + BH * .14, L * .31); }
      if (S.horns) box(g, .06, .06, .3, accent, 0, by + BH * .2, L / 2 + .14);
      H = BH + .1 + BH * .3; R = Math.max(W, .2);
    } else if (S.plan === 'snake') {
      const n = Math.round(7 * len), w0 = .26 * fat;
      for (let i = 0; i < n; i++) { const w = w0 * (1 - i / n * .6), s = box(g, w, w, .26, i % 2 ? second : skin, 0, w / 2, -i * .24); parts.segs.push(s); }
      const hw = w0 * 1.25 * hk, head = parts.head = piv(g, 0, hw / 2, .22); box(head, hw, hw * .8, hw, skin, 0, 0, 0); eyes(head, hw, hw * .12, hw / 2, S.eyes); headBits(head, hw, hw * .8, hw);
      box(head, .04, .02, .16, new THREE.MeshBasicMaterial({ color: 0xe0304a }), 0, -hw * .2, hw / 2 + .08);
      if (S.wings) [-1, 1].forEach(s => { const w = piv(g, s * w0 / 2, w0, -.3); box(w, .6, .04, .4, second, s * .3, 0, 0); parts.wings.push(w); });
      H = hw + .05; R = .24;
    } else if (S.plan === 'spider') {
      const W = .5 * fat, BH = .28 * fat, L = .5 * len, lh = .22 * legK, by = lh + BH / 2;
      parts.body = box(g, W, BH, L, skin, 0, by, -.1);
      const hw = .3 * hk, head = parts.head = piv(g, 0, by, L / 2 + hw * .2); box(head, hw, hw * .8, hw, skin, 0, 0, 0); eyes(head, hw, hw * .12, hw / 2, S.eyes || 2); headBits(head, hw, hw * .8, hw);
      for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { const p = piv(g, s * W / 2, by, L * (.3 - i * .22) - .1); const l = box(p, .5, .06, .06, second, s * .22, -.02, 0); l.rotation.z = -s * .45; const f2 = box(p, .06, lh + .12, .06, second, s * .44, -lh / 2 - .08, 0); p.userData.side = s; parts.legs.push(p); });
      if (S.tail === 'long') { const t = parts.tail = piv(g, 0, by + BH / 2, -L / 2 - .1); box(t, .1, .5, .1, second, 0, .25, 0); box(t, .14, .14, .2, accent, 0, .5, .08); }
      if (S.wings) [-1, 1].forEach(s => { const w = piv(g, s * W / 4, by + BH / 2, -.1); box(w, .6, .03, .4, second, s * .3, 0, 0); parts.wings.push(w); });
      H = by + BH / 2 + .1; R = Math.max(W / 2 + .12, .3);
    } else if (S.plan === 'blob') {
      const w = .7 * fat, body = parts.body = piv(g, 0, 0, 0); box(body, w, w * .85, w * len, skin, 0, w * .425, 0); box(body, w * .6, w * .5, w * .6 * len, second, 0, w * .4, 0);
      const head = parts.head = piv(body, 0, w * .5, 0); eyes(head, w * .8, w * .08, w * len / 2, S.eyes); box(head, w * .3, .04, .03, BLACK, 0, -w * .2, w * len / 2 + .02); headBits(head, w, w * .7, w * len);
      if (S.wings) [-1, 1].forEach(s => { const wg = piv(body, s * w / 2, w * .6, 0); box(wg, .5, .04, .35, second, s * .25, 0, 0); parts.wings.push(wg); });
      if (S.spikes) for (let i = 0; i < 3; i++) box(body, .1, .16, .1, accent, (i - 1) * w * .28, w * .85 + .07, 0);
      H = w * .9; R = w / 2;
    } else if (S.plan === 'octo') {
      const w = .6 * fat, lh = .5 * legK, body = parts.body = piv(g, 0, lh, 0); box(body, w, w * .9 * len, w, skin, 0, w * .45 * len, 0);
      const head = parts.head = piv(body, 0, w * .4, 0); eyes(head, w * .9, 0, w / 2, S.eyes); headBits(head, w, w * .9 * len, w);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39, p = piv(g, Math.cos(a) * w * .36, lh + .03, Math.sin(a) * w * .36); box(p, .1, lh * .6, .1, second, 0, -lh * .3, 0); const tip = piv(p, 0, -lh * .6, 0); box(tip, .075, lh * .45, .075, second, Math.cos(a) * .05, -lh * .2, Math.sin(a) * .05); p.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); p.userData.a = a; parts.legs.push(p); }
      if (S.shell) box(body, w * 1.1, w * .6, w * .7, accent, 0, w * .6 * len, -w * .3);
      if (S.wings) [-1, 1].forEach(s => { const wg = piv(body, s * w / 2, w * .6, 0); box(wg, .5, .04, .35, second, s * .25, 0, 0); parts.wings.push(wg); });
      H = lh + w * .9 * len; R = w / 2 + .1;
    } else if (S.plan === 'plant') {
      const lh = .16 * legK, sw = .16 * fat, sh = .55 * len, body = parts.body = piv(g, 0, lh, 0), top = S.top || 'petals';
      [-1, 1].forEach(s => { const l = piv(g, s * .1, lh, 0); box(l, .09, lh, .12, second, 0, -lh / 2, .02); parts.legs.push(l); });
      if (top === 'cactus') { box(body, sw * 2, sh * 1.3, sw * 2, skin, 0, sh * .65, 0); [-1, 1].forEach(s => { const a = piv(body, s * sw, sh * .6, 0); box(a, .2, .1, .12, skin, s * .1, 0, 0); box(a, .1, .3, .12, skin, s * .18, .15, 0); parts.arms.push(a); a.userData.ghost = true; }); }
      else { box(body, sw, sh, sw, top === 'bush' || top === 'gourd' ? skin : second, 0, sh / 2, 0); [-1, 1].forEach(s => { const a = piv(body, s * sw / 2, sh * .45, 0); box(a, .28, .04, .16, top === 'bush' ? second : skin, s * .14, 0, 0); a.rotation.z = s * .35; parts.arms.push(a); a.userData.ghost = true; }); }
      const hw = (top === 'cap' ? .34 : top === 'bush' ? .5 : .3) * hk * Math.max(1, fat * .9), hy = (top === 'cactus' ? sh * 1.05 : sh) + hw * .35, head = parts.head = piv(body, 0, hy, 0);
      const pink = new Mat({ color: new THREE.Color().setHSL((hs2.h + .5) % 1, .75, .62) }); g.userData.mats.push(pink);
      if (top === 'petals') { box(head, hw, hw, hw * .5, accent, 0, 0, 0); [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].forEach(q => box(head, hw * .55, hw * .55, hw * .2, pink, q[0] * hw * .7, q[1] * hw * .7, -.02)); eyes(head, hw, hw * .1, hw * .25, S.eyes); box(head, hw * .3, .03, .03, BLACK, 0, -hw * .22, hw * .26); }
      else if (top === 'cap') { box(head, hw * 1.1, hw * .9, hw * 1.1, skin, 0, -hw * .2, 0); box(head, hw * 2.1, hw * .5, hw * 2.1, pink, 0, hw * .45, 0); box(head, hw * 1.5, hw * .35, hw * 1.5, pink, 0, hw * .85, 0); [[-.6, .5], [.5, .6], [0, .9]].forEach(q => box(head, hw * .3, hw * .08, hw * .3, WHITE, q[0] * hw, hw * (q[1] === .9 ? 1.04 : .72), q[1] === .9 ? 0 : hw * .5)); eyes(head, hw, -hw * .15, hw * .55, S.eyes); }
      else if (top === 'jaws') { box(head, hw * 1.3, hw * .5, hw * 1.3, skin, 0, -hw * .2, 0); const jaw = piv(head, 0, hw * .05, -hw * .6); box(jaw, hw * 1.3, hw * .5, hw * 1.3, skin, 0, hw * .25, hw * .65); [-.4, 0, .4].forEach(x => { box(head, hw * .16, hw * .2, hw * .1, WHITE, x * hw, hw * .1, hw * .6); }); parts.trunk = jaw; eyes(jaw, hw, hw * .4, hw * 1.3, S.eyes); }
      else if (top === 'gourd') { box(head, hw * 1.9, hw * 1.5, hw * 1.9, pink, 0, hw * .2, 0); box(head, hw * .3, hw * .4, hw * .3, skin, 0, hw * 1.1, 0); eyes(head, hw * 1.6, hw * .35, hw * .95, S.eyes); box(head, hw * .9, hw * .18, .03, BLACK, 0, -hw * .15, hw * .96); }
      else if (top === 'cactus') { eyes(body, sw * 2, sh * .95, sw, S.eyes); box(body, sw * .6, .03, .03, BLACK, 0, sh * .72, sw + .01); box(head, hw * .5, hw * .4, hw * .5, pink, 0, hw * .1, 0); }
      else { box(head, hw * 1.6, hw * 1.2, hw * 1.6, second, 0, hw * .3, 0); box(head, hw * 1.1, hw * .7, hw * 1.1, second, 0, hw * 1.1, 0); eyes(body, sw * 1.8, sh * .7, sw / 2, S.eyes); box(body, sw * .5, .03, .03, BLACK, 0, sh * .45, sw / 2 + .01); }
      if (S.spikes && top !== 'cactus') [-1, 1].forEach(s => box(body, .05, .08, .05, accent, s * sw * .6, sh * .3, 0));
      headBits(head, hw, hw, hw); H = lh + hy + hw * 1.3; R = Math.max(.2, hw * .8);
    } else if (S.plan === 'wheels') {
      const W = .6 * fat, L = 1.05 * len, wr = .2 * legK, by = wr + .2, body = parts.body = piv(g, 0, 0, 0); box(body, W, .3, L, skin, 0, by, 0); box(body, W * .86, .26, L * .5, second, 0, by + .27, -L * .08); box(body, W * .88, .14, L * .2, new THREE.MeshBasicMaterial({ color: 0xbfe8ff }), 0, by + .26, L * .2);
      const head = parts.head = piv(body, 0, by, L / 2); eyes(head, W, 0, 0, S.eyes); box(head, W * .5, .04, .03, BLACK, 0, -.09, .02); headBits(head, W, .3, .02);
      parts.wheels = []; [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(q => { const p = piv(body, q[0] * (W / 2 + .03), wr, q[1] * L * .32); box(p, .1, wr * 2, wr * 2, BLACK, 0, 0, 0); box(p, .12, wr * .8, wr * .8, accent, 0, 0, 0); parts.wheels.push(p); });
      if (S.wings) [-1, 1].forEach(s => { const wg = piv(body, s * W / 2, by + .1, 0); box(wg, .6, .04, .4, second, s * .3, 0, 0); parts.wings.push(wg); });
      if (S.spikes) box(body, W * .9, .1, .08, accent, 0, by + .45, -L / 2 + .04);
      H = by + .45; R = Math.max(W / 2 + .1, .35);
    } else {                                    // a floating ghost
      const w = .56 * fat, body = parts.body = piv(g, 0, .25, 0);
      box(body, w, w * .9, w, skin, 0, w * .95, 0); box(body, w * .82, w * .4, w * .82, skin, 0, w * .35, 0); box(body, w * .5, w * .3, w * .5, skin, 0, 0, 0);
      const head = parts.head = piv(body, 0, w * 1.0, 0); eyes(head, w * .9, w * .05, w / 2, S.eyes); box(head, w * .2, w * .16, .03, BLACK, 0, -w * .22, w / 2 + .02); headBits(head, w, w * .9, w);
      [-1, 1].forEach(s => { const p = piv(body, s * w / 2, w * .75, 0); box(p, .12, .12, .4, skin, s * .06, 0, .2); parts.arms.push(p); p.userData.ghost = true; });
      if (S.wings) [-1, 1].forEach(s => { const wg = piv(body, s * w / 4, w, -w / 2); box(wg, .6, .4, .04, second, s * .3, .1, 0); parts.wings.push(wg); wg.userData.back = true; });
      if (S.tail && S.tail !== 'none') box(body, .12, .12, .5, second, 0, .1, -w / 2 - .2);
      H = .25 + w * 1.5; R = w / 2;
    }
    g.scale.setScalar(S.size);
    g.userData.parts = parts; g.userData.h = Math.max(.25, H * S.size); g.userData.r = U.clamp(R * S.size, .12, 1.1);
    return g;
  };
  PL.disposeCreature = function (g) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.userData.mats.forEach(m => m.dispose()); g.userData.tex.dispose(); };
  /* swing the legs, flap the wings, wag the tail */
  PL.animateCreature = function (g, t, moving, air, S) {
    const p = g.userData.parts, sw = Math.sin(t * 9) * .7 * moving;
    if (S.plan === 'built') { const k = S.move === 'hop' ? (air ? 1.12 : 1 + Math.sin(t * 4) * .04) : 1; p.body.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); p.body.rotation.z = S.move === 'walk' ? Math.sin(t * 9) * .09 * moving : S.move === 'fly' ? Math.sin(t * 2.5) * .06 : 0; p.body.rotation.x = S.move === 'swim' ? Math.sin(t * 5) * .08 : 0; p.body.position.y = S.move === 'fly' ? Math.sin(t * 3) * .06 : 0; p.eyes.forEach(e => { e.scale.y = Math.sin(t * .9 + 1) > .985 ? .15 : 1; }); return; }
    if (S.plan === 'octo') p.legs.forEach((l, i) => { const a = l.userData.a, k = .35 + Math.sin(t * (3 + moving * 5) + i * .8) * (.22 + moving * .2); l.rotation.set(Math.sin(a) * k, 0, -Math.cos(a) * k); });
    if (p.wheels) p.wheels.forEach(w => { w.rotation.x = t * 10 * moving; });
    if (S.plan === 'plant' && p.head) p.head.rotation.z = Math.sin(t * 2) * .12;
    p.legs.forEach((l, i) => { if (S.plan === 'octo') return; if (S.plan === 'spider') l.rotation.y = Math.sin(t * 12 + i * 1.6) * .35 * moving; else l.rotation.x = (i === 0 || i === 3 ? sw : -sw); });
    p.arms.forEach((a, i) => { if (a.userData.ghost) a.rotation.x = Math.sin(t * 2 + i) * .2; else a.rotation.x = (i ? sw : -sw) * .9; });
    const flap = air ? .2 + Math.sin(t * 16) * .75 : .1 + Math.sin(t * 2) * .06;
    p.wings.forEach((w, i) => { const s = i % 2 ? 1 : -1; if (w.userData.fin) w.rotation.z = s * Math.sin(t * 6) * .4; else if (w.userData.back) w.rotation.y = -s * (air ? Math.sin(t * 16) * .6 : .15); else w.rotation.z = s * flap; });
    if (p.tail) p.tail.rotation.y = Math.sin(t * (S.plan === 'fish' ? 9 : 5)) * (S.plan === 'fish' ? .6 : .35);
    if (p.trunk) p.trunk.rotation.x = Math.sin(t * 2) * .2;
    if (p.head && S.plan !== 'blob' && S.plan !== 'ghost') p.head.rotation.y = Math.sin(t * .9) * .25 * (1 - moving);
    p.segs.forEach((s, i) => { s.position.x = Math.sin(t * 6 - i * .9) * .09 * (.4 + moving); });
    if (S.plan === 'blob' && p.body) { const k = air ? 1.15 : 1 + Math.sin(t * 4) * .05; p.body.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); }
    if (S.plan === 'ghost' && p.body) p.body.position.y = .25 + Math.sin(t * 2.2) * .08;
  };

  /* ---------- a small second view, used for the Forge preview and for icons ---------- */
  let pvR = null, pvScene, pvCam, pvModel = null, pvSpec = null;
  function pvInit() {
    if (pvR) return;
    pvR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pvR.setSize(220, 220, false);
    pvScene = new THREE.Scene(); pvScene.add(new THREE.AmbientLight(0xffffff, .75)); const d = new THREE.DirectionalLight(0xffffff, .7); d.position.set(2, 4, 3); pvScene.add(d);
    pvCam = new THREE.PerspectiveCamera(35, 1, .1, 100);
  }
  function pvFrame(spec, angle, t) {
    pvInit();
    if (pvSpec !== spec) { if (pvModel) { pvScene.remove(pvModel); PL.disposeCreature(pvModel); } pvModel = PL.buildCreature(spec); pvScene.add(pvModel); pvSpec = spec; }
    const bb = new THREE.Box3().setFromObject(pvModel), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), rad = Math.max(sz.x, sz.y, sz.z) * .5 + .15, dist = rad / Math.tan(.305) * 1.05;
    PL.animateCreature(pvModel, t, t ? .6 : 0, spec.move === 'fly' && t > 0, spec);
    pvCam.position.set(c.x + Math.sin(angle) * dist, c.y + dist * .32, c.z + Math.cos(angle) * dist); pvCam.lookAt(c); pvR.render(pvScene, pvCam);
    return pvR.domElement;
  }
  PL.creaturePreview = pvFrame;
  PL.creatureIcon = function (spec, size) {
    const c = document.createElement('canvas'); c.width = c.height = size || 64;
    c.getContext('2d').drawImage(pvFrame(spec, .7, 0), 0, 0, c.width, c.height); return c;
  };

  /* ---------- the creatures living in the world ---------- */
  const Mobs = PL.Mobs = { kinds: [null], list: [], hooks: {}, MAX: 70 };
  let scene = null;
  Mobs.init = function (sc) { scene = sc; };
  Mobs.addKind = function (def) {
    let id = def.id;                               // 1-199 creatures the player invents, 200+ wild creatures of the world
    if (!id) { id = 1; while (id < Mobs.next || Mobs.kinds[id]) id++; if (id >= 200) return null; }
    if (id < 200) Mobs.next = Math.max(Mobs.next, id + 1);
    while (Mobs.kinds.length <= id) Mobs.kinds.push(null);
    const k = { id, name: def.name, prompt: def.prompt || '', variant: def.variant || 0, spec: def.spec, tweak: def.tweak || null, wild: !!def.wild }; if (!k.spec.skills) k.spec.skills = {};
    k.icon = PL.creatureIcon(k.spec, 64); const old = Mobs.kinds[id]; Mobs.kinds[id] = k;
    if (old) Mobs.list.forEach(function (e) {             // this kind was changed in the Forge: give the ones already alive their new body
      if (e.kind !== old) return; scene.remove(e.g); PL.disposeCreature(e.g);
      e.kind = k; e.S = k.spec; e.g = PL.buildCreature(k.spec); scene.add(e.g); Mobs.setScale(e, e.sc);
    });
    return k;
  };
  Mobs.setScale = function (e, sc) { e.sc = U.clamp(+sc || 1, .3, 3); e.g.scale.setScalar(e.S.size * e.sc); e.h = e.g.userData.h * e.sc; e.r = Math.min(e.g.userData.r * e.sc, .95); };
  Mobs.removeKind = function (id) { Mobs.list.filter(e => e.kind.id === id).forEach(Mobs.remove); Mobs.kinds[id] = null; };
  Mobs.nid = 0; Mobs.puppet = false; Mobs.next = 1;          // puppet: a guest in a friend's world only shows what the host's creatures do
  Mobs.spawn = function (kid, x, y, z, yaw, nid, sc) {
    const k = Mobs.kinds[kid]; if (!k || Mobs.list.length >= Mobs.MAX) return null;
    const g = PL.buildCreature(k.spec); scene.add(g);
    const e = { nid: nid || ++Mobs.nid, kind: k, S: k.spec, g, x, y, z, vx: 0, vy: 0, vz: 0, yaw: yaw == null ? Math.random() * 6.283 : yaw, dir: Math.random() * 6.283, want: 0, timer: Math.random() * 2, t: Math.random() * 10, ground: false, stuck: 0, hopT: 0, alt: 2.5 + Math.random() * 3, h: g.userData.h, r: Math.min(g.userData.r, .95), happy: 0, sc: 1, rider: null, moving: 0, hp: Math.round((4 + 8 * k.spec.size * (k.spec.act === 'hunt' ? 1.3 : 1)) * (1 + ((k.spec.attr || {}).hp || 0) * .5)), wild: false, hitT: 0 };
    if (sc && sc !== 1) Mobs.setScale(e, sc);
    Mobs.list.push(e); PL.changed = true; return e;
  };
  Mobs.remove = function (e) { const i = Mobs.list.indexOf(e); if (i < 0) return; Mobs.list.splice(i, 1); scene.remove(e.g); PL.disposeCreature(e.g); PL.changed = true; };
  Mobs.clear = function () { Mobs.list.slice().forEach(Mobs.remove); Mobs.kinds = Mobs.kinds.map((k, i) => i >= 200 ? k : null); Mobs.next = 1; Mobs.puppet = false; };
  /* the wild creatures every world has. Made by the same reader the player uses. */
  const WILD = [['Cow', 'cow'], ['Pig', 'pink pig'], ['Sheep', 'fluffy white sheep'], ['Chicken', 'chicken'], ['Rabbit', 'shy rabbit'], ['Fox', 'shy orange fox'], ['Camel', 'tan camel'], ['Lizard', 'small green lizard'], ['Penguin', 'penguin'], ['Wolf', 'gray wolf'], ['Glow Bunny', 'tiny glowing cyan rabbit'], ['Mystic Deer', 'purple sparkly deer with horns'], ['Fish', 'orange fish'], ['Raptor', 'shy velociraptor'], ['Triceratops', 'triceratops'], ['Long Neck', 'brontosaurus'], ['Stegosaurus', 'stegosaurus'], ['Pteranodon', 'pteranodon'], ['Sky Dragon', 'small cyan sparkly dragon'], ['Sand Drake', 'tan drake'], ['Frost Dragonling', 'white ice dragonling'], ['Dragonling', 'purple dragonling'],
    ['Slime', 'mean hopping green slime'], ['Shadow', 'mean dark purple ghost'], ['Cave Spider', 'mean fast black spider'], ['Bone Walker', 'mean white skeleton'], ['Lava Imp', 'mean small glowing red dragon'],
    ['Thorn Boar', 'mean brown pig with spikes and horns'], ['Stinger', 'mean fast yellow striped bee'], ['Scorpion', 'mean tan scorpion'], ['Yeti', 'mean big white fluffy gorilla'], ['Wisp', 'mean small glowing purple ghost'], ['Rex', 'mean tyrannosaurus'], ['Night Bat', 'mean fast black bat'], ['Moon Wolf', 'mean fast dark gray wolf'], ['Ember Dragon', 'mean giant firedrake'],
    ['King Slime', 'mean giant hopping green slime'], ['Bone King', 'mean giant white skeleton with horns'], ['Frost Giant', 'mean giant white fluffy gorilla'], ['Storm Wyvern', 'mean giant stormdragon'], ['Shadow Lord', 'mean giant dark purple ghost with horns'], ['Rex King', 'mean giant red tyrannosaurus']];
  Mobs.W = {};
  Mobs.setupWild = function () { WILD.forEach(function (w, i) { const r = PL.parseCreature(w[1], 0); r.spec.skills = r.spec.skills || {}; Mobs.W[w[0]] = Mobs.addKind({ id: 200 + i, name: w[0], prompt: w[1], spec: r.spec, wild: true }).id; }); };
  Mobs.exportAll = function () { return { kinds: Mobs.kinds.filter(k => k && !k.wild).map(k => ({ id: k.id, name: k.name, prompt: k.prompt, variant: k.variant, spec: k.spec, tweak: k.tweak || undefined })), next: Mobs.next, ents: Mobs.list.filter(e => !e.wild).map(e => [e.kind.id, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(2), +e.sc.toFixed(2)]) }; };
  Mobs.importAll = function (o) { Mobs.clear(); if (!o) return; (o.kinds || []).forEach(d => { if (d.id < 200) Mobs.addKind(d); }); Mobs.next = Math.max(Mobs.next, Math.min(200, o.next || 0)); (o.ents || []).forEach(a => Mobs.spawn(a[0], a[1], a[2], a[3], a[4], 0, a[5])); };

  function hits(x, y, z, r, h) {
    const x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y), y1 = Math.floor(y + h - .01), z0 = Math.floor(z - r), z1 = Math.floor(z + r);
    for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (PL.SOLID[PL.getBlock(xx, yy, zz)]) return true;
    return false;
  }
  const matAt = (x, y, z) => PL.mats[PL.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))];
  /* things every player sees a creature do: trails, fire breath, songs */
  function showOff(e, dt) {
    const S = e.S, sk = S.skills || {}, H = Mobs.hooks;
    if (S.skin.props.sparkle && H.spark && Math.random() < dt * 5) H.spark(e);
    if (!H.puff) return;
    if (sk.rainbow && e.moving > .2 && Math.random() < dt * 16) H.puff(e, 'rainbow');
    if (sk.lovetrail && Math.random() < dt * 2.2) H.puff(e, 'heart');
    if (sk.fire) { e.fireT = (e.fireT == null ? -Math.random() * 4 : e.fireT) - dt; if (e.fireT < -4) e.fireT = 1.1; if (e.fireT > 0 && Math.random() < dt * 45) H.puff(e, 'fire'); }
    if (sk.sing && H.sing) { e.singT = (e.singT == null ? 2 + Math.random() * 6 : e.singT) - dt; if (e.singT <= 0) { e.singT = 6 + Math.random() * 9; H.sing(e); } }
  }
  /* a creature somebody is riding goes where its rider goes */
  function carried(e, dt) {
    const R = e.rider; e.x = R.x; e.y = R.y; e.z = R.z; e.yaw = R.yaw + Math.PI; e.vx = e.vy = e.vz = 0; e.t += dt; if (e.happy > 0) e.happy -= dt;
    e.moving = R.moving || 0; e.air = !!R.air || e.S.move === 'fly'; e.g.visible = true; e.g.position.set(e.x, e.y, e.z); e.g.rotation.y = e.yaw;
    PL.animateCreature(e.g, e.t, e.moving, e.air, e.S); showOff(e, dt);
  }
  Mobs.update = function (dt, P0, others) {
    const list = Mobs.list;
    if (Mobs.puppet) {
      const k = Math.min(1, 10 * dt);
      list.forEach(function (e) {
        if (e.rider) { carried(e, dt); return; }
        e.t += dt; if (e.happy > 0) e.happy -= dt; e.moving = e.tmove || 0;
        if (e.tx != null) { e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.z += (e.tz - e.z) * k; let d = e.tyaw - e.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; e.yaw += d * k; }
        e.g.visible = true; e.g.position.set(e.x, e.y + (e.happy > 0 ? Math.abs(Math.sin(e.t * 14)) * .15 : 0), e.z); e.g.rotation.y = e.yaw;
        PL.animateCreature(e.g, e.t, e.tmove || 0, !!e.tair, e.S); showOff(e, dt);
      });
      return;
    }
    for (let n = list.length - 1; n >= 0; n--) {
      const e = list[n], S = e.S, sk = S.skills || {}, H = Mobs.hooks;
      if (e.rider) { carried(e, dt); continue; }
      let P = P0;                              // creatures care about whichever player is nearest
      if (others) { let bd = (P0.x - e.x) * (P0.x - e.x) + (P0.z - e.z) * (P0.z - e.z); for (const o of others) { const d = (o.tx - e.x) * (o.tx - e.x) + (o.tz - e.z) * (o.tz - e.z); if (d < bd) { bd = d; P = { x: o.tx, y: o.ty, z: o.tz, id: o.id }; } } }
      const dxp = P.x - e.x, dzp = P.z - e.z, dp = Math.hypot(dxp, dzp);
      if (e.wild && dp > 64) { Mobs.remove(e); if (H.gone) H.gone(e); continue; }
      if (dp > 70 || (P === P0 && !PL.chunks.has((Math.floor(e.x) >> 4) + ',' + (Math.floor(e.z) >> 4)))) { e.g.visible = false; continue; }
      e.g.visible = true; e.t += dt; e.timer -= dt; if (e.happy > 0) e.happy -= dt;
      // what does it want to do?
      let sp = 1.5 * Math.sqrt(S.size) * S.speed;
      if (e.hitT > 0) e.hitT -= dt;
      if (e.slowT > 0) { e.slowT -= dt; sp *= .3; }
      if (S.act === 'hunt' && dp < 16) {
        e.dir = Math.atan2(dxp, dzp); e.want = dp > .5 + e.r ? 1 : 0; sp *= 1.35;
        if (dp < e.r + .9 && Math.abs(P.y - e.y) < e.h + 1.2 && e.hitT <= 0 && H.bonk) { e.hitT = 1.5; H.bonk(e, P); }
      }
      else if (S.act === 'follow' && dp < 18) { e.dir = Math.atan2(dxp, dzp); e.want = dp > 2 + e.r * 3 ? 1 : 0; if (dp > 6) sp *= 1.6; }
      else if (S.act === 'flee' && dp < 6) { e.dir = Math.atan2(-dxp, -dzp); e.want = 1; sp *= 1.8; }
      else if (e.timer <= 0) {
        const lazy = S.act === 'lazy', dance = S.act === 'dance';
        if (e.want || (lazy && Math.random() < .7)) { e.want = 0; e.timer = (lazy ? 4 : 1) + Math.random() * (lazy ? 6 : 3); }
        else { e.want = 1; e.dir = Math.random() * 6.283; e.timer = 1.5 + Math.random() * 4; if (dance) e.timer = 1; }
      }
      // tasty blocks pull creatures in, scary blocks push them away
      e.scanT = (e.scanT || 0) - dt; if (e.scanT <= 0) { e.scanT = .6 + Math.random() * .4; e.fear = PL.nearSpot(3, e.x, e.y, e.z, 7); e.lure = e.fear ? null : PL.nearSpot(2, e.x, e.y, e.z, 15); }
      if (e.fear) { e.dir = Math.atan2(e.x - e.fear[0] - .5, e.z - e.fear[2] - .5); e.want = 1; sp *= 1.7; }
      else if (e.lure && !(S.act === 'flee' && dp < 6)) {
        const lx = e.lure[0] + .5 - e.x, lz = e.lure[2] + .5 - e.z, ld = Math.hypot(lx, lz); e.dir = Math.atan2(lx, lz); e.want = ld > 1.3 + e.r ? 1 : 0;
        if (!e.want && H.puff && Math.random() < dt * .9) { H.puff(e, 'nom'); e.happy = .5; }
      }
      if (S.act === 'dance' && !e.want) e.yaw += dt * 5;
      if (e.baby && e.sc < 1) { e.growT = (e.growT || 0) + dt; if (e.growT > 8) { e.growT = 0; Mobs.setScale(e, Math.min(1, e.sc + .1)); if (H.scale) H.scale(e); if (e.sc >= 1) e.baby = false; } }
      if (sk.babies && H.baby && !e.baby) { e.babyT = (e.babyT == null ? 25 + Math.random() * 50 : e.babyT) - dt; if (e.babyT <= 0) { e.babyT = 50 + Math.random() * 70; let n2 = 0; list.forEach(o => { if (o.kind === e.kind) n2++; }); if (n2 < 6 && list.length < Mobs.MAX - 4) H.baby(e); } }
      if (sk.blink) {
        e.blinkT = (e.blinkT == null ? 3 + Math.random() * 5 : e.blinkT) - dt;
        if (e.blinkT <= 0) {
          e.blinkT = 4 + Math.random() * 6; const nx = e.x + (Math.random() - .5) * 12, nz = e.z + (Math.random() - .5) * 12;
          for (let ny = Math.floor(e.y) + 5; ny > Math.max(1, e.y - 6); ny--) if (PL.SOLID[PL.getBlock(Math.floor(nx), ny - 1, Math.floor(nz))] && !hits(nx, ny, nz, e.r, e.h)) { if (H.puff) H.puff(e, 'blink'); e.x = nx; e.y = ny; e.z = nz; e.vx = e.vy = e.vz = 0; if (H.puff) H.puff(e, 'blink'); break; }
        }
      }
      const body = matAt(e.x, e.y + e.h * .4, e.z), inLiq = body && body.liquid;
      const dx = Math.sin(e.dir), dz = Math.cos(e.dir);
      let tvx = dx * sp * e.want, tvz = dz * sp * e.want, air = false;
      if (S.move === 'fly') {
        let gy = Math.floor(e.y); for (let i = 0; i < 14 && gy > 0 && !PL.getBlock(Math.floor(e.x), gy, Math.floor(e.z)); i++) gy--;
        const goal = (S.act === 'follow' || S.act === 'hunt') && dp < 18 ? P.y + .4 : gy + 1 + e.alt;
        e.vy += (U.clamp((goal - e.y) * 1.5, -2.5, 2.5) + Math.sin(e.t * 2) * .3 - e.vy) * Math.min(1, 4 * dt); air = true;
        if (!e.want) { tvx = dx * sp * .25; tvz = dz * sp * .25; }
      } else if (S.move === 'swim' && inLiq) {
        if (e.hopT <= 0) { e.vyT = (Math.random() - .5) * 1.2; e.hopT = 1 + Math.random() * 2; } e.hopT -= dt;
        const up = matAt(e.x, e.y + e.h + .3, e.z); let vyT = e.vyT || 0; if (vyT > 0 && !(up && up.liquid)) vyT = -.3;
        e.vy += (vyT - e.vy) * Math.min(1, 3 * dt); air = true;
        const ahead = matAt(e.x + dx * (e.r + .6), e.y + e.h * .4, e.z + dz * (e.r + .6)); if (!(ahead && ahead.liquid)) { e.dir += 2 + Math.random() * 2; }
        if (!e.want) { tvx = dx * sp * .3; tvz = dz * sp * .3; }
      } else if (inLiq) { e.vy += (2 - e.vy) * Math.min(1, 4 * dt); }            // land animals paddle up to the surface
      else {
        e.vy -= 24 * dt; if (e.vy < -40) e.vy = -40;
        if (S.move === 'hop' || S.move === 'swim') {
          e.hopT -= dt;
          if (e.ground) { tvx = tvz = 0; if ((e.want || S.move === 'swim') && e.hopT <= 0) { e.vy = S.move === 'swim' ? 4 : (5.5 + Math.sqrt(S.size) * 1.5) * (sk.superjump ? 2 : 1) * (1 + ((S.attr || {}).jump || 0) * .22); e.ground = false; e.hopT = .25 + Math.random() * .5; e.vx = dx * sp * 1.6; e.vz = dz * sp * 1.6; } }
          else { tvx = e.vx; tvz = e.vz; }
        }
      }
      const k = Math.min(1, (e.ground || air ? 10 : 2) * dt); e.vx += (tvx - e.vx) * k; e.vz += (tvz - e.vz) * k;
      // move, one direction at a time
      let blocked = false;
      e.x += e.vx * dt; if (hits(e.x, e.y, e.z, e.r, e.h)) { e.x -= e.vx * dt; e.vx = 0; blocked = true; }
      e.z += e.vz * dt; if (hits(e.x, e.y, e.z, e.r, e.h)) { e.z -= e.vz * dt; e.vz = 0; blocked = true; }
      const vy = Math.max(e.vy, -.9 / Math.max(dt, .001)); e.y += vy * dt;   /* never drop more than .9 of a block in one step, or a fast fall skips through a thin floor */ const wasGround = e.ground; e.ground = false;
      if (hits(e.x, e.y, e.z, e.r, e.h)) {
        e.y -= vy * dt;
        if (vy <= 0) { e.y = Math.floor(e.y + .001) ; if (hits(e.x, e.y, e.z, e.r, e.h)) e.y += 1; e.ground = true; const gm = matAt(e.x, e.y - .5, e.z); e.vy = gm && gm.props.bouncy && vy < -3 ? Math.min(16, -vy * .85) : 0; if (e.vy) e.ground = false; }
        else e.vy = 0;
      }
      if (sk.superjump && e.ground && e.want && S.move === 'walk' && Math.random() < dt * .7) { e.vy = 13 + Math.sqrt(S.size) * 2; e.ground = false; }
      if (blocked) {
        if (air) e.dir += 1.5 + Math.random() * 2;
        else if (sk.dig && e.want && H.dig && e.y > 2) {            // chew through whatever is in the way
          e.digT = (e.digT || 0) - dt;
          if (e.digT <= 0) { e.digT = .45; const bx = Math.floor(e.x + dx * (e.r + .7)), bz = Math.floor(e.z + dz * (e.r + .7)), top = Math.floor(e.y + Math.max(e.h, 1) - .01); for (let by = Math.floor(e.y + .05); by <= top; by++) if (PL.SOLID[PL.getBlock(bx, by, bz)]) H.dig(e, bx, by, bz); }
        }
        else if (e.ground && e.want && S.move === 'walk') { e.vy = 7.4 + Math.sqrt(S.size); e.ground = false; }
        e.stuck += dt; if (e.stuck > 1.2) { e.stuck = 0; if (S.act !== 'follow') e.dir = Math.random() * 6.283; }
      } else e.stuck = Math.max(0, e.stuck - dt * .5);
      if (e.y < -15) { Mobs.remove(e); continue; }
      const moving = Math.min(1, Math.hypot(e.vx, e.vz) / Math.max(.4, sp));
      if (moving > .1) { let d = Math.atan2(e.vx, e.vz) - e.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; e.yaw += d * Math.min(1, 8 * dt); }
      else if (S.act === 'follow' && dp < 18 && S.act !== 'dance') { let d = e.dir - e.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; e.yaw += d * Math.min(1, 5 * dt); }
      e.g.position.set(e.x, e.y + (e.happy > 0 ? Math.abs(Math.sin(e.t * 14)) * .15 : 0), e.z); e.g.rotation.y = e.yaw;
      e.moving = moving; e.air = air || !e.ground;
      PL.animateCreature(e.g, e.t, moving, air || !e.ground, S); showOff(e, dt);
    }
  };
  /* which creature is the player pointing at? */
  Mobs.raycast = function (ox, oy, oz, dx, dy, dz, max) {
    let best = null, bt = max;
    Mobs.list.forEach(function (e) {
      if (!e.g.visible || e.rider === Mobs.me) return;
      const r = Math.max(e.r, .22), lo = [e.x - r, e.y, e.z - r], hi = [e.x + r, e.y + Math.max(e.h, .35), e.z + r], o = [ox, oy, oz], d = [dx, dy, dz];
      let t0 = 0, t1 = bt;
      for (let i = 0; i < 3; i++) { const inv = 1 / (d[i] || 1e-9); let a = (lo[i] - o[i]) * inv, b = (hi[i] - o[i]) * inv; if (a > b) { const s = a; a = b; b = s; } t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return; }
      best = e; bt = t0;
    });
    return best ? { e: best, t: bt } : null;
  };
})();
