/* Arcade phone controller: drive arcade/phone.js with a pretend phone, no second tab needed.
   Needs a web server at the repo root on port 8765, then:
     node arcade/tests/phone-bridge.js starpipe/ '[["b",0],["wait",1500],["state"],["ax",1,0,300],["state"]]'
   Optional PRE='js' runs in the page first (and PREW=ms waits after it). Screenshots go to OUT (default: temp folder). */
// steps:   steps: [["wait",ms],["b",idx,ms],["ax",x,y,ms],["rs",x,y,ms],["shot",name],["state"],["eval",js]]
const {chromium}=require('playwright');
(async()=>{const [,,url,stepsJ,w,h]=process.argv;const steps=JSON.parse(stepsJ);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+(w||1280),height:+(h||720)}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/'+url);await p.waitForTimeout(3000);if(process.env.PRE)await p.evaluate(process.env.PRE).catch(e=>console.log('pre',e.message));await p.waitForTimeout(+(process.env.PREW||0));
await p.evaluate(()=>{const mk=()=>{const bt=[];for(let i=0;i<17;i++)bt.push({pressed:false,value:0});return{connected:true,buttons:bt,axes:[0,0,0,0],mackpad:true,player:1}};window.__fp=mk();const M=window.MackPad;M.pads=()=>[window.__fp];M.count=()=>1;});
const dir=(process.env.OUT||require('os').tmpdir())+'/';
for(const s of steps){const [k,...a]=s;try{
 if(k==='wait')await p.waitForTimeout(a[0]);
 else if(k==='b'){await p.evaluate(i=>{__fp.buttons[i].pressed=true;__fp.buttons[i].value=1},a[0]);await p.waitForTimeout(a[1]||120);await p.evaluate(i=>{__fp.buttons[i].pressed=false;__fp.buttons[i].value=0},a[0]);await p.waitForTimeout(250);}
 else if(k==='hold'){await p.evaluate(([i,v])=>{__fp.buttons[i].pressed=v;__fp.buttons[i].value=v?1:0},a);}
 else if(k==='ax'){await p.evaluate(([x,y])=>{__fp.axes[0]=x;__fp.axes[1]=y},a);await p.waitForTimeout(a[2]||150);if(!a[3])await p.evaluate(()=>{__fp.axes[0]=0;__fp.axes[1]=0});await p.waitForTimeout(200);}
 else if(k==='rs'){await p.evaluate(([x,y])=>{__fp.axes[2]=x;__fp.axes[3]=y},a);await p.waitForTimeout(a[2]||300);await p.evaluate(()=>{__fp.axes[2]=0;__fp.axes[3]=0});await p.waitForTimeout(150);}
 else if(k==='shot')await p.screenshot({path:dir+a[0]+'.png'});
 else if(k==='state')console.log(JSON.stringify(await p.evaluate(()=>__arcadePhoneState()))+' url='+p.url().replace('http://localhost:8765/',''));
 else if(k==='eval')console.log('eval',JSON.stringify(await p.evaluate(a[0])));
}catch(e){console.log('step fail',k,e.message.slice(0,120));}}
console.log('errors',errs.slice(0,4));await b.close()})();
