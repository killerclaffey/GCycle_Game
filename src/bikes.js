// Bikes, gears and the four ways to control the trainer. Pure maths, tested in test/bikes.mjs
import {clamp,lerp} from './util.js';import {FRAMES,TIRES,rubber,build} from './garage.js';import {surfOf} from './surf.js';import {fitOf,holdOf} from './terrain.js';
const G=9.8067,RHO=1.2;
// cassettes are the tooth counts SRAM publishes for each group
export const C={'11-28':[11,12,13,14,15,16,17,19,22,25,28],'11-32':[11,12,13,14,15,17,19,22,25,28,32],'10-42':[10,12,14,16,18,21,24,28,32,36,42],'10-30':[10,11,12,13,14,15,17,19,21,24,27,30],'10-33':[10,11,12,13,14,15,17,19,21,24,28,33],'10-36':[10,11,12,13,15,17,19,21,24,28,32,36],'10-46':[10,11,12,13,15,17,19,21,24,28,32,38,46],'10-52':[10,12,14,16,18,21,24,28,32,38,44,52]};
export const crrOf=(b,surf)=>{const s=surfOf(surf);return lerp(b.crr[s.a],b.crr[s.b],s.t);};
export const cdaOf=(b,kg)=>b.cda*Math.pow(kg/75,.425);
export const massOf=(b,kg)=>kg+b.kg+1.5;
// Virtual gears. Road and gravel bikes share one list of 24, mountain bikes have 12 with steps twice as big, like a real wide
// cassette. The steps are widest in the easy gears and get smaller toward the hard ones, as on a real cassette: air resistance
// makes the same step cost far more at speed. Worked out so that every shift changes the watts by about the same share, 20% on
// the flat and 11% on a climb at a steady cadence. The parts drawn on a bike only matter for how it looks and sounds.
const list=a=>a.map((ratio,i)=>({n:i+1,ratio}));
export const GEARS={road:list([.75,.85,.95,1.06,1.18,1.31,1.45,1.59,1.74,1.89,2.06,2.23,2.42,2.61,2.82,3.03,3.26,3.5,3.75,4.01,4.28,4.57,4.88,5.2]),mtb:list([.6,.77,.97,1.2,1.45,1.74,2.06,2.42,2.82,3.26,3.75,4.28])};
// a bike with one real gear gets a list of one, so the trainer is set to it once and never moved
export const gearsOf=(type,one,few)=>one?[{n:1,ratio:one}]:few?list(few):type==='mtb'?GEARS.mtb:GEARS.road;
export const cadAt=(v,ratio,circ)=>v/(ratio*circ)*60;
export function bestGear(L,v,circ,cad=88){let b=0,e=1e9;L.forEach((g,i)=>{const d=Math.abs(Math.log(Math.max(20,cadAt(v,g.ratio,circ))/cad));if(d<e){e=d;b=i;}});return b;}
export const natural=(fg,o)=>steadyV(o.ftp*.65,fg,o.m,o.cda,o.crr)/(82/60*o.circ);
// What it takes to turn a gear at a cadence: the speed of the virtual bike, and the hill, tires and air at that speed.
export function gearPower({cad,ratio,circ,grade,crr,cda,m,draft=0}){const v=cad*ratio*circ/60,th=Math.atan(grade);return Math.max(0,(m*G*(Math.sin(th)+crr*Math.cos(th))+.5*RHO*cda*(1-draft)*v*v)*v/.976);}
// The same load as a hill for the trainer. Its real gear never changes, so its wheel rolls a fixed distance for each turn of the
// pedals (roll). A virtual gear that goes k times as far needs k times the force at that wheel, and meets the air k times as
// fast. So the hill grows with k and the air with k cubed. That holds at every cadence, which lets the trainer react to the
// legs by itself, with nothing to send until the gear or the road changes. A KICKR takes 85 kg for rider and bike.
export const ROLL=7,KG=85;
export function gearSim({ratio,circ,roll=ROLL,grade,crr,cda,m,draft=0,cad=80}){const k=ratio*circ/roll,th=Math.atan(grade),c=.004;let cw=k**3*RHO*cda*(1-draft)/.976,F=k/.976*m*G*(Math.sin(th)+crr*Math.cos(th));if(cw>2.5){const v=cad*roll/60;F+=.5*(cw-2.5)*v*v;cw=2.5;}return{grade:clamp(F/(KG*G)-c,-.1,.2),crr:c,cw:Math.max(.01,cw)};}
// A trainer with its own gears expects one fixed air and tire setting (0.51 and 0.004) and can act oddly with others. So what our
// bike, surface and draft add or take away goes in as a little more or less hill.
export const asHill=({grade,crr,cw,m,v})=>clamp(grade+clamp(crr-.004+.5*(cw-.51)*v*v/(m*G),-.015,.03),-.1,.2);
// Learns roll from the trainer: how far its wheel goes for one turn of the pedals, from ten steady seconds
export function learnRoll(s,{cad,kmh,dt}){s.t=(s.t||0)+dt;if(s.t<1)return 0;s.t=0;const r=kmh/3.6/(cad/60),b=s.b??=[];if(!(cad>50&&cad<130&&kmh>6&&r>2.5&&r<14)||Math.abs(cad-(s.c??cad))>4){s.c=cad;b.length=0;return 0;}s.c=cad;b.push(r);if(b.length<10)return 0;const q=[...b].sort((x,y)=>x-y);b.length=0;return q[8]/q[1]<1.09?q[5]:0;}
// Heart-rate ERG. The heart lags the legs by most of a minute, so move the watts slowly and look at the trend.
export function hrErg(s,{bpm,ok,target,ftp,cap=.95,dt}){if(s.w===undefined){s.w=ftp*.45;s.f=bpm||0;s.lost=0;}
 if(!ok){s.lost+=dt;if(s.lost>8)s.w+=clamp(ftp*.5-s.w,-.8*dt,.3*dt);return s.w;}s.lost=0;if(!s.f)s.f=bpm;s.f+=(bpm-s.f)*Math.min(1,dt/6);const trend=(bpm-(s.g??=bpm));s.g+=trend*Math.min(1,dt/18);
 const e=target-s.f;let r=clamp(e*.011-trend*.055,-.35,.22);if(e>25)r=.3;if(bpm>target+7)r=-1;s.w=clamp(s.w+r*dt,ftp*.35,ftp*cap);return s.w;}
