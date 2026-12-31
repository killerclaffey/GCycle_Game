// How many riders and walkers are near you in the city, the towns and the country, in each world. node test/crowd.mjs
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:640,height:360}});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.stack.slice(0,700));});
await p.goto(`file://${process.cwd()}/dist/Cycletropolis.html?q=medium`);await p.waitForFunction('window.RS?.home',null,{timeout:90000});
const PLACE=['city','town','edge of town','country','boonies'];
for(const w of['hub','cloud']){const r=await p.evaluate(async w=>{RS.hold(true);if(RS.M.W!==w)await RS.travel(w);RS.setDemo(true);const N=[0,1,2,3,4].map(()=>({n:0,r:0,w:0,c:0,rm:0}));let pops=0;
  for(const id of RS.M.ROUTES.filter(r=>r.km>12).filter((r,i,a)=>i%Math.ceil(a.length/4)===0).map(r=>r.id).concat(RS.M.ROUTES[0].id)){RS.pick(id);RS.startRide();const L=RS.path.total;for(let k=0;k<5;k++){RS.me.s=L*k/5+40;RS.placeBots();const was=new Map();for(let i=0;i<700;i++){RS.tickOnly(.1);if(i<250)continue;const q=N[RS.crowd(RS.me.p.x,RS.me.p.z)],V=RS.bots.filter(b=>b.vis&&!b.sp).length;for(const b of RS.bots){if(b.sp)continue;if(was.get(b)&&!b.vis&&b.gap>1e5&&was.get(b)<120&&was.get(b)>0)pops++;was.set(b,b.vis?b.gap:0);}q.n++;q.r+=V;q.rm=Math.max(q.rm,V);q.w+=RS.life.peds.filter(p=>p.on).length;q.c+=RS.life.cars.filter(c=>c.s>=0).length;}}RS.endRide();}
  return{N:N.map(q=>q.n?{riders:+(q.r/q.n).toFixed(1),most:q.rm,walkers:+(q.w/q.n).toFixed(1),cars:+(q.c/q.n).toFixed(1),ticks:q.n}:null),pops};},w);
 console.log(w,'vanished in view',r.pops);r.N.forEach((q,i)=>console.log(' ',PLACE[i].padEnd(13),JSON.stringify(q)));const [c,,,k,o]=r.N;if(c&&k&&!(c.riders>k.riders&&c.walkers>k.walkers)||o&&o.riders>2.5)bad++;}
console.log(bad?'crowd: wrong':'crowd ok');await b.close();process.exit(bad?1:0);
