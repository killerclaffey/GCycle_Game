// Challenges, tutorials and FTP tests in the Pain Cave: what they are and how they are judged. No screen or trainer here, so test/cave.mjs
// can ride them. Power is a share of FTP everywhere (1 = FTP). The examiner has never smiled.
import {clamp,lerp} from './util.js';
export const GROUPS=[['power','Power'],['cad','Cadence'],['sprint','Sprints'],['pace','Pacing']],MEDALS=['Gold','Silver','Bronze'];
// Phases: d seconds, go = it counts, p target power, tol how far off is still fine, c and ct the same for cadence, erg = the trainer holds the watts,
// hill = slope of the road, hide = your numbers are covered. how is one of the judges below. m = gold, silver, bronze.
const go=(d,o)=>({d,go:1,...o}),easy=(d,o={})=>({d,p:.55,rest:1,...o}),set=(d,o)=>({d,...o}),X=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
export const DRILLS=[
 {id:'one',g:'power',n:'One minute, one number',s:'Hold 90% of your FTP for a minute. Every watt you are off counts.',how:'off',u:'%',m:[2.5,4.5,7.5],b:[set(20,{p:.9}),go(60,{p:.9})],w:'Settle in before you begin. The examiner measures constantly and does not round.'},
 {id:'five',g:'power',n:'Five minutes at threshold',s:'Stay within 5% of your FTP for five minutes.',how:'in',u:'%',m:[90,75,60],b:[set(30,{p:.9,tol:.1}),go(300,{p:1,tol:.05})],w:'Five minutes is not long. You may disagree by the fourth.'},
 {id:'stairs',g:'power',n:'The staircase',s:'Five steps of one minute, each 10% harder. Land on every one.',how:'in',u:'%',m:[88,74,58],b:[set(20,{p:.7}),...[.7,.8,.9,1,1.1].map(p=>go(60,{p,tol:.05,lag:6}))],w:'There is a handrail. It is for decoration.'},
 {id:'overunder',g:'power',n:'Over and under',s:'Two minutes just under FTP, one minute just over it. Three times, without stopping.',how:'in',u:'%',m:[88,74,58],b:[set(20,{p:.9}),...X(3,()=>[go(120,{p:.95,tol:.05,lag:6}),go(60,{p:1.07,tol:.05,lag:6})])],w:'The examiner has drawn a line. You will be asked to stand on both sides of it.'},
 {id:'best5',g:'power',n:'Your best five minutes',s:'The highest average power you can hold for five minutes.',how:'avg',u:'%',m:[118,110,102],b:[set(30,{p:.8}),go(300,{})],w:'Begin a little easier than you would like. Everyone is told this. No one does it.'},
 {id:'last',g:'power',n:'As long as you can',s:'Stay above 118% of your FTP. It ends when you don\u2019t.',how:'last',u:'s',m:[210,150,90],floor:1.18,b:[set(20,{p:.9}),go(420,{p:1.2,tol:.02,up:1})],w:'There is no finish line. The examiner has packed a lunch.'},
 {id:'ninety',g:'cad',n:'Ninety a minute',s:'Two minutes at 90 rpm. The trainer holds the watts, you hold the rhythm.',how:'rpm',u:'rpm',m:[1.5,3,5],b:[set(15,{erg:.65,c:90}),go(120,{erg:.65,c:90})],w:'A clock manages this without being thanked.'},
 {id:'ladder',g:'cad',n:'The spinning ladder',s:'80, 90, 100, 110, then 120 rpm. Thirty seconds on each.',how:'in',u:'%',m:[88,72,55],b:[set(15,{erg:.55,c:80}),...[80,90,100,110,120].map(c=>go(30,{erg:.55,c,ct:4,lag:4}))],w:'Hips still. The examiner is watching the hips.'},
 {id:'quick',g:'cad',n:'Fast feet',s:'The highest cadence you can hold for five seconds. You get three tries.',how:'fast',u:'rpm',m:[135,120,105],b:[set(20,{erg:.45,c:90}),...X(3,i=>[go(20,{erg:.5}),...(i<2?[set(40,{erg:.45,c:85,rest:1})]:[])])],w:'If you bounce, you are finished. The bouncing will be described in the report.'},
 {id:'grind',g:'cad',n:'Slow and strong',s:'Three minutes at 60 rpm and 80% of your FTP. Stop if your knees object.',how:'in',u:'%',m:[90,75,60],b:[set(20,{erg:.7,c:70}),go(180,{erg:.8,c:60,ct:4,lag:8})],w:'Push down. The road will not do it for you.'},
 {id:'switch',g:'cad',n:'Change your mind',s:'70 rpm, then 100, then 70 again, every 30 seconds.',how:'in',u:'%',m:[88,74,58],b:[set(15,{erg:.65,c:70}),...X(4,()=>[go(30,{erg:.65,c:70,ct:5,lag:6}),go(30,{erg:.65,c:100,ct:5,lag:6})])],w:'Decisiveness is not being tested. Everything else is.'},
 {id:'sprint',g:'sprint',n:'One good sprint',s:'Your best five seconds. Three tries, with time to breathe.',how:'peak',u:'%',m:[400,310,230],b:[set(30,{p:.6}),...X(3,i=>[go(12,{max:1}),...(i<2?[easy(75)]:[])])],w:'The examiner will say go once.'},
 {id:'matches',g:'sprint',n:'A book of matches',s:'Six 15-second sprints. Your weakest is compared with your best.',how:'even',u:'%',m:[92,84,74],floor:1.4,b:[set(30,{p:.6}),...X(6,i=>[go(15,{max:1}),...(i<5?[easy(45)]:[])])],w:'All six must be real. The examiner can tell.'},
 {id:'minute',g:'sprint',n:'The long minute',s:'The highest average power you can hold for one minute.',how:'avg',u:'%',m:[175,152,130],b:[set(30,{p:.7}),go(60,{})],w:'It is exactly as long as every other minute. Please do not write to us.'},
 {id:'blind',g:'pace',n:'With your eyes closed',s:'Hold 80% of your FTP. After 30 seconds the numbers are covered.',how:'off',u:'%',m:[4,7,11],b:[set(30,{p:.8}),go(180,{p:.8,hide:1})],w:'Keep your actual eyes open. This has come up before.'},
 {id:'split',g:'pace',n:'Finish faster',s:'Six minutes. Ride the second half harder than the first, and keep both honest.',how:'split',u:'%',m:[6,4,2],floor:.8,b:[set(20,{p:.85}),go(180,{p:.9,free:1}),go(180,{p:.97,free:1})],w:'Below 80% of your FTP in the first half, the examiner stops writing.'},
 {id:'settle',g:'pace',n:'Surge and settle',s:'Ten seconds hard, then straight back to 85%. Only the settling counts.',how:'in',u:'%',m:[85,70,55],floor:1.3,b:[set(20,{p:.85}),...X(5,()=>[set(10,{max:1,surge:1}),go(50,{p:.85,tol:.06,lag:8})])],w:'Anyone can surge. The examiner is interested in what you do next.'},
 {id:'rolling',g:'pace',n:'Rolling ground',s:'The road goes up and down. Your power does not. Use your gears.',how:'in',u:'%',m:[80,65,50],b:[set(20,{p:.85}),...[.03,0,.06,.02,.08,0].map(hill=>go(45,{p:.85,tol:.08,hill,lag:7}))],w:'You have been given gears. They were expensive.'}];
