// Levels and Spare Change. Both come from real rides only, the same rule as PRs.
// Spare Change is hard earned: it comes in at a steady rate while you pedal, a bit faster uphill. Coins on the road are worth grab
export const START_CHANGE=750;
export const EARN={min:2,climb:1.5,grab:100,xpKm:20,xpUp:.5,kj:4,seg:10,pr:25,stamp:20,route:100,level:50,work:40,lesson:30,test:50,medal:[60,40,20]};
export const trickle=(dt,g)=>dt/60*EARN.min*(g>.02?EARN.climb:1);
export const need=l=>400+150*(l-1);
export function levelOf(xp){let l=1,r=Math.max(0,xp);while(r>=need(l)){r-=need(l);l++;}return{l,u:r/need(l),left:Math.ceil(need(l)-r)};}
export const rideXp=(m,up)=>m/1000*EARN.xpKm+up*EARN.xpUp;
// First time here: past trainer rides count too
export function seed(rides){let xp=0,spareChange=0;for(const r of rides)if(!r.demo){xp+=rideXp(r.dist||0,r.up||0);spareChange+=(r.kj||0)/EARN.kj;for(const q of r.segs||[])spareChange+=q[3]?EARN.pr:EARN.seg;}return{xp,spareChange};}
