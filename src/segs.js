// Signature climbs, sprints and power challenges, placed on real stretches of road.
import * as M from './map.js';
// legs run in riding order; a and b trim the first and last leg (b counts back from the end). both = can be ridden either way
const L=s=>s.split(' ').map(x=>[x.slice(0,-1),x.at(-1)==='+'?1:-1]);
const LIST=[
 {id:'derailleur',name:'Mount Derailleur',kind:'kom',sig:'world',region:'maybe',legs:'b1x+ b1xx+',a:120,b:60,note:'The big one. From the gorge to the snow line, and the whole world below you.'},
 {id:'bigblue',name:'Big Blue Bridge',kind:'sprint',sig:'port',region:'port',legs:'fb+',a:18,b:18,both:1,note:'Bank to bank under the blue trusses. Best after dark.'},
 {id:'front',name:'Front Street Dash',kind:'sprint',region:'port',legs:'c2+ c1+',a:60,b:40,note:'Past the shop windows, flat out.'},
 {id:'park',name:'Reservoir Hill',kind:'kom',region:'port',legs:'v1+ v2+',a:20,b:20,note:'The town hill. Everyone has a time on it.'},
 {id:'elders',name:'Logger\u2019s Regret',kind:'kom',sig:'moss',region:'moss',legs:'n2+',a:60,b:40,note:'A dirt grade through giant cedars. The mist does not care about your tires.'},
 {id:'rimshot',name:'Rim Shot',kind:'kom',sig:'kettle',region:'kettle',legs:'k3+ k3x+',a:60,b:30,note:'Up the side of an old volcano to the edge of the crater.'},
 {id:'wall',name:'Corkscrew Wall',kind:'kom',sig:'rim',region:'rim',legs:'w1+',a:40,b:30,note:'Short, cobbled and very rude.'},
 {id:'triplets',name:'The Triplets',kind:'kom',sig:'petal',region:'petal',legs:'h6+',a:170,b:240,both:1,note:'Three gravel rollers in a row, each a little worse than the last.'},
 {id:'silo',name:'Silo Sprint',kind:'sprint',region:'petal',legs:'p7+',a:330,b:330,both:1,note:'Dead straight, dead flat, cows watching.'},
 {id:'lookout',name:'Lookout Road',kind:'kom',sig:'tide',region:'tide',legs:'t0-',a:120,b:260,both:1,note:'Clifftop dips and kicks, with the blue bridge waiting at the end.'},
 {id:'breadline',name:'Breadline Sprint',kind:'sprint',region:'tide',legs:'i0+',a:650,b:620,both:1,note:'Open water on both sides and nowhere to hide from the wind.'},
 {id:'butter',name:'Butter Side Down',kind:'sprint',sig:'isle',region:'isle',legs:'i3+',a:430,b:420,both:1,note:'The smooth bit of the outer islands.'},
 {id:'goose',name:'Loose Goose',kind:'tt',sig:'lake',region:'lake',legs:'l2+',a:500,b:500,both:1,note:'Two kilometers of lakeshore gravel at whatever pace you can hold.'},
 {id:'five',name:'Five-Minute Furnace',kind:'power',dur:300,region:'rim',legs:'k2-',a:600,both:1,note:'Hold your best watts for five minutes from the arch.'},
 {id:'one',name:'One-Minute Matchbox',kind:'power',dur:60,region:'petal',legs:'p2+',a:200,both:1,note:'One minute. All the matches.'},
 {id:'twenty',name:'Twenty-Minute Toaster',kind:'power',dur:1200,region:'lake',legs:'l6+',a:250,both:1,note:'The long, slow burn. A good way to check your FTP.'},
 // Trailville
 {w:'trail',id:'yeti',name:'Are We There Yeti',kind:'kom',sig:'world',region:'send',legs:'n3j+ n3+ n3k- n8k- n4+',a:90,b:80,note:'Six kilometers up Mount Sendmore. The answer is no until it is yes.'},
 {w:'trail',id:'slugk',name:'Slug Life',kind:'kom',sig:'loam',region:'loam',legs:'w1+',a:50,b:50,note:'Roots, moss and switchbacks. The slugs are pacing themselves and so should you.'},
 {w:'trail',id:'regret',name:'Chain of Regret',kind:'kom',sig:'rock',region:'rock',legs:'e1+',a:120,b:80,note:'Seven kilometers of sandstone, going up in steps.'},
 {w:'trail',id:'strava',name:'Strava or It Didn\u2019t Happen',kind:'tt',sig:'pot',region:'pot',legs:'s4+',a:60,b:60,both:1,note:'A fast lakeside kilometer and a half. The name explains itself.'},
 {w:'trail',id:'espresso',name:'Espresso Shot',kind:'sprint',sig:'town',region:'town',legs:'a6+',a:25,b:25,both:1,note:'Bricks, coffee smell and an audience.'},
 {w:'trail',id:'mild',name:'Mild Thing',kind:'sprint',region:'town',legs:'m2x+',a:120,b:140,both:1,note:'Smooth, green and quick. Mild is a state of mind.'},
 {w:'trail',id:'shame',name:'Walk of Shame',kind:'kom',region:'send',legs:'n1+',a:60,b:40,note:'Nobody will say anything if you get off. They will look.'},
 {w:'trail',id:'granny',name:'Granny\u2019s Revenge',kind:'kom',region:'rock',legs:'e3+',a:120,b:80,note:'She rode it on three gears and brought sandwiches.'},
 {w:'trail',id:'tfive',name:'Five-Minute Pour-Over',kind:'power',dur:300,region:'loam',legs:'r8+',a:200,both:1,note:'Five minutes. Slow, even and hot.'},
 {w:'trail',id:'tone',name:'One-Minute Send',kind:'power',dur:60,region:'pot',legs:'r7+',a:300,both:1,note:'One minute. Send it, on a flat bike path, sensibly.'},
 {w:'trail',id:'ttwenty',name:'Twenty-Minute Sandstone',kind:'power',dur:1200,region:'rock',legs:'r3+',a:80,both:1,note:'Settle in. The rocks have been at it for longer.'}];
