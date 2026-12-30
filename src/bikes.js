// Bikes, gears and the four ways to control the trainer. Pure maths, tested in test/bikes.mjs
import {clamp,lerp} from './util.js';
const G=9.8067,RHO=1.2;
// cassettes are the tooth counts SRAM publishes for each group
export const C={'11-28':[11,12,13,14,15,16,17,19,22,25,28],'11-32':[11,12,13,14,15,17,19,22,25,28,32],'10-42':[10,12,14,16,18,21,24,28,32,36,42],'10-30':[10,11,12,13,14,15,17,19,21,24,27,30],'10-33':[10,11,12,13,14,15,17,19,21,24,28,33],'10-36':[10,11,12,13,15,17,19,21,24,28,32,36],'10-46':[10,11,12,13,15,17,19,21,24,28,32,38,46],'10-52':[10,12,14,16,18,21,24,28,32,38,44,52]};
export const SURF={undefined:'road',gravel:'gravel',cobble:'cobble',trail:'trail'};
export const crrOf=(b,surf)=>b.crr[SURF[surf]||'road'];
export const cdaOf=(b,kg)=>b.cda*Math.pow(kg/75,.425);
export const massOf=(b,kg)=>kg+b.kg+1.5;
// The rider's own drivetrain. 2x stops at a 36 because a front shifter runs out of chain past that.
export const RINGS={road1:[36,38,40,42,44,46,48,50,52],gravel1:[34,36,38,40,42,44,46,48],mtb1:[28,30,32,34,36,38],two:[[30,43],[33,46],[35,48],[34,50],[37,50],[39,52],[41,54]],mtb2:[[24,36],[26,38],[30,43],[33,46]]};
export const cassettes=n=>Object.keys(C).filter(k=>n<2||+k.split('-')[1]<=36);
export function drive(b,d){if(!d?.n)return b;const cas=cassettes(d.n).includes(d.cas)?d.cas:d.n>1?'10-33':b.cas;return{...b,rings:d.n>1?[...(d.r2||[35,48])]:[d.r1||b.rings.at(-1)],cas,man:d.n>1&&!!d.man,own:1};}
export const speeds=b=>`${b.rings.length}\u00d7${C[b.cas].length}`;
// one shifter, up or down: small ring for the easy gears, then across to the big ring, never the same ratio twice
export function ladder(b){const c=[...C[b.cas]].sort((x,y)=>y-x),o=[];if(b.man)return b.rings.flatMap((r,ri)=>c.map((t,i)=>({n:i+1,ring:r,cog:t,ratio:r/t,ri})));if(b.rings.length<2)c.forEach(t=>o.push([b.rings[0],t]));else{const [s,B]=b.rings,big=c.slice(2);c.forEach(t=>{if(s/t<B/big[0]*.965)o.push([s,t]);});big.forEach(t=>o.push([B,t]));}
 return o.map(([r,t],i)=>({n:i+1,ring:r,cog:t,ratio:r/t}));}
export const cadAt=(v,ratio,circ)=>v/(ratio*circ)*60;
export function bestGear(L,v,circ,cad=88){let b=0,e=1e9;L.forEach((g,i)=>{const d=Math.abs(Math.log(Math.max(20,cadAt(v,g.ratio,circ))/cad));if(d<e){e=d;b=i;}});return b;}
// Virtual gears. The chain stays put on one real gear (ratio rp). For the same pedal speed the virtual bike's wheel turns
// ratio/rp times as far, so the force the trainer must make at its own wheel is the virtual force times ratio/rp.
export function virtualSim({cad,ratio,rp,circ,grade,v,crr,cda,m,draft=0,cw}){const c=cad>25?cad:80,vv=c*ratio*circ/60,vp=c*rp*2.1/60;
 const th=Math.atan(grade),Fv=m*G*(Math.sin(th)+crr)+.5*RHO*cda*(1-draft)*lerp(v,vv,.85)**2,Fp=Fv*ratio/rp;return clamp((Fp-.5*cw*vp*vp)/(m*G)-crr,-.12,.2);}
