const fs=require('fs');const r=f=>fs.readFileSync(f,'utf8');
let o=r('src/page.html');
const libs=(r('node_modules/peerjs/dist/peerjs.min.js')+'\n;'+r('node_modules/qrcode-generator/qrcode.js')).replace(/\/\/# sourceMappingURL.*/g,'');
o=o.replace('/*LIBS*/',()=>libs).replace('/*CONTENT*/',()=>r('src/content.js')).replace('/*MAIN*/',()=>r('src/main.js'));
const f=(p,n,w)=>`@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}) format("woff2")}`;
o=o.replace('/*FONTS*/',()=>f('node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff2','Titan One','400')+'\n'+f('node_modules/@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2','Gabarito','400 900'));
fs.writeFileSync('index.html',o);console.log('Built index.html, '+Math.round(o.length/1024)+' KB');
