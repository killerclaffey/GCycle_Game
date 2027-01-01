import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
// No accounts or live services. Playwright intercepts both origins and the relay.
const url='https://game.example.test/cyclissimo/';
const shell='https://shell.example.test/';
const peers=new Map();
function relay(ws){
 let id;
 const roster=()=>{for(const [you,peer] of peers)peer.ws.send(JSON.stringify({type:'room',id:'ABCDEF1234',you,
  world:'hub',route:'front-street-crit',members:[...peers.values()].map(p=>p.member)}));};
 ws.onMessage(raw=>{
  const data=JSON.parse(raw);
  if(!id){
   assert.equal(data.ticket,'test-ticket');
   if(peers.size)assert.equal(data.code,'ABCDEF1234');
   id=String(peers.size+1);
   peers.set(id,{ws,member:{id,name:data.name,look:data.look}});
   roster();
  }else for(const [other,peer] of peers)if(id!==other)peer.ws.send(JSON.stringify({from:id,data}));
 });
 ws.onClose(()=>{peers.delete(id);roster();});
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',
 args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const errors=[];
 async function rider(){
  const page=await browser.newPage();
  await page.route('**/*',route=>{
   if(route.request().url()===shell)return route.fulfill({contentType:'text/html',body:`<script>
    onmessage=e=>{
     const reply=e.data.type==='cyclissimo-ready'?{type:'cyclissimo-load',progress:null}:
      {type:'cyclissimo-ticket',request:e.data.request,ticket:'test-ticket'};
     e.source.postMessage(reply,e.origin);
    };
   </script><iframe src="${url}?bikely=1&q=low&still"></iframe>`});
   if(route.request().url().startsWith(url))return route.fulfill({path:'dist/bikely/GrandCyclissimo.html'});
   return route.abort();
  });
  await page.routeWebSocket('**/*',relay);
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await page.goto(shell);
  const p=page.frames()[1];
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
 await b.evaluate(()=>GC.online.click('leave'));
 await a.waitForFunction(()=>!GC.bots.some(b=>b.sp==='peer'),null,{timeout:6000});
 assert.deepEqual(errors,[]);
 console.log('Two browser contexts exchanged riders and cleaned up on disconnect');
}finally{await browser.close();}
