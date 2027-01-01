// Clicks through the whole game in a real browser: menus, every ride mode, segments, junctions and ways out
import {own} from './own.mjs';
import {chromium} from 'playwright-core';import assert from 'node:assert';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1440,height:900}});await own(p);let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.stack.slice(0,500));});p.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels/.test(m.text())&&console.log(m.type(),m.text().slice(0,300)));
await p.goto(`file://${process.cwd()}/dist/Cycletropolis.html?q=low`);await p.waitForFunction('window.RS',null,{timeout:60000});await p.evaluate(()=>RS.hold(true));
const shot=async n=>{await p.evaluate(()=>{for(let i=0;i<30;i++)RS.home.tick(.1);for(let i=0;i<3;i++)RS.tickOnly(.05);RS.frame(performance.now());});await p.screenshot({path:`shots/ui-${n}.png`});};
await shot('ride');for(const t of['home','ride','roam','cave','rider','cafe','log','set']){await p.evaluate(t=>t==='home'?RS.goHome():RS.go(t),t);await shot(t);}
await p.evaluate(()=>{RS.go('cafe');document.querySelector('[data-shop=petal]').click();document.querySelector('[data-cafe=petal]').click();});await shot('cafestart');
await p.evaluate(()=>{document.querySelector('[data-do=demo]').click();});const run=s=>p.evaluate(s=>{for(let i=0;i<s*10;i++)RS.tickOnly(.1);},s);await run(40);await shot('free');
await p.keyboard.press('w');await run(1);await p.keyboard.press('g');await p.keyboard.press('g');await run(30);await shot('panels');
await p.keyboard.press('b');await shot('bail');await p.evaluate(()=>document.querySelector('.way').click());await run(5);await shot('bailed');
await p.evaluate(()=>{RS.ride.t=0;RS.endRide();RS.pickAt('front-street-crit',['h6',1],100);RS.setDemo(true);RS.startRide();});
console.log(errs,'page errors');await b.close();
