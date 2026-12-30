// The road surveyor, for any world: least-effort roads over the terrain, surveyed lines, junctions and side roads
import {clamp,lerp,rng} from '../src/util.js';
export function layout(M,C=32){const H=M.HALF,W=Math.round(H*2/C),ht=new Float32Array(W*W),sh=new Float32Array(W*W),city=M.city||(()=>null);
for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=(i+.5)*C-H,z=(j+.5)*C-H;ht[j*W+i]=M.baseHeight(x,z);sh[j*W+i]=M.shore(x,z);}
const N={},E=[],DECO=[],Yfix={},busy=new Float32Array(W*W);let dn=0;const rg=rng(77);
const cell=(x,z)=>[clamp(Math.floor((x+H)/C),0,W-1),clamp(Math.floor((z+H)/C),0,W-1)];
const DIR=[[1,0],[2,1],[1,1],[1,2],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-2,-1],[-1,-1],[-1,-2],[0,-1],[1,-2],[1,-1],[2,-1]],DL=DIR.map(d=>Math.hypot(...d)*C);
class Heap{constructor(){this.k=[];this.v=[];}push(k,v){const K=this.k,V=this.v;let i=K.length;K.push(k);V.push(v);while(i){const p=(i-1)>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p;}K[i]=k;V[i]=v;}pop(){const K=this.k,V=this.v,r=V[0],k=K.pop(),v=V.pop(),n=K.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=k)break;K[i]=K[c];V[i]=V[c];i=c;}K[i]=k;V[i]=v;}return r;}get n(){return this.k.length;}}
function route(A,B,o={}){const [ax,az]=cell(...A),[bx,bz]=cell(...B),g0=(o.g||.05)*(M.ease||1),gm=(o.max||.085)*(M.ease||1),m=o.pad||34,x0=Math.max(0,Math.min(ax,bx)-m),x1=Math.min(W-1,Math.max(ax,bx)+m),z0=Math.max(0,Math.min(az,bz)-m),z1=Math.min(W-1,Math.max(az,bz)+m),w=x1-x0+1,h=z1-z0+1,D=new Float32Array(w*h*16).fill(1e12),P=new Int32Array(w*h*16).fill(-1),q=new Heap(),id=(x,z,d)=>((z-z0)*w+x-x0)*16+d;
 for(let d=0;d<16;d++){if(o.out){const a=DIR[d],l=Math.hypot(...a),c=(a[0]*o.out[0]+a[1]*o.out[1])/l/Math.hypot(...o.out);if(c<.8)continue;}D[id(ax,az,d)]=0;q.push(0,id(ax,az,d));}
 const near0=(x,z)=>Math.hypot(x-ax,z-az)<3||Math.hypot(x-bx,z-bz)<3;let end=-1;while(q.n){const s=q.pop(),d=s&15,c=s>>4,x=c%w+x0,z=(c/w|0)+z0;if(x===bx&&z===bz){end=s;break;}const f0=D[s];for(let t=-2;t<=2;t++){const e=(d+t+16)&15,nx=x+DIR[e][0],nz=z+DIR[e][1];if(nx<x0||nx>x1||nz<z0||nz>z1)continue;if(M.edge&&(Math.abs((nx+.5)*C-H)>M.edge||Math.abs((nz+.5)*C-H)>M.edge))continue;if(o.box&&!near0(nx,nz)){const X=(nx+.5)*C-H,Z=(nz+.5)*C-H;if(X<o.box[0]||X>o.box[2]||Z<o.box[1]||Z>o.box[3])continue;}const k=nz*W+nx,k0=z*W+x,S=Math.min(sh[k],sh[(z+nz>>1)*W+(x+nx>>1)]);let c=DL[e];const wet=S<14;const BR=o.bridge||M.bridge;if(wet&&!BR)continue;const near=Math.hypot(nx-ax,nz-az)<4||Math.hypot(nx-bx,nz-bz)<4;
   if(wet)c*=BR;else{const g=Math.abs(ht[k]-ht[k0])/DL[e];if(g>gm&&!near)c*=1+(g/gm)**2*22;c*=1+(g/g0)**2;}
   if(o.shore){const q=Math.abs(S-o.shore);c*=.55+Math.min(1.1,q/170);}
   if(!near){c*=1+busy[k]*(o.cross||14);if(city((nx+.5)*C-H,(nz+.5)*C-H)&&!o.city)c*=9;}
   c+=[0,o.bend??10,(o.bend??10)*4.2][Math.abs(t)];const n=id(nx,nz,e),f=f0+c;if(f<D[n]){D[n]=f;P[n]=s;q.push(f+Math.hypot(nx-bx,nz-bz)*C*(o.shore?.5:.98),n);}}}
 if(end<0)throw Error('no way '+A+' > '+B);const r=[];for(let s=end;s>=0;s=P[s]){const c=s>>4;r.unshift([((c%w)+x0+.5)*C-H,((c/w|0)+z0+.5)*C-H]);}r[0]=A;r[r.length-1]=B;return smooth(r,o.sm??5);}
