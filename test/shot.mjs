import {chromium} from 'playwright-core';import fs from 'node:fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels/.test(m.text())&&console.log(m.type(),m.text().slice(0,600)));p.on('pageerror',e=>console.log('PAGEERR',e.stack.slice(0,600)));
fs.mkdirSync('shots',{recursive:true});const t=Date.now();await p.goto(`file://${process.cwd()}/dist/Cycletropolis.html?q=`+(process.argv[2]||'medium'));await p.waitForFunction('window.RS',null,{timeout:240000});console.log('boot',Date.now()-t);
await p.evaluate(()=>{RS.hold(true);});
const shots=JSON.parse(process.argv[3]||'[["menu"]]');
for(const [name,route,frac,cam,time] of shots){ if(name==='face'){await p.evaluate(()=>{RS.go('rider');RS.face=1;for(let i=0;i<2;i++)RS.frame(performance.now());});setTimeout(()=>p.evaluate(()=>RS.face=0),1500);}else if(name==='rider'){await p.evaluate(()=>{RS.go('rider');for(let i=0;i<3;i++)RS.frame(performance.now());});}else if(!route){await p.evaluate(()=>{for(let i=0;i<3;i++)RS.frame(performance.now());});}
 else await p.evaluate(([route,frac,cam,time])=>{if(RS.ride){RS.ride.t=0;RS.endRide();}RS.go('ride');if(time)RS.env.set(time);document.querySelector(`[data-r=${route}]`).click();RS.setDemo(true);RS.startRide();RS.me.s=RS.path.total*frac;RS.ride.lapS=0;RS.bots.forEach((b,i)=>{b.s=RS.me.s+(i-4)*11;});RS.setCam(cam||0);RS.PH.v=8;RS.snap();let t=performance.now();for(let i=0;i<14;i++){RS.tickOnly?RS.tickOnly(.1):RS.frame(t+=90);}RS.frame(t+90);},[route,frac,cam,time]);
 if(route)await p.evaluate(()=>{document.querySelector('#ban').style.display='none';});
 if(process.env.PERF)console.log(name,await p.evaluate(()=>{const R=RS.renderer;R.info.autoReset=false;R.info.reset();RS.frame(performance.now());const r={...R.info.render};R.info.autoReset=true;const t=performance.now();for(let i=0;i<120;i++)RS.tickOnly(.016);return JSON.stringify({calls:r.calls,tris:r.triangles,cpuMsPerFrame:+((performance.now()-t)/120).toFixed(2)});}));
 await p.waitForTimeout(150);await p.screenshot({path:`shots/${name}.png`,timeout:120000});await p.evaluate(()=>{RS.face=0;});0;}
await b.close();