// What the legs notice. The maths above is right once everything has settled, but on a flat road in an easy gear one
// shift is worth a tenth of a percent, which no trainer can show. Two things are added:
// 1. the kick. On the road a harder gear has to speed up you and the bike, so it bites at once and then eases off.
// 2. a lasting step for every gear away from the one that suits this road, so harder always stays harder.
export const SHIFT={soft:{step:.0005,kick:.2,cap:.02},clear:{step:.0035,kick:.4,cap:.025},strong:{step:.007,kick:.6,cap:.04}};
export const natural=(fg,o)=>steadyV(o.ftp*.65,fg,o.m,o.cda,o.crr)/(82/60*o.circ);
export function shiftLoad(s,{grade,ratio,rp,circ,cad,m,near,lo,hi,fg=0,feel='clear',dt}){const q=SHIFT[feel]||SHIFT.clear,l=Math.log(ratio),n=Math.log(clamp(near,lo,hi));if(s.l===undefined||!isFinite(s.l)){s.l=l;s.n=n;}
 const c=cad>25?Math.min(cad,110):80,kick=q.kick*(l-s.l)*c*ratio*circ/60/2.5*ratio/rp/G;if(cad>25||cad===undefined)s.l+=(l-s.l)*(1-Math.exp(-dt/2.5));s.n+=(n-s.n)*(1-Math.exp(-dt/2));
 // a trainer cannot go much below rolling along on the flat, so the easy gears are squeezed in just above that point, not lost under it
 const g=grade+clamp(kick,-q.cap,q.cap)+clamp((l-s.n)/.1*q.step,-.04,.05),f=Math.min(0,fg)+.008;return clamp(g<f?f-.022*(1-Math.exp((g-f)/.022)):g,-.1,.16);}
// Heart-rate ERG. The heart lags the legs by most of a minute, so move the watts slowly and look at the trend.
export function hrErg(s,{bpm,ok,target,ftp,cap=.95,dt}){if(s.w===undefined){s.w=ftp*.45;s.f=bpm||0;s.lost=0;}
 if(!ok){s.lost+=dt;if(s.lost>8)s.w+=clamp(ftp*.5-s.w,-.8*dt,.3*dt);return s.w;}s.lost=0;if(!s.f)s.f=bpm;s.f+=(bpm-s.f)*Math.min(1,dt/6);const trend=(bpm-(s.g??=bpm));s.g+=trend*Math.min(1,dt/18);
 const e=target-s.f;let r=clamp(e*.011-trend*.055,-.35,.22);if(e>25)r=.3;if(bpm>target+7)r=-1;s.w=clamp(s.w+r*dt,ftp*.35,ftp*cap);return s.w;}
// ERG stall guard: when the legs slow right down, ease the load so they can spin back up
export const ergEase=(w,cad)=>cad>0&&cad<58?w*clamp((cad-12)/46,.45,1):w;
export const steadyV=(P,grade,m,cda,crr)=>{let lo=0,hi=30;const s=Math.sin(Math.atan(grade))+crr;for(let i=0;i<26;i++){const v=(lo+hi)/2;(m*G*s+.5*RHO*cda*v*v)*v>P*.976?hi=v:lo=v;}return Math.max(lo,.8);};
// how long a route takes on a bike at a steady power
export function rideTime(path,b,kg,P){const m=massOf(b,kg),cda=cdaOf(b,kg);let t=0;for(const g of path.L){const e=g.e,k=Math.max(4,Math.round(e.n/24));for(let i=0;i<e.n;i+=k){const j=Math.min(e.n,i+k),len=(j-i)*e.st,gr=g.d*(e.Y[j]-e.Y[i])/len;t+=len/Math.min(19,steadyV(P*(gr<-.03?.45:gr>.03?1.08:1),gr,m,cda,crrOf(b,e.surf)));}}return t;}
