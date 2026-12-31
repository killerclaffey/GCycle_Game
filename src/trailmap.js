// Trailville as the game sees it: the same exports as map.js, built from the land in trail.js and the trails in trailnet.js.
import * as W from './trail.js';import {NET} from './trailnet.js';import {profiles} from './land.js';import {clamp,lerp,sstep,fbm} from './util.js';
import {layJumps,halfAt} from './jumps.js';
import {ROUTES as RT} from './trailroutes.js';
export {HALF,CELL,N,RK,NAME,regionAt,river,shore,baseHeight} from './trail.js';
import {addWorld} from './map.js';
const {HALF,CELL,N,K}=W;
// where to hang a region's name and measure how near you are to it
export const REGIONS=Object.fromEntries(Object.entries(W.REGIONS).map(([k,r])=>{let x=0,z=0,s=0,m=0;for(const [a,b,c] of r.at){x+=a*c;z+=b*c;s+=c;m=Math.max(m,c);}return[k,{...r,x:x/s*K,z:z/s*K,r:m*K}];}));
export const SUPER=Object.fromEntries(W.RK.map(k=>[k,k])),AREAS=REGIONS,NR=W.RK.length;
const tmp=new Float64Array(NR);export const regionWeights=(x,z,o=tmp)=>W.regionWeights(x,z,o);
// half the width you can ride on, in metres
export const HW={brick:3.6,paved:2.3,two:1.55,wide:1.05,narrow:.62};
// how much of your usual place on the road is left on a narrower trail
const LK={brick:.95,paved:.62,two:.56,wide:.2,narrow:.07};
const un=p=>{const o=[];let x=0,z=0;for(let i=0;i<p.length;i+=2){x+=p[i];z+=p[i+1];o.push([x,z]);}return o;};
export const NODES=NET.nodes,EDGES=NET.edges.map(e=>({...e,hw:HW[e.surf],lk:LK[e.surf],pts:un(e.p)})),DECO=[],ROADS=EDGES,EMAP=Object.fromEntries(EDGES.map(e=>[e.id,e]));
export const ROUTES=RT,START=['a1',1],DEFTOWN='Trailville',HOODS=[],CITY_E=[];
export const TOWNS=[{id:'trail',node:'Q',name:'Trailville',region:'town',at:NODES.Q,r:330,pop:'2,940, and 11,300 bikes',slogan:'Where the bike lane is the road',main:1,
 walls:['#b5533f','#e9d9bd','#3f7f86','#d98f4a','#8c9a6b','#c9705a'],roofs:['#4a4f57','#5a4a42','#46566b'],awn:['#e8604c','#2f8a8a','#f4b740'],legs:[['a1',1,10,204],['a2',1,10,195],['a3',1,10,120],['a4',1,10,162],['a5',1,20,308],['a6',1,20,322]]}];
export const townAt=(x,z)=>TOWNS.find(t=>Math.hypot(x-t.at[0],z-t.at[1])<t.r),city=()=>null,rolls=()=>0,level=()=>0;
// the trailheads, where the climbs and descents meet the paved ring
export const HEADS={HN:'Send Station',HZ:'Moss Landing',HW:'Loam Depot',HY:'Oak Station',HE:'Slab Lab',HS:'Pothole Junction',HX:'Dockside',HV:'Boulder Dash'};
export const TUNNELS=EDGES.filter(e=>e.tunnel);
export function edgePoint(e,s,out){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,t=f-i;out.x=lerp(e.X[i],e.X[i+1],t);out.y=lerp(e.Y[i],e.Y[i+1],t);out.z=lerp(e.Z[i],e.Z[i+1],t);return out;}
export function edgeGrade(e,s){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,a=Math.max(0,i-3),b=Math.min(e.n,i+4);return clamp((e.Y[b]-e.Y[a])/((b-a)*e.st),-.15,.15);}
export function edgeDir(e,s){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,a=Math.max(0,i-1),b=Math.min(e.n,i+2);const dx=e.X[b]-e.X[a],dz=e.Z[b]-e.Z[a],l=Math.hypot(dx,dz);return[dx/l,dz/l];}
let YN=null;
export function buildRoads(){if(YN)return YN;YN=profiles(W,NODES,NET.y,EDGES,EMAP);
 // one trail climbs over the hill that the Echo Chamber runs through
 {const t=EMAP.r4t,e=EMAP.s6;let b=1e9,at=0,ty=0;for(let i=0;i<=e.n;i++)for(let k=0;k<=t.n;k++){const d=Math.hypot(e.X[i]-t.X[k],e.Z[i]-t.Z[k]);if(d<b){b=d;at=i;ty=t.Y[k];}}const up=ty+10-e.Y[at],w=230/e.st;for(let i=0;i<=e.n;i++){const u=Math.abs(i-at)/w;if(u<1)e.Y[i]+=up*(.5+.5*Math.cos(u*Math.PI))*sstep(0,12,Math.min(i,e.n-i));}}
 crossings();
 // a trestle wherever the old railway runs high over a hollow
 for(const e of EDGES){e.hi=new Uint8Array(e.n+1);if(e.tunnel)continue;if(!e.ring&&e.kind!=='greenway')continue;for(let i=6;i<=e.n-6;i++)if(e.Y[i]-W.baseHeight(e.X[i],e.Z[i])>5.5)e.hi[i]=1;
  for(let i=0;i<=e.n;i++)if(e.hi[i]){let a=i;while(i<e.n&&e.hi[i+1])i++;if(i-a<7)for(let k=a;k<=i;k++)e.hi[k]=0;}for(let i=0;i<=e.n;i++)if(e.hi[i])e.br[i]=1;}
 layJumps(EDGES);speeds();return YN;}