// ERG stall guard: when the legs slow right down, ease the load so they can spin back up
export const ergEase=(w,cad)=>cad>0&&cad<58?w*clamp((cad-12)/46,.45,1):w;
export const steadyV=(P,grade,m,cda,crr)=>{let lo=0,hi=30;const s=Math.sin(Math.atan(grade))+crr;for(let i=0;i<26;i++){const v=(lo+hi)/2;(m*G*s+.5*RHO*cda*v*v)*v>P*.976?hi=v:lo=v;}return Math.max(lo,.3);};
// how long a route takes on a bike at a steady power
// with the bike and tires suited to each road or not, and the speed they hold on steep descents. wet: 0 dry to 1 soaked
export function rideTime(path,b,kg,P,wet=0){const m=massOf(b,kg),cda=cdaOf(b,kg);let t=0;for(const g of path.L){const e=g.e,fk=fitOf(b,e,g.d,wet),k=Math.max(4,Math.round(e.n/24));for(let i=0;i<e.n;i+=k){const j=Math.min(e.n,i+k),len=(j-i)*e.st,gr=g.d*(e.Y[j]-e.Y[i])/len;t+=len/Math.min(19,holdOf(b,e,gr,wet),(e.vm?.[g.d>0?0:1][i]??99)+1,steadyV(P*(b.eff||1)*(gr<-.03?.45:gr>.03?1.08:1),gr,m,cda,crrOf(b,e.surf)*fk));}}return t;}
// The kind of bike and tires that would be quickest over a route, worked out by riding it with an average of every bike and tire of each kind
let REP=null;
const reps=()=>REP??=(()=>{const mean=(L,k,d=0)=>L.reduce((a,x)=>a+(x[k]??d),0)/L.length,B={},T={};
 for(const k in FRAMES){const f=FRAMES[k];if(f.spec!=='fun'&&!f.egg)(B[f.t+' '+f.spec]??=[]).push(build(k));}
 for(const k in TIRES)if(k!=='stock'&&['road','gravel','mtb'].includes(TIRES[k].t))(T[TIRES[k].t+' '+(TIRES[k].use||TIRES[k].grade)]??=[]).push({...TIRES[k],...rubber({road:'spectre',gravel:'gist',mtb:'twoShoes'}[TIRES[k].t],k)});
 const o=[];for(const q in B){const [t,spec]=q.split(' '),b=B[q];for(const r in T){const [t2,u]=r.split(' ');if(t2!==t)continue;const L=T[r],sm=mean(L,'sm',1),ro=mean(L,'ro',1),c=n=>mean(b.map(x=>x.crr),n);
  o.push({use:u,b:{type:t,spec,kg:mean(b,'kg')+mean(L,'kg'),cda:mean(b,'cda'),eff:1,crr:{road:c('road')*sm,gravel:c('gravel')*ro,cobble:c('cobble')*ro,trail:c('trail')*ro},rub:{use:L[0].use,grade:L[0].grade,w:mean(L,'w'),g:mean(L,'g')}}});}}
 return o;})();
export function bestWith(path,kg=75,P=200,wet=0,type){let m=null;for(const q of reps()){if(type&&q.b.type!==type)continue;const t=rideTime(path,q.b,kg,P,wet);if(!m||t<m.t)m={t,type:q.b.type,spec:q.b.spec,use:q.use};}return m;}
