// Cross-origin host with per-rider saves. Run after node build.mjs bikely.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',
 args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const p=await browser.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const shell='https://host.test/',url='https://game.test/';
 await p.route('**/*',route=>{
  if(route.request().url()===shell)return route.fulfill({contentType:'text/html',body:`<script>
    window.saved={version:1,xp:2,spareChange:750,bikes:['spectre'],wheels:['aged50','crumbly40','mild30'],bike:'spectre',menuMusic:0};
    window.deviceKey=crypto.randomUUID();
    window.mount=()=>{const f=document.querySelector('iframe');f.replaceWith(f.cloneNode());};
    onmessage=e=>{
     if(e.origin!=='https://game.test'||e.source!==document.querySelector('iframe').contentWindow)return;
     if(e.data.type==='cyclissimo-ready')e.source.postMessage({type:'cyclissimo-load',progress:window.saved,
       deviceKey:window.deviceKey,defaults:{hrM:186,ftp:215}},e.origin);
     if(e.data.type==='cyclissimo-progress')window.saved=e.data.progress;
     if(e.data.type==='cyclissimo-restart')window.mount();
    };
   </script><iframe src="${url}?still&bikely=1" referrerpolicy="origin" sandbox="allow-scripts allow-same-origin allow-downloads"></iframe>`});
  if(route.request().url().startsWith(url))return route.fulfill({path:'dist/bikely/GrandCyclissimo.html',contentType:'text/html'});
  return route.abort();
 });
 await p.goto(shell);
 async function ready(previous){
  if(previous&&p.frames()[1]===previous)await p.waitForEvent('framenavigated',{predicate:f=>f!==previous&&f.url().startsWith(url),timeout:15000}).catch(()=>{});
  const f=p.frames()[1];
  assert.notEqual(f,previous);
  await f.waitForFunction(()=>window.GC,null,{timeout:90000});
  await f.evaluate(()=>GC.hold(true));
  return f;
 }
 let f=await ready();
 assert.deepEqual(await f.evaluate(()=>[GC.S.music,GC.S.hrM,GC.S.ftp]),[0,186,215]);
 await f.evaluate(()=>{
  GC.openRoom('garage');const r=GC.room;r.run(4,.1);r.inside();r.openPart('group');
  r.pick('rival');r.buyPart();r.done();r.paint(1);r.close();
  GC.go('set');const click=s=>document.querySelector(s).click();
  const set=(key,value)=>{const t=document.querySelector('[data-i='+key+']');t.value=value;
   for(const event of ['input','change'])t.dispatchEvent(new Event(event,{bubbles:true}));};
  click('[data-o=tr]');set('hrM',210);set('ftp',248);set('feel',65);
  click('[data-k=physics] [data-v=hybrid]');set('assist',40);
  click('[data-o=snd]');set('fx',.15);click('[data-v=silent]');
  click('[data-o=dev]');click('[data-saveslot="0"]');
  click('[data-o=tr]');set('hrM',190);
  click('[data-o=look]');click('[data-k=units] [data-v=km]');click('[data-pn=zones]');
  click('[data-k=quality] [data-v=low]');
 });
 f=await ready(f);
 assert.deepEqual(await f.evaluate(()=>[GC.purse.spareChange,GC.purse.parts,GC.S.fit.spectre.group.k,GC.S.pt.spectre,GC.S.quality,GC.S.hrM,
  GC.S.ftp,GC.S.feel,GC.S.assist,GC.S.units,GC.S.panels,GC.audio.vol,GC.S.hub]),
 [300,['group:rival'],'rival',1,'low',190,248,65,40,'km',['ride','zones'],{music:0,fx:.15},'silent']);
 await f.evaluate(()=>{GC.go('set');document.querySelector('[data-o=dev]').click();document.querySelector('[data-loadslot="0"]').click();});
 f=await ready(f);
 assert.equal(await f.evaluate(()=>GC.S.hrM),210);
 const saved=await p.evaluate(()=>window.saved);
 assert.equal(saved.preferences.hrM,210);
 assert(!/profiles|devices|trlog|serial|quality|antDevices|scene/.test(JSON.stringify(saved)));
 await p.evaluate(()=>{window.deviceKey=crypto.randomUUID();window.saved=null;window.mount();});
 f=await ready(f);
 assert.deepEqual(await f.evaluate(()=>{GC.go('set');document.querySelector('[data-o=dev]').click();
  return [GC.S.quality,GC.S.hrM,!!document.querySelector('[data-loadslot]'),GC.purse.bikes];}),['medium',186,false,[]]);
 assert.deepEqual(errors,[]);
 console.log('Equipment, rider settings, graphics restart, profile load and rider isolation passed');
}finally{await browser.close();}