function resample(p,st){const o=[p[0]];let c=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let s=st-c;while(s<=L){o.push([lerp(a[0],b[0],s/L),lerp(a[1],b[1],s/L)]);s+=st;}c=L-(s-st);}const z=p.at(-1),y=o.at(-1);if(Math.hypot(z[0]-y[0],z[1]-y[1])<st*.5&&o.length>1)o.pop();o.push(z);return o;}
function smooth(p,n){let q=resample(p,14);for(let k=0;k<n*4;k++)q=q.map((v,i)=>i&&i<q.length-1?[(q[i-1][0]+2*v[0]+q[i+1][0])/4,(q[i-1][1]+2*v[1]+q[i+1][1])/4]:v);return q;}
// surveyed line: straight pieces joined by arcs of radius r
function survey(p,r=26){const o=[p[0]];for(let i=1;i<p.length-1;i++){const [a,b,c]=[p[i-1],p[i],p[i+1]],L1=Math.hypot(a[0]-b[0],a[1]-b[1]),L2=Math.hypot(c[0]-b[0],c[1]-b[1]),u=[(a[0]-b[0])/L1,(a[1]-b[1])/L1],v=[(c[0]-b[0])/L2,(c[1]-b[1])/L2],ang=Math.acos(clamp(u[0]*v[0]+u[1]*v[1],-1,1)),R=p[i][2]||r,t=Math.min(R/Math.tan(ang/2),L1*.48,L2*.48);for(let k=0;k<=8;k++){const s=k/8,A=(1-s)**2,B=2*s*(1-s),D=s*s;o.push([(b[0]+u[0]*t)*A+b[0]*B+(b[0]+v[0]*t)*D,(b[1]+u[1]*t)*A+b[1]*B+(b[1]+v[1]*t)*D]);}}o.push(p.at(-1));return resample(o,14);}
const mark=(p,k=1)=>{for(const [x,z] of p){const [i,j]=cell(x,z);for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const q=(j+b)*W+i+a;if(busy[q]!==undefined)busy[q]=Math.max(busy[q],k*(Math.hypot(a,b)<1.5?1:.45));}}};
const put=(id,a,b,pts,o)=>{mark(pts);E.push({id,a,b,...o,p:pack(pts)});E.at(-1).raw=pts;return pts;};
const pack=p=>{const o=[];let x=0,z=0;for(const q of p){const a=Math.round(q[0]*2)/2,b=Math.round(q[1]*2)/2;o.push(+(a-x).toFixed(1),+(b-z).toFixed(1));x=a;z=b;}return o;};
const S=(id,a,b,mid,o={},r)=>put(id,a,b,survey([N[a],...mid,N[b]],r),o);
// routed: via lists places it must pass
const R=(id,a,b,ro={},o={},via=[])=>{const P=[N[a],...via,N[b]];let p=[];for(let i=0;i<P.length-1;i++){const q=route(P[i],P[i+1],{...ro,out:i?[p.at(-1)[0]-p.at(-3)[0],p.at(-1)[1]-p.at(-3)[1]]:ro.out});p.push(...(i?q.slice(1):q));}if(via.length)p=smooth(p,4);return put(id,a,b,p,o);};
// cut a finished road at the point nearest q and put a junction there
const cut=(id,k,q)=>{const i=E.findIndex(e=>e.id===id),e=E[i],p=e.raw;let b=1e12,n=0;p.forEach((v,j)=>{const d=(v[0]-q[0])**2+(v[1]-q[1])**2;if(j>4&&j<p.length-5&&d<b){b=d;n=j;}});N[k]=p[n].map(v=>Math.round(v*2)/2);const {raw,p:_,...o}=e;const A=[...p.slice(0,n),N[k]],B=[N[k],...p.slice(n+1)];E.splice(i,1,{...o,id,b:k,p:pack(A),raw:A},{...o,id:id+'x',a:k,p:pack(B),raw:B});};

const deco=(on,pts,o={})=>{for(const q of pts.slice(6)){const [i,j]=cell(...q);if(sh[j*W+i]<22||busy[j*W+i]>.9||city(...q))return 0;}mark(pts,.95);DECO.push({id:'z'+dn++,on,...o,p:pack(pts)});return 1;};
const at=(e,f)=>{const p=e.raw,i=clamp(Math.round(f*(p.length-1)),3,p.length-4),d=[p[i+1][0]-p[i-1][0],p[i+1][1]-p[i-1][1]],l=Math.hypot(...d);return{q:p[i],d:[d[0]/l,d[1]/l]};};
const arm=(e,f,sd,shape,o)=>{const {q,d}=at(e,f),n=[-d[1]*sd,d[0]*sd];return deco(e.id,survey(shape.map(([u,v])=>[q[0]+d[0]*u+n[0]*v,q[1]+d[1]*u+n[1]*v]),24),o);};
function heights(){{const base=k=>{let q=0;for(let i=0;i<8;i++){const a=i*.785;q+=Math.max(1,M.baseHeight(N[k][0]+Math.cos(a)*M.soft,N[k][1]+Math.sin(a)*M.soft));}return Math.max(4.5,q/8);};const Y={};for(const k in N)Y[k]=base(k);
 for(let t=0;t<400;t++)for(const e of E){let L=0;e.raw.forEach((v,i)=>{if(i)L+=Math.hypot(v[0]-e.raw[i-1][0],v[1]-e.raw[i-1][1]);});const m=(e.mg||.078)*.86*Math.max(10,L-70),d=Y[e.b]-Y[e.a];if(Math.abs(d)>m){const q=(Math.abs(d)-m)/2*Math.sign(d);Y[e.a]+=q;Y[e.b]-=q;}}
 for(const k in N)if(Math.abs(Y[k]-base(k))>.3){Yfix[k]=+Y[k].toFixed(1);if(Math.abs(Y[k]-base(k))>12)console.log('node',k,base(k).toFixed(0),'>',Yfix[k]);}}
return Yfix;}
const clean=e=>{const {raw,...o}=e;return o;};
const out=()=>{for(const e of E)e.p=pack(e.raw);return{nodes:N,y:heights(),edges:E.map(clean),deco:DECO};};
return{N,E,DECO,S,R,put,cut,smooth,resample,survey,route,arm,at,deco,mark,out,rg,ht,sh,cell,W};}
