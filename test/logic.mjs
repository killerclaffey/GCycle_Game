import assert from 'node:assert';import * as M from '../src/map.js';import {Path,turns,step,steady} from '../src/sim.js';import {enc,parseBike,parseCPM,parseHR} from '../src/trainer.js';
M.buildRoads();
const hex=b=>Buffer.from(b).toString('hex');
assert.equal(hex(enc.sim({grade:.05,crr:.004,cw:.51})),'110000f4012833');assert.equal(hex(enc.sim({grade:-.03})),'110000d4fe2833');assert.equal(hex(enc.power(250)),'05fa00');
{const b=Buffer.from('4400c409b400d200','hex');const r=parseBike(new DataView(b.buffer,b.byteOffset,b.length));assert.deepEqual(r,{speed:25,cadence:90,power:210});}
{const b=Buffer.from('4502b400d2004e','hex');const r=parseBike(new DataView(b.buffer,b.byteOffset,b.length));assert.deepEqual(r,{cadence:90,power:210,hr:78});}
for(const [P,g] of[[200,0],[250,.05],[150,-.03]]){const b={v:0,m:84,cda:.32,crr:.004};for(let i=0;i<9000;i++)step(b,P,g,1/30);const s=steady(P,g,84,.32);assert(Math.abs(b.v-s)<.1,`${b.v} ${s}`);console.log(P+'W',g*100+'%',(b.v*3.6).toFixed(1)+' km/h');}
{const b={v:0,m:84,cda:.32,crr:.004};for(let i=0;i<300;i++)step(b,0,.05,1/30);assert.equal(b.v,0);}
for(const r of M.ROUTES){const p=new Path(r.legs,true);let a=p.at(0),mx=0,mt=0;for(let s=.5;s<p.total;s+=.5){const b=p.at(s);const d=Math.hypot(b.x-a.x,b.z-a.z);mx=Math.max(mx,d);const t=Math.acos(Math.min(1,a.dx*b.dx+a.dz*b.dz));mt=Math.max(mt,t);a=b;}const z=p.at(p.total-.01),q=p.at(0);console.log(r.id,p.stats().km.toFixed(2),p.stats().up.toFixed(0),'max step',mx.toFixed(2),'max turn/0.5m',(mt*57.3).toFixed(1),'gap',Math.hypot(z.x-q.x,z.z-q.z).toFixed(2));
 r.legs.forEach((l,i)=>{const n=r.legs[(i+1)%r.legs.length];const t=turns(...l).find(o=>o.leg[0]===n[0]&&o.leg[1]===n[1]);if(!t)console.log('  sharp',l,n);else if(Math.abs(t.ang)>2)console.log('  tight',l,n,(t.ang*57.3).toFixed(0));});}
for(const e of M.EDGES)for(const d of[1,-1])if(!turns(e.id,d).length)console.log('dead end',e.id,d);
console.log('ok');
