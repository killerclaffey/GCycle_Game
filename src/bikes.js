// Bikes, gears and the four ways to control the trainer. Pure maths, tested in test/bikes.mjs
import {clamp,lerp} from './util.js';
const G=9.8067,RHO=1.2;
// cassettes are the tooth counts SRAM publishes for each group
export const C={'11-28':[11,12,13,14,15,16,17,19,22,25,28],'11-32':[11,12,13,14,15,17,19,22,25,28,32],'10-42':[10,12,14,16,18,21,24,28,32,36,42],'10-30':[10,11,12,13,14,15,17,19,21,24,27,30],'10-33':[10,11,12,13,14,15,17,19,21,24,28,33],'10-36':[10,11,12,13,15,17,19,21,24,28,32,36],'10-46':[10,11,12,13,15,17,19,21,24,28,32,38,46],'10-52':[10,12,14,16,18,21,24,28,32,38,44,52]};
export const SURF={undefined:'road',gravel:'gravel',cobble:'cobble',trail:'trail'};
export const crrOf=(b,surf)=>b.crr[SURF[surf]||'road'];
export const cdaOf=(b,kg)=>b.cda*Math.pow(kg/75,.425);
export const massOf=(b,kg)=>kg+b.kg+1.5;
// Virtual gears. Road and gravel bikes all share one list of 24, each step the same 9% harder. Mountain bikes have 12 with
// steps twice as big, like a real wide cassette. The parts drawn on a bike only matter for how it looks and sounds.
const STEP=(5.5/.75)**(1/23),list=(n,a,k)=>Array.from({length:n},(_,i)=>({n:i+1,ratio:a*k**i}));
export const GEARS={road:list(24,.75,STEP),mtb:list(12,.6,STEP*STEP)};
export const gearsOf=type=>type==='mtb'?GEARS.mtb:GEARS.road;
export const cadAt=(v,ratio,circ)=>v/(ratio*circ)*60;
export function bestGear(L,v,circ,cad=88){let b=0,e=1e9;L.forEach((g,i)=>{const d=Math.abs(Math.log(Math.max(20,cadAt(v,g.ratio,circ))/cad));if(d<e){e=d;b=i;}});return b;}
export const natural=(fg,o)=>steadyV(o.ftp*.65,fg,o.m,o.cda,o.crr)/(82/60*o.circ);
// Virtual gears by target power, the usual way. Pedal speed times the gear gives the speed of the virtual bike. The force of
// the hill, the tires and the air at that speed gives the watts it takes, and the trainer is asked for exactly those watts.
// So every shift changes the number the trainer holds, whatever gear the real chain sits in, and slower legs always ask for less.
export function gearPower(s,{cad,ratio,circ,grade,crr,cda,m,draft=0,near,dt}){const l=Math.log(ratio);if(!isFinite(s.pl)){s.pl=l;s.pc=clamp(cad||0,45,120);}
 s.pc+=(clamp(cad||0,45,130)-s.pc)*(1-Math.exp(-dt/.45));if(cad>25)s.pl+=(l-s.pl)*(1-Math.exp(-dt/2.2));
 s.dr=(s.dr??draft)+(draft-(s.dr??draft))*(1-Math.exp(-dt/1.5));const c=s.pc,v=c*ratio*circ/60,th=Math.atan(grade);let f=m*G*(Math.sin(th)+crr*Math.cos(th))+.5*RHO*cda*(1-s.dr)*v*v;
 if(f>0)f*=Math.exp(clamp((l-Math.log(near))*.35,-.6,.6));const b=.25*Math.max(12,Math.abs(f));f+=clamp(.5*m*(l-s.pl)*v/2.2,-b,b); // a harder gear also has to speed the bike up, so it bites first and settles after
 let P=f*v/.976;const hi=125*2*Math.PI*c/60,lo=hi*.45;if(P>lo)P=lo+(hi-lo)*(1-Math.exp((lo-P)/(hi-lo))); // no trainer or knee needs more torque than this
 if(P<70)P=70*Math.exp(Math.max(-1.25,(P-70)/70));return Math.min(P,1500);}
// The same watts said as a hill, from how fast the trainer's own wheel is turning. Only for comparing the two on a real trainer.
export const asSlope=(w,{vp,crr,cw,m})=>{const v=Math.max(vp,1.5);return clamp((w*.976/v-.5*cw*v*v)/(m*G)-crr,-.1,.16);};
// Heart-rate ERG. The heart lags the legs by most of a minute, so move the watts slowly and look at the trend.
export function hrErg(s,{bpm,ok,target,ftp,cap=.95,dt}){if(s.w===undefined){s.w=ftp*.45;s.f=bpm||0;s.lost=0;}
 if(!ok){s.lost+=dt;if(s.lost>8)s.w+=clamp(ftp*.5-s.w,-.8*dt,.3*dt);return s.w;}s.lost=0;if(!s.f)s.f=bpm;s.f+=(bpm-s.f)*Math.min(1,dt/6);const trend=(bpm-(s.g??=bpm));s.g+=trend*Math.min(1,dt/18);
 const e=target-s.f;let r=clamp(e*.011-trend*.055,-.35,.22);if(e>25)r=.3;if(bpm>target+7)r=-1;s.w=clamp(s.w+r*dt,ftp*.35,ftp*cap);return s.w;}
// ERG stall guard: when the legs slow right down, ease the load so they can spin back up
export const ergEase=(w,cad)=>cad>0&&cad<58?w*clamp((cad-12)/46,.45,1):w;
export const steadyV=(P,grade,m,cda,crr)=>{let lo=0,hi=30;const s=Math.sin(Math.atan(grade))+crr;for(let i=0;i<26;i++){const v=(lo+hi)/2;(m*G*s+.5*RHO*cda*v*v)*v>P*.976?hi=v:lo=v;}return Math.max(lo,.3);};
// how long a route takes on a bike at a steady power
export function rideTime(path,b,kg,P){const m=massOf(b,kg),cda=cdaOf(b,kg);let t=0;for(const g of path.L){const e=g.e,k=Math.max(4,Math.round(e.n/24));for(let i=0;i<e.n;i+=k){const j=Math.min(e.n,i+k),len=(j-i)*e.st,gr=g.d*(e.Y[j]-e.Y[i])/len;t+=len/Math.min(19,steadyV(P*(gr<-.03?.45:gr>.03?1.08:1),gr,m,cda,crrOf(b,e.surf)));}}return t;}