export const DRILL=Object.fromEntries(DRILLS.map(d=>[d.id,d])),dlen=d=>d.b.reduce((a,p)=>a+p.d,0);
const LOW=new Set(['off','rpm']);export const lowWins=d=>LOW.has(d.how);
// 0 gold, 1 silver, 2 bronze, -1 none
export function medal(d,v){if(v===null||!Number.isFinite(v))return-1;return d.m.findIndex(q=>lowWins(d)?v<=q:v>=q);}
export const better=(d,a,b)=>b===undefined||b===null||(lowWins(d)?a<b:a>b);
export const unit=(d,v)=>v===null||v===undefined?'':d.u==='s'?`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`:d.u==='rpm'?`${d.how==='fast'?Math.round(v):v.toFixed(1)} rpm`:`${lowWins(d)||d.how==='split'?v.toFixed(1):Math.round(v)}%`;
// what a medal asks for, and a score, in plain words
export const goal=(d,v)=>({off:`within ${v}% on average`,in:`on target ${v}% of the time`,rpm:`within ${v} rpm on average`,avg:`${v}% of FTP`,last:unit(d,v),fast:`${v} rpm`,peak:`${v}% of FTP`,even:`weakest at least ${v}% of best`,split:`${v}% stronger`})[d.how];
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
// Judges look at one sample a second: {p power, p3 power over 3 s, c cadence, t seconds into the phase, i phase}
const JUDGE={
 off:(S,d)=>S.length?mean(S.map(s=>Math.abs(s.p3/d.b[s.i].p-1)))*100:null,
 in:(S,d)=>{const q=S.filter(s=>s.t>=(d.b[s.i].lag||0));return q.length?q.filter(s=>s.ok).length/q.length*100:null;},
 rpm:(S,d)=>S.length?mean(S.map(s=>Math.abs(s.c-d.b[s.i].c))):null,
 avg:S=>S.length?mean(S.map(s=>s.p))*100:null,
 last:S=>S.length||null,
 fast:S=>{let b=0;for(let i=4;i<S.length;i++)if(S[i].i===S[i-4].i)b=Math.max(b,mean(S.slice(i-4,i+1).map(s=>s.c)));return b||null;},
 peak:S=>{let b=0;for(let i=4;i<S.length;i++)if(S[i].i===S[i-4].i)b=Math.max(b,mean(S.slice(i-4,i+1).map(s=>s.p)));return b?b*100:null;},
 // a sprint still being ridden is left out until it is over
 even:(S,d,over)=>{const g={};for(const s of S)(g[s.i]??=[]).push(s.p);let q=Object.keys(g).map(Number);if(!over)q=q.filter(i=>g[i].length>=d.b[i].d-1);if(q.length<2)return null;const a=q.map(i=>mean(g[i]));return Math.min(...a)<d.floor?0:Math.min(...a)/Math.max(...a)*100;},
 split:(S,d)=>{const a=S.filter(s=>s.i===1),b=S.filter(s=>s.i===2);if(!b.length)return null;const x=mean(a.map(s=>s.p)),y=mean(b.map(s=>s.p));return x<d.floor?0:(y/x-1)*100;}};
