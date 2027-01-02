// group ride messages and stat compares, without a browser page. node test/online.mjs
import assert from 'node:assert';import {build} from 'esbuild';import {worker} from '../tools/worker.mjs';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cyc-')),out=path.join(dir,'t.mjs');await build({plugins:[worker],stdin:{contents:"export * from './src/online/protocol.js';export * from './src/online/compare.js';export {embedded} from './src/online/embedded.js';export {isPower} from './src/segs.js';import './src/worlds.js';",resolveDir:process.cwd()},bundle:true,format:'esm',outfile:out,logLevel:'error',loader:{'.ogg':'binary','.svg':'text'}});
globalThis.document??={createElement:()=>({getContext:()=>null,style:{}}),fonts:{}};const P=await import(out);fs.rmSync(dir,{recursive:true});
const ok={t:1,wd:'hub',e:'fb',d:1,s:50,x:1.7,v:9,w:200,c:90};assert.deepEqual(P.read(ok),ok);for(const bad of[null,5,{...ok,s:NaN},{...ok,e:5},{...ok,d:0},{...ok,v:'9'}])assert.equal(P.read(bad),null);assert.equal(P.read({...ok,v:900}).v,30);
const L=P.cleanLook({jersey:'"><img>',accent:'#123456',fid:'__proto__',style:'x',pt:99,junk:1});assert(/^#/.test(L.jersey));assert.equal(L.accent,'#123456');assert.equal(L.fid,'spectre');assert(!('junk'in L));assert.deepEqual(P.cleanLook(L),L);assert.equal(P.cleanName('  \u202eabc  '),'abc');assert.equal(P.cleanName(''),'Rider');
const loop={loop:true,total:1000,L:[{e:{id:'a'},d:1,len:600,s0:0},{e:{id:'b'},d:-1,len:400,s0:600}]};assert.equal(P.along(loop,30,{e:'b',d:-1,s:390}),-10,'just behind you, across the lap line');assert.equal(P.along(loop,2950,{e:'a',d:1,s:20}),3020);assert.equal(P.along(loop,30,{e:'b',d:1,s:390}),null,'riding the other way');assert.equal(P.along(loop,30,{e:'z',d:1,s:3}),null);
let s=100,t=104;for(let i=0;i<100;i++){s=P.glide(s,t,8,.1);t+=.8;}assert(Math.abs(s-t)<.1,'eases onto the target');assert.equal(P.glide(0,500,8,.1),500);assert(P.glide(10,9,0,.1)>=10,'never rolls backward');
const mine=P.readStats(P.publish({purse:{xp:1e4},prs:{hill:{t:100,w:200},five:{t:300,w:240}},pbs:{5:700},rides:[{dist:1000,up:5,t:100,kj:9,date:'x'},{demo:true,dist:9e9}],settings:{kg:70,ftp:250}})),them=P.readStats({level:3,prs:{hill:{t:90,w:1},five:{t:300,w:200},x:{t:'<b>'}},pbs:{5:700}});
assert(!/kg|ftp/.test(JSON.stringify(P.publish({settings:{kg:70,ftp:250}}))));assert.equal(mine.recent.dist,1000);assert(!them.prs.x);const rows=P.comparePRs(mine,them,[{id:'hill',name:'H',kind:'kom'},{id:'five',name:'F',kind:'power',dur:300},{id:'none',name:'N'}]);assert.deepEqual(rows.map(r=>r.win),[-1,1]);assert.equal(rows[0].gap,10);assert.deepEqual(P.tally([...rows,...P.comparePower(mine,them,[[5,'5 s']])]),{me:1,them:1});
assert(P.isPower('five')&&P.isPower('five-r')&&!P.isPower('bigblue'));// The mute button and volume slider both update the existing settings key.
const messages=[],origin='https://example.test';
globalThis.parent={postMessage:(message,target)=>{assert.equal(target,origin);messages.push(message.progress);}};
const progress={version:1,xp:1,spareChange:5,bike:null,bikes:[],wheels:[]};
const open=p=>P.embedded({progress:p,origin});
const game=open(progress);
const change=(g,music)=>{
 g.storage.setItem('cyclissimo.settings',JSON.stringify({music,fx:.8,privateSetting:'ignored'}));
 g.saver.touch('settings');
};
change(game,0);
assert.deepStrictEqual(messages,[{...progress,menuMusic:0}]);
const reopened=open(messages[0]);
assert.deepStrictEqual(JSON.parse(reopened.storage.getItem('cyclissimo.settings')),{music:0});
change(reopened,.6);
assert.deepStrictEqual(messages[1],{...progress,menuMusic:.6});
change(reopened,.35);reopened.saver.flush();
assert.deepStrictEqual(messages[2],{...progress,menuMusic:.35});
for(const menuMusic of [null,'0',-1,2,Infinity,{}])assert.throws(()=>open({...progress,menuMusic}));
console.log('online ok');
