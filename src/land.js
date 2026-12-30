// Shared tools for shaping a world: water painted into a distance grid, mountain spines, road profiles
import {clamp,lerp,fbm} from './util.js';
export const spl=(l,st=26)=>{const o=[];for(let i=0;i<l.length-1;i++){const a=l[i-1]||l[i],b=l[i],c=l[i+1],d=l[i+2]||c,n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)));}}o.push(l.at(-1));return o;};
// signed distance in metres to a set of thick curves: <0 inside
export function field(H,G,lines,R){const n=Math.round(H*2/G)+1,g=new Float32Array(n*n).fill(R);
 for(const l of lines)for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],m=R+Math.max(p[2],q[2]),f=v=>clamp(Math.floor((v+H)/G),0,n-1),x0=f(Math.min(p[0],q[0])-m),x1=f(Math.max(p[0],q[0])+m),z0=f(Math.min(p[1],q[1])-m),z1=f(Math.max(p[1],q[1])+m),dx=q[0]-p[0],dz=q[1]-p[1],L=dx*dx+dz*dz||1;
  for(let b=z0;b<=z1;b++)for(let a=x0;a<=x1;a++){const X=a*G-H-p[0],Z=b*G-H-p[1],t=clamp((X*dx+Z*dz)/L,0,1),d=Math.hypot(X-dx*t,Z-dz*t)-lerp(p[2],q[2],t);if(d<g[b*n+a])g[b*n+a]=d;}}
 return bil(g,H,G,n);}
const bil=(g,H,G,n)=>(x,z)=>{const u=clamp((x+H)/G,0,n-1.001),v=clamp((z+H)/G,0,n-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*n+i;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+n]*(1-a)+g[k+n+1]*a)*b;};
// spines: [x,z,height,half-width]
export function spines(H,S,pw=1.35){const G=H/96,n=193,g=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*G-H,z=j*G-H;let m=0;for(const l of S)for(let k=1;k<l.length;k++){const p=l[k-1],q=l[k],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)/lerp(p[3],q[3],t);if(d<1){const v=lerp(p[2],q[2],t)*Math.pow(1-d,pw);m=Math.max(m,v)+Math.min(m,v)*.1;}}g[j*n+i]=m;}return bil(g,H,G,n);}
export function weights(REG,warp,sc=1){const K=Object.keys(REG),L=K.map(k=>REG[k]);return(x,z,out=new Float64Array(K.length))=>{let s=0;const wx=x+fbm(x*.0016*sc,z*.0016*sc,2)*warp,wz=z+fbm(x*.0016*sc+9,z*.0016*sc+4,2)*warp;for(let i=0;i<L.length;i++){let d=1e9;for(const [a,b,r] of L[i].at)d=Math.min(d,Math.hypot(wx-a,wz-b)/r);const w=1/Math.pow(.14+d,5.2);out[i]=w;s+=w;}for(let i=0;i<L.length;i++)out[i]/=s;return out;};}
// road profiles: ends pinned to their junctions, eased to the road's own limit, never over 15%
export function profiles(W,NODES,YF,ROADS,EMAP,STEP=4){const sb=(x,z)=>{let s=0;for(let i=0;i<8;i++){const a=i*.785;s+=Math.max(1,W.baseHeight(x+Math.cos(a)*W.soft,z+Math.sin(a)*W.soft));}return s/8;};
 const Y={};for(const k in NODES)Y[k]=YF?.[k]??Math.max(4.5,sb(...NODES[k]));
 for(const e of ROADS){const raw=e.pts,cum=[0];for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const L=cum.at(-1),n=Math.max(8,Math.round(L/STEP)),X=new Float32Array(n+1),Z=new Float32Array(n+1),br=new Uint8Array(n+1);let a=new Float32Array(n+1),b=new Float32Array(n+1),j=0;for(let i=0;i<=n;i++){const s=i/n*L;while(j<raw.length-2&&cum[j+1]<s)j++;const t=(s-cum[j])/Math.max(1e-6,cum[j+1]-cum[j]);X[i]=lerp(raw[j][0],raw[j+1][0],t);Z[i]=lerp(raw[j][1],raw[j+1][1],t);}
  const st=L/n,pin=Math.min(n/6|0,Math.ceil(W.pin/st));const A=Y[e.a],B=Y[e.b];for(let i=0;i<=n;i++){const h=W.baseHeight(X[i],Z[i]);const lv=W.level?W.level(X[i],Z[i]):0;br[i]=h<lv-.5&&W.shore(X[i],Z[i])<0?1:0;a[i]=br[i]?lv+(e.deck||5.5):Math.max(3.5,sb(X[i],Z[i]));}
  if(e.span)for(let i=0;i<=n;i++)a[i]=lerp(A,B,i/n);
  const fix=q=>{for(let i=0;i<=pin;i++){q[i]=A;q[n-i]=B;}},P=e.passes||W.passes;fix(a);for(let p=0;p<P;p++){for(let i=0;i<=n;i++)b[i]=(a[Math.max(0,i-1)]+2*a[i]+a[Math.min(n,i+1)])/4;[a,b]=[b,a];fix(a);}
  const M=(e.mg||.078)*st;for(let i=1;i<=n;i++)a[i]=Math.min(a[i],a[i-1]+M);for(let i=n-1;i>=0;i--)a[i]=Math.min(a[i],a[i+1]+M);for(let i=0;i<=n;i++)a[i]=Math.min(Math.max(a[i],A-M*Math.max(0,i-pin),B-M*Math.max(0,n-i-pin)),A+M*Math.max(0,i-pin),B+M*Math.max(0,n-i-pin));
  for(let p=0;p<14;p++){for(let i=0;i<=n;i++)b[i]=(a[Math.max(0,i-1)]+2*a[i]+a[Math.min(n,i+1)])/4;[a,b]=[b,a];a[0]=A;a[n]=B;}
  {const C=.147*st,lo=a.slice(),hi=a.slice();for(let i=1;i<=n;i++){lo[i]=Math.min(lo[i],lo[i-1]+C);hi[i]=Math.max(hi[i],hi[i-1]-C);}for(let i=n-1;i>=0;i--){lo[i]=Math.min(lo[i],lo[i+1]+C);hi[i]=Math.max(hi[i],hi[i+1]-C);}for(let i=0;i<=n;i++)a[i]=(lo[i]+hi[i])/2;}
  Object.assign(e,{X,Z,Y:a,br,n,len:L,st});}
 return Y;}