export class Drill{
 constructor(d,ftp){this.d=d;this.ftp=ftp;this.i=0;this.t=0;this.S=[];this.q=[];this.acc=0;this.pa=0;this.ca=0;this.n=0;this.under=0;this.done=false;this.waiting=true;this.surge=0;this.weak=0;}
 get ph(){return this.d.b[this.i];}
 get left(){return this.ph?this.ph.d-this.t:0;}
 // seconds that count, gone and in all
 get total(){return dlen(this.d);}
 get elapsed(){let t=this.t;for(let i=0;i<this.i;i++)t+=this.d.b[i].d;return t;}
 score(){return this.S.length?JUDGE[this.d.how](this.S,this.d,this.done):null;}
 medal(){const s=this.score();return s===null?-1:medal(this.d,s);}
 // returns what just happened: 'go', 'phase', 'done' or nothing
 tick(dt,P,cad){if(this.done)return'';const f=P/this.ftp;
  // nothing starts until the pedals turn, and getting ready waits for you
  if(this.waiting){if(P>4||cad>20)this.waiting=false;else return'';}if(!this.ph.go&&P<4&&cad<10)return'';
  this.pa+=f*dt;this.ca+=cad*dt;this.acc+=dt;this.t+=dt;let r='';
  if(this.acc>=1){const p=this.pa/this.acc,c=this.ca/this.acc;this.acc=this.pa=this.ca=0;this.q.push(p);if(this.q.length>3)this.q.shift();const p3=mean(this.q),h=this.ph;this.p3=p3;this.c=c;const ok=this.near(p3,c);
   if(h.surge)this.surge=Math.max(this.surge,p);if(h.go)this.S.push({p,p3,c,t:this.t-1,i:this.i,ok});
   if(this.d.how==='last'&&h.go){this.under=p3<this.d.floor?this.under+1:0;if(this.S.length>5&&this.under>=5){this.S.length=Math.max(0,this.S.length-this.under);this.done=true;return'done';}}}
  if(this.t>=this.ph.d-1e-6){const o=this.ph;
   // a surge that was not one: the settling after it does not count for anything
   if(o.surge){if(this.surge<this.d.floor)this.weak=this.i+1;this.surge=0;}else if(this.weak===this.i){for(const s of this.S)if(s.i===this.i)s.ok=false;}
   this.t-=o.d;this.i++;if(this.i>=this.d.b.length){this.i--;this.t=o.d;this.done=true;return'done';}if(!o.go)this.under=0;r=this.ph.go&&!o.go?'go':'phase';}
  return r;}
 near(p3,c){const h=this.ph;if(h.c&&!h.p)return Math.abs(c-h.c)<=(h.ct||3);if(!h.p)return true;return h.up?p3>=h.p-h.tol:Math.abs(p3-h.p)<=(h.tol||.04);}
}
// what to tell the rider about how it went. Deadpan, and only as unkind as the score
const SAY=[['The examiner nodded. It was seen by one witness.','Correct. You may tell someone.','No remarks. This is the highest praise available.'],['Good. The examiner has seen better, but not today.','Nearly exact. Nearly has its own medal.','The examiner made one note, and then crossed it out.'],['You have passed, in the sense that you have not failed.','Bronze is a metal. Be proud of it.','The examiner has asked that you come back.'],['This was not a medal. It was, however, exercise.','The examiner has closed the folder. It can be opened again.','You were there, and so was the bicycle.']];
export const verdict=(m,n=Math.random())=>SAY[m<0?3:m][Math.floor(n*3)];

