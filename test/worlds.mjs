// rides out of one world and into the other, then back: node test/worlds.mjs
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:640,height:360}});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.stack.slice(0,900));});p.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels/.test(m.text())&&console.log(m.type(),m.text().slice(0,300)));
await p.goto(`file://${process.cwd()}/dist/Cycletropolis.html?q=low`);await p.waitForFunction('window.RS',null,{timeout:90000});
const r=await p.evaluate(async()=>{RS.hold(true);const o=[],M=RS.M,mem=()=>`${RS.renderer.info.memory.geometries} geometries ${RS.renderer.info.memory.textures} textures`;RS.setDemo(true);RS.startRide();
 for(const to of['cloud','trail','hub','trail','cloud','hub']){const from=M.W,e=M.EDGES.find(e=>e.portal===to);RS.pickAt?.name;const k=RS.ride;RS.setPath(new RS.Path([[e.id,1]],false),2);RS.PH.v=9;let n=0;while(M.W===from&&!RS.loading&&n++<400)RS.tickOnly(.1);const t=performance.now();while(RS.loading)await new Promise(r=>setTimeout(r,100));for(let i=0;i<200;i++)RS.tickOnly(.1);RS.frame(performance.now());
  o.push(`${from} > ${M.W} in ${Math.round(performance.now()-t)} ms, on ${RS.me.p.edge.name} at ${Math.round(RS.me.s)} m, ${RS.PH.v.toFixed(1)} m/s, same ride ${RS.ride===k}, y ${RS.me.p.y.toFixed(1)} ground ${RS.world.h(RS.me.p.x,RS.me.p.z).toFixed(1)}, ${mem()}`);if(M.W!==to)throw Error('did not arrive');}
 RS.endRide();
 // the menu map and every panel follow the world
 for(const k of['cloud','hub']){await RS.travel(k);for(const t of['ride','roam','cave','cafe','rider','log','set']){RS.go(t);RS.frame(performance.now());if(!document.querySelector('#menu .mh'))throw Error(k+' has no panel '+t);}RS.goHome();RS.frame(performance.now());const s=RS.home.scene;if(s.w!==k||s.w!==M.W)throw Error('the menu shows '+s.w);
  o.push(`menu map ${k}, ${document.querySelectorAll('#home .pl').length} places, picker ${[...document.querySelectorAll('.worlds button')].map(b=>b.textContent).join(' / ')||'hidden'}, ${mem()}`);}
 return o.join('\n');});console.log(r);await b.close();process.exit(bad?1:0);