// Trails cross all over these hills. Nearly level ones are made to meet exactly, the rest get a timber bridge over the lower trail
export const CROSS=[];
function crossings(){const G=new Map(),C=16,key=(a,b)=>a*4096+b;EDGES.forEach((e,k)=>{if(e.portal)return;for(let i=0;i<e.n;i++){const q=key(e.X[i]/C+1000|0,e.Z[i]/C+1000|0);(G.get(q)??G.set(q,[]).get(q)).push([k,i]);}});
 for(const [q,l] of G){const a=q>>12,b=q&4095,m=[];for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)m.push(...(G.get(key(a+u,b+v))||[]));for(const [k,i] of l)for(const [r,j] of m){if(r<=k)continue;const e=EDGES[k],f=EDGES[r],x=f.X[j]-e.X[i],z=f.Z[j]-e.Z[i],rx=e.X[i+1]-e.X[i],rz=e.Z[i+1]-e.Z[i],sx=f.X[j+1]-f.X[j],sz=f.Z[j+1]-f.Z[j],D=rx*sz-rz*sx;if(!D)continue;const t=(x*sz-z*sx)/D,s=(x*rz-z*rx)/D;if(t<0||t>=1||s<0||s>=1)continue;const I=i+t,J=j+s;if([e.a,e.b].some(n=>f.a===n||f.b===n)&&Math.min(I,e.n-I)<5&&Math.min(J,f.n-J)<5)continue;CROSS.push({e,f,I,J,sn:Math.abs(D)/Math.hypot(rx,rz)/Math.hypot(sx,sz)});}}
 const at=(e,I)=>{const i=Math.min(e.n-1,I|0);return lerp(e.Y[i],e.Y[i+1],I-i);},room=(e,I)=>Math.min(I,e.n-I)*e.st,push=(e,I,d)=>{const w=clamp(room(e,I),24,110)/e.st;for(let i=Math.max(1,Math.ceil(I-w));i<=Math.min(e.n-1,I+w);i++)e.Y[i]+=d*(.5+.5*Math.cos((i-I)/w*Math.PI));};
 for(const c of CROSS)c.d=at(c.f,c.J)-at(c.e,c.I);for(const c of CROSS)c.over=Math.abs(c.d)>2.6&&Math.min(room(c.e,c.I),room(c.f,c.J))>10&&!c.e.tunnel&&!c.f.tunnel?Math.sign(c.d):0;
 for(let p=0;p<40;p++)for(const c of CROSS){if(c.e.tunnel||c.f.tunnel)continue;const d=at(c.f,c.J)-at(c.e,c.I),want=c.over?c.over*Math.max(4.6,Math.abs(d)):0,k=(want-d)*.7;if(Math.abs(k)<.01)continue;const a=c.e.ring?.02:clamp(room(c.e,c.I),1,110),b=c.f.ring?.02:clamp(room(c.f,c.J),1,110);push(c.e,c.I,-k*a/(a+b));push(c.f,c.J,k*b/(a+b));}
 for(const c of CROSS)if(c.over){const [e,I,o]=c.over>0?[c.f,c.J,c.e]:[c.e,c.I,c.f],w=(o.hw+7+Math.min(16,Math.abs(c.d)*.6))/Math.max(.45,c.sn)/e.st;for(let i=Math.max(3,Math.ceil(I-w));i<=Math.min(e.n-3,I+w);i++)e.br[i]=1;}
 for(const c of CROSS){(c.e.xs??=[]).push(c.I*c.e.st);(c.f.xs??=[]).push(c.J*c.f.st);}}
