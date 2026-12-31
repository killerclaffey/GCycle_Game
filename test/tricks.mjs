// rides jump lines without a screen: timing, tricks, late landings, repeats, banking
import assert from 'node:assert';import {Tricks,TRICKS,TUNE} from '../src/tricks.js';import {layJumps,JT,bump,zoneAt} from '../src/jumps.js';
const e={id:'x',name:'Test Line',trick:1,hw:1.05,len:1000,n:250,st:4,X:Array.from({length:251},(_,i)=>i*4),Z:Array(251).fill(0),Y:Array(251).fill(0)};layJumps([e]);assert(e.zones.length>=2&&e.zones[0].j.length===4);
const ride=(plan,lane=1,hz=60)=>{const ev=[],T=new Tricks({on:(k,o)=>ev.push([k,o])});let s=0,v=9,mx=0;while(s<e.zones[0].b+20){s+=v/hz;plan(T,s,v);T.tick(1/hz,{e,s,d:1,v});if(T.pre&&T.lane<lane&&s>10)T.steer(1);mx=Math.max(mx,T.lift(e,s,1,JT.lanes[T.lane],true));}return{ev,T,mx,k:n=>ev.filter(q=>q[0]===n).map(q=>q[1])};};
const lips=e.zones[0].j.map(j=>j+JT.up),near=(s,t,v)=>lips.some(l=>s>l+t*v-14&&s<l+t*v);
{const r=ride(()=>{});assert.equal(r.k('pop').length,0);assert.equal(r.k('bank').length,0);assert(r.mx<=JT.height[1]+.01);console.log('no input: rolls over everything, no points');}
{const r=ride((T,s,v)=>T.squeeze(near(s,0,v)));assert.equal(r.k('pop').length,4);assert(r.k('pop').every(p=>p.perfect),'perfect');assert(r.k('bank')[0].n>0);console.log('perfect timing',r.k('bank')[0].n,'height',r.mx.toFixed(2));}
{const a=ride((T,s,v)=>T.squeeze(near(s,-.25,v))),b=ride((T,s,v)=>T.squeeze(near(s,0,v)));assert(a.k('pop').length===4&&a.k('pop')[0].q<1);assert(a.mx<b.mx);assert(a.k('bank')[0].n<b.k('bank')[0].n);const c=ride((T,s,v)=>T.squeeze(near(s,-1,v)));assert.equal(c.k('pop').length,0);console.log('early is lower, much too early rolls');}
const trick=(k,from,to,dir)=>(T,s,v)=>{T.squeeze(near(s,0,v));T.in.dir=dir||null;const a=T.air;T.hold(k,!!a&&a.u>from&&a.u<to);};
for(const k in TRICKS){const r=ride(trick(k,.02,.7),2),l=r.k('land');assert.equal(r.k('trick').length,4,k);assert(l.every(q=>!q.late),k+' late');assert(l[1].p<l[0].p,'repeat pays less');console.log(k.padEnd(6),l.map(q=>q.p).join(' '),'total',r.k('bank')[0].n);}
{const r=ride(trick('whip',.3,2),2);assert(r.k('land').every(q=>q.late));const g=ride(trick('whip',.02,.7),2);assert(r.k('bank')[0].n<g.k('bank')[0].n/2);console.log('holding on too long costs points and nothing else');}
{const g=ride(trick('whip',.02,.7),1),b=ride(trick('whip',.02,.7),2);assert(b.k('bank')[0].n>g.k('bank')[0].n*1.8);assert(b.mx>g.mx+.5);}
{const h=[30,144].map(hz=>ride(trick('table',.02,.7),2,hz).k('bank')[0].n);assert(Math.abs(h[0]-h[1])/h[1]<.2,'frame rate '+h);console.log('30 and 144 frames a second score',h.join(' and '));}
{const r=new Tricks();let s=0;for(;s<zoneAt(e,lips[0]).b;s+=1.2)r.tick(.1,{e,s,d:-1,v:12});assert(!r.live);console.log('riding up a line never starts one');}
console.log('tricks ok');