/* ---- tutorials: a short list of things to do, each ticked off when you have done it ---- */
// need(x) returns how far along you are, 0 to 1. x: {dt,t seconds in this step,P,p share of FTP,cad,ftp,ev what happened since last time,m a pocket for the step}
const hold=(x,ok,s)=>{x.m.h=ok?(x.m.h||0)+x.dt:Math.max(0,(x.m.h||0)-x.dt*.5);return x.m.h/s;},count=(x,k,n,f)=>{x.m.n=(x.m.n||0)+x.ev.filter(e=>e[0]===k&&(!f||f(e[1]))).length;return x.m.n/n;};
const trick=k=>x=>count(x,'land',1,o=>!o.late&&o.did.some(t=>t.k===k));
export const LESSONS=[
 {id:'shift',g:'game',n:'Shifting',s:'Find the right gear, and keep your legs turning on a hill.',b:[
  {t:'Get rolling',s:'Turn the pedals until you are above 60 rpm.',need:x=>hold(x,x.cad>60,4)},
  {t:'Shift harder, three times',s:'Right side button, or W. Each gear is a bit heavier.',need:x=>count(x,'shift',3,d=>d>0)},
  {t:'Shift easier, three times',s:'Left side button, or S.',need:x=>count(x,'shift',3,d=>d<0)},
  {t:'Here comes a hill',s:'Shift easier until you can hold 75 to 100 rpm for 12 seconds.',hill:.05,need:x=>hold(x,x.t>3&&x.cad>=75&&x.cad<=100,12)},
  {t:'Over the top',s:'It is flat again. Shift harder and settle between 80 and 100 rpm.',need:x=>hold(x,x.t>3&&x.cad>=80&&x.cad<=100,12)}]},
 {id:'draft',g:'game',n:'Drafting',s:'Sit behind another rider and let them do some of the work.',lead:1,b:[
  {t:'Catch the rider ahead',s:'Ride up close behind them. They will wait for you.',need:x=>hold(x,x.draft>.08,3)},
  {t:'Stay on the wheel',s:'Sit in the draft for 30 seconds. Closer is easier, up to a point.',need:x=>hold(x,x.draft>.08,30)},
  {t:'Go past them',s:'Push harder and pull 6 meters clear. Feel the wind come back.',lead:'pass',need:x=>clamp((8-x.gap)/14,0,1)},
  {t:'Let them come around',s:'Ease off. When they pass, get back on the wheel for 15 seconds.',lead:'back',need:x=>hold(x,x.draft>.08,15)}]},
 {id:'erg',g:'game',n:'ERG mode',s:'The trainer holds the watts, whatever your legs do.',erg:.55,b:[
  {t:'Feel it hold',s:'Your target is 55% of FTP. Pedal steadily for 15 seconds.',need:x=>hold(x,x.cad>55,15)},
  {t:'Spin faster',s:'Go above 95 rpm for 8 seconds. The watts stay the same and the pedals get lighter.',need:x=>hold(x,x.cad>=95,8)},
  {t:'Now slower',s:'Drop to between 60 and 75 rpm for 8 seconds. The pedals get heavier.',need:x=>hold(x,x.cad>=60&&x.cad<=75,8)},
  {t:'Raise the target, twice',s:'In ERG the shift buttons move the target instead of the gear.',need:x=>count(x,'shift',2,d=>d>0)},
  {t:'Ride it out',s:'If your legs ever stall, stop, breathe and start again gently. 10 more seconds.',need:x=>hold(x,x.cad>55,10)}]},
 {id:'lines',g:'mtb',n:'Picking a line',s:'Every jump has three lines. Green is easy, blue is higher, black is highest.',b:[
  {t:'Roll the green line',s:'Do nothing at all. You can roll every jump in this game.',need:x=>count(x,'rolled',1)},
  {t:'Take the blue line',s:'Press left before the jump and roll over it on blue.',need:x=>count(x,'rolled',1,o=>o.lane===0)},
  {t:'Take the black line',s:'Press right twice from blue, or once from green.',need:x=>count(x,'rolled',1,o=>o.lane===2)},
  {t:'Jump one',s:'Squeeze both paddles, or hold Space, on the way in. Let go at the lip.',need:x=>count(x,'land',1)}]},
 {id:'pop',g:'mtb',n:'Timing the pop',s:'Let go right at the lip. That is the whole secret.',b:[
  {t:'Leave the ground three times',s:'Squeeze on the way in and let go when the bar is full.',need:x=>count(x,'land',3)},
  {t:'Two good ones',s:'Let go closer to the edge. Early is better than late.',need:x=>count(x,'land',2,o=>o.q>=.6)},
  {t:'One perfect pop',s:'Let go exactly as the front wheel reaches the lip.',need:x=>count(x,'land',1,o=>o.perfect)}]},
 {id:'tricks',g:'mtb',n:'Your first four tricks',s:'Whip, tabletop, no-hander and backflip, one at a time.',b:[
  {t:'Whip',s:'Jump, then hold A, or 1, in the air. Let go before you land.',need:trick('whip')},
  {t:'Tabletop',s:'Jump, then hold B, or 2. Lay it flat, then bring it back.',need:trick('table')},
  {t:'No-hander',s:'Jump, then hold Z, or 3. Hands off, hands on.',need:trick('hands')},
  {t:'Backflip',s:'Take the black line, jump, then hold Y, or 4, all the way around.',need:trick('flip')}]},
 {id:'combo',g:'mtb',n:'Style and combos',s:'Add a direction, do two in one jump, then bank a real score.',b:[
  {t:'Give it a direction',s:'Hold an arrow while you hold the trick. It scores more.',need:x=>count(x,'land',1,o=>!o.late&&o.did.some(t=>t.dir))},
  {t:'Two in one jump',s:'Black line, good pop. One quick trick, then another before you land.',need:x=>count(x,'land',1,o=>!o.late&&o.did.length>1)},
  {t:'Bank 800 points',s:'Points only count when you ride out past the last flags. Mix your tricks, because repeats score less.',need:x=>{for(const e of x.ev)if(e[0]==='bank')x.m.b=Math.max(x.m.b||0,e[1].n);return(x.m.b||0)/800;}}]}];
