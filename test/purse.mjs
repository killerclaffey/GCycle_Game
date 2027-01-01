import{levelOf,need,seed,rideXp,EARN}from'../src/purse.js';import assert from'node:assert';
assert.equal(levelOf(0).l,1);assert.equal(levelOf(need(1)-1).l,1);assert.equal(levelOf(need(1)).l,2);assert.equal(levelOf(need(1)+need(2)).l,3);
let last=0;for(let x=0;x<2e5;x+=50){const L=levelOf(x);assert(L.l>=last&&L.u>=0&&L.u<1&&L.left>0);last=L.l;}
const s=seed([{dist:3e4,up:400,kj:600,segs:[['a',1,2,1],['b',1,2,0]]},{demo:true,dist:9e4,up:900,kj:900}]);
assert.equal(s.xp,rideXp(3e4,400));assert.equal(s.spareChange,600/EARN.kj+EARN.pr+EARN.seg);console.log('purse ok, 30 km with 400 m up is',s.xp,'XP and',s.spareChange,'change');

// steady: an hour of pedaling earns the same whatever the power, and a bit more uphill
import{trickle,START_CHANGE}from'../src/purse.js';assert.equal(trickle(3600,0),120);assert.equal(trickle(3600,.06),180);assert.equal(START_CHANGE,750);
