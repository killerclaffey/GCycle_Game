import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url=process.env.GAME_URL||'http://127.0.0.1:4110/cyclissimo/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',
 args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const errors=[];
 async function rider(){
  const p=await browser.newPage();
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.goto(url+'?q=low&still');
  await p.waitForFunction(()=>window.GC,null,{timeout:90000});
  await p.evaluate(()=>{
   GC.hold(true);GC.purse.bikes.push('spectre');GC.pick('front-street-crit','day');GC.go('set');
   document.querySelector('[data-o=online]').click();
  });
  return p;
 }
 const a=await rider(),b=await rider();
 const click=(p,k)=>p.evaluate(key=>document.querySelector('[data-on='+key+']').click(),k);
 await click(a,'make');
 await a.waitForSelector('[data-on=ride]',{state:'attached',timeout:10000});
 const code=await a.locator('#menu .svf b').textContent();
 await b.evaluate(code=>{const e=document.querySelector('[data-of=code]');e.value=code;e.dispatchEvent(new Event('input',{bubbles:true}));},code);
 await click(b,'join');
 await b.waitForSelector('[data-on=ride]',{state:'attached',timeout:10000});
 for(const p of [a,b])await click(p,'ride');
 for(let i=0;i<4;i++){
  for(const p of [a,b])await p.evaluate(()=>{for(let j=0;j<12;j++)GC.tickOnly(.1);});
  await new Promise(r=>setTimeout(r,350));
 }
 for(const p of [a,b])assert.equal(await p.evaluate(()=>GC.bots.filter(b=>b.sp==='peer'&&!b.off).length),1);
 await b.close();
 await a.waitForFunction(()=>!GC.bots.some(b=>b.sp==='peer'),null,{timeout:6000});
 assert.deepEqual(errors,[]);
 console.log('Two browser contexts exchanged riders and cleaned up on disconnect');
}finally{await browser.close();}
