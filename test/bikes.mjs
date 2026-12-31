import assert from 'node:assert';import * as B from '../src/bikes.js';import * as GA from '../src/garage.js';const BIKES=Object.fromEntries(Object.keys(GA.FRAMES).map(k=>[k,GA.build(k)]));import {step} from '../src/sim.js';
for(const [k,n] of[['road',24],['gravel',24],['mtb',12]]){const L=B.gearsOf(k);assert.equal(L.length,n);let q=9;L.forEach((g,i)=>{assert.equal(g.n,i+1);if(i){const r=g.ratio/L[i-1].ratio;assert(r<=q+.012&&r>1.05,'steps shrink toward the hard gears');q=r;}});console.log(k,n,'gears',L[0].ratio.toFixed(2),'to',L.at(-1).ratio.toFixed(2));}
// heart rate ERG against a simple heart: lag 45 s
for(const [hr0,k] of[[60,.42],[70,.5],[62,.36]]){const s={};let h=hr0,mx=0,t140=0;for(let t=0;t<2400;t++){const w=B.hrErg(s,{bpm:Math.round(h),ok:true,target:140,ftp:220,dt:1});h+=(hr0+w*k-h)/45;mx=Math.max(mx,h);if(!t140&&h>135)t140=t;}console.log('heart',hr0,k,'ends',h.toFixed(0),'peak',mx.toFixed(0),'watts',s.w.toFixed(0),'reach',t140);assert(mx<147);assert(h<142);}
{const s={w:200,f:150,lost:0};for(let t=0;t<300;t++)B.hrErg(s,{ok:false,target:140,ftp:200,dt:1});assert(s.w<=101);}
console.log('ok');