// How fast a sensible rider goes at every point: tighter bends and narrower trails are slower, and braking starts early enough
const TOP={paved:17,brick:12,two:12.5,wide:11.5,narrow:9};
function speeds(){for(const e of EDGES){const n=e.n,t=TOP[e.surf],m=new Float32Array(n+1).fill(t);for(let i=3;i<=n-3;i++){const a=[e.X[i]-e.X[i-3],e.Z[i]-e.Z[i-3]],b=[e.X[i+3]-e.X[i],e.Z[i+3]-e.Z[i]],k=Math.abs(Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]))/(3*e.st);m[i]=clamp(Math.sqrt((e.surf==='narrow'?4.2:6)/Math.max(k,.004)),4.5,t);}
 m.fill(Math.min(t,8),0,3);m.fill(Math.min(t,8),n-2);const f=m.slice(),r=m.slice(),q=2*2.2*e.st;for(let i=n-1;i>=0;i--)f[i]=Math.min(f[i],Math.sqrt(f[i+1]**2+q));for(let i=1;i<=n;i++)r[i]=Math.min(r[i],Math.sqrt(r[i-1]**2+q));e.vm=[f,r];}}
// The three tunnels of the old railway need a hill to go through: a steep nose at each end and a broad back
const TB=[];
function hill(x,z){if(!TB.length)for(const e of TUNNELS)TB.push({e,x:e.X[e.n>>1],z:e.Z[e.n>>1],r:e.len/2+95});let o=0;for(const {e,x:cx,z:cz,r} of TB){if(Math.hypot(x-cx,z-cz)>r)continue;let b=1e9,s=0,y=0;for(let i=0;i<=e.n;i+=2){const d=(e.X[i]-x)**2+(e.Z[i]-z)**2;if(d<b){b=d;s=i*e.st;y=e.Y[i];}}
  const v=edgeDir(e,s),q=edgePoint(e,s,{}),u=(x-q.x)*v[0]+(z-q.z)*v[1];s+=u;const d=Math.abs((z-q.z)*v[0]-(x-q.x)*v[1]),en=Math.min(s,e.len-s);const top=y+(22+fbm(x*.02,z*.02,3)*5)*Math.pow(Math.max(0,1-(d/72)**2),1.3)*sstep(6,17,en);o=Math.max(o,top);}return o;}
// The ground follows every trail: level across the tread, then a cut bank above and a slope below that ease out to the hill
export function buildHeights(){const H=new Float32Array(N*N),D=new Float32Array(N*N).fill(999),NY=new Float32Array(N*N),FL=new Float32Array(N*N),WY=new Float64Array(N*N),WW=new Float64Array(N*N),R0=64,R=Math.ceil(R0/CELL);
 for(const e of EDGES)for(let i=0;i<e.n;i++){if(e.br[i]&&e.br[i+1])continue;const s=i*e.st;if(e.zones&&!e.hh)e.hh=Float32Array.from({length:e.n+1},(_,q)=>halfAt(e,q*e.st));if(e.tunnel&&s>7&&s<e.len-11)continue;
  const x0=e.X[i],z0=e.Z[i],dx=e.X[i+1]-x0,dz=e.Z[i+1]-z0,L=dx*dx+dz*dz||1,gx=Math.round((x0+HALF)/CELL),gz=Math.round((z0+HALF)/CELL);
  for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const ix=gx+a,iz=gz+b;if(ix<0||iz<0||ix>=N||iz>=N)continue;const px=ix*CELL-HALF-x0,pz=iz*CELL-HALF-z0,t=clamp((px*dx+pz*dz)/L,0,1),d2=(px-dx*t)**2+(pz-dz*t)**2;if(d2>R0*R0)continue;const d=Math.sqrt(d2),k=iz*N+ix,y=lerp(e.Y[i],e.Y[i+1],t);if(d<D[k]){D[k]=d;NY[k]=y;FL[k]=e.hh?e.hh[i]:e.hw;}const w=1/(d2*d2+20);WY[k]+=w*y;WW[k]+=w;}}
 for(let iz=0;iz<N;iz++)for(let ix=0;ix<N;ix++){const k=iz*N+ix;let h=W.baseHeight(ix*CELL-HALF,iz*CELL-HALF);const hh=hill(ix*CELL-HALF,iz*CELL-HALF);if(hh>0&&hh>h)h=hh;if(D[k]<R0){const f=FL[k]+CELL*1.45,d=D[k],av=WY[k]/WW[k],y=d<=f?NY[k]:lerp(NY[k],av,sstep(f,f+7,d)),dy=Math.abs(h-y),ez=clamp(f+7+dy*1.35,f+12,R0);h=lerp(y-.13,h,sstep(f,ez,d));}H[k]=h;}
 // two trails side by side on a steep hill: the ground gives way to the lower one, and the upper one gets planks
 for(const e of EDGES){if(e.tunnel)continue;for(let i=0;i<=e.n;i++){if(e.br[i])continue;const r=(e.hh?e.hh[i]:e.hw)+CELL*1.42,q=Math.ceil(r/CELL),gx=Math.round((e.X[i]+HALF)/CELL),gz=Math.round((e.Z[i]+HALF)/CELL),y=e.Y[i]-.13;for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++){const x=(gx+a)*CELL-HALF-e.X[i],z=(gz+b)*CELL-HALF-e.Z[i],k=(gz+b)*N+gx+a;const d=Math.sqrt(x*x+z*z),t=y+d*.16;if(d<r&&H[k]>t+.05)H[k]=t;}}}
 for(const e of EDGES){if(e.tunnel||e.portal)continue;const lo=[];for(let i=3;i<=e.n-3;i++)if(!e.br[i]&&heightAt(H,e.X[i],e.Z[i])<e.Y[i]-.9)lo.push(i);for(const i of lo)for(let k=-2;k<=2;k++)e.br[clamp(i+k,2,e.n-2)]=1;}
 return{H,D};}
