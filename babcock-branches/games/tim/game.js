// TIM: HAPPY HAUNTING - Tim is a friendly, Halloween-loving spirit who spends the day gently helping his family.
// Each scene: read Tim's idea, then haunt the right things in order (tap, hold, or drag to the ring).
(function(){
'use strict';
var W = 960, H = 560, cv = document.getElementById('c'), g = cv.getContext('2d');
var UI = '"Trebuchet MS", system-ui, sans-serif', INK = '#2a1638', GOLD = '#ffb347';

// ---------- art ----------
// Pictures load by fixed name from sprites/<name>.webp, only when listed in window.TIM_ART (index.html). Everything has a code-drawn stand-in.
//   logo, tim-portrait, tim-win, story-intro, story-end: single pictures
//   tim-float 2x2 (floating, gliding forward, waving, thumbs up)   tim-haunt 2x2 (wiggly fingers, blowing, pointing, calming hands)
//   tim-laugh 2x2 (chuckle, big laugh, wink and shh, hand on heart)   tim-faces 2x2 (happy, thinking, oops, proud)
//   treats 2x2 (jack-o'-lantern unlit, lit, candy bowl, candle)   decor 4x4 (porch decorations in scene order)
//   bg-<scene id>: an open room with none of the scene's things painted in
//   anim-<scene id> 4 across, one row per thing: frame 1 resting ... frame 4 fully haunted (opened, lit, calm). Where each thing sits in its square is in ANIM below.
//   who-<scene id> 2x1: the family member worried, then happy   pets 2x2 (Krillan up high, Krillan pouncing, horse nervous, horse happy)
//   icons 4x1 (tap, hold, drag, star)   fx 2x2 (sparkle burst, leaf swirl, spirit wisp, drop ring)
var img = {};
(window.TIM_ART || []).forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; titleArt(); }; i.src = 'sprites/' + n + '.webp?v=4'; });
function titleArt(){
  var h = document.getElementById('logo'); if(img.logo && h && !h.querySelector('img')){ h.innerHTML = ''; var l = img.logo.cloneNode(); l.alt = 'Tim: Happy Haunting'; h.appendChild(l); }
  var e = document.getElementById('titlePic'); if(e && img['tim-portrait'] && !e.firstChild){ var p = img['tim-portrait'].cloneNode(); p.alt = 'Tim'; e.appendChild(p); }
}
// frame i of a cols x rows sheet, fitted inside w x h and centred on x,y (bottom-aligned when foot is true)
function cell(name, i, cols, rows, x, y, w, h, foot, flip){
  var im = img[name]; if(!im) return false;
  var cw = im.width/cols, ch = im.height/rows, k = Math.min(w/cw, h/ch), dw = cw*k, dh = ch*k;
  g.save(); g.translate(x, foot ? y - dh : y - dh/2); if(flip) g.scale(-1, 1);
  g.drawImage(im, (i % cols)*cw, Math.floor(i/cols)*ch, cw, ch, -dw/2, 0, dw, dh); g.restore(); return true;
}
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, col, align){ g.font = 'bold ' + size + 'px ' + UI; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function lines(s, maxw, size){
  g.font = 'bold ' + size + 'px ' + UI; var out = [], cur = '';
  s.split(' ').forEach(function(w){ var t = cur ? cur + ' ' + w : w; if(g.measureText(t).width > maxw && cur){ out.push(cur); cur = w; } else cur = t; });
  if(cur) out.push(cur); return out;
}

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol, to){
  try{
    if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if(to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(vol || .04, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(AC.destination); o.start(t); o.stop(t + d);
  }catch(e){}
}

// ---------- the day ----------
// thing: [id, label, shape, colour, x, y, kind (tap | hold | drag), what happens if it is the wrong thing to haunt, picture options]
//   x is the middle of the thing; y is where it stands (its bottom), or its top when it hangs (m:'t'). m:'w' = on a wall, shelf or counter (no floor shadow).
//   w or h: how big the resting picture is drawn.   r: its row on the sheet when that is not its place in this list.
//   after: only there once that other thing is haunted.   ghost: not drawn until it is dragged (it is part of another picture until then).
//   hideWhen: goes away while that other thing is dragged and once it is haunted.   gone: disappears when haunted.   top: drawn over everything once haunted.
//   end: the frame it rests on once haunted (4th unless given).   loop: keeps moving once haunted.   idle: fidgets until haunted.   pin: the spot in its square that lands on the drop target.
// the resting picture's box inside its square on the sheet [left, top, right, bottom], one per row
var ANIM = {shannon:[[0.154,0.057,0.848,0.969],[0.092,0.49,0.91,0.971],[0.258,0.27,0.742,0.971],[0.141,0.215,0.859,0.971]], lindsey:[[0.197,0.057,0.803,0.971],[0.064,0.361,0.938,0.971],[0.15,0.123,0.85,0.971],[0.152,0.053,0.848,0.971]], andy:[[0.049,0.254,0.951,0.971],[0.051,0.633,0.949,0.971],[0.1,0.281,0.902,0.971],[0.109,0.277,0.891,0.971]], caden:[[0.072,0.496,0.928,0.971],[0.137,0.096,0.865,0.971],[0.207,0.076,0.795,0.971],[0.07,0.496,0.93,0.971]], jacob:[[0.061,0.529,0.877,0.971],[0.156,0.104,0.846,0.971],[0.139,0.053,0.863,0.971],[0.043,0.197,0.957,0.971]], sarah:[[0.041,0.115,0.959,0.971],[0.191,0.254,0.811,0.971],[0.227,0.031,0.775,0.943],[0.143,0.133,0.859,0.971]], bryn:[[0.176,0.143,0.826,0.971],[0.119,0.314,0.881,0.971],[0.109,0.289,0.891,0.971],[0.367,0.031,0.633,0.945]], courtnee:[[0.182,0.082,0.82,0.971],[0.105,0.053,0.896,0.971],[0.244,0.256,0.758,0.971],[0.176,0.201,0.824,0.971]], megan:[[0.047,0.031,0.953,0.904],[0.094,0.549,0.908,0.971],[0.127,0.17,0.873,0.971],[0.139,0.346,0.861,0.971]], siren:[[0.068,0.404,0.932,0.971],[0.061,0.277,0.941,0.971],[0.068,0.457,0.932,0.971],[0.135,0.59,0.865,0.971]], jton:[[0.041,0.031,0.959,0.752],[0.23,0.146,0.77,0.971],[0.074,0.506,0.926,0.971],[0.07,0.506,0.93,0.969]], dom:[[0.041,0.18,0.957,0.971],[0.064,0.541,0.936,0.971],[0.314,0.264,0.686,0.971],[0.123,0.055,0.877,0.971]], damien:[[0.172,0.031,0.83,0.811],[0.113,0.17,0.891,0.971],[0.104,0.445,0.898,0.971],[0.061,0.426,0.939,0.971]], luke:[[0.084,0.463,0.918,0.971],[0.082,0.289,0.92,0.971],[0.15,0.717,0.85,0.971],[0.088,0.26,0.914,0.971]], bethany:[[0.146,0.053,0.854,0.971],[0.191,0.498,0.809,0.971],[0.043,0.43,0.957,0.971],[0.295,0.053,0.705,0.971]], porch:[[0.059,0.479,0.941,0.971],[0.066,0.58,0.934,0.971],[0.135,0.195,0.867,0.971]]};
// step: o = thing to haunt, to = where a dragged thing goes, clue = Tim's idea, say = what the family member says when it works
var SCENES = [
 {id:'shannon', who:'Shannon', hair:'#c9c2b8', shirt:'#3d8a6a', time:'7:00 am', hour:7, place:"Shannon's kitchen", title:'Binoculars at Dawn', bg:'room', wall:'#f2d9a8', floor:'#b5814f',
  problem:"I'm off to look for Bigfoot, but where on earth are my binoculars?", brr:'Ooh, goosebumps! Somebody left a window open.',
  objs:[['lamp','Hall lamp','lamp','#ffd84a',200,197,'tap',0,{h:96,m:'w'}], ['paper','Newspaper','paper','#e9e4d8',292,200,'drag',0,{w:80,m:'w',end:0}], ['thermos','Coffee thermos','jar','#c0392b',592,141,'hold',0,{h:70,m:'w'}],
        ['radio','Kitchen radio','music','#7fb0c9',455,122,'tap','The radio blasts a polka for one second. Shannon laughs, but that was a bit loud!',{w:58,m:'w'}]],
  steps:[{o:'lamp', clue:"Her binoculars are on the bench under the newspaper. Flicker the hall lamp so she looks that way.", say:'Did that lamp just wink at me?'},
         {o:'paper', to:[330,330], clue:'Now slide the newspaper off the bench.', say:'There they are! Under the paper the whole time.'},
         {o:'thermos', clue:'One more thing: hold the thermos and keep her coffee warm for the trail.', say:'Still piping hot. Somebody is looking out for me.'}],
  thanks:'Thanks, Tim. I knew that was you.', tim:'Go find that Bigfoot, Shan. Say hi for me.', deco:'paper bats', dx:690, dy:100},
 {id:'lindsey', who:'Lindsey', hair:'#6a4424', shirt:'#2aa6a0', time:'7:20 am', hour:7.3, place:"Luke and Lindsey's hallway", title:'Late for the Shift', bg:'room', wall:'#d9e4ea', floor:'#8a6a52',
  problem:'My shift starts in twenty minutes and my car keys have vanished!', brr:'Brr! Did the heating just switch off?',
  objs:[['night','Night light','lamp','#9fe0ff',308,186,'tap',0,{h:66,m:'w'}], ['mail','Pile of mail','paper','#f4efe2',560,292,'drag',0,{w:98}], ['keys','Keys','keys','#d9b84a',560,290,'tap',0,{h:62,after:'mail'}],
        ['coat','Coat on the rack','cloth','#8a5a9a',178,58,'tap','The coat sleeve waves hello. Funny, but it does not find any keys.',{h:135,m:'t'}]],
  steps:[{o:'night', clue:'Her keys are under the mail by the shoe rack. Flicker the night light to point the way.', say:'Why is that light blinking at the shoe rack?'},
         {o:'mail', to:[400,385], clue:'Slide that pile of mail out of the way.', say:'What is under all this mail...'},
         {o:'keys', clue:'There they are. Give the keys a jingle so she hears them.', say:'Jingle jingle! My keys! And my badge!'}],
  thanks:'Thanks, Tim. My patients thank you too.', tim:'Off you go, Lindsey. Drive safe.', deco:'ghost lights', dx:470, dy:110},
 {id:'andy', who:'Andy', hair:'#5a3a1e', shirt:'#e0a020', time:'7:45 am', hour:7.75, place:"Andy's driveway", title:"The Truck Won't Start", bg:'out', floor:'#8f8f96',
  problem:"Click, click, nothing. Come on, old girl, I've got a dig at eight!", brr:'Whoa, chilly breeze this morning!',
  objs:[['hood','Truck hood','box','#3d6a9a',430,385,'tap',0,{w:300}], ['cable','Loose battery cable','stick','#c0392b',245,425,'drag',0,{w:120,nolab:1}], ['battery','Battery','box','#2f2f38',511,272,'hold',0,{w:58,m:'w',after:'hood'}],
        ['horn','Truck horn','music','#d9b84a',655,425,'tap','HONK! The whole street jumps. Maybe not the horn.',{h:76}]],
  steps:[{o:'hood', clue:'The battery cable has come loose. Pop the truck hood so Andy takes a look.', say:'Hood popped on its own. All right, I will look.'},
         {o:'cable', to:[511,250], clue:'Drag the loose cable back onto the battery.', say:'There is the problem, the cable was off. And... now it is on?'},
         {o:'battery', clue:'Hold the battery and give it one friendly little spark.', say:'Vroom! She is purring like a kitten!'}],
  thanks:'Thanks, Dad. You always could fix anything.', tim:'Dig a good one today, son.', deco:'a scarecrow', dx:640, dy:140},
 {id:'caden', who:'Caden', hair:'#7a5230', shirt:'#f0c020', time:'8:30 am', hour:8.5, place:"A customer's basement", title:'Find the Breaker', bg:'room', wall:'#8f8a94', floor:'#5c5560', dark:1,
  problem:"The power is out down here and I can't even see the panel.", brr:'Yikes, cold spot! Basements, am I right?',
  objs:[['torch','Flashlight','stick','#f0c020',250,410,'drag',0,{w:125}], ['door','Panel door','box','#9aa0a8',340,216,'tap',0,{h:150,m:'w'}], ['breaker','Breaker 7','panel','#3a3f48',490,216,'hold',0,{h:125,m:'w'}],
        ['pipes','Old pipes','stick','#b0683a',215,140,'tap','CLANG! The pipes knock and Caden nearly drops his pliers. Too loud!',{w:140,m:'w'}]],
  steps:[{o:'torch', to:[690,412], clue:'Caden dropped his flashlight in the dark. Roll it over to his boots.', say:'My flashlight rolled right to my boot. Handy.'},
         {o:'door', clue:'Now swing the panel door open for him.', say:'Panel door opened by itself. I will take it.'},
         {o:'breaker', clue:'Breaker 7 is the tripped one. Hold it until it hums.', say:'Number 7 is humming... tripped! Flip. Lights on!'}],
  thanks:'Thanks, Grandpa. You always know right where to look.', tim:'Nice work, sparky. Best apprentice I ever had.', deco:'a spider web', dx:600, dy:120},
 {id:'jacob', who:'Jacob', hair:'#3a2a1e', shirt:'#4a78c9', time:'9:30 am', hour:9.5, place:"Jacob's server room", title:'Too Hot to Compute', bg:'room', wall:'#5f6f86', floor:'#3d4656',
  problem:'Temperature alarm! The cooling fan quit and the servers are cooking.', brr:'Whoa. Who turned the air con to arctic?',
  objs:[['plug','Fan cable','stick','#2f2f38',300,330,'drag',0,{w:112,pin:[.793,.453],dragF:[0,0]}], ['switch','Cooling fan','panel','#c9d2dc',565,395,'tap',0,{h:170,loop:1}], ['server','Hot server','box','#c0392b',420,300,'hold',0,{h:165}],
        ['printer','Printer','box','#e9e4d8',205,430,'tap','The printer prints one page that just says BOO. Jacob squints at it. Not helping!',{w:92}]],
  steps:[{o:'plug', to:[215,190], clue:"The fan's cable has fallen out of the wall. Drag it back to the socket.", say:'That cable was unplugged? And now it is not?'},
         {o:'switch', clue:'Now flick the switch on the cooling fan.', say:'The fan is spinning. I never touched that switch.'},
         {o:'server', clue:'Hold the hot server and give it a nice ghostly chill.', say:'Temperature dropping fast. Coldest spot in the building!'}],
  thanks:'Thanks, Dad. Best tech support there is.', tim:'Have you tried turning it off and on again? Ha!', deco:'a black cat cut-out', dx:640, dy:140},
 {id:'sarah', who:'Sarah', hair:'#d9b06a', shirt:'#8a5a3a', time:'10:30 am', hour:10.5, place:"Sarah's stable", title:'Easy, Girl', bg:'room', wall:'#b98a5a', floor:'#d9c08a',
  problem:'Whoa, easy now! Something has my horse all worked up.', brr:'Brr! That was a cold little gust.',
  objs:[['tarp','Flapping tarp','cloth','#4a78c9',300,300,'hold',0,{w:195,idle:1}], ['apple','Apple','ball','#d83a2a',430,400,'drag',0,{h:58,end:0}], ['chime','Wind chime','music','#c9d2dc',480,58,'tap',0,{h:120,m:'t',loop:1}],
        ['bucket','Feed bucket','jar','#7a8088',200,425,'tap','The bucket tips over with a CLANG and the horse snorts. Oops, too noisy!',{h:85}]],
  steps:[{o:'tarp', clue:'That flapping tarp is what spooked her. Hold it perfectly still.', say:'The tarp just... stopped. And there is no wind at all.'},
         {o:'apple', to:[575,405], clue:'Roll an apple over to the horse.', say:'An apple rolled right up. Go on, girl.'},
         {o:'chime', clue:'Finish with a soft little tune on the wind chime.', say:'That little tune. She loves it. So do I.'}],
  thanks:'Thanks, Tim. She always did like you best.', tim:'Good girl. Both of you.', deco:'a witch hat', dx:650, dy:130, pet:'horse'},
 {id:'bryn', who:'Bryn', kid:1, hair:'#d9a05a', shirt:'#e85a9a', time:'11:30 am', hour:11.5, place:'The gym, before the meet', title:'Butterflies', bg:'room', wall:'#c9e0f2', floor:'#4a78c9',
  problem:'My tummy is full of butterflies. What if I wobble on the beam?', brr:'Eek, shivers! Is the gym door open?',
  objs:[['chalk','Chalk bucket','jar','#f4f4f4',300,425,'drag',0,{h:95}], ['speaker','Speaker','music','#2f2f38',215,320,'tap',0,{w:110,loop:1}], ['scrunchie','Lucky scrunchie','ball','#b46bff',610,370,'hold',0,{w:85}],
        ['rope','Climbing rope','stick','#d9b06a',455,56,'tap','The climbing rope swings all by itself. A bit much! Bryn giggles nervously.',{h:185,m:'t'}]],
  steps:[{o:'chalk', to:[470,400], clue:'Bryn needs a smile. Tip a little chalk onto the mat and it will make a smiley face.', say:'A chalk smiley face! Who drew that?'},
         {o:'speaker', clue:'Now tap the speaker. It knows her favourite song.', say:'That is MY song!'},
         {o:'scrunchie', clue:'Hold her lucky scrunchie until it feels warm.', say:'My lucky scrunchie feels all warm. I have got this.'}],
  thanks:'Thanks, Grandpa. This routine is for you!', tim:'Stick the landing, kiddo. I have the best seat in the house.', deco:'a cauldron', dx:650, dy:130},
 {id:'courtnee', who:'Courtnee', hair:'#3a2a1e', shirt:'#b8232e', time:'12:30 pm', hour:12.5, place:"Megan and Courtnee's kitchen", title:'The Perfect Sandwich', bg:'room', wall:'#f2e2c0', floor:'#9a6a4a',
  problem:'Soup is on, sandwich is nearly built... where did the mustard go?', brr:'Brr! Did somebody open the freezer?',
  objs:[['pot','Soup pot','pot','#7a8088',345,181,'hold',0,{h:118,m:'w',r:1,idle:1}], ['mustard','Mustard jar','jar','#e8c020',232,181,'drag',0,{h:58,m:'w',r:2,end:0}], ['timer','Kitchen timer','music','#e8791e',472,181,'tap',0,{h:60,m:'w',r:3}],
        ['fridge','Fridge door','box','#e9eef2',118,258,'tap','The fridge door swings open and a pickle rolls out. Courtnee eats it. No help at all.',{h:188,r:0}]],
  steps:[{o:'pot', clue:'While he hunts for mustard the soup is about to boil over! Hold the pot to cool it down.', say:'Phew, the soup calmed right down.'},
         {o:'mustard', to:[605,152], clue:'The mustard is hiding at the far end of the counter. Slide it over to his sandwich.', say:'Mustard! Right by my sandwich. Was that there before?'},
         {o:'timer', clue:'Ding the kitchen timer: lunch is ready.', say:'Ding! Lunch is served.'}],
  thanks:'Thanks, Tim. Best sandwich yet.', tim:'Looks delicious. Extra pickles next time.', deco:'corn stalks', dx:300, dy:300},
 {id:'megan', who:'Megan', hair:'#8a4a2a', shirt:'#2a7a6a', time:'2:00 pm', hour:14, place:"Megan's reading nook", title:'Krillan Up High', bg:'room', wall:'#c9b08a', floor:'#7a4a2a',
  problem:'Krillan! How did you get all the way up there? Come down, silly cat.', brr:'Ooh, a chill! Krillan, was that you?',
  objs:[['curtain','Curtain','cloth','#b8232e',314,58,'tap',0,{w:370,m:'t',sy:.5}], ['cushion','Big cushion','ball','#e8a020',215,425,'drag',0,{w:135}], ['feather','Feather toy','stick','#4ac9a0',400,410,'hold',0,{h:110,loop:1}],
        ['books','Stack of books','box','#5a7a9a',530,425,'tap','A book slides off the stack. THUMP. Krillan climbs even higher. Oops.',{h:80}]],
  steps:[{o:'curtain', clue:'Krillan is stuck on top of the bookshelf. Open the curtain: he can never resist a sunbeam.', say:'Oh, a sunbeam. Krillan is watching it.'},
         {o:'cushion', to:[640,300], clue:'Slide the big cushion under the shelf for a soft landing.', say:'A soft landing spot. Good thinking, whoever you are.'},
         {o:'feather', clue:'Now hold the feather toy and make it dance.', say:'He is down! Chasing that feather like a kitten.'}],
  thanks:'Thanks, Dad. Krillan says thanks too. Well, he purred.', tim:'That cat and I have an understanding.', deco:'a hay bale', dx:470, dy:330, pet:'cat', petAt:[610,120], petDown:[650,318]},
 {id:'siren', who:'Siren', kid:1, hair:'#5a3a1e', shirt:'#e8c020', time:'3:00 pm', hour:15, place:'The front yard', title:'The Runaway Drawing', bg:'out', floor:'#6aa84a',
  problem:'My drawing! The wind took it all the way over to the fence!', brr:'Brrr! That wind is tickly!',
  objs:[['drawing','Runaway drawing','paper','#fff7d6',420,165,'drag',0,{w:95,m:'w',end:0}], ['book','Sketchbook','book','#b46bff',530,400,'hold',0,{w:110}], ['pencils','Pencil case','box','#e85a9a',330,425,'tap',0,{w:100}],
        ['sprinkler','Sprinkler','jar','#3d8a6a',235,300,'tap','The sprinkler pops on. Pfft! Siren squeals and laughs, but paper and water do not mix.',{w:95}]],
  steps:[{o:'drawing', to:[690,400], clue:"Catch Siren's drawing and blow it gently back to her.", say:'It flew BACK to me! Magic wind!'},
         {o:'book', clue:'Hold her sketchbook flat so the wind cannot steal another page.', say:'The pages stopped flapping.'},
         {o:'pencils', clue:'Rattle the pencil case so she finds her pencils in the grass.', say:'My pencils! Now I can finish it.'}],
  thanks:'Thanks, Grandpa. I drew you in it. You are the smiley pumpkin.', tim:'Best picture I ever saw. Put it on the fridge.', deco:'a friendly ghost windsock', dx:630, dy:150},
 {id:'jton', who:'J-Ton', kid:1, hair:'#2a1a12', shirt:'#c0392b', time:'3:45 pm', hour:15.75, place:'The backyard', title:"Captain J-Ton's Flag", bg:'out', floor:'#6aa84a',
  problem:'Arr! My pirate flag is stuck way up in the tree!', brr:'Shiver me timbers, that is a cold wind!',
  objs:[['branch','Tree branch','leaves','#4a8a3a',330,58,'hold',0,{w:250,m:'t',hideWhen:'flag'}], ['flag','Pirate flag','flag','#2f2f38',362,262,'drag',0,{h:100,m:'w',after:'branch',ghost:1,nolab:1}], ['spyglass','Cardboard spyglass','stick','#b0683a',300,425,'tap',0,{w:120}],
        ['hose','Garden hose','stick','#3d8a6a',520,410,'tap','The hose wiggles like a sea serpent. J-Ton yells ARR and swings his sword at it. Fun, but the flag is still stuck.',{w:125}]],
  steps:[{o:'branch', clue:'Hold the branch and bend it down, nice and gently.', say:'The branch is bowing down! Like it is saluting!'},
         {o:'flag', to:[672,125], clue:'Now sail the flag over to his cardboard ship.', say:'The flag sailed right onto my ship!'},
         {o:'spyglass', clue:'Roll his spyglass over too. A captain needs his spyglass.', say:'And my spyglass! Now I can spot treasure.'}],
  thanks:'Thanks, Grandpa! You are the best first mate ever!', tim:'Aye aye, Captain.', deco:'an owl', dx:560, dy:120},
 {id:'dom', who:'Dom', kid:1, hair:'#3a2a1e', shirt:'#5a7a3a', time:'4:15 pm', hour:16.25, place:'The living room', title:'Fort Dom', bg:'room', wall:'#e2d0b8', floor:'#8a5a3a',
  problem:'My fort keeps falling down, and the fluffy army is laughing at me!', brr:'Brr! The fluffies have ice powers!',
  objs:[['pillow','Wobbly pillow wall','cloth','#7fb0c9',300,385,'hold',0,{w:185,idle:1}], ['blanket','Blanket roof','cloth','#e8791e',545,425,'drag',0,{w:130,top:1,nolab:1}], ['light','Flashlight','stick','#f0c020',425,405,'tap',0,{h:100}],
        ['bear','Teddy bear','ball','#b0683a',660,425,'tap','The teddy bear waves its paw. Dom gasps: "The fluffies are ALIVE!" Maybe do not encourage that.',{h:105}]],
  steps:[{o:'pillow', clue:'Hold the wobbly pillow wall until it stands up straight.', say:'The wall stopped wobbling!'},
         {o:'blanket', to:[300,240], clue:'Float the blanket up on top for a roof.', say:'The roof went on by itself. Whoa.'},
         {o:'light', clue:'Click on the flashlight inside. Every fort needs a light.', say:'Lights on! Fort Dom is ready for battle!'}],
  thanks:'Thanks, Grandpa! You can be on my team.', tim:'Reporting for duty, General.', deco:'a candy corn garland', dx:640, dy:140},
 {id:'damien', who:'Damien', hair:'#4a3020', shirt:'#4a4a58', time:'5:00 pm', hour:17, place:"Damien's garage", title:'The Missing Bolt', bg:'room', wall:'#9a9aa2', floor:'#6a6a72',
  problem:'One bolt. I need ONE bolt to finish my pumpkin launcher, and it is gone.', brr:'Whoa, cold! Is the garage door open?',
  objs:[['shop','Shop light','lamp','#e9eef2',440,56,'tap',0,{h:120,m:'t'}], ['drawer','Toolbox drawer','box','#c0392b',290,405,'hold',0,{h:165}], ['bolt','Runaway bolt','ball','#c9d2dc',560,252,'drag',0,{w:70,end:0}],
        ['blower','Leaf blower','music','#e8791e',578,147,'tap','The leaf blower roars for a second and blows his beanie off. Way too loud!',{w:125,m:'w'}]],
  steps:[{o:'shop', clue:'Flicker the shop light over the workbench so he looks there.', say:'The light is flickering over by the bench...'},
         {o:'drawer', clue:'Hold the toolbox drawer and slide it open, nice and slow.', say:'The drawer slid open. There is my good wrench!'},
         {o:'bolt', to:[690,410], clue:'The bolt rolled under the bench. Roll it back out to him.', say:'The bolt rolled right to me. Launcher complete!'}],
  thanks:'Thanks, Grandpa. The first pumpkin is for you.', tim:'Aim it away from the house this time!', deco:'purple porch lights', dx:700, dy:110},
 {id:'luke', who:'Luke', hair:'#b0683a', shirt:'#5a3f8a', time:'5:45 pm', hour:17.75, place:"Luke's fire pit", title:'Light the Bonfire', bg:'out', floor:'#6a5a3a',
  problem:'A proper Halloween needs a proper fire. But this wood is damp.', brr:'Ha! A chill like that calls for a bigger fire.',
  objs:[['kindling','Dry kindling','stick','#b0683a',640,330,'drag',0,{w:115,gone:1}], ['matches','Long matches','box','#c0392b',300,300,'tap',0,{w:105}], ['embers','Little embers','ball','#ff7a2a',481,188,'hold',0,{w:105,m:'w'}],
        ['horn','Viking horn','music','#e9e4d8',250,425,'tap',"The horn toots all by itself. Luke raises an eyebrow and the neighbours' dog howls.",{w:120}]],
  steps:[{o:'kindling', to:[481,172], clue:'There is dry kindling by the shed. Slide it over to the fire pit.', say:'Dry sticks, right where I needed them.'},
         {o:'matches', clue:'Now tap the long matches for a spark.', say:'A spark! That match lit itself.'},
         {o:'embers', clue:'Hold the little embers and fan them with a gentle breath.', say:'Look at that blaze! Worthy of a king.'}],
  thanks:'Thanks, Dad. Pull up a chair.', tim:'Now that is a fire. Save me a marshmallow.', deco:'a pumpkin stack', dx:600, dy:110},
 {id:'bethany', who:'Bethany', hair:'#2a1a12', shirt:'#3d8a8a', time:'6:15 pm', hour:18.25, place:"Jacob and Bethany's craft table", title:'The Last Stitch', bg:'room', wall:'#d9c9e2', floor:'#7a5a4a',
  problem:"Trick-or-treat starts in an hour and my adventurer's cloak is not finished!", brr:'Ooh, shivers! Good thing I am making a cloak.',
  objs:[['craft','Craft lamp','lamp','#ffd84a',335,141,'tap',0,{h:78,m:'w'}], ['spool','Runaway thread','ball','#b46bff',700,300,'drag',0,{w:52,end:0}], ['fabric','Slippery fabric','cloth','#3d6a9a',520,144,'hold',0,{w:150,m:'w'}],
        ['form','Dress form','box','#d9b06a',195,410,'tap','The dress form spins around all by itself. Bethany jumps, then laughs. Too spooky for sewing!',{h:175}]],
  steps:[{o:'craft', clue:'It is getting dark. Tap the craft lamp and make it shine brighter.', say:'Oh! The lamp got brighter. Much better.'},
         {o:'spool', to:[560,400], clue:'Her thread rolled under the couch. Roll it back out.', say:'My thread rolled out from under the couch!'},
         {o:'fabric', clue:'Hold the slippery fabric still for the very last stitch.', say:'The fabric held still for the last stitch. Done!'}],
  thanks:'Thanks, Tim. One cloak, ready for adventure.', tim:'You look ready for any quest, Bethany.', deco:'a big friendly spider', dx:620, dy:95},
 {id:'porch', who:'Everyone', finale:1, hair:'#c9c2b8', shirt:'#3d8a6a', time:'7:00 pm', hour:19, place:'The family porch, Halloween night', title:'Happy Halloween', bg:'out', floor:'#3a3350',
  problem:'Everybody made it! The porch looks wonderful. It just needs a little magic.', brr:'',
  objs:[['leaves','Leaf pile','leaves','#e8791e',230,425,'drag',0,{w:150,loop:1}], ['lights','String lights','lamp','#ffd84a',480,60,'tap',0,{w:200,m:'t',loop:1}], ['lantern',"Tim's jack-o'-lantern",'ball','#ff8a1e',455,425,'hold',0,{h:105}]],
  steps:[{o:'leaves', to:[320,285], clue:'It is your favourite night, Tim, so be as spooky as you like! Send the leaves dancing across the yard.', say:'Look at the leaves dance!'},
         {o:'lights', clue:'Now wake up the porch lights.', say:'The lights! They all came on at once!'},
         {o:'lantern', clue:"And last of all, your jack-o'-lantern. Hold on until it glows.", say:'His pumpkin is lit. He is here with us.'}],
  thanks:'Happy Halloween, Dad! Happy Halloween, Grandpa! Happy Halloween, Tim!', tim:'Happy Halloween, everybody. Best haunt of the year.', deco:"Tim's jack-o'-lantern", dx:0, dy:0}
];
var STORY = {
  intro:['A Friendly Haunt', "Tim Babcock loves three things: his family, a good laugh, and Halloween. These days he is the friendliest spirit around, and he has the best job there is: looking after everybody. Nobody can see him, but they always know when he has been by. A light flickers, a pumpkin rolls, and somebody smiles and says thanks. Today is Halloween and the family has a busy day ahead. Let's go lend a hand."],
  end:['Happy Haunting', "The porch glowed, the candy bowl was full, and every Babcock was laughing. Tim's jack-o'-lantern grinned all night long. Wherever the family goes, he is right there with them: flickering a light, rolling a pumpkin, and looking out for every single one. Happy haunting, Tim."]
};

// ---------- saving ----------
var SV = {stars:[], deco:[], seen:0};
try{ var raw = JSON.parse(localStorage.getItem('tim-save')); if(raw && raw.stars) SV = raw; }catch(e){}
function save(){ try{ localStorage.setItem('tim-save', JSON.stringify(SV)); }catch(e){} }
function unlocked(){ var n = 0; while(n < SCENES.length && SV.stars[n]) n++; return Math.min(SCENES.length - 1, n); }
function decoCount(){ return SV.deco.filter(Boolean).length; }

// ---------- state ----------
var S = null, running = false, manual = false, MAXE = 4, HOLD = 1.3;
var REFILL = {x:92, y:388}, PX = 830, PY = 446;
function start(n){
  var sc = SCENES[n];
  S = {n:n, sc:sc, t:0, step:0, energy:MAXE, spook:0, wrong:0, gentle:0, hinted:0, cool:0, won:false, wonT:0, hintT:0, deco:false, fx:[],
    tim:{x:58, y:292, face:1, mode:'idle', modeT:0, pose:0}, pics:[], go:null, hold:null, drag:null, bubble:sc.problem, bubbleT:0, lit:0,
    objs:sc.objs.map(function(a, i){
      var p = a[8] || {}, r = p.r === undefined ? i : p.r, b = (ANIM[sc.id] || [])[r] || [.1, .1, .9, .97], sy = p.sy || 1;
      var k = p.w ? p.w/(b[2] - b[0]) : (p.h || 90)/((b[3] - b[1])*sy), bw = (b[2] - b[0])*k, bh = (b[3] - b[1])*k*sy;   // k = size of the whole square on screen
      var o = {i:i, id:a[0], label:a[1], shape:a[2], col:a[3], kind:a[6], oops:a[7], done:false, wig:0, p:p, row:r, k:k, sy:sy, bw:bw, bh:bh, fr:0, play:null,
        ox:(b[0] + b[2])/2*k, oy:(b[1] + b[3])/2*k*sy, x:a[4], y:p.m === 't' ? a[5] + bh/2 : a[5] - bh/2};
      o.hx = o.x; o.hy = o.y; return o; })};
  S.msg = sc.steps[0].clue; running = true;
  ['title', 'story', 'end'].forEach(function(id){ document.getElementById(id).classList.remove('on'); });
  document.getElementById('back').style.display = 'none';
}
function obj(id){ for(var i = 0; i < S.objs.length; i++) if(S.objs[i].id === id) return S.objs[i]; }
function vis(o){   // is this thing in the room right now?
  var p = o.p; if(p.after && !obj(p.after).done) return false; if(p.gone && o.done) return false;
  if(p.hideWhen && (obj(p.hideWhen).done || (S.drag && S.drag.o.id === p.hideWhen))) return false; return true;
}
function timAt(o){ return {x:Math.max(44, o.x - Math.min(120, Math.max(60, o.bw/2 + 26))), y:Math.max(96, Math.min(440, o.y - 30))}; }   // where Tim floats to haunt it
function sparkle(x, y, n, col){ for(var i = 0; i < n; i++){ var a = Math.random()*6.28, v = 40 + Math.random()*120; S.fx.push({x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 40, life:.9, max:.9, col:col || (Math.random() < .5 ? '#ffd84a' : '#ff9a3a'), r:3 + Math.random()*4}); } }
function pic(i, x, y, size, life){ S.pics.push({i:i, x:x, y:y, size:size, life:life, max:life}); }   // a picture effect from the fx sheet
function leafBurst(x, y, n){ for(var i = 0; i < n; i++) S.fx.push({x:x + (Math.random() - .5)*80, y:y + (Math.random() - .5)*40, vx:120 + Math.random()*260, vy:-160 + Math.random()*120, life:2.2, max:2.2, col:['#e8791e', '#c0392b', '#e8c020'][i % 3], r:6, leaf:1}); }

// haunt a thing (Tim is there, the tap / hold / drag has been done)
function act(o){
  var sc = S.sc, cur = sc.steps[S.step];
  if(o.done){ S.msg = 'Tim already helped there. ' + cur.clue; return false; }
  if(S.energy <= 0){ S.msg = 'Tim is all out of spirit energy. Float over to the ' + (sc.finale ? 'candy bowl' : "jack-o'-lantern") + ' to fill back up.'; beep(180, .2, 'sine', .04); return false; }
  S.energy--; S.tim.mode = 'haunt'; S.tim.modeT = .9; S.tim.pose = o.kind === 'hold' ? 1 : o.kind === 'drag' ? 2 : 0; o.wig = .6;
  if(cur.o === o.id){
    o.done = true; S.step++; if(!sc.finale) S.spook += .16;
    if(cur.to){ o.x = cur.to[0]; o.y = cur.to[1]; if(o.p.pin){ o.x += o.ox - o.p.pin[0]*o.k; o.y += o.oy - o.p.pin[1]*o.k*o.sy; } }
    o.play = {t:0, m:'up'};
    S.bubble = cur.say; S.bubbleT = 0; sparkle(o.x, o.y, 16); pic(0, o.x, o.y, 150, .55); beep(520, .14, 'triangle', .05, 880);
    if(sc.finale && o.id === 'leaves'){ leafBurst(o.x - 200, o.y, 40); pic(1, o.x, o.y, 190, 1.2); }
    if(S.step >= sc.steps.length){ S.won = true; S.wonT = 0; S.bubble = sc.thanks; S.msg = sc.tim; S.tim.mode = 'happy'; S.tim.modeT = 9; beep(660, .5, 'triangle', .05, 1320); }
    else S.msg = sc.steps[S.step].clue;
    return true;
  }
  o.play = {t:0, m:'bounce'};
  S.wrong++; S.spook += .38; beep(220, .18, 'sine', .04, 160);
  S.tim.mode = 'giggle'; S.tim.modeT = 1.3;
  if(o.oops){ S.msg = o.oops; S.bubble = 'Ha! What was that?'; }
  else { S.msg = 'A little early for that one. ' + cur.clue; S.bubble = 'Hm? Must be the wind.'; }
  S.bubbleT = 0;
  if(S.spook >= 1){ S.gentle++; S.spook = .35; S.cool = 2.2; S.bubble = sc.brr; S.msg = 'Whoops, that was a lot of haunting all at once. Gently does it, Tim: one kind little nudge at a time.'; S.tim.mode = 'oops'; S.tim.modeT = 2.2; }
  return false;
}
function stars(){ var s = S.gentle === 0 && S.wrong <= 1 ? 3 : S.gentle <= 1 && S.wrong <= 3 ? 2 : 1; if(S.hinted && s > 2) s = 2; return s; }
function finish(){
  var n = S.n, st = stars(); running = false;
  SV.stars[n] = Math.max(SV.stars[n] || 0, st); if(S.deco || S.sc.finale) SV.deco[n] = 1; save();
  hook.result = {n:n, stars:st, deco:!!SV.deco[n]};
  if(manual) return;
  showEnd(n, st);
}
var starURL = null;
function starPic(){   // the star from the icons sheet, cut out once for the end panel
  if(starURL || !img.icons) return starURL; var im = img.icons, cw = im.width/4, c = document.createElement('canvas'); c.width = c.height = 96;
  c.getContext('2d').drawImage(im, cw*3, 0, cw, im.height, 0, 0, 96, 96); try{ starURL = c.toDataURL(); }catch(e){} return starURL;
}
function showEnd(n, st){
  var sc = SCENES[n], last = n === SCENES.length - 1;
  document.getElementById('endT').textContent = sc.thanks;
  var se = document.getElementById('stars'), su = starPic();
  if(su){ se.textContent = ''; for(var q = 0; q < 3; q++){ var si = new Image(); si.src = su; si.alt = q < st ? 'star' : 'no star'; si.className = q < st ? 'st' : 'st off'; se.appendChild(si); } se.setAttribute('aria-label', st + ' of 3 stars'); }
  else se.textContent = '\u2605\u2605\u2605'.slice(0, st) + '\u2606\u2606\u2606'.slice(0, 3 - st);
  document.getElementById('endP').textContent = (S.deco || sc.finale ? 'You found ' + sc.deco + ' for the family porch! ' : 'There was a Halloween decoration hiding in this scene. Look for the sparkle next time. ') + 'Porch decorations: ' + decoCount() + ' of ' + SCENES.length + '.';
  var a = document.getElementById('endA'); a.textContent = last ? 'The end' : 'Next: ' + SCENES[n + 1].who; a.onclick = function(){ if(last) story('end', menu); else start(n + 1); };
  document.getElementById('endC').onclick = function(){ start(n); };
  document.getElementById('endB').onclick = menu;
  var e = document.getElementById('endPic'); e.innerHTML = ''; if(img['tim-win']){ e.appendChild(img['tim-win'].cloneNode()); }
  document.getElementById('end').classList.add('on');
}
function story(k, then){
  running = false; var s = STORY[k];
  document.getElementById('storyT').textContent = s[0]; document.getElementById('storyP').textContent = s[1];
  var e = document.getElementById('storyPic'); e.innerHTML = ''; if(img['story-' + k]) e.appendChild(img['story-' + k].cloneNode());
  document.getElementById('storyB').textContent = k === 'intro' ? "Let's go" : 'Back to the day'; document.getElementById('storyB').onclick = then;
  ['title', 'end'].forEach(function(id){ document.getElementById(id).classList.remove('on'); }); document.getElementById('story').classList.add('on');
  document.getElementById('back').style.display = 'none';
}
function menu(){
  running = false; S = S || null;
  var box = document.getElementById('scenes'), un = unlocked(); box.innerHTML = '';
  SCENES.forEach(function(sc, i){
    var b = document.createElement('button'), st = SV.stars[i] || 0; b.className = 'lv' + (st ? ' done' : '') + (i > un ? ' lock' : '');
    b.innerHTML = sc.time + '<br>' + sc.who + '<small>' + (i > un ? 'locked' : '\u2605\u2605\u2605'.slice(0, st) + '\u2606\u2606\u2606'.slice(0, 3 - st)) + '</small>';
    if(i <= un) b.onclick = function(){ if(i === 0 && !SV.seen){ SV.seen = 1; save(); story('intro', function(){ start(0); }); } else start(i); };
    box.appendChild(b);
  });
  document.getElementById('porch').textContent = 'Pick a moment in the day \u00b7 porch decorations found: ' + decoCount() + ' of ' + SCENES.length;
  ['story', 'end'].forEach(function(id){ document.getElementById(id).classList.remove('on'); });
  document.getElementById('title').classList.add('on'); document.getElementById('back').style.display = '';
}

// ---------- input ----------
var BTN = {menu:{x:8, y:8, w:92, h:40}, hint:{x:858, y:8, w:94, h:40}};
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function inBtn(p, b){ return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
function hit(p){   // the thing under the finger: its picture (with a little slack) or anywhere close to its middle; things still to haunt and small things win
  var best = null, bs = 1e9; S.objs.forEach(function(o){
    if(!vis(o)) return; var d = Math.hypot(p.x - o.x, p.y - o.y), inside = Math.abs(p.x - o.x) <= o.bw/2 + 10 && Math.abs(p.y - o.y) <= o.bh/2 + 10;
    if(!inside && d >= 48) return; var sc = o.bw*o.bh + d*20 + (o.done ? 1e6 : 0); if(sc < bs){ bs = sc; best = o; } });
  return best;
}
var ptr = null;
function down(p){
  if(!S || !running) return;
  if(inBtn(p, BTN.menu)){ menu(); return; }
  if(S.won || S.cool > 0) return;
  if(inBtn(p, BTN.hint)){ S.hinted = 1; S.hintT = 4; S.msg = 'Hint: ' + S.sc.steps[S.step].clue + ' (Look for the glowing ring.)'; beep(700, .1, 'sine', .03); return; }
  var o = hit(p);
  if(o){
    ptr = {o:o, x:p.x, y:p.y, moved:false};
    if(o.done){ S.msg = 'Tim already helped there. ' + S.sc.steps[S.step].clue; ptr = null; return; }
    if(o.kind === 'hold'){ S.hold = {o:o, t:0}; S.go = timAt(o); }
    else if(o.kind === 'drag'){ S.drag = {o:o}; }
    else S.go = timAt(o);
    return;
  }
  if(Math.hypot(p.x - REFILL.x, p.y - REFILL.y) < 58){ S.go = {x:REFILL.x + 50, y:REFILL.y - 40, refill:1}; return; }
  if(!S.deco && !S.sc.finale && Math.hypot(p.x - S.sc.dx, p.y - S.sc.dy) < 46){ S.go = {x:S.sc.dx - 40, y:S.sc.dy - 10, deco:1}; return; }
  if(p.y > 60 && p.y < 468) S.go = {x:p.x, y:p.y};   // just float there
}
function move(p){
  if(!S || !ptr) return;
  if(Math.hypot(p.x - ptr.x, p.y - ptr.y) > 12) ptr.moved = true;
  if(S.drag){ var o = S.drag.o; o.x = Math.max(40, Math.min(W - 40, p.x)); o.y = Math.max(90, Math.min(440, p.y)); S.go = {x:o.x - 55, y:o.y - 35}; }
  else if(S.hold && Math.hypot(p.x - S.hold.o.x, p.y - S.hold.o.y) > Math.max(80, S.hold.o.bw/2 + 40, S.hold.o.bh/2 + 40)){ S.hold = null; S.msg = 'Keep your finger on it until the ring fills up.'; }
}
function up(p){
  if(!S || !ptr){ ptr = null; return; }
  var o = ptr.o; ptr = null;
  if(S.drag){
    S.drag = null; var to = stepFor(o);
    var far = Math.hypot(o.x - o.hx, o.y - o.hy) > 50, on = to && Math.hypot(o.x - to[0], o.y - to[1]) < 74;
    if(on){ if(!act(o)){ o.x = o.hx; o.y = o.hy; } }
    else { o.x = o.hx; o.y = o.hy; if(far) S.msg = 'Drag it all the way to the glowing ring, then let go.'; }
    return;
  }
  if(S.hold){ if(S.hold.o === o) S.msg = 'Hold your finger on it until the ring fills up.'; S.hold = null; return; }
  if(o.kind === 'tap'){ S.go = timAt(o); S.go.act = o; }
}
function stepFor(o){ var st = S.sc.steps; for(var i = 0; i < st.length; i++) if(st[i].o === o.id) return st[i].to; }
cv.addEventListener('pointerdown', function(e){ e.preventDefault(); down(pos(e)); try{ cv.setPointerCapture(e.pointerId); }catch(x){} });
cv.addEventListener('pointermove', function(e){ move(pos(e)); });
cv.addEventListener('pointerup', function(e){ up(pos(e)); });
cv.addEventListener('pointercancel', function(e){ up(pos(e)); });
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
addEventListener('keydown', function(e){ if(e.code === 'Escape' && running) menu(); });

// ---------- update ----------
function update(dt){
  var T = S.tim, i; S.t += dt; S.bubbleT += dt;
  if(S.cool > 0) S.cool -= dt; if(S.hintT > 0) S.hintT -= dt; if(T.modeT > 0){ T.modeT -= dt; if(T.modeT <= 0 && !S.won) T.mode = 'idle'; }
  if(!S.sc.finale) S.spook = Math.max(0, S.spook - .06*dt);
  S.objs.forEach(function(o){
    if(o.wig > 0) o.wig -= dt;
    // which of its four pictures shows: resting 1, haunted 1 > 4 in half a second, a hold follows the ring, a wrong haunt plays 1 > 4 > 1
    var p = o.p, pl = o.play, end = p.end === undefined ? 3 : p.end;
    if(S.drag && S.drag.o === o){ o.play = null; o.fr = p.dragF ? p.dragF[Math.floor(S.t*7) % 2] : 1 + Math.floor(S.t*7) % 2; }
    else if(pl){ pl.t += dt;
      if(pl.m === 'up'){ o.fr = Math.min(3, Math.floor(pl.t/.5*3 + .5)); if(pl.t > (end === 3 ? .5 : 1.3)){ o.play = null; o.fr = end; } }
      else { var q = pl.t < .45 ? pl.t/.45*3 : pl.t < 1 ? 3 : 3 - (pl.t - 1)/.4*3; o.fr = Math.max(0, Math.min(3, Math.round(q))); if(pl.t > 1.4){ o.play = null; o.fr = o.done ? end : 0; } } }
    else if(S.hold && S.hold.o === o) o.fr = Math.min(3, Math.floor(S.hold.t/HOLD*4));
    else if(o.done) o.fr = p.loop ? 2 + Math.floor(S.t*5) % 2 : end;
    else o.fr = p.idle ? Math.floor(S.t*3) % 2 : 0;
  });
  // Tim floats to where he is going
  if(S.go){
    var dx = S.go.x - T.x, dy = S.go.y - T.y, d = Math.hypot(dx, dy), v = 460*dt;
    if(Math.abs(dx) > 4) T.face = dx > 0 ? 1 : -1;
    if(d <= v){
      T.x = S.go.x; T.y = S.go.y; var G = S.go;
      if(G.act){ S.go = null; T.face = 1; act(G.act); }
      else if(G.refill){ S.go = null; T.face = -1; if(S.energy < MAXE){ S.energy = MAXE; S.lit = 1.5; sparkle(REFILL.x, REFILL.y - 10, 14); pic(2, REFILL.x + 44, REFILL.y - 44, 90, .9); beep(440, .25, 'triangle', .05, 990); S.msg = (S.sc.finale ? 'Mmm, candy corn. ' : 'Ahh, pumpkin power. ') + 'Tim is full of spirit again. ' + S.sc.steps[Math.min(S.step, S.sc.steps.length - 1)].clue; } else S.msg = 'Tim is already full of spirit energy.'; }
      else if(G.deco){ S.go = null; S.deco = true; sparkle(S.sc.dx, S.sc.dy, 20, '#b46bff'); pic(1, S.sc.dx, S.sc.dy, 130, 1); beep(880, .3, 'triangle', .05, 1760); S.msg = 'Tim found ' + S.sc.deco + ' for the family porch! ' + S.sc.steps[Math.min(S.step, S.sc.steps.length - 1)].clue; }
      else if(!S.hold && !S.drag) S.go = null;
    } else { T.x += dx/d*v; T.y += dy/d*v; }
  }
  // holding: the ring fills while Tim is beside the thing
  if(S.hold){
    var o = S.hold.o, ta = timAt(o); if(Math.hypot(T.x - ta.x, T.y - ta.y) < 30){ S.hold.t += dt; T.mode = 'haunt'; T.modeT = .3; T.face = 1; if(S.hold.t >= HOLD){ S.hold = null; S.go = null; ptr = null; act(o); } }
  }
  if(S.lit > 0) S.lit -= dt;
  for(i = S.pics.length - 1; i >= 0; i--){ S.pics[i].life -= dt; if(S.pics[i].life <= 0) S.pics.splice(i, 1); }
  for(i = S.fx.length - 1; i >= 0; i--){ var f = S.fx[i]; f.life -= dt; f.x += f.vx*dt; f.y += f.vy*dt; f.vy += (f.leaf ? 60 : 160)*dt; if(f.life <= 0) S.fx.splice(i, 1); }
  if(S.won){ S.wonT += dt; if(Math.random() < dt*6) sparkle(PX - 20 + (Math.random() - .5)*200, PY - 120, 2); if(S.wonT > (S.sc.finale ? 4.5 : 3.2) && running) finish(); }
}

// ---------- drawing ----------
function sky(h){ return h < 9 ? ['#ffcf8a', '#cfe9ff'] : h < 16 ? ['#7ec4f2', '#dff2ff'] : h < 18.6 ? ['#ff8a3a', '#ffd08a'] : ['#161038', '#4a2a6a']; }
function bg(sc){
  var bi = img['bg-' + sc.id]; if(bi){ var bk = Math.max(W/bi.width, H/bi.height); g.drawImage(bi, (W - bi.width*bk)/2, (H - bi.height*bk)/2, bi.width*bk, bi.height*bk);
    if(sc.dark && !(S.objs[2] && S.objs[2].done)){ g.fillStyle = 'rgba(10,6,24,.5)'; g.fillRect(0, 0, W, H); } return; }
  var k = sky(sc.hour), gr, i;
  if(sc.bg === 'out'){
    gr = g.createLinearGradient(0, 0, 0, 380); gr.addColorStop(0, k[0]); gr.addColorStop(1, k[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if(sc.hour >= 18.6){ g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(820, 110, 44, 0, 7); g.fill(); g.fillStyle = '#fff'; for(i = 0; i < 40; i++) g.fillRect((i*197) % W, 64 + (i*71) % 230, 2, 2); }
    g.fillStyle = sc.hour >= 18.6 ? '#241a3a' : '#5a7a4a'; for(i = 0; i < 6; i++){ g.beginPath(); g.arc(60 + i*180, 330, 90, Math.PI, 0); g.fill(); }
    if(sc.finale){ g.fillStyle = '#3a2a4a'; g.fillRect(520, 130, 440, 250); g.fillStyle = '#2a1c38'; g.beginPath(); g.moveTo(490, 140); g.lineTo(740, 40); g.lineTo(960, 120); g.lineTo(960, 140); g.closePath(); g.fill();
      g.fillStyle = '#ffd27a'; g.fillRect(600, 190, 70, 90); g.fillRect(820, 190, 70, 90); g.fillStyle = '#6a4a3a'; g.fillRect(710, 200, 76, 180); }
    else { g.fillStyle = '#e9e0d0'; for(i = 0; i < 20; i++){ g.fillRect(i*50 + 4, 300, 38, 80); } g.fillRect(0, 322, W, 10); }
    g.fillStyle = sc.floor; g.fillRect(0, 372, W, H - 372);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 372, W, 8);
  } else {
    g.fillStyle = sc.wall; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.12)'; for(i = 0; i < 12; i++) g.fillRect(i*80, 56, 3, 320);
    gr = g.createLinearGradient(0, 100, 0, 240); gr.addColorStop(0, k[0]); gr.addColorStop(1, k[1]);
    g.fillStyle = '#fff'; rr(700, 90, 150, 120, 8); g.fill(); g.fillStyle = gr; g.fillRect(708, 98, 134, 104); g.fillStyle = '#fff'; g.fillRect(772, 98, 6, 104); g.fillRect(708, 147, 134, 6);
    g.fillStyle = sc.floor; g.fillRect(0, 376, W, H - 376); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 370, W, 10);
    g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.ellipse(430, 440, 300, 34, 0, 0, 7); g.fill();
    if(sc.dark && !(S.objs[2] && S.objs[2].done)){ g.fillStyle = 'rgba(10,6,24,.5)'; g.fillRect(0, 0, W, H); }
  }
}
// stand-in drawings for the things
function shape(o, x, y, s){
  var c = o.col, lit = o.done; g.save(); g.translate(x, y); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.fillStyle = c;
  switch(o.shape){
    case 'lamp': g.fillStyle = '#6a4a3a'; g.fillRect(-4, 0, 8, s); g.fillRect(-16, s - 4, 32, 7); g.fillStyle = lit ? '#fff7b0' : c; g.beginPath(); g.moveTo(-14, -s); g.lineTo(14, -s); g.lineTo(26, 2); g.lineTo(-26, 2); g.closePath(); g.fill(); g.stroke(); break;
    case 'paper': g.save(); g.rotate(-.12); rr(-s, -s*.7, s*2, s*1.4, 4); g.fill(); g.stroke(); g.fillStyle = '#8a8478'; for(var i = 0; i < 4; i++) g.fillRect(-s + 8, -s*.5 + i*11, s*2 - 16 - (i % 2)*14, 4); g.restore(); break;
    case 'jar': rr(-s*.6, -s*.8, s*1.2, s*1.7, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-s*.4, -s*.6, 7, s); g.fillStyle = INK; rr(-s*.45, -s - 4, s*.9, 10, 3); g.fill(); break;
    case 'music': rr(-s, -s*.7, s*2, s*1.4, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-s*.4, 0, s*.38, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-s*.4, 0, s*.14, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(s*.15, -s*.3, s*.6, 5); g.fillRect(s*.15, 0, s*.6, 5); break;
    case 'keys': g.lineWidth = 6; g.strokeStyle = c; g.beginPath(); g.arc(0, -s*.3, s*.45, 0, 7); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, s*.15); g.lineTo(0, s); g.moveTo(0, s*.7); g.lineTo(12, s*.7); g.moveTo(-14, s*.1); g.lineTo(-22, s*.8); g.stroke(); break;
    case 'cloth': g.beginPath(); g.moveTo(-s, -s*.8); g.lineTo(s, -s*.8); g.quadraticCurveTo(s*.8, 0, s, s*.9); g.quadraticCurveTo(s*.4, s*.6, 0, s*.9); g.quadraticCurveTo(-s*.5, s*.6, -s, s*.9); g.quadraticCurveTo(-s*.8, 0, -s, -s*.8); g.closePath(); g.fill(); g.stroke(); break;
    case 'box': rr(-s, -s*.8, s*2, s*1.6, 6); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-s + 8, -4, s*2 - 16, 6); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(0, s*.35, 5, 0, 7); g.fill(); break;
    case 'stick': g.save(); g.rotate(-.5); rr(-s*1.1, -9, s*2.2, 18, 9); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; rr(s*.5, -9, s*.6, 18, 9); g.fill(); g.restore(); break;
    case 'panel': rr(-s*.7, -s, s*1.4, s*2, 6); g.fill(); g.stroke(); g.fillStyle = lit ? '#7dff9a' : '#ffb347'; rr(-10, -s*.5, 20, s, 5); g.fill(); g.stroke(); break;
    case 'ball': g.beginPath(); g.arc(0, 0, s*.8, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-s*.28, -s*.3, s*.2, 0, 7); g.fill(); if(o.id === 'lantern'){ g.fillStyle = lit ? '#fff2a0' : '#5a2a08'; g.beginPath(); g.moveTo(-14, -8); g.lineTo(-6, -8); g.lineTo(-10, -16); g.closePath(); g.fill(); g.beginPath(); g.moveTo(14, -8); g.lineTo(6, -8); g.lineTo(10, -16); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 2, 15, .15, Math.PI - .15); g.closePath(); g.fill(); g.fillStyle = '#4a8a3a'; g.fillRect(-4, -s*.8 - 9, 8, 11); } break;
    case 'pot': rr(-s, -s*.4, s*2, s*1.2, 8); g.fill(); g.stroke(); g.fillRect(-s - 10, -s*.2, 12, 7); g.fillRect(s - 2, -s*.2, 12, 7); g.strokeStyle = '#fff'; g.lineWidth = 3; if(!lit) for(var j = -1; j < 2; j++){ g.beginPath(); g.moveTo(j*14, -s*.5); g.quadraticCurveTo(j*14 + 8, -s*.9, j*14, -s*1.3); g.stroke(); } break;
    case 'leaves': for(var q = 0; q < 6; q++){ g.fillStyle = q % 2 ? c : '#c0392b'; g.beginPath(); g.ellipse(Math.cos(q)*s*.6, Math.sin(q*2)*s*.35, s*.5, s*.3, q, 0, 7); g.fill(); g.stroke(); } break;
    case 'flag': g.fillStyle = '#b0683a'; g.fillRect(-s, -s, 6, s*2); g.fillStyle = c; g.beginPath(); g.moveTo(-s + 6, -s); g.lineTo(s, -s*.6); g.lineTo(-s + 6, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-s*.25, -s*.52, 6, 0, 7); g.fill(); break;
    case 'book': rr(-s, -s*.7, s*2, s*1.4, 5); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-s + 8, -s*.7 + 6, s*2 - 16, s*1.4 - 12); g.strokeStyle = '#8a8478'; g.beginPath(); g.moveTo(0, -s*.6); g.lineTo(0, s*.6); g.stroke(); break;
  }
  g.restore();
}
function drawObj(o, part){   // part 1: the picture, part 2: its label (labels go on top of every picture)
  if(!vis(o)) return;
  var s = 30, x = o.x + (o.wig > 0 ? Math.sin(S.t*40)*3 : 0), y = o.y, isCur = !S.won && S.sc.steps[S.step] && S.sc.steps[S.step].o === o.id;
  var art = img['anim-' + S.sc.id], drag = S.drag && S.drag.o === o, ghost = o.p.ghost && !drag && !o.done;
  if(part !== 2){
  if(o.done && !ghost){ var gr = Math.max(o.bw, o.bh)*.55 + 24, gl = g.createRadialGradient(x, y, 6, x, y, gr); gl.addColorStop(0, 'rgba(255,200,90,.4)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, gr, 0, 7); g.fill(); }
  if(art && !ghost && !o.p.m){ g.fillStyle = 'rgba(20,10,34,' + (drag ? .14 : .26) + ')'; g.beginPath(); g.ellipse(x, y + o.bh/2 + (drag ? 14 : 0), Math.max(16, o.bw*.44), Math.max(5, Math.min(12, o.bw*.07)), 0, 0, 7); g.fill(); }   // soft shadow so it stands on the floor
  if(S.hintT > 0 && isCur){ g.strokeStyle = '#7dff9a'; g.lineWidth = 5; g.setLineDash([10, 8]); g.beginPath(); g.arc(x, y, Math.max(60, Math.min(110, Math.max(o.bw, o.bh)/2 + 12)) + Math.sin(S.t*6)*4, 0, 7); g.stroke(); g.setLineDash([]); }
  if(!ghost){
    if(art){ var cw = art.width/4; g.drawImage(art, o.fr*cw, o.row*cw, cw, cw, x - o.ox, y - o.oy + (drag ? -6 : 0), o.k, o.k*o.sy); }   // the square is placed so the resting picture's middle is on x, y: every frame keeps the same footing
    else shape(o, x, y, s);
  }
  }
  if(part === 1) return;
  // label and how to haunt it (dark backing keeps it readable over the painting)
  if(o.done && o.p.nolab) return;
  var lab = o.label, kind = o.done ? 'done' : o.kind, ic = img.icons ? 20 : 0; g.font = 'bold 14px ' + UI; var how = kind === 'done' ? (ic ? 'helped' : '\u2605 helped') : kind === 'tap' ? 'tap' : kind === 'hold' ? 'press and hold' : 'drag';
  var w = Math.max(g.measureText(lab).width + 18, 74, how.length*6.2 + ic + 22), ly = Math.min(436, y + (art ? o.bh/2 + 5 : 40)); x = Math.max(w/2 + 4, Math.min(W - w/2 - 4, x));
  g.fillStyle = 'rgba(28,14,44,.86)'; rr(x - w/2, ly, w, 38, 9); g.fill(); g.strokeStyle = 'rgba(255,179,71,.55)'; g.lineWidth = 1.5; g.stroke();
  txt(lab, x, ly + 12, 14, '#fff');
  g.font = 'bold 11px ' + UI; var hw = g.measureText(how).width;
  if(ic) cell('icons', kind === 'done' ? 3 : kind === 'tap' ? 0 : kind === 'hold' ? 1 : 2, 4, 1, x - hw/2 - 3, ly + 27, ic, ic);
  txt(how, x + (ic ? 9 : 0), ly + 28, 11, kind === 'done' ? '#ffd84a' : '#ffb347');
}
function drawRefill(){
  var x = REFILL.x, y = REFILL.y, lit = S.lit > 0 || S.energy === MAXE, candy = S.sc.finale;
  if(candy){ if(!cell('treats', 2, 2, 2, x, y, 100, 100)){ g.lineWidth = 3; g.strokeStyle = INK; var cc = ['#ff8a1e', '#b46bff', '#7dff9a', '#ffd84a', '#ff5a7a']; for(var q = 0; q < 5; q++){ g.fillStyle = cc[q]; g.beginPath(); g.arc(x - 24 + q*12, y - 10 - (q % 2)*8, 9, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#5a3f8a'; g.beginPath(); g.arc(x, y - 6, 40, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); } }
  else if(!cell('treats', lit ? 1 : 0, 2, 2, x, y, 100, 100)){
    if(lit){ var gl = g.createRadialGradient(x, y, 6, x, y, 70); gl.addColorStop(0, 'rgba(255,200,80,.6)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 70, 0, 7); g.fill(); }
    g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = '#ff8a1e'; g.beginPath(); g.ellipse(x, y, 38, 30, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y, 18, 30, 0, 0, 7); g.stroke();
    g.fillStyle = '#4a8a3a'; g.fillRect(x - 5, y - 40, 10, 13); g.fillStyle = lit ? '#fff2a0' : '#5a2a08';
    g.beginPath(); g.moveTo(x - 18, y - 6); g.lineTo(x - 6, y - 6); g.lineTo(x - 12, y - 17); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 18, y - 6); g.lineTo(x + 6, y - 6); g.lineTo(x + 12, y - 17); g.closePath(); g.fill();
    g.beginPath(); g.arc(x, y + 3, 17, .15, Math.PI - .15); g.closePath(); g.fill();
  }
  var ry = y + (img.treats ? 48 : 36); g.fillStyle = 'rgba(28,14,44,.86)'; rr(x - 58, ry, 116, 34, 9); g.fill(); txt(candy ? 'Candy bowl' : "Jack-o'-lantern", x, ry + 10, 13, '#fff'); txt('tap to fill up', x, ry + 25, 11, GOLD);
}
function drawDeco(){
  var sc = S.sc; if(sc.finale) return; var x = sc.dx, y = sc.dy, a = .5 + Math.sin(S.t*4)*.35;
  if(S.deco){ if(img.decor) decoIcon(S.n, x, y + Math.sin(S.t*2.5)*3, 1.25); return; }
  g.save(); g.translate(x, y); g.rotate(S.t); g.globalAlpha = a; g.fillStyle = '#e0c8ff'; g.shadowColor = '#3a1a5a'; g.shadowBlur = 6; for(var i = 0; i < 4; i++){ g.rotate(Math.PI/2); g.beginPath(); g.moveTo(0, -16); g.lineTo(4, -4); g.lineTo(0, 0); g.lineTo(-4, -4); g.closePath(); g.fill(); } g.restore();
}
function person(sc, x, y, k, happy, label){
  if(img['who-' + sc.id]){ g.fillStyle = 'rgba(20,10,34,.3)'; g.beginPath(); g.ellipse(x, y - 2, 46*k, 9*k, 0, 0, 7); g.fill(); }
  if(cell('who-' + sc.id, happy ? 1 : 0, 2, 1, x, y + (happy ? -Math.abs(Math.sin(S.t*6 + x))*5*k : 0), 260*k, 200*k, true)){ if(label) tag(sc.who, x, y + 4); return; }
  g.save(); g.translate(x, y); g.scale(k, k); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round';
  var bob = happy ? Math.abs(Math.sin(S.t*6))*-8 : 0; g.translate(0, bob);
  g.fillStyle = '#34406a'; g.fillRect(-16, -44, 13, 44); g.fillRect(3, -44, 13, 44);
  g.fillStyle = sc.shirt; rr(-24, -104, 48, 66, 14); g.fill(); g.stroke();
  g.lineWidth = 9; g.strokeStyle = sc.shirt; g.lineCap = 'round'; g.beginPath();
  if(happy){ g.moveTo(-22, -92); g.lineTo(-40, -128); g.moveTo(22, -92); g.lineTo(40, -128); } else { g.moveTo(-22, -92); g.lineTo(-30, -58); g.moveTo(22, -92); g.lineTo(30, -58); } g.stroke();
  g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = '#f4c8a0'; g.beginPath(); g.arc(0, -128, 25, 0, 7); g.fill(); g.stroke();
  g.fillStyle = sc.hair; g.beginPath(); g.arc(0, -133, 26, Math.PI*1.02, Math.PI*1.98); g.closePath(); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(-9, -128, 3, 0, 7); g.arc(9, -128, 3, 0, 7); g.fill();
  g.beginPath(); if(happy) g.arc(0, -121, 10, .15, Math.PI - .15); else if(S.step > 0 && S.cool <= 0) g.arc(0, -120, 7, .2, Math.PI - .2); else { g.moveTo(-7, -113); g.quadraticCurveTo(0, -118, 7, -113); } g.stroke();
  g.restore(); if(label) tag(sc.who, x, y + 4);
}
function tag(s, x, y){ g.font = 'bold 14px ' + UI; var w = g.measureText(s).width + 18; g.fillStyle = 'rgba(28,14,44,.82)'; rr(x - w/2, y, w, 22, 9); g.fill(); txt(s, x, y + 11, 14, '#fff'); }
function pet(kind, x, y){
  if(img.pets){
    if(kind === 'cat'){ var dn = S.objs[2].done;
      if(dn){ var cd = S.sc.petDown; cell('pets', 1, 2, 2, cd[0], cd[1] - Math.abs(Math.sin(S.t*5))*10, 120, 110, true); }
      else cell('pets', 0, 2, 2, x, y + 16, 118, 96, true);   // up on the painted bookshelf
    } else { var calm = S.won || S.step >= 2; g.fillStyle = 'rgba(20,10,34,.3)'; g.beginPath(); g.ellipse(x, y - 2, 70, 11, 0, 0, 7); g.fill(); cell('pets', calm ? 3 : 2, 2, 2, x + (calm ? 0 : Math.sin(S.t*9)*2), y, 190, 176, true); }
    return;
  }
  g.save(); g.translate(x, y); g.lineWidth = 3; g.strokeStyle = INK;
  if(kind === 'cat'){ var down = S.objs[2].done; if(!down){ g.fillStyle = '#6a4424'; g.fillRect(-60, 16, 130, 12); g.strokeRect(-60, 16, 130, 12); } g.translate(down ? -120 : 0, down ? 268 : 0); g.fillStyle = '#e8922a'; g.beginPath(); g.ellipse(0, 0, 26, 16, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(24, -12, 13, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(15, -22); g.lineTo(18, -34); g.lineTo(25, -24); g.moveTo(26, -24); g.lineTo(33, -34); g.lineTo(35, -20); g.fill(); g.stroke(); g.fillStyle = '#3d8a3a'; g.fillRect(14, -4, 18, 4); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(23, 2, 4, 0, 7); g.fill(); }
  else { g.fillStyle = '#9a6a3a'; rr(-50, -70, 100, 54, 22); g.fill(); g.stroke(); g.fillRect(-40, -20, 12, 40); g.fillRect(28, -20, 12, 40); g.beginPath(); g.ellipse(-58, -92, 18, 30, .5, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-64, -98, 3, 0, 7); g.fill(); g.fillStyle = '#4a2a12'; g.fillRect(-46, -112, 8, 40); }
  g.restore();
}
function drawTim(){
  var T = S.tim, x = T.x, y = T.y + Math.sin(S.t*2.4)*6, m = T.mode;
  var gl = g.createRadialGradient(x, y, 10, x, y, 86); gl.addColorStop(0, 'rgba(190,235,255,.5)'); gl.addColorStop(1, 'rgba(190,235,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 86, 0, 7); g.fill();
  var sheet = m === 'haunt' || m === 'oops' ? 'tim-haunt' : (m === 'happy' || m === 'giggle') && img['tim-laugh'] ? 'tim-laugh' : 'tim-float';
  var fr = m === 'haunt' ? T.pose : m === 'oops' ? 3 : m === 'giggle' ? (sheet === 'tim-laugh' && T.modeT < .6 ? 2 : 0) : m === 'happy' ? (sheet === 'tim-float' ? 3 : S.wonT < 1.5 ? 1 : S.sc.finale ? 2 : 3) : S.go ? 1 : S.t < 1.4 ? 2 : 0;
  if(S.go && m === 'idle' && img.fx){ g.save(); g.globalAlpha = .5; cell('fx', 2, 2, 2, x - T.face*52, y + 26, 54, 54, false, T.face > 0); g.restore(); }   // a little wisp trails behind him
  g.save(); g.globalAlpha = .93; var ok = cell(sheet, fr, 2, 2, x, y, 158, 158, false, T.face < 0); g.restore(); if(ok) return;
  g.save(); g.translate(x, y); g.scale(T.face, 1); g.globalAlpha = .82; g.lineWidth = 3; g.strokeStyle = 'rgba(70,110,150,.9)'; g.lineJoin = 'round';
  // wispy body
  g.fillStyle = '#e4f4ff'; g.beginPath(); g.moveTo(-24, -10); g.quadraticCurveTo(-30, 30, -10, 44); g.quadraticCurveTo(-2, 56, -16, 66); g.quadraticCurveTo(14, 60, 20, 36); g.quadraticCurveTo(30, 10, 24, -10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,150,60,.75)'; g.beginPath(); g.moveTo(-24, -10); g.lineTo(24, -10); g.lineTo(22, 4); g.lineTo(-22, 4); g.closePath(); g.fill();   // orange scarf
  // arms
  g.lineWidth = 8; g.lineCap = 'round'; g.strokeStyle = '#e4f4ff'; g.beginPath();
  if(m === 'haunt'){ var w = Math.sin(S.t*18)*5; g.moveTo(18, 0); g.lineTo(44, -12 + w); g.moveTo(14, 12); g.lineTo(42, 10 - w); }
  else if(m === 'happy'){ g.moveTo(18, 0); g.lineTo(36, -30); g.moveTo(-18, 0); g.lineTo(-36, -30); }
  else { g.moveTo(18, 2); g.lineTo(30, 20); g.moveTo(-18, 2); g.lineTo(-30, 20); } g.stroke();
  // head with a flat cap and a big smile
  g.lineWidth = 3; g.strokeStyle = 'rgba(70,110,150,.9)'; g.fillStyle = '#f2faff'; g.beginPath(); g.arc(0, -32, 24, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(120,150,180,.9)'; g.beginPath(); g.arc(0, -40, 24, Math.PI*1.05, Math.PI*1.95); g.closePath(); g.fill(); rr(6, -45, 28, 7, 3); g.fill();
  g.fillStyle = '#35506a'; g.beginPath(); g.arc(4, -32, 3, 0, 7); g.arc(15, -32, 3, 0, 7); g.fill();
  g.strokeStyle = '#35506a'; g.beginPath(); if(m === 'oops'){ g.arc(10, -20, 4, 0, 7); } else g.arc(9, -26, 10, .1, Math.PI - .3); g.stroke();
  g.restore();
}
function bubble(s, x, y, right){
  if(!s) return; var ls = lines(s, 270, 16), w = 0; ls.forEach(function(l){ w = Math.max(w, g.measureText(l).width); }); w += 28; var h = ls.length*21 + 20, bx = Math.max(10, Math.min(W - w - 10, x - w/2)), by = y - h;
  g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3; rr(bx, by, w, h, 14); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 10, by + h - 1); g.lineTo(x + 4, by + h + 16); g.lineTo(x + 12, by + h - 1); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillRect(x - 9, by + h - 4, 20, 5);
  ls.forEach(function(l, i){ txt(l, bx + 14, by + 21 + i*21, 16, INK, 'left'); });
}
function decoIcon(i, x, y, k){
  k = k || 1; if(cell('decor', i, 4, 4, x, y, 46*k, 46*k)) return;
  var c = ['#b46bff', '#ff8a1e', '#7dff9a', '#ffd84a'][i % 4]; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 2;
  if(i % 3 === 0){ g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-9, -14, 0, -2); g.quadraticCurveTo(9, -14, 18, 0); g.quadraticCurveTo(9, -2, 0, 8); g.quadraticCurveTo(-9, -2, -18, 0); g.fill(); g.stroke(); }
  else if(i % 3 === 1){ g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(-2, -18, 4, 7); }
  else { g.beginPath(); g.moveTo(0, -16); g.lineTo(14, 12); g.lineTo(-14, 12); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function draw(){
  if(!S){ g.fillStyle = '#140a22'; g.fillRect(0, 0, W, H); return; }
  var sc = S.sc, i, happy = S.won;
  bg(sc);
  if(sc.finale){
    // the porch fills with the decorations found during the day, and the whole family is there
    var pb = !!img['bg-porch'];
    for(i = 0; i < SCENES.length - 1; i++) if(SV.deco[i]){ if(pb) decoIcon(i, 172 + i*44, 196 + (i % 2)*14, 1); else decoIcon(i, 512 + i*30, 166 + (i % 2)*10, .62); }
    if(S.objs[1].done){ for(i = 0; i < 22; i++){ g.fillStyle = ['#ffd84a', '#ff8a1e', '#b46bff', '#7dff9a'][i % 4]; g.globalAlpha = .6 + Math.sin(S.t*5 + i)*.4; g.beginPath(); if(pb) g.arc(158 + i*30.5, 84 + Math.sin(i*.9)*5, 5, 0, 7); else g.arc(500 + i*21, 136 + Math.sin(i*.9)*8, 6, 0, 7); g.fill(); } g.globalAlpha = 1; }
    for(i = 0; i < 15; i++){ var p = SCENES[i]; person(p, 572 + (i % 8)*48 + (i >= 8 ? 25 : 0), i < 8 ? 436 : 472, p.kid ? .5 : .62, happy || S.step > 0 && (i + S.step) % 3 === 0, false); }
  } else {
    if(sc.pet) pet(sc.pet, sc.pet === 'cat' ? sc.petAt[0] : img.pets ? 662 : 690, sc.pet === 'cat' ? sc.petAt[1] : 446);
    person(sc, PX, PY, sc.kid ? .82 : 1, happy, true);
  }
  drawDeco(); drawRefill();
  var order = S.objs.slice().sort(function(a, b){ return (a.done && a.p.top ? 1e4 : 0) + a.y + a.bh/2 - ((b.done && b.p.top ? 1e4 : 0) + b.y + b.bh/2); });
  order.forEach(function(o){ if(!S.drag || S.drag.o !== o) drawObj(o, 1); });
  // where a dragged thing goes (over the pictures, so a big thing cannot hide it)
  if(S.drag || (S.hintT > 0 && sc.steps[S.step] && sc.steps[S.step].to)){
    var to = S.drag ? stepFor(S.drag.o) : sc.steps[S.step].to;
    if(to){ var rs = 128 + Math.sin(S.t*6)*8; if(!cell('fx', 3, 2, 2, to[0], to[1], rs, rs)){ g.strokeStyle = '#ffd84a'; g.lineWidth = 5; g.setLineDash([12, 9]); g.beginPath(); g.arc(to[0], to[1], 50 + Math.sin(S.t*6)*4, 0, 7); g.stroke(); g.setLineDash([]); }
      g.fillStyle = 'rgba(28,14,44,.8)'; rr(to[0] - 38, to[1] - 11, 76, 22, 9); g.fill(); txt('drop here', to[0], to[1], 13, '#fff'); }
  }
  S.objs.forEach(function(o){ if(!S.drag || S.drag.o !== o) drawObj(o, 2); });
  if(S.drag) drawObj(S.drag.o);
  if(S.hold){ var o = S.hold.o; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 8; g.beginPath(); g.arc(o.x, o.y, 60, 0, 7); g.stroke(); g.strokeStyle = '#7dff9a'; g.beginPath(); g.arc(o.x, o.y, 60, -Math.PI/2, -Math.PI/2 + 6.283*Math.min(1, S.hold.t/HOLD)); g.stroke(); }
  drawTim();
  S.pics.forEach(function(f){ var q = 1 - f.life/f.max; g.save(); g.globalAlpha = Math.min(1, (1 - q)*2.2); cell('fx', f.i, 2, 2, f.x, f.y, f.size*(.55 + q*.6), f.size*(.55 + q*.6)); g.restore(); });
  S.fx.forEach(function(f){ g.globalAlpha = Math.max(0, f.life/f.max); g.fillStyle = f.col; if(f.leaf){ g.save(); g.translate(f.x, f.y); g.rotate(f.life*5); g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, 7); g.fill(); g.restore(); } else { g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); } }); g.globalAlpha = 1;
  if(sc.finale) bubble(S.bubble, 740, 286); else bubble(S.bubble, PX - 20, PY - (img['who-' + sc.id] ? (sc.kid ? 184 : 220) : sc.kid ? 150 : 178));
  // top bar
  g.fillStyle = 'rgba(28,14,44,.88)'; g.fillRect(0, 0, W, 56);
  g.fillStyle = '#5a3f8a'; rr(BTN.menu.x, BTN.menu.y, BTN.menu.w, BTN.menu.h, 12); g.fill(); txt('Menu', BTN.menu.x + BTN.menu.w/2, 29, 16);
  g.fillStyle = '#e8791e'; rr(BTN.hint.x, BTN.hint.y, BTN.hint.w, BTN.hint.h, 12); g.fill(); txt('Hint', BTN.hint.x + BTN.hint.w/2, 29, 16);
  txt(sc.time + ' \u00b7 ' + sc.title, 112, 20, 17, GOLD, 'left'); txt(sc.place, 112, 41, 13, '#e6d8f2', 'left');
  txt('Spirit', 470, 16, 12, '#e6d8f2', 'left'); for(i = 0; i < MAXE; i++){ g.save(); g.globalAlpha = i < S.energy ? 1 : .22; var cd = cell('treats', 3, 2, 2, 482 + i*27, 37, 27, 27); g.restore(); if(!cd){ g.fillStyle = i < S.energy ? '#9fe8ff' : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(480 + i*26, 38, 10, 0, 7); g.fill(); } }
  txt(sc.finale ? 'Spooky is welcome tonight!' : 'Spooky meter', 600, 16, 12, '#e6d8f2', 'left');
  if(!sc.finale){ g.fillStyle = 'rgba(255,255,255,.18)'; rr(600, 28, 230, 18, 9); g.fill(); var sp = Math.min(1, S.spook); if(sp > .01){ g.fillStyle = sp < .5 ? '#7dff9a' : sp < .8 ? '#ffd84a' : '#ff8a1e'; rr(600, 28, Math.max(18, 230*sp), 18, 9); g.fill(); } txt('too spooky', 826, 37, 10, '#fff', 'right'); }
  else { for(i = 0; i < 8; i++){ g.fillStyle = i % 2 ? '#ff8a1e' : '#b46bff'; g.beginPath(); g.arc(612 + i*28, 38, 8, 0, 7); g.fill(); } }
  // Tim's idea
  g.fillStyle = 'rgba(28,14,44,.92)'; rr(8, 476, W - 16, 76, 16); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
  if(!img['tim-faces']){ g.fillStyle = '#35506a'; g.beginPath(); g.arc(50, 514, 30, 0, 7); g.fill(); }
  if(!cell('tim-faces', S.won ? 3 : S.cool > 0 ? 2 : S.tim.mode === 'haunt' || S.tim.mode === 'giggle' ? 0 : 1, 2, 2, 50, 514, 70, 70)){ g.fillStyle = '#f2faff'; g.beginPath(); g.arc(50, 516, 20, 0, 7); g.fill(); g.fillStyle = '#8aa0b8'; g.beginPath(); g.arc(50, 510, 20, Math.PI*1.05, Math.PI*1.95); g.closePath(); g.fill(); g.fillStyle = '#35506a'; g.beginPath(); g.arc(43, 516, 2.5, 0, 7); g.arc(57, 516, 2.5, 0, 7); g.fill(); g.strokeStyle = '#35506a'; g.lineWidth = 2.5; g.beginPath(); g.arc(50, 521, 8, .15, Math.PI - .15); g.stroke(); }
  var ls = lines(S.msg || '', W - 130, 17), y0 = 514 - (Math.min(3, ls.length) - 1)*10.5; for(i = 0; i < Math.min(3, ls.length); i++) txt(ls[i], 96, y0 + i*21, 17, '#fff', 'left');
}

// ---------- loop ----------
var last = 0;
function tick(dt){ var n = Math.ceil(dt*45 - 1e-9) || 1, s = dt/n; while(n-- > 0 && running) update(s); }   // equal-sized steps
function frame(ts){
  requestAnimationFrame(frame);
  if(S && running && !manual){ var dt = last ? Math.min(.05, (ts - last)/1000) : 0; last = ts; if(dt > 0) tick(dt); } else last = 0;
  draw();
}
requestAnimationFrame(frame);
menu();

// ---------- test hook ----------
var hook = {};
window.__tim = {
  scenes:SCENES.length, start:function(n){ start(n); }, manual:function(b){ manual = b !== false; }, menu:menu, story:story,
  step:function(dt){ var n = Math.round(dt*60) || 1; while(n-- > 0 && S && running) update(1/60); }, draw:draw,
  down:function(x, y){ down({x:x, y:y}); }, move:function(x, y){ move({x:x, y:y}); }, up:function(x, y){ up({x:x, y:y}); },
  save:function(){ return SV; }, result:function(){ return hook.result; }, refill:REFILL, end:function(){ showEnd(S.n, stars()); },
  solve:function(){ var st = S.sc.steps[S.step]; if(!st || S.won) return false; if(S.energy <= 0) S.energy = MAXE; return act(obj(st.o)); },
  state:function(){
    var st = S.sc.steps[S.step];
    return {running:running, n:S.n, id:S.sc.id, step:S.step, steps:S.sc.steps.length, energy:S.energy, spook:S.spook, wrong:S.wrong, gentle:S.gentle, won:S.won, cool:S.cool, deco:S.deco, msg:S.msg, bubble:S.bubble,
      next:st ? {o:st.o, to:st.to} : null, decoAt:[S.sc.dx, S.sc.dy], tim:{x:S.tim.x, y:S.tim.y},
      objs:S.objs.map(function(o){ return {id:o.id, x:o.x, y:o.y, w:o.bw, h:o.bh, kind:o.kind, done:o.done, decoy:!!o.oops, hidden:!vis(o), fr:o.fr}; })};
  }
};
})();
