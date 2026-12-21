// Two-player internet-play test without the internet: both players use the ?fakenet stand-in (two tabs of one browser
// talking over a BroadcastChannel), which exercises everything except the real PeerJS connection itself.
// Makes a game, joins by code, plays moves both ways, fights a live duel and checks both boards agree. Prints JSON.
// Usage: node tools/tests/online.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{
  const html=fs.readFileSync(path.resolve(__dirname,'../../index.html'));
  const srv=http.createServer((q,r)=>{if(q.url.split('?')[0]!=='/'){r.writeHead(404);r.end('not found');return;}   // like the website: only the game page exists
    r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(html);}).listen(0);
  const url=`http://127.0.0.1:${srv.address().port}/?fakenet`;
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  const ctx=await b.newContext({viewport:{width:720,height:450}});
  const out={},errs=[];
  const mk=async tag=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(tag+' PAGEERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push(tag+' ERR '+m.text())});p.on('dialog',d=>d.accept());
    await p.goto(url);await p.waitForFunction(()=>ASSET.ready,null,{timeout:120000});await p.click('[data-opt=gfx] [data-v=lo]');return p;};
  try{
    const A=await mk('maker'),B=await mk('joiner');
    out.libraryLoaded=await A.evaluate(()=>typeof Peer==='function');
    await A.click('#bNet');await A.waitForSelector('#bNetCreate',{state:'visible'});
    out.defaultsToInternet=await A.evaluate(()=>NET.mode==='p2p'&&document.querySelector('#netMode .on').dataset.nm==='p2p');
    await A.screenshot({path:'online-lobby.png'});
    await B.click('#bNet');await B.waitForSelector('#bNetCreate',{state:'visible'});
    await B.fill('#netCode','ZZZZZ');await B.click('#bNetJoin');await B.waitForFunction(()=>/No game found/.test(document.getElementById('netMsg').textContent),null,{timeout:15000});
    out.wrongCodeMessage=await B.evaluate(()=>document.getElementById('netMsg').textContent);
    await A.click('#bNetCreate');await A.waitForSelector('#netCodeBig');
    const code=await A.evaluate(()=>document.getElementById('netCodeBig').textContent);out.code=code;
    await A.screenshot({path:'online-code.png'});
    await B.fill('#netCode',code.toLowerCase());await B.click('#bNetJoin');
    await A.waitForFunction(()=>G.net&&G.mode==='board',null,{timeout:60000});await B.waitForFunction(()=>G.net&&G.mode==='board',null,{timeout:60000});
    out.sides={maker:await A.evaluate(()=>G.human),joiner:await B.evaluate(()=>G.human)};
    const move=(p,f,t)=>p.evaluate(([f,t])=>{const C=window.__checkfire;const m=C.legalMoves(G.st).find(m=>m.from===f&&m.to===t);if(!m)throw new Error('no move '+f+'-'+t);C.performMove(m);},[f,t]);
    const turn=(p,c)=>p.waitForFunction(c=>G.st.turn===c&&!G.busy&&G.mode==='board',c,{timeout:240000});
    const board=p=>p.evaluate(()=>G.st.turn+':'+G.st.b.map(x=>x?(x.c==='w'?x.t.toUpperCase():x.t)+Math.round(x.hp):'.').join(''));
    await turn(A,'w');await move(A,6,21);await turn(B,'b');await move(B,52,36);await turn(A,'w');
    out.boardsMatchAfterTwoMoves=(await board(A))===(await board(B));
    await move(A,21,36);
    await A.waitForFunction(()=>D.active&&G.mode==='duel',null,{timeout:120000});await B.waitForFunction(()=>D.active&&G.mode==='duel',null,{timeout:120000});
    for(const p of [A,B])await p.evaluate(()=>{window.requestLock=()=>{fallbackLook=true;};});
    await A.evaluate(()=>{PROF.room='gym';setupWorld();});
    await B.bringToFront();await B.click('#bFight');await A.bringToFront();await A.click('#bFight');
    const both=async(fn,arg)=>{for(let i=0;i<400;i++){await A.bringToFront();await A.waitForTimeout(350);await B.bringToFront();await B.waitForTimeout(350);if(await A.evaluate(fn,arg)&&await B.evaluate(fn,arg))return true;}return false;};
    out.bothFighting=await both(()=>D.fighting);
    out.sameRoom={maker:await A.evaluate(()=>D.room),joiner:await B.evaluate(()=>D.room)};
    await both(()=>!(D.safe>0));
    await B.evaluate(()=>{D.player.pos.set(6,0,4);D.player.max=D.player.hp=100;});await A.evaluate(()=>{D.player.pos.set(6,0,14);});
    await both(()=>Math.abs(D.bot.pos.x-6)<1);
    const aimFire=p=>p.evaluate(()=>{const P=D.player,B=D.bot;B.model.position.copy(B.pos);B.model.updateMatrixWorld(true);const dx=B.pos.x-P.pos.x,dz=B.pos.z-P.pos.z,dy=(B.pos.y+1)-(P.pos.y+P.eye);P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.fireCd=0;P.ammo=P.w.mag;return playerFire();});
    await A.bringToFront();await aimFire(A);await B.bringToFront();await B.waitForTimeout(600);
    out.hit={joinerHealthAfterOneShot:await B.evaluate(()=>+D.player.hp.toFixed(1))};
    for(let i=0;i<30;i++){if(await A.evaluate(()=>D.over))break;await A.bringToFront();await aimFire(A);await A.waitForTimeout(250);await B.bringToFront();await B.waitForTimeout(250);}
    out.duelOverOnBoth=await both(()=>G.mode==='board'&&!D.active);
    await turn(B,'b');
    out.afterDuel={boardsMatch:(await board(A))===(await board(B)),captured:await A.evaluate(()=>G.st.b.filter(Boolean).length)===31,makerResult:await A.evaluate(()=>D.result),joinerResult:await B.evaluate(()=>D.result)};
    await B.bringToFront();await move(B,57,42);await turn(A,'w');out.boardsMatchAfterReply=(await board(A))===(await board(B));
    await B.close();await A.bringToFront();await A.waitForTimeout(1500);
    out.afterJoinerLeft={stillPlaying:await A.evaluate(()=>G.mode==='board'&&!G.over),computerTookOver:await A.evaluate(()=>!G.net)};
  }catch(e){out.failed=String(e&&e.stack||e).slice(0,600);}
  out.errors=errs;console.log(JSON.stringify(out,null,1));await b.close();srv.close();
})();
