// Trailville as the game sees it: the same exports as map.js, built from the land in trail.js and the trails in trailnet.js.
import * as W from './trail.js';import {NET} from './trailnet.js';import {profiles} from './land.js';import {clamp,lerp,sstep,fbm} from './util.js';
import {ROUTES as RT} from './trailroutes.js';
export {HALF,CELL,N,RK,NAME,regionAt,river,shore,baseHeight} from './trail.js';
const {HALF,CELL,N,K}=W;
// where to hang a region's name and measure how near you are to it
export const REGIONS=Object.fromEntries(Object.entries(W.REGIONS).map(([k,r])=>{let x=0,z=0,s=0,m=0;for(const [a,b,c] of r.at){x+=a*c;z+=b*c;s+=c;m=Math.max(m,c);}return[k,{...r,x:x/s*K,z:z/s*K,r:m*K}];}));
export const SUPER=Object.fromEntries(W.RK.map(k=>[k,k])),AREAS=REGIONS,NR=W.RK.length;
const tmp=new Float64Array(NR);export const regionWeights=(x,z,o=tmp)=>W.regionWeights(x,z,o);
// half the width you can ride on, in metres
export const HW={brick:3.6,paved:2.3,two:1.55,wide:1.05,narrow:.62};
const un=p=>{const o=[];let x=0,z=0;for(let i=0;i<p.length;i+=2){x+=p[i];z+=p[i+1];o.push([x,z]);}return o;};
export const NODES=NET.nodes,EDGES=NET.edges.map(e=>({...e,hw:HW[e.surf],pts:un(e.p)})),DECO=[],ROADS=EDGES,EMAP=Object.fromEntries(EDGES.map(e=>[e.id,e]));
export const ROUTES=RT,START=['a1',1],DEFTOWN='Trailville',HOODS=[],CITY_E=[];
export const TOWNS=[{id:'trail',node:'Q',name:'Trailville',region:'town',at:NODES.Q,r:330,pop:'2,940, and 11,300 bikes',slogan:'Where the bike lane is the road',main:1,
 walls:['#b5533f','#e9d9bd','#3f7f86','#d98f4a','#8c9a6b','#c9705a'],roofs:['#4a4f57','#5a4a42','#46566b'],awn:['#e8604c','#2f8a8a','#f4b740'],legs:[['a1',1,10,204],['a2',1,10,195],['a3',1,10,120],['a4',1,10,162],['a5',1,20,308],['a6',1,20,322]]}];
export const townAt=(x,z)=>TOWNS.find(t=>Math.hypot(x-t.at[0],z-t.at[1])<t.r),city=()=>null,rolls=()=>0,level=()=>0;
// the trailheads, where the climbs and descents meet the paved ring
export const HEADS={HN:'Send Station',HZ:'Moss Landing',HW:'Loam Depot',HY:'Oak Station',HE:'Slab Lab',HS:'Pothole Junction',HX:'Dockside',HV:'Boulder Dash'};
export const TUNNELS=EDGES.filter(e=>e.tunnel);
export function edgePoint(e,s,out){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,t=f-i;out.x=lerp(e.X[i],e.X[i+1],t);out.y=lerp(e.Y[i],e.Y[i+1],t);out.z=lerp(e.Z[i],e.Z[i+1],t);return out;}
export function edgeGrade(e,s){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,a=Math.max(0,i-3),b=Math.min(e.n,i+4);return(e.Y[b]-e.Y[a])/((b-a)*e.st);}
export function edgeDir(e,s){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,a=Math.max(0,i-1),b=Math.min(e.n,i+2);const dx=e.X[b]-e.X[a],dz=e.Z[b]-e.Z[a],l=Math.hypot(dx,dz);return[dx/l,dz/l];}
let YN=null;
export function buildRoads(){if(YN)return YN;YN=profiles(W,NODES,NET.y,EDGES,EMAP);
 // one trail climbs over the hill that the Echo Chamber runs through
 {const t=EMAP.r4t,e=EMAP.s6;let b=1e9,at=0,ty=0;for(let i=0;i<=e.n;i++)for(let k=0;k<=t.n;k++){const d=Math.hypot(e.X[i]-t.X[k],e.Z[i]-t.Z[k]);if(d<b){b=d;at=i;ty=t.Y[k];}}const up=ty+10-e.Y[at],w=230/e.st;for(let i=0;i<=e.n;i++){const u=Math.abs(i-at)/w;if(u<1)e.Y[i]+=up*(.5+.5*Math.cos(u*Math.PI))*sstep(0,12,Math.min(i,e.n-i));}}
 // a trestle wherever the old railway runs high over a hollow
 for(const e of EDGES){e.hi=new Uint8Array(e.n+1);if(e.tunnel)continue;if(!e.ring&&e.kind!=='greenway')continue;for(let i=6;i<=e.n-6;i++)if(e.Y[i]-W.baseHeight(e.X[i],e.Z[i])>5.5)e.hi[i]=1;
  for(let i=0;i<=e.n;i++)if(e.hi[i]){let a=i;while(i<e.n&&e.hi[i+1])i++;if(i-a<7)for(let k=a;k<=i;k++)e.hi[k]=0;}for(let i=0;i<=e.n;i++)if(e.hi[i])e.br[i]=1;}
 return YN;}