export const LESSON=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
export class Lesson{constructor(l){this.d=l;this.i=0;this.t=0;this.m={};this.k=0;this.done=false;this.rest=0;}
 get st(){return this.d.b[this.i];}
 tick(x){if(this.done)return'';
  // a breath between steps, so you can see the tick
  if(this.rest>0){this.rest-=x.dt;if(this.rest>0)return'';this.i++;this.t=0;this.m={};this.k=0;return'next';}
  this.t+=x.dt;this.k=clamp(this.st.need({...x,t:this.t,m:this.m})||0,0,1);if(this.k<1)return'';if(this.i>=this.d.b.length-1){this.done=true;return'done';}this.rest=1.6;return'ok';}}
// turns what the jumps report into what a lesson can count. Feed it every event, then take() the list
export class TrickEar{constructor(){this.L=[];this.air=null;}
 hear(k,o,T){if(k==='pop')this.air={q:o.q,perfect:o.perfect,lane:T.lane,did:[]};else if(k==='trick'&&T.air)this.air&&(this.air.did=T.air.done.map(d=>({k:d.k,dir:d.dir})));else if(k==='land'&&this.air){this.L.push(['land',{...this.air,late:o.late,p:o.p}]);this.air=null;}else if(k==='bank'){this.air=null;this.L.push(['bank',{n:o.n}]);}else if(k==='end'||k==='open')this.air=null;}
 // a jump you rolled over: called when the wheels pass the far side without a pop
 roll(lane){this.L.push(['rolled',{lane}]);}
 take(){const l=this.L;this.L=[];return l;}}

