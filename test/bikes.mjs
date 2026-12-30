import assert from 'node:assert';import * as B from '../src/bikes.js';import * as GA from '../src/garage.js';const BIKES=Object.fromEntries(Object.keys(GA.FRAMES).map(k=>[k,GA.build(k)]));import {step} from '../src/sim.js';
for(const k in BIKES){const L=B.ladder(BIKES[k]);assert(L.every((g,i)=>!i||g.ratio>L[i-1].ratio*1.02),k+' '+L.map(g=>g.ratio.toFixed(2)));console.log(k,L.length,'gears',L.map(g=>g.ring+'x'+g.cog).join(' '));}
// virtual gears: once settled, pedal speed and power on the trainer match the virtual bike
for(const [gi,grade] of[[6,0],[2,.06],[12,-.01],[0,.12]]){const b=BIKES.sixish,L=B.ladder(b),g=L[gi],m=B.massOf(b,75),cda=B.cdaOf(b,75),crr=b.crr.road,rp=34/17,cw=1.2*cda;const P=220,st={v:3,m,cda,crr};let cad=70;
 for(let t=0;t<600;t+=.5){const gr=B.virtualSim({cad,ratio:g.ratio,rp,circ:b.circ,grade,v:st.v,crr,cda,m,cw});const vp=cad*rp*2.1/60,F=m*9.8067*(Math.sin(Math.atan(gr))+crr)+.5*cw*vp*vp;cad+=(P*.976/Math.max(20,F)/vp-1)*cad*.05;cad=Math.max(30,Math.min(200,cad));step(st,P,grade,.5);}
 const want=B.cadAt(st.v,g.ratio,b.circ);console.log('gear',g.ring+'x'+g.cog,'grade',grade,'speed',(st.v*3.6).toFixed(1),'cadence',cad.toFixed(0),'want',want.toFixed(0));if(want>40&&want<150)assert(Math.abs(cad-want)<6);}
// heart rate ERG against a simple heart: lag 45 s
for(const [hr0,k] of[[60,.42],[70,.5],[62,.36]]){const s={};let h=hr0,mx=0,t140=0;for(let t=0;t<2400;t++){const w=B.hrErg(s,{bpm:Math.round(h),ok:true,target:140,ftp:220,dt:1});h+=(hr0+w*k-h)/45;mx=Math.max(mx,h);if(!t140&&h>135)t140=t;}console.log('heart',hr0,k,'ends',h.toFixed(0),'peak',mx.toFixed(0),'watts',s.w.toFixed(0),'reach',t140);assert(mx<147);assert(h<142);}
{const s={w:200,f:150,lost:0};for(let t=0;t<300;t++)B.hrErg(s,{ok:false,target:140,ftp:200,dt:1});assert(s.w<=101);}
console.log('ok');