// The three tunnels of the old railway need a hill to go through: a steep nose at each end and a broad back
const TB=[];
function hill(x,z){if(!TB.length)for(const e of TUNNELS)TB.push({e,x:e.X[e.n>>1],z:e.Z[e.n>>1],r:e.len/2+95});let o=0;for(const {e,x:cx,z:cz,r} of TB){if(Math.hypot(x-cx,z-cz)>r)continue;let b=1e9,s=0,y=0;for(let i=0;i<=e.n;i+=2){const d=(e.X[i]-x)**2+(e.Z[i]-z)**2;if(d<b){b=d;s=i*e.st;y=e.Y[i];}}
  const v=edgeDir(e,s),q=edgePoint(e,s,{}),u=(x-q.x)*v[0]+(z-q.z)*v[1];s+=u;const d=Math.abs((z-q.z)*v[0]-(x-q.x)*v[1]),en=Math.min(s,e.len-s);const top=y+(22+fbm(x*.02,z*.02,3)*5)*Math.pow(Math.max(0,1-(d/72)**2),1.3)*sstep(6,17,en);o=Math.max(o,top);}return o;}
// The ground follows every trail: level across the tread, then a cut bank above and a slope below that ease out to the hill
export function buildHeights(){const H=new Float32Array(N*N),D=new Float32Array(N*N).fill(999),NY=new Float32Array(N*N),FL=new Float32Array(N*N),WY=new Float64Array(N*N),WW=new Float64Array(N*N),R0=64,R=Math.ceil(R0/CELL);
 for(const e of EDGES)for(let i=0;i<e.n;i++){if(e.br[i]&&e.br[i+1])continue;const s=i*e.st;if(e.tunnel&&s>7&&s<e.len-11)continue;
  const x0=e.X[i],z0=e.Z[i],dx=e.X[i+1]-x0,dz=e.Z[i+1]-z0,L=dx*dx+dz*dz||1,gx=Math.round((x0+HALF)/CELL),gz=Math.round((z0+HALF)/CELL);
  for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const ix=gx+a,iz=gz+b;if(ix<0||iz<0||ix>=N||iz>=N)continue;const px=ix*CELL-HALF-x0,pz=iz*CELL-HALF-z0,t=clamp((px*dx+pz*dz)/L,0,1),d2=(px-dx*t)**2+(pz-dz*t)**2;if(d2>R0*R0)continue;const d=Math.sqrt(d2),k=iz*N+ix,y=lerp(e.Y[i],e.Y[i+1],t);if(d<D[k]){D[k]=d;NY[k]=y;FL[k]=e.hw;}const w=1/(d2*d2+20);WY[k]+=w*y;WW[k]+=w;}}
 for(let iz=0;iz<N;iz++)for(let ix=0;ix<N;ix++){const k=iz*N+ix;let h=W.baseHeight(ix*CELL-HALF,iz*CELL-HALF);const hh=hill(ix*CELL-HALF,iz*CELL-HALF);if(hh>h)h=hh;if(D[k]<R0){const f=FL[k]+CELL*1.45,d=D[k],av=WY[k]/WW[k],y=d<=f?NY[k]:lerp(NY[k],av,sstep(f,f+7,d)),dy=Math.abs(h-y),ez=clamp(f+7+dy*1.35,f+12,R0);h=lerp(y-.13,h,sstep(f,ez,d));}H[k]=h;}
 return{H,D};}
export function heightAt(H,x,z){const fx=clamp((x+HALF)/CELL,0,N-1.001),fz=clamp((z+HALF)/CELL,0,N-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*N+i;
 return u+v<1?H[k]+(H[k+1]-H[k])*u+(H[k+N]-H[k])*v:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-u)+(H[k+1]-H[k+N+1])*(1-v);}
