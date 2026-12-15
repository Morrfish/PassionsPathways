// RENAGADE: story text: survivors' dialogue, objectives, intro and ending.
// The story is Wyatt's: Zach travels from Pennsylvania to Boston to save his sister Sarah.
'use strict';
const STORY = {
  intro: [
    'PENNSYLVANIA.',
    '23 days since the outbreak.',
    'The radio said Boston was safe. Then the radio went quiet.',
    'The last thing Zach heard was his sister\'s voice:',
    '"Zach... I\'m in Boston. Please come find me."',
  ],
  names: { marcus: 'Marcus', rosa: 'Rosa', dale: 'Dale "Wrench"', tess: 'Tess', lou: 'Lou', sarah: 'Sarah', zach: 'Zach' },
  talk: {
    marcus: [
      'Whoa, easy! I\'m not one of them. Name\'s Marcus. I used to fix cars here.',
      'Boston? You\'re crazy... Your sister\'s there? Okay. Then you\'re gonna need wheels.',
      'That sedan by the pumps still runs. Keys are in it. Take it.',
      'Route 6 runs north. Heads up: the Pine Creek bridge washed out. Cut west through the Miller farm.',
      'Here, take some rounds. Don\'t waste \'em.',
    ],
    marcus2: ['Go get her, kid. Miller farm, west of the creek.'],
    rosa: [
      'Stop right there! ...You\'re not bitten? Good. I\'m Rosa. I was a nurse in Scranton.',
      'Hold still. Let me patch you up.',
      'Take these med kits. Night\'s coming, and the dark is when they get bold.',
      'Watch for the little ones. They run as fast as you can sprint.',
    ],
    rosa2: ['Hold still... there. Be careful out there, Zach.'],
    rosa3: ['You\'re in one piece. Come back if you get hurt.'],
    dale: [
      'Name\'s Dale. Folks call me Wrench. This here\'s my barn.',
      'Headin\' north? Fort Hope\'s up the road. Last safe camp I know of.',
      'Take my pump shotgun off the bench. The four-wheeler climbs anything. The bike\'s faster.',
      'Tell you what. I\'ll ride along as far as Fort Hope. My cousin\'s up there.',
    ],
    dale2: ['Lead the way, Zach. I got your back.'],
    daleLeaves: ['This is where I get off, Zach. Gonna look for my cousin. Keep that shotgun warm.'],
    dale3: ['Still lookin\' for my cousin. Go on, your sister\'s waitin\'.'],
    tess: [
      'Hands where I can see \'em. ...Okay. You\'re alive, so you\'re either lucky or good.',
      'I\'m Tess. National Guard, what\'s left of it. The camp fell three nights ago. Something huge came through the gate.',
      'Boston\'s across the river. We barricaded the bridge ourselves: concrete and cars.',
      'Nothing short of that semi truck in the yard will push through. The keys are in the depot office, east side.',
      'Grab the rifle from the armory too. I\'m coming with you. I\'ve got nothing left here.',
    ],
    tess2: ['Keys are in the depot. Then we ram that barricade.'],
    tess3: ['Stay close. I\'ll cover you.'],
    lou: [
      'Over here! Quick, before they hear you. Name\'s Louis. Lou.',
      'A girl? Blonde, blue sweatshirt... yeah. She came through two days ago, looking for her brother. Zach.',
      'She\'s holed up in the Old Hall at Harbor Plaza. Smart kid. But something guards that plaza now. We call it the Hollow Titan.',
      'There\'s ammo and a med kit by my door. Take \'em. Go get your sister.',
    ],
    lou2: ['Harbor Plaza is north. Go around the blocked streets. East side is clearest.'],
  },
  ending: [
    ['sarah', 'Zach?! ZACH!'],
    ['zach', 'Sarah. I told you I\'d come.'],
    ['sarah', 'You came all the way from Pennsylvania? Through all of that?'],
    ['zach', 'Of course I did. You\'re my sister.'],
  ],
  epilogue: 'Zach and Sarah made the Old Hall their home. When the sun rose over the harbor, for the first time in a long time, the world felt quiet.',
  // objective text + where the waypoint points, picked from the story flags
  objective(F, P) {
    if (!P.weapons.pistol) return ['Grab the pistol from the table', 'pistol_home'];
    if (!F.marcus) return ['Find a way north. Check the gas station', 'npc:marcus'];
    if (P.z > -548 && !F.farm) return F.bridgeOut ? ['The bridge is out. Take the farm road west', [-58, -560]] : ['Drive north on Route 6', [20, -470]];
    if (!F.dale) return ['Find the Miller farm', 'npc:dale'];
    if (!F.tess) return P.z > -800 ? ['Head north to Fort Hope', [0, -835]] : ['Find the survivors in Fort Hope', 'npc:tess'];
    if (!F.keys) return ['Get the semi truck keys from the depot office', 'semi_keys'];
    if (!F.barricade) return ['Ram the bridge barricade with the semi truck', [0, -1150]];
    if (!F.bossStarted) return P.z > -1310 ? ['Cross Boston to Harbor Plaza', [0, -1305]] : P.x < 40 && P.z > -1560 ? ['Cross Boston: go around the blocked streets', [70, -1450]] : ['Cross Boston to Harbor Plaza', [0, -1650]];
    if (!F.bossDead) return ['Defeat the Hollow Titan', 'boss'];
    return ['Find Sarah in the Old Hall', [0, -1772]];
  },
  facts: [
    'The original Xbox came out in November 2001. It was Microsoft\'s first game console, in the sixth generation.',
    'It was the first console with a hard drive built in (8 GB), so you didn\'t need a memory card to save games.',
    'You could rip your own music CDs onto the hard drive and play your own songs inside some games.',
    'It had an Ethernet port built in, which made Xbox Live (2002) possible, with gamertags and a friends list.',
    'Most games ran at 480p (640 × 480). A few supported 720p and even 1080i.',
    'It was famous for first-person shooters, driving games and RPGs.',
  ],
};
