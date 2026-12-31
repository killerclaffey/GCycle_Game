// Trailville's trails stay quiet: at most two other riders, spaced out, on mountain bikes. Its paved roads get a few more. node test/quiet.mjs [picture]
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.stack.slice(0,700));});
await p.addInitScript(()=>localStorage.setItem('rainshadow.settings',JSON.stringify({world:'trail'})));
await p.goto(`file://${process.cwd()}/dist/Cycletropolis.html?q=low`);await p.waitForFunction('window.RS?.home',null,{timeout:90000});
const r=await p.evaluate(async()=>{RS.hold(true);RS.setDemo(true);const M=RS.M,out=[];for(const id of['t-the-full-suspension-of-disbelief','t-gravity-of-the-situation','t-coffee-first','t-the-big-ring']){if(id==='roam'){RS.go('roam');RS.startRide();}else{RS.pick(id);RS.startRide();}
  const T=e=>e.hw&&!/paved|brick/.test(e.surf);let road=0,rn=0,rmax=0,max=0,near=1e9,met=0,pop=0,seen=0,kinds=new Set(),was=new Map(),n=0;const o={};for(let i=0;i<7000;i++){RS.tickOnly(.1);const L=RS.bots.filter(b=>!b.off);const all=L.filter(b=>b.vis),V=all.filter(b=>T(b.p.edge));max=Math.max(max,V.length);if(!T(RS.me.p.edge)){rn++;road+=all.length;rmax=Math.max(rmax,all.length);}if(V.length)seen++;n++;
   for(const q of V){if(!q.sp&&T(q.p.edge))kinds.add(q.r.look.fid);if(Math.abs(q.gap)<3&&was.get(q)>=3)met++;was.set(q,Math.abs(q.gap));}
   if(V.length>1&&!V[0].sp)near=Math.min(near,Math.abs(V[0].gap-V[1].gap));}
  out.push({id,km:+(RS.ride.dist/1000).toFixed(1),max,closest:Math.round(near),shareWithCompany:+(seen/n).toFixed(2),met,pavedAverage:rn?+(road/rn).toFixed(1):null,pavedMost:rmax,kinds:[...kinds]});RS.endRide();}
 await RS.travel('hub');RS.startRide();for(let i=0;i<100;i++)RS.tickOnly(.1);out.push({hub:RS.bots.filter(b=>b.vis).length,bikes:[...new Set(RS.bots.filter(b=>!b.sp).map(b=>b.r.look.fid))]});return out;});
for(const q of r){console.log(JSON.stringify(q));if(q.max>2||q.closest<30||q.pavedMost>7||q.pavedAverage!==null&&q.id&&q.pavedAverage<1.5)bad++;}if(!(r.at(-1).hub>2))bad++;console.log(bad?'quiet: wrong':'quiet ok');await b.close();process.exit(bad?1:0);
