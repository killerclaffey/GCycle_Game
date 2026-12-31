// How a bike wears as you ride it, what that costs, and what puts it right. Distances are in km.
// Nothing ever breaks. A bike nobody looks after loses three to four watts at most, and never during a timed segment.
import {surfOf} from './surf.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const LIFE={oil:240,chain:2400,tires:2400,bearings:3200,tape:1600};
const TIRE={thick:.55,stock:1,quick:1.35,race:1.8},SURF={gravel:1.6,trail:1.9,cobble:1.2},MUD={gravel:1/110,trail:1/70,cobble:1/200};
export const fresh=()=>({km:0,oil:0,chain:0,tires:0,bearings:0,tape:0,dirt:0});
// ride d km on one surface. wet: 0 dry to 1 soaked. fit: the parts on the bike
export function roll(w,d,surf,wet=0,fit={}){surf=surfOf(surf).kind;const s=SURF[surf]||1,wx=['wax','hollow'].includes(fit.chain?.k)?.5:1;w.km+=d;w.oil+=d*s*(1+.8*wet)*wx;w.chain+=d*s*(1+.4*wet)*(1+.5*clamp(w.oil/LIFE.oil-1,0,1));w.tires+=d*(TIRE[fit.tires?.k]||1)*(s>1.3?1.1:1);w.bearings+=d*(1+wet);w.tape+=d;w.dirt=clamp(w.dirt+d*(MUD[surf]||1/320)*(1+1.2*wet),0,1);return w;}
const over=(w,k,a,b)=>clamp((w[k]/LIFE[k]-a)/(b-a),0,1);
// eff: share of your power lost in the chain and bearings. roll: extra rolling resistance from worn tires
export const loss=w=>w?{eff:.009*over(w,'oil',1,2)+.0035*over(w,'chain',1,1.5)+.002*over(w,'bearings',1,1.5),roll:.00013*over(w,'tires',1,1.4)}:{eff:0,roll:0};
export const squeak=w=>w?over(w,'oil',1.15,2):0;
const at=(w,k)=>w[k]/LIFE[k],say=(u,L)=>L[u<.05?0:u<.6?1:u<1?2:3];
// what the workshop list shows: [key, name, state, share used, action, price, what it says]
export const JOBS={
 wash:{n:'Frame',act:'Wash',p:0,u:w=>w.dirt,s:w=>w.dirt<.06?'Clean':w.dirt<.35?'Dusty':w.dirt<.75?'Dirty':'Filthy',bl:'Bucket, sponge, two brushes. The bike is dried by hand.',fix:w=>{w.dirt=0;}},
 oil:{n:'Chain oil',act:'Clean and oil',p:0,u:w=>at(w,'oil'),s:w=>say(at(w,'oil'),['Fresh','Good','Thin','Dry']),bl:'One drop on every roller. The rest is wiped off.',fix:w=>{w.oil=0;}},
 chain:{n:'Chain',act:'Replace',p:40,u:w=>at(w,'chain'),s:w=>say(at(w,'chain'),['New','Good','Stretching','Worn out']),bl:'The same chain again, 0.0% stretched.',fix:w=>{w.chain=w.oil=0;}},
 tires:{n:'Tires',act:'Replace',p:60,u:w=>at(w,'tires'),s:w=>say(at(w,'tires'),['New','Good','Squaring off','Worn out']),bl:'A new pair of the same tires, seated and at pressure.',fix:w=>{w.tires=0;}},
 bearings:{n:'Bearings',act:'Clean and grease',p:0,u:w=>at(w,'bearings'),s:w=>say(at(w,'bearings'),['New','Smooth','Dull','Rough']),bl:'Hubs, headset and bottom bracket. Out, cleaned, greased and back in.',fix:w=>{w.bearings=0;}},
 tape:{n:'Bar tape',act:'Rewrap',p:15,u:w=>at(w,'tape'),s:w=>say(at(w,'tape'),['New','Good','Marked','Finished']),bl:'It costs no speed. It is a matter of self-respect.',fix:w=>{w.tape=0;}}};
export const needs=w=>w?Object.keys(JOBS).filter(k=>JOBS[k].u(w)>=(k==='wash'?.6:1)):[];