export let SEGS=[];
export function buildSegs(){SEGS=[];const tw=M.EMAP.r1t?'trail':undefined;for(const q of LIST){if(q.w!==tw)continue;const f=L(q.legs);if(f.some(l=>!M.EMAP[l[0]])){console.warn('segment without road',q.id);continue;}const mk=(legs,a,b,id)=>{const len=legs.reduce((s,l)=>s+M.EMAP[l[0]].len,0)-a-(b||0);let up=0,mn=0;const g=segY({legs,a,len});for(let i=1;i<g.length;i++)up+=Math.max(0,g[i]-g[i-1]);return{...q,id,legs,a,b:b||0,len:q.dur?0:len,up:q.dur?0:up,rise:g.at(-1)-g[0]};};
  SEGS.push(mk(f,q.a,q.b,q.id));if(q.both){const r=f.map(l=>[l[0],-l[1]]).reverse();SEGS.push({...mk(r,q.dur?q.a:q.b,q.a,q.id+'-r'),rev:1});}}return SEGS;}
export function segY(s,n=80){const o=[];for(let i=0;i<=n;i++){let q=s.a+(s.len||1)*i/n;for(const [id,d] of s.legs){const e=M.EMAP[id];if(q<=e.len||id===s.legs.at(-1)[0]){o.push(M.edgePoint(e,Math.max(0,Math.min(e.len,d>0?q:e.len-q)),{}).y);break;}q-=e.len;}}return o;}
export const segColor={sprint:'#f4b740',kom:'#e8456b',power:'#4f7fd1',tt:'#2f8a8a'};
export const segWord={sprint:'Sprint',kom:'Climb',power:'Power',tt:'Time trial'};
// follows the rider and says when a segment starts, ends or is left early
export class SegTracker{
 constructor(){this.on=[];this.pl=null;}
 reset(){this.on=[];this.pl=null;}
 tick(p,P,dt){const ev=[],id=p.edge.id,d=p.d,ls=p.ls,pl=this.pl;
  for(const s of SEGS){const [i0,d0]=s.legs[0];if(id===i0&&d===d0&&pl&&pl.id===id&&pl.d===d&&pl.ls<s.a&&ls>=s.a&&!this.on.some(o=>o.s===s)){const o={s,i:0,t:0,e:0,dist:0};this.on.push(o);ev.push(['start',o]);}}
  for(const o of[...this.on]){const s=o.s;o.t+=dt;o.e+=P*dt;const end=(k,q)=>{this.on.splice(this.on.indexOf(o),1);ev.push([k,o]);};
   if(s.dur){if(o.t>=s.dur)end('done');continue;}
   let l=s.legs[o.i];if(id!==l[0]||d!==l[1]){const n=s.legs[o.i+1];if(n&&id===n[0]&&d===n[1])o.i++;else{end('left');continue;}}
   let q=-s.a;for(let k=0;k<o.i;k++)q+=M.EMAP[s.legs[k][0]].len;o.dist=q+ls;if(o.dist>=s.len)end('done');}
  this.pl={id,d,ls};return ev;}
}
// best average power for each window in a ride, from one row per second
export const WINDOWS=[[5,'5 s'],[15,'15 s'],[60,'1 min'],[300,'5 min'],[1200,'20 min'],[3600,'60 min']];
export function bests(w){const c=[0];for(const v of w)c.push(c.at(-1)+v);const o={};for(const [n] of WINDOWS){if(w.length<n)continue;let b=0;for(let i=n;i<c.length;i++)b=Math.max(b,c[i]-c[i-n]);o[n]=Math.round(b/n);}return o;}
