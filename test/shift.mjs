// what one shift is worth on the trainer, in percent grade, before and after
import * as B from '../src/bikes.js';import * as GA from '../src/garage.js';import assert from 'node:assert';
const b=GA.build('endure'),L=B.ladder(b),m=B.massOf(b,75),cda=B.cdaOf(b,75),crr=b.crr.road,hi=L.at(-1).ratio,lo=L[0].ratio;
for(const fg of[0,.02,.04,-.02])for(const feel of['soft','clear','strong']){const o={rp:2.4,circ:b.circ,crr,cda,m},near=B.natural(fg,{...o,ftp:200}),v=B.steadyV(130,fg,m,cda,crr),out=[],now=[];
 for(let i=0;i<L.length;i++){const s={},g=(r,dt)=>B.shiftLoad(s,{...o,ratio:r,cad:85,grade:B.virtualSim({...o,cad:85,ratio:r,grade:fg,v,cw:1.2*cda}),near,lo,hi,feel,fg,dt});let a;for(let t=0;t<60;t++)a=g(L[i].ratio,.5);out.push(a*100);if(i<L.length-1)now.push(g(L[i+1].ratio,.1)*100-a*100);}
 const d=out.slice(1).map((x,i)=>x-out[i]);console.log(fg,feel,'natural',near.toFixed(2),'\n  settled',out.map(x=>x.toFixed(1)).join(' '),'\n  at once',now.map(x=>x.toFixed(1)).join(' '));
 for(let i=0;i<d.length;i++)if(feel!=='soft'&&out[i+1]<15.9&&out[i]>-4)assert(d[i]>-.06&&now[i]>-.06,'harder is harder '+i);
 if(feel==='clear'){const k=L.reduce((a,g,i)=>Math.abs(g.ratio-near)<Math.abs(L[a].ratio-near)?i:a,0);assert(now[Math.min(k,now.length-1)]>.9,'felt at once');}}
for(const [n,x] of[[{n:1,r1:42,cas:'10-42'},12*0+11],[{n:2,r2:[35,48],cas:'10-33',man:1},24],[{n:2,r2:[33,46],cas:'10-52'},0]]){const q=B.drive(b,n),l=B.ladder(q);console.log(B.speeds(q),q.cas,l.length);if(x)assert.equal(l.length,x);else assert.equal(q.cas,'10-33');}
console.log('ok');