/* ---- FTP tests ---- */
const steps=(n,f)=>Array.from({length:n},(_,i)=>[60,f(i),undefined,{}]);
export const TESTS=[
 {id:'ramp',n:'Ramp test',t:'About 20 minutes',s:'It gets harder every minute until you can\u2019t. Your FTP is 75% of your best minute.',tip:'Stay seated, keep your cadence up, and carry on until your legs stop. The last two minutes are the test.',how:'ramp',warm:5,b:()=>[[300,.4,.5,{}],...steps(32,i=>.46+i*.06)]},
 {id:'gentle',n:'Gentle ramp',t:'10 to 25 minutes',s:'Starts at 50 W and adds 10 W a minute. Best for a first test, or if your FTP is under 180 W.',tip:'The start will feel like nothing. That is on purpose.',how:'ramp',warm:3,b:f=>[[180,45/f,45/f,{}],...steps(36,i=>(50+i*10)/f)]},
 {id:'twenty',n:'20-minute test',t:'55 minutes',s:'The classic. Ride 20 minutes as hard as you can. Your FTP is 95% of the average.',tip:'Start the 20 minutes a little easier than feels right, and spend what is left in the last five.',how:'twenty',b:()=>[[600,.45,.7,{}],[60,.95,undefined,{}],[60,.55,undefined,{}],[60,1,undefined,{}],[180,.55,undefined,{}],[180,1.08,undefined,{}],[300,.55,undefined,{}],[1200,1,undefined,{k:'free',test:1}],[660,.55,.4,{}]]}];
export const TEST=Object.fromEntries(TESTS.map(t=>[t.id,t]));
// Watches a test. rows are watts, one for each second
export class FtpTest{constructor(t,ftp){this.d=t;this.f=t.b(ftp);this.rows=[];this.low=0;this.done=false;this.from=t.how==='ramp'?t.warm*60:this.f.slice(0,7).reduce((a,s)=>a+s[0],0);}
 // sec: seconds into the test, once a second. target in watts. True when the test is over
 row(sec,w,cad,target){if(this.done)return true;if(sec>=this.from&&(this.d.how==='ramp'||sec<this.from+1200))this.rows.push(w);if(this.d.how==='ramp'){this.low=sec>this.from+60&&(cad<50||w<target*.82)?this.low+1:0;if(this.low>=10)this.done=true;}else if(sec>=this.from+1200)this.done=true;return this.done;}
 // null when there is not enough to go on
 result(){const n=this.d.how==='ramp'?60:1200,r=this.rows;if(r.length<n*(this.d.how==='ramp'?2:.98))return null;const m=Math.min(n,r.length);let s=0,b=0;for(let i=0;i<r.length;i++){s+=r[i];if(i>=m)s-=r[i-m];if(i>=m-1)b=Math.max(b,s/m);}const v=Math.round(b*(this.d.how==='ramp'?.75:.95));return v>=40&&v<=600?{ftp:v,best:Math.round(b)}:null;}}
