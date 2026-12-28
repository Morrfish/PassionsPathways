/* Arcade phone controller, end to end: a game tab and a phone tab talk through MackPad's test mode (?padlocal=1).
   Needs a web server at the repo root on port 8765, then:  node arcade/tests/phone-e2e.js starpipe/
   Opens the Phone panel, joins from the controller page, taps A twice on the phone and prints what the bridge did.
   Screenshots go to the folder in OUT (default: the system temp folder). */
const OUT=(process.env.OUT||require('os').tmpdir())+'/';
const {chromium}=require('playwright');
(async()=>{const game=process.argv[2]||'starpipe/';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({hasTouch:true});const g=await ctx.newPage({viewport:{width:1280,height:720}});const errs=[];g.on('pageerror',e=>errs.push('game:'+e.message));
await g.goto('http://localhost:8765/'+game+'?padlocal=1');await g.waitForTimeout(2500);
await g.click('#arcadePhone');await g.waitForTimeout(1500);
const code=await g.evaluate(()=>MackPad.code());const qrUrl=await g.evaluate(()=>{const h=document.getElementById('mackpad-host');return h.shadowRoot.querySelector('.url').textContent});
console.log('code',code,'url shown',qrUrl);await g.screenshot({path:OUT+'panel.png'});
const ph=await ctx.newPage({viewport:{width:844,height:390}});ph.on('pageerror',e=>errs.push('phone:'+e.message));
await ph.goto('http://localhost:8765/mack-family-galaxy/pad/?c='+code+'&padlocal=1&dev=2&nofs&b=arcade');await ph.waitForTimeout(1500);
console.log('phone title',await ph.title(),'|',await ph.textContent('#join h1'));
await ph.fill('#name','Tester');await ph.click('#go');await ph.waitForTimeout(2500);
await g.keyboard.press('Escape');await g.waitForTimeout(800);
console.log('count',await g.evaluate(()=>MackPad.count()),'phone state',JSON.stringify(await ph.evaluate(()=>MackPadPhone.state())).slice(0,200));
await ph.screenshot({path:OUT+'phone1.png'});
// tap A on the phone
const a=await ph.$('.round.a');const r=await a.boundingBox();
await ph.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await g.waitForTimeout(1500);
console.log('after A',JSON.stringify(await g.evaluate(()=>__arcadePhoneState())));
await ph.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await g.waitForTimeout(2500);
console.log('after A2',JSON.stringify(await g.evaluate(()=>__arcadePhoneState())));
await ph.waitForTimeout(800);console.log('phone view',JSON.stringify(await ph.evaluate(()=>MackPadPhone.state().view)));
await ph.screenshot({path:OUT+'phone2.png'});await g.screenshot({path:OUT+'game2.png'});
console.log(errs.slice(0,5));await b.close()})();