export function heightAt(H,x,z){const fx=clamp((x+HALF)/CELL,0,N-1.001),fz=clamp((z+HALF)/CELL,0,N-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*N+i;
 return u+v<1?H[k]+(H[k+1]-H[k])*u+(H[k+N]-H[k])*v:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-u)+(H[k+1]-H[k+N+1])*(1-v);}

const SEGL=[
 {id:'yeti',name:'Are We There Yeti',kind:'kom',sig:'world',region:'send',legs:'n3j+ n3+ n3k- n8k- n4+',a:90,b:80,note:'Six kilometers up Mount Sendmore. The answer is no until it is yes.'},
 {id:'slugk',name:'Slug Life',kind:'kom',sig:'loam',region:'loam',legs:'w1+',a:50,b:50,note:'Roots, moss and switchbacks. The slugs are pacing themselves and so should you.'},
 {id:'regret',name:'Chain of Regret',kind:'kom',sig:'rock',region:'rock',legs:'e1+',a:120,b:80,note:'Seven kilometers of sandstone, going up in steps.'},
 {id:'strava',name:'Strava or It Didn\u2019t Happen',kind:'tt',sig:'pot',region:'pot',legs:'s4+',a:60,b:60,both:1,note:'A fast lakeside kilometer and a half. The name explains itself.'},
 {id:'espresso',name:'Espresso Shot',kind:'sprint',sig:'town',region:'town',legs:'a6+',a:25,b:25,both:1,note:'Bricks, coffee smell and an audience.'},
 {id:'mild',name:'Mild Thing',kind:'sprint',region:'town',legs:'m2x+',a:120,b:140,both:1,note:'Smooth, green and quick. Mild is a state of mind.'},
 {id:'shame',name:'Walk of Shame',kind:'kom',region:'send',legs:'n1+',a:60,b:40,note:'Nobody will say anything if you get off. They will look.'},
 {id:'granny',name:'Granny\u2019s Revenge',kind:'kom',region:'rock',legs:'e3+',a:120,b:80,note:'She rode it on three gears and brought sandwiches.'},
 {id:'tfive',name:'Five-Minute Pour-Over',kind:'power',dur:300,region:'loam',legs:'r8+',a:200,both:1,note:'Five minutes. Slow, even and hot.'},
 {id:'tone',name:'One-Minute Send',kind:'power',dur:60,region:'pot',legs:'r7+',a:300,both:1,note:'One minute. Send it, on a flat bike path, sensibly.'},
 {id:'ttwenty',name:'Twenty-Minute Sandstone',kind:'power',dur:1200,region:'rock',legs:'r3+',a:80,both:1,note:'Settle in. The rocks have been at it for longer.'}];
const baseHeight=W.baseHeight,river=W.river,shore=W.shore,regionAt=W.regionAt,RK=W.RK;
addWorld('trail',{NAME:'Trailville',TAG:'Where the bike lane is the road',HALF,CELL,N,REGIONS,SUPER,AREAS,TOWNS,HOODS,RK,NR,NODES,EDGES,DECO,ROADS,EMAP,CITY_E,ROUTES,START,DEFTOWN,HOMES:Object.fromEntries(['Qn','Qs','Qe','Qw'].map(n=>[n,'Trailville']).concat(Object.entries(HEADS))),SEGL,CENTER:NODES.Q,
 PAL:{town:[214,206,170],send:[132,168,124],loam:[96,144,84],rock:[214,160,110],pot:[190,196,110]},townAt,city,regionWeights,regionAt,river,shore,rolls,level,baseHeight,buildRoads,buildHeights});
