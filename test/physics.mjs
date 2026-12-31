// speed against power, checked with the road-load formula worked out separately, plus every gear's ask on three slopes
import assert from 'node:assert';import {step} from '../src/sim.js';import * as B from '../src/bikes.js';import * as GA from '../src/garage.js';
const g=9.8067,m=84,cda=.32,crr=.0039,need=(v,G)=>{const a=Math.atan(G);return(m*g*(Math.sin(a)+crr*Math.cos(a))+.5*1.2*cda*v*v)*v/.976;};
const solve=(P,G)=>{let v=30;while(need(v,G)>P)v-=.0005;return v;};
for(const G of[0,.03,.06,.09,.12,.15]){const o=[];for(const P of[20,40,60,100,120,200,300]){const b={v:0,m,cda,crr};for(let t=0;t<900;t+=1/30)step(b,P,G,1/30);const w=solve(P,G);assert(Math.abs(b.v-w)<Math.max(.03,w*.012),`${P} W on ${G*100}%: ${b.v} not ${w}`);o.push(`${P}W ${(b.v*3.6).toFixed(1)}`);}console.log(`${(G*100).toFixed(0)}% km/h `,o.join('  '));}
{const b={v:0,m,cda,crr};let t=0;while(b.v<8&&t<60){step(b,250,0,1/60);t+=1/60;}console.log('0 to 29 km/h at 250 W in',t.toFixed(1),'s');assert(t>8&&t<20);const c={v:10,m,cda,crr};let s=0;for(let k=0;k<4000;k++){step(c,0,0,.05);s+=c.v*.05;}assert.equal(c.v,0);console.log('coasts to a stop from 36 km/h in',Math.round(s),'m');const d={v:0,m,cda,crr};for(let k=0;k<2000;k++)step(d,0,-.08,.05);const vt=Math.sqrt(m*g*(.0797-.0039)/(.6*cda));assert(Math.abs(d.v-vt)<.2);console.log('8% descent, no pedaling:',(d.v*3.6).toFixed(0),'km/h');const e={v:0,m,cda,crr};step(e,0,.09,1);assert.equal(e.v,0,'no rolling back');}
for(const [k,w] of[['road',2.13],['gravel',2.205],['mtb',2.337]]){const f=Object.keys(GA.FRAMES).find(x=>GA.FRAMES[x].t===k),b=GA.build(f);assert(Math.abs(b.circ-Math.PI*(.622+2*{road:.028,gravel:.04,mtb:.061}[k]))<.004);assert.equal(b.circ,w);console.log(k,b.tire,b.circ,'m',JSON.stringify(b.crr));}
// Virtual gears on a pretend KICKR: brake force from the slope it was sent, at the speed its own wheel turns. The watts at the
// pedals must be the watts of the virtual gear at every cadence, whatever chainring is on the bike, and each shift must feel alike.
const kickr=(q,cad,roll)=>{const v=cad*roll/60;return Math.max(0,(85*9.8067*(q.grade+q.crr)+.5*q.cw*v*v)*v);};
for(const fk of['sfive','gist','fairly'])for(const G of[-.02,0,.05,.09]){const b=GA.build(fk),L=B.gearsOf(b.type),o={circ:b.circ,grade:G,crr:b.crr.road,cda:B.cdaOf(b,75),m:B.massOf(b,75)};const W=L.map(g=>B.gearPower({...o,ratio:g.ratio,cad:80}));
 console.log(fk,`${G*100}% at 80 rpm:`,W.map((w,i)=>`${i+1}:${w.toFixed(0)}`).join(' '));
 for(const roll of[5.1,7.5])for(const cad of[60,80,95])L.forEach((g,i)=>{const w=B.gearPower({...o,ratio:g.ratio,cad}),q=B.gearSim({...o,ratio:g.ratio,cad:80,roll});if(q.grade<.2&&q.grade>-.1&&q.cw<2.45&&w<900)assert(Math.abs(kickr(q,cad,roll)-w)<Math.max(8,w*.03),`${fk} ${G} gear ${i+1} at ${cad}: ${kickr(q,cad,roll)} for ${w}`);});
 if(G>=0&&b.type!=='mtb'){const st=W.slice(1).map((w,i)=>w/W[i]);assert(Math.max(...st)-Math.min(...st)<.075,'even steps '+st.map(x=>x.toFixed(2)));}}
// learning how far the trainer's wheel goes for each turn of the pedals
{const s={};let r=0;for(let i=0;i<200&&!r;i++)r=B.learnRoll(s,{cad:75+Math.sin(i/9),kmh:7.5*75/60*3.6,dt:.1});assert(Math.abs(r-7.5)<.15,'learns roll '+r);const t={};r=0;for(let i=0;i<600;i++)r=r||B.learnRoll(t,{cad:75,kmh:10+i/20,dt:.1});assert.equal(r,0,'a drifting speed teaches nothing');}
console.log('physics ok');
