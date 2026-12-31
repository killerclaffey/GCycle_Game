// Designs the road network: node tools/net.mjs > writes src/net.js. Run tools/ways.mjs after it
// Town and farm roads are surveyed lines with rounded corners. Everything else is routed over the terrain the way
// a road engineer would: least effort between two places, limited grade, no tight bends, following shore and contour.
import {tidy,spur} from './junc.mjs';import {writeFileSync} from 'node:fs';import * as M from '../src/map.js';import {clamp,lerp,rng} from '../src/util.js';
const H=M.HALF,C=32,W=H*2/C,ht=new Float32Array(W*W),sh=new Float32Array(W*W);
for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=(i+.5)*C-H,z=(j+.5)*C-H;ht[j*W+i]=M.baseHeight(x,z);sh[j*W+i]=M.shore(x,z);}
const N={},E=[],DECO=[],Yfix={},busy=new Float32Array(W*W);
const cell=(x,z)=>[clamp(Math.floor((x+H)/C),0,W-1),clamp(Math.floor((z+H)/C),0,W-1)];
const DIR=[[1,0],[2,1],[1,1],[1,2],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-2,-1],[-1,-1],[-1,-2],[0,-1],[1,-2],[1,-1],[2,-1]],DL=DIR.map(d=>Math.hypot(...d)*C);
class Heap{constructor(){this.k=[];this.v=[];}push(k,v){const K=this.k,V=this.v;let i=K.length;K.push(k);V.push(v);while(i){const p=(i-1)>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p;}K[i]=k;V[i]=v;}pop(){const K=this.k,V=this.v,r=V[0],k=K.pop(),v=V.pop(),n=K.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=k)break;K[i]=K[c];V[i]=V[c];i=c;}K[i]=k;V[i]=v;}return r;}get n(){return this.k.length;}}
function route(A,B,o={}){const [ax,az]=cell(...A),[bx,bz]=cell(...B),g0=o.g||.05,gm=o.max||.085,m=o.pad||34,x0=Math.max(0,Math.min(ax,bx)-m),x1=Math.min(W-1,Math.max(ax,bx)+m),z0=Math.max(0,Math.min(az,bz)-m),z1=Math.min(W-1,Math.max(az,bz)+m),w=x1-x0+1,h=z1-z0+1,D=new Float32Array(w*h*16).fill(1e12),P=new Int32Array(w*h*16).fill(-1),q=new Heap(),id=(x,z,d)=>((z-z0)*w+x-x0)*16+d;
 for(let d=0;d<16;d++){if(o.out){const a=DIR[d],l=Math.hypot(...a),c=(a[0]*o.out[0]+a[1]*o.out[1])/l/Math.hypot(...o.out);if(c<.8)continue;}D[id(ax,az,d)]=0;q.push(0,id(ax,az,d));}
 const near0=(x,z)=>Math.hypot(x-ax,z-az)<3||Math.hypot(x-bx,z-bz)<3;let end=-1;while(q.n){const s=q.pop(),d=s&15,c=s>>4,x=c%w+x0,z=(c/w|0)+z0;if(x===bx&&z===bz){end=s;break;}const f0=D[s];for(let t=-2;t<=2;t++){const e=(d+t+16)&15,nx=x+DIR[e][0],nz=z+DIR[e][1];if(nx<x0||nx>x1||nz<z0||nz>z1)continue;if(o.box&&!near0(nx,nz)){const X=(nx+.5)*C-H,Z=(nz+.5)*C-H;if(X<o.box[0]||X>o.box[2]||Z<o.box[1]||Z>o.box[3])continue;}const k=nz*W+nx,k0=z*W+x,S=Math.min(sh[k],sh[(z+nz>>1)*W+(x+nx>>1)]);let c=DL[e];const wet=S<14;if(wet&&!o.bridge)continue;const near=Math.hypot(nx-ax,nz-az)<4||Math.hypot(nx-bx,nz-bz)<4;
   if(wet)c*=o.bridge;else{const g=Math.abs(ht[k]-ht[k0])/DL[e];if(g>gm&&!near)c*=1+(g/gm)**2*22;c*=1+(g/g0)**2;}
   if(o.shore){const q=Math.abs(S-o.shore);c*=.55+Math.min(1.1,q/170);}
   if(!near){c*=1+busy[k]*(o.cross||14);if(M.city((nx+.5)*C-H,(nz+.5)*C-H)&&!o.city)c*=9;}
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

// ---------- Cycletropolis: a small river town on a point of land between two rivers. Only the main streets are ridden.
const G=(u,v)=>M.fromGrid(0,u,v).map(q=>Math.round(q*2)/2);
Object.assign(N,{Fa:G(0,-384),Fm:G(0,-192),Fb:G(0,64),Ca:G(128,-384),Cb:G(128,64),Se:[284,-108],So:[112,372],Wm:[-322,-300],Wf:[-338,14],Ww:[-778,40],Ea:[446,-140]});
const city={city:1,mg:.1},av=(n,o)=>({name:n,...city,...o}),rd=(n,o)=>({name:n,...o});
// the blue bridge lands on Front Street: north for downtown, straight on for the shops, right for the river drive and the forest
S('fb','Wf','Fb',[],av('Big Blue Bridge',{deck:13,main:1,blue:1}));S('hb','Wm','Fm',[],av('The Old Timber Bridge',{deck:12,wood:1}));
S('c1','Fm','Fb',[],av('Front Street',{main:1}));S('c2','Fa','Fm',[],av('Front Street',{main:1}));S('c4','Fb','Cb',[],av('Spindle Avenue'));S('c5','Cb','Se',[],av('Spindle Avenue'));S('c6','Fa','Ca',[],av('Tailwind Street'));S('c7','Ca','Cb',[],av('Crank Street'));
N.Px=[84,138];S('h3','Fb','Px',[[-50,80,60],[-14,158,60]],av('Poppy Drive',{main:1}),60);S('h4','Px','Se',[[170,70,120],[240,0,120]],av('Poppy Drive',{main:1}),60);S('c8a','Cb','Px',[],av('Crank Street'));
S('c8','Px','So',[],av('Orchard Bridge',{main:1,deck:9}));S('c9','Se','Ea',[],av('Skitter Bridge',{main:1,deck:9}));
S('w5','Wm','Wf',[[-336,-140,200]],av('West Bank Road',{main:1}),120);S('w6','Wf','Ww',[],av('West Spindle Avenue',{main:1}));
S('v1','Wm','Ww',[[-500,-400,120],[-690,-660,130],[-960,-690,130],[-1090,-470,130],[-980,-250,110],[-830,-140,90]],{name:'Chainring Park Drive',city:1,mg:.1,hill:1},120);
cut('v1','V1',[-560,-480]);cut('v1x','V2',[-1000,-280]);S('v2','V1','V2',[[-640,-380,90],[-760,-330,120]],{name:'Reservoir Road',city:1,mg:.1,hill:1},90);
// ---------- Petal Flats: long property-line roads, jogs, one old diagonal highway
Object.assign(N,{F1:[425,1312],F2:[1055,1312],F3:[-205,1312],P2:[-415,2352],F4:[425,2352],F5:[1265,2352],T1:[-2350,220],T2:[-1750,2650],L3:[700,4350],R2:[2150,1750],R1:[2150,180],L1:[2100,3300],L2:[3960,4000]});
S('p3','So','F1',[[124,720,160],[425,1030,160]],rd('Orchard Road',{main:1}));
S('p9','F3','F1',[],rd('Milk Run'));S('p9b','F1','F2',[],rd('Milk Run',{main:1}));S('p1','F3','P2',[[-205,1832,30],[-415,1832,30]],rd('Creamery Road'));S('p7','F1','F4',[],rd('Silo Road'));
S('p2','P2','F4',[],rd('Tulip Mile'));S('p2b','F4','F5',[],rd('Tulip Mile'));S('p8','F2','F5',[[1055,1832,30],[1265,1832,30]],rd('Scarecrow Road'));
S('l5','P2','L3',[[-300,2620,260],[560,4050,260]],rd('Old Valley Highway',{main:1}),200);
S('l4','F4','L3',[[425,2870,30],[635,2870,30],[635,3390,30],[845,3390,30],[845,4120,60]],rd('Back Forty',{surf:'gravel',roll:1,mg:.095}));
R('p0','T2','P2',{bend:16},rd('Dike Road',{main:1}));R('q1','P2','F3',{shore:80,bend:8,out:[-1,-1]},rd('Inlet Road'),[[-1000,1330]]);R('q2','F3','So',{shore:80,bend:8,out:[-.3,-1]},rd('Ramble Landing Road'));
R('r0','F2','R2',{bend:14,out:[1,0]},rd('Cooperage Road',{main:1}));R('q6','F5','R2',{bend:9,out:[1,0]},rd('Hopyard Road',{surf:'gravel'}));
// the lake on the edge of town
N.Lw=[1010,560];R('g1','So','Lw',{bend:12,city:1,out:[1,.2]},rd('Lakeview Road'));R('g2','Lw','F2',{shore:75,bend:8,out:[0,1]},rd('Wagon Lake Road'));
// ---------- main roads out of town
Object.assign(N,{M1:[-1000,-1250],M2:[-2300,-900],K1:[1000,-1050],R3:[4250,250],B1:[-600,-2180],N1:[-2620,-2850],I1:[-3980,60],I2:[-4800,760],I3:[-4180,1620],T3:[-2750,2960],T4:[-2250,4750],L4:[2050,4230]});
{const p=[];for(let x=-900;x>=-1800;x-=20){let z=-150;while(M.shore(x,z)>42)z+=4;p.push([x,z]);}let q=p;for(let k=0;k<14;k++)q=q.map((v,i)=>i&&i<q.length-1?[v[0],(q[i-1][1]+2*v[1]+q[i+1][1])/4]:v);put('t0','Ww','T1',smooth([N.Ww,...q,[-1960,300],[-2150,262],N.T1],3),rd('Lookout Road',{main:1,mg:.088,hill:1,cliff:1}));}
R('m1','Wm','M1',{bend:12,city:1,out:[0,-1]},rd('Mossgate Road',{main:1}),[[-420,-820]]);R('k0','Fa','K1',{bend:10,city:1,shore:90,out:[.1,-1]},rd('Goldpan Highway',{main:1,mg:.09}));
R('r3','Ea','R1',{bend:14,out:[1,0]},rd('Eastgate Road',{main:1}));cut('r3','Rg',[1150,-230]);R('g3','Lw','Rg',{shore:90,bend:12,out:[0,-1]},rd('Bench Road'));
R('m3','M1','M2',{bend:12},rd('Fernwater Road',{main:1}));R('m4','M2','T1',{bend:12},rd('Low Fog Road',{main:1}));R('k2','K1','R1',{out:[1,.35],bend:12,g:.07,bridge:3},rd('Foothill Parkway',{main:1,deck:9,mg:.09}),[[1850,-640],[1960,-120]]);
S('t1','T1','T2',[[-2700,470,260],[-2760,900,300],[-2560,1520,400],[-2060,2280,300]],rd('Saltline Highway',{main:1,deck:17}),300);

R('b0','M1','B1',{bend:12,g:.06},rd('Undecided Road',{main:1,mg:.09,hill:1}));
N.J0=[130,-2170];N.J1=[610,-2130];R('b4','B1','J0',{bend:12,g:.06},rd('Gorge Road',{main:1,mg:.09,hill:1}));S('b4b','J0','J1',[],rd('Gorge Bridge',{main:1,span:1,mg:.09}));R('b4c','J1','K1',{bend:10,g:.06,box:[330,-2300,1500,-900]},rd('Gorge Road',{main:1,mg:.09,hill:1}));
R('l0','R2','L1',{bend:14},rd('Portage Road',{main:1}));R('l3','L1','L3',{bend:14,shore:0},rd('Duckling Way',{main:1}),[[1360,3850]]);R('l6','L2','R3',{bend:14},rd('Eastside Parkway',{main:1,mg:.09}),[[4240,2050]]);R('l7','R1','R3',{bend:12},rd('Vintner\u2019s Approach',{mg:.09,main:1}));cut('l7','Rv',[2480,250]);
// ---------- Mossgate Woods: old logging country
cut('b0','Mb',[-775,-1670]);R('m2','Mb','M2',{bend:5,g:.045,out:[-1,-.4]},rd('Avenue of Elders',{mg:.09}),[[-1560,-1740]]);R('n1','M2','N1',{bend:7,g:.045},rd('Cold Shoulder',{mg:.09}));
R('n2','N1','B1',{bend:5,g:.09,max:.13,box:[-2700,-3150,-500,-2050]},rd('Logger\u2019s Regret',{surf:'trail',mg:.12,hill:1}));
cut('m2','Q1',[-1500,-1950]);cut('m3','Q2',[-1600,-1050]);R('m6','Q2','Q1',{bend:2.5,g:.05,max:.12},rd('Slug Crossing',{surf:'trail',mg:.12}));
// ---------- Tidewrack Coast: the highway hugs the bays and cuts behind the headlands
R('n3','N1','T1',{shore:85,bend:7},rd('Driftwood Drive',{mg:.09}));R('i4b','T2','T3',{bend:14},rd('Cape Road',{main:1}));R('d1','T3','T4',{shore:85,bend:7},rd('Razor Clam Road',{mg:.09}),[[-2960,3900]]);R('d2','T4','L3',{bend:12},rd('South Jetty Road'));R('d3','T4','T2',{bend:6},rd('Cranberry Bog Road',{surf:'gravel',roll:1,mg:.095}),[[-1650,3700]]);
S('i0','T1','I1',[[-2700,90,200],[-3200,-20,400]],rd('Breadline Bridge',{main:1,deck:21}),200);S('i4','I3','T3',[[-3800,1900,200],[-3250,2760,300]],rd('Cape Bridge',{main:1,deck:21}),200);
R('i1','I1','I2',{shore:60,bridge:5,bend:7},rd('Outer Crust'),[[-4300,-60]]);R('i3','I2','I3',{shore:60,bridge:5,bend:7},rd('Butterknife'));
R('i2','I1','I3',{shore:60,bridge:5,bend:7},rd('Inner Crust'),[[-3800,480]]);
// ---------- Lake Country
R('l1','L1','L2',{shore:80,bend:7},rd('North Dock Road'),[[3000,3520]]);R('l2','L2','L4',{shore:80,bend:7},rd('Loose Goose Road',{surf:'gravel'}),[[3000,4720]]);R('l2b','L4','L1',{bend:8},rd('Portage Lane'));R('l8','L3','L4',{shore:75,bend:8},rd('Heron Shore Road'),[[1400,4530]]);
// ---------- rolling farm country south of the flats: long straight section roads that go over every hill, not round it
{const g={roll:1,mg:.105},gr={...g,surf:'gravel'};cut('p0','Pa',[-1060,2560]);cut('d3','Pb',[-1650,3450]);cut('d2','Pc',[-820,4450]);cut('l5','Pd',[60,3180]);cut('l4','Pe',[635,3130]);cut('l3','Pf',[1330,3850]);cut('l0','Ph',[1950,2650]);cut('l5x','Pg',[330,3640]);
 Object.assign(N,{H1:[-1060,3420],H2:[-1060,2960],H3:[1240,3130],H4:[-420,3560]});
 S('h5','Pa','H2',[],rd('Barn Burner Road',gr));S('h5x','H2','H1',[],rd('Barn Burner Road',gr));S('h6','H1','Pc',[[-1060,3880,40],[-820,3880,40]],rd('Barn Burner Road',gr));
 S('h7','Pb','H1',[[-1420,3420,60]],rd('Rolling Pin Road',g));S('h7x','H1','H4',[[-740,3420,40],[-740,3560,40]],rd('Rolling Pin Road',g));S('h7y','H4','Pg',[[60,3560,60]],rd('Rolling Pin Road',g));
 S('h8','H2','Pd',[[-420,2960,40],[-420,3130,60]],rd('Twelve Hills Road',gr));S('h9','H4','L3',[[-420,4060,40],[240,4060,60]],rd('Long Shadow Lane',gr));
 S('h10','Pe','H3',[],rd('Washboard Road',gr));S('h11','F5','H3',[[1265,2760,60]],rd('Stile Road',g));S('h11x','H3','Pf',[[1240,3560,60],[1330,3650,60]],rd('Stile Road',g));S('h12','H3','Ph',[[1560,3130,40],[1560,2780,40]],rd('Washboard Road',gr));}
// ---------- Tannin Hills
Object.assign(N,{R4:[3120,1300],W:[2640,1090]});
R('r1','R2','R1',{bend:7,g:.05},rd('Cellar Road',{mg:.09}));R('r2','R2','R4',{bend:7,g:.05},rd('Ridgeline Road',{mg:.09}));R('r2b','R4','Rv',{bend:7,g:.05},rd('Ridgeline Road',{mg:.09}),[[3050,650]]);
R('w1','R2','W',{bend:6,g:.12,max:.2},rd('Corkscrew Wall',{surf:'cobble',mg:.15,hill:1}));R('w3','W','R4',{bend:3,g:.045,max:.085},rd('Bung Hole Bends',{mg:.1,hill:1}));
cut('l6','E3',[4240,1350]);R('r4','R4','E3',{bend:4,g:.045,max:.09},rd('Corkpull Pass',{mg:.1,hill:1}));
// ---------- Old Kettle: two roads up to a rim drive
{const KC=[1900,-1950],rim=[];for(let i=0;i<72;i++){const a=i/72*6.2832,r=398+20*Math.sin(a*5+.6)+14*Math.sin(a*8);rim.push([KC[0]+Math.cos(a)*r,KC[1]+Math.sin(a)*r]);}
 N.S=rim[21];N.S2=rim[53];const ring=(a,b)=>smooth(rim.concat(rim).slice(a,b+1),1);N.K2=[2560,-3900];N.E4=[3950,-1300];
 put('k4','S','S2',ring(21,53),rd('Rim Drive',{mg:.08,hill:1}));put('k4b','S2','S',ring(53,93),rd('Rim Drive',{mg:.08,hill:1}));
 R('k3','K1','S',{bend:7,g:.045,max:.08,pad:60,out:[1,.2],box:[900,-2000,3400,-600]},rd('Kettle Climb',{mg:.085,hill:1}));R('k5','K2','S2',{bend:6,g:.065,max:.095,pad:50,box:[900,-4000,2850,-2200]},rd('Backdraft Road',{mg:.1,hill:1}));
 R('b7','J1','K2',{bend:6,g:.05,max:.1,box:[500,-4400,3000,-1900]},rd('Backside Road',{surf:'gravel',mg:.1,hill:1}));R('b7d','E4','R3',{bend:9,g:.05,bridge:4},rd('Dry Creek Road',{mg:.09,deck:12}));
 const c3=E.find(e=>e.id==='k3').raw;cut('k3','Kq',c3[c3.length*.5|0]);R('k6','Kq','E4',{bend:6,g:.05,max:.095,pad:50},rd('Safety Valve',{mg:.1,hill:1}));cut('k6','Kx',[3600,-3150]);R('b7c','K2','Kx',{bend:7,g:.08,max:.12,out:[1,-.2],box:[2500,-4900,4600,-2600]},rd('Backside Road',{surf:'gravel',mg:.1,hill:1}));}
// ---------- Mount Maybe: the lodge road, the old north road, and a balcony between them
N.B3=[-560,-3700];
R('b1','B1','B3',{bend:9,g:.062,max:.09,pad:62,out:[0,-1],box:[-2300,-5600,900,-2150]},rd('Lodge Road',{mg:.09,hill:1}));
{const r=E.find(e=>e.id==='b1').raw,a=r.at(-1),b=r.at(-4),l=Math.hypot(a[0]-b[0],a[1]-b[1]),d=[(a[0]-b[0])/l,(a[1]-b[1])/l],Q=(u,v)=>[a[0]+d[0]*u-d[1]*v,a[1]+d[1]*u+d[0]*v];N.B4=Q(120,0).map(v=>Math.round(v*2)/2);for(const [id,k] of[['b8',1],['b8b',-1]])put(id,'B3','B4',smooth([N.B3,Q(28,34*k),Q(60,46*k),Q(92,34*k),N.B4],1),rd('Lodge Loop',{hill:1,mg:.08}));}
cut('b1','Bm',[620,-3040]);cut('b1x','Bn',[-1500,-4100]);
R('b9','J0','Bm',{bend:5,g:.06,max:.1,out:[.2,-1]},rd('Gorge View Road',{mg:.11,hill:1}));
N.N2=[-1780,-3050];cut('n2','N2',[-1700,-2640]);
R('b11','N2','Bn',{bend:8,g:.07,max:.105,pad:55,box:[-2700,-4700,-600,-2500]},rd('The Procrastinator',{mg:.11,hill:1}));
spur({N,E,cut,put},'h5x',[-1060,3190],170,1,'cloud','Portal to Cloud County');spur({N,E,cut,put},'n1',[-2420,-1650],150,1,'trail','Portal to Trailville');
tidy(N,E,{D:105,min:62,fixed:e=>e.city&&!/^(h3|h4|c8a|v1|v1x|v1xx|v2|g1|m1|k0)$/.test(e.id)||/^(i0|i4|b4b|k4|k4b|b8|b8b)$/.test(e.id),noCut:e=>/^(t0|w1|k0|h6|p2|c|t1|i|r0)/.test(e.id)});for(const e of E)e.p=pack(e.raw);
// node heights: start on the ground, then ease pairs that would need too steep a road between them
{const base=k=>{let q=0;for(let i=0;i<8;i++){const a=i*.785;q+=Math.max(1,M.baseHeight(N[k][0]+Math.cos(a)*50,N[k][1]+Math.sin(a)*50));}return Math.max(4.5,q/8);};const Y={};for(const k in N)Y[k]=base(k);
 for(let t=0;t<400;t++)for(const e of E){let L=0;e.raw.forEach((v,i)=>{if(i)L+=Math.hypot(v[0]-e.raw[i-1][0],v[1]-e.raw[i-1][1]);});const m=(e.mg||.078)*.86*Math.max(10,L-70),d=Y[e.b]-Y[e.a];if(Math.abs(d)>m){const q=(Math.abs(d)-m)/2*Math.sign(d);Y[e.a]+=q;Y[e.b]-=q;}}
 for(const k in N)if(Math.abs(Y[k]-base(k))>.3){Yfix[k]=+Y[k].toFixed(1);if(Math.abs(Y[k]-base(k))>12)console.log('node',k,base(k).toFixed(0),'>',Yfix[k]);}}
// ---------- scenery roads: subdivisions, side roads, driveways and logging spurs you pass but do not ride
const rg=rng(77);let dn=0;const deco=(on,pts,o={})=>{for(const q of pts.slice(6)){const [i,j]=cell(...q);if(sh[j*W+i]<22||busy[j*W+i]>.9||M.city(...q))return 0;}mark(pts,.95);DECO.push({id:'z'+dn++,on,...o,p:pack(pts)});return 1;};
const at=(e,f)=>{const p=e.raw,i=clamp(Math.round(f*(p.length-1)),3,p.length-4),d=[p[i+1][0]-p[i-1][0],p[i+1][1]-p[i-1][1]],l=Math.hypot(...d);return{q:p[i],d:[d[0]/l,d[1]/l]};};
const arm=(e,f,sd,shape,o)=>{const {q,d}=at(e,f),n=[-d[1]*sd,d[0]*sd];return deco(e.id,survey(shape.map(([u,v])=>[q[0]+d[0]*u+n[0]*v,q[1]+d[1]*u+n[1]*v]),24),o);};
const cul=[[[0,0],[8,90],[70,150],[60,230]],[[0,0],[-6,110],[-80,170],[-70,250]],[[0,0],[0,70],[60,120],[150,115],[190,170]],[[0,0],[4,130],[-50,200],[30,280]],[[0,0],[0,90],[-90,100],[-130,160],[-120,230]]];
for(const [ids,gap] of[[['r3','g1','g3'],170],[['m1','k0','t0'],210],[['p3'],200]])for(const id of ids){const e=E.find(x=>x.id===id),L=e.raw.length*14;for(let s=110,k=0;s<Math.min(L-120,1150);s+=gap*(.8+rg()*.5),k++)arm(e,s/L,k%2?1:-1,cul[rg()*5|0],{houses:1});}
const jog=[[[0,0],[0,420]],[[0,0],[0,260],[180,260]],[[0,0],[0,210],[-150,210],[-150,430]],[[0,0],[0,150]]];
for(const [id,gap,t,o] of[['p1',330,jog,{}],['p2',360,jog,{surf:'gravel'}],['p2b',340,jog,{}],['p8',380,jog,{surf:'gravel'}],['p7',330,jog,{}],['p9',300,jog,{}],['l5',420,jog,{surf:'gravel'}],['p0',420,jog,{}],['r0',300,jog,{}],['l4',500,jog,{surf:'gravel'}],['l3',420,cul,{}],['l0',380,cul,{surf:'gravel'}],['l6',560,cul,{}],['r1',380,cul,{}],['r2',360,cul,{surf:'gravel'}],['l7',430,cul,{}],['m3',330,cul,{surf:'gravel'}],['m2',420,cul,{surf:'gravel'}],['n1',480,cul,{surf:'gravel'}],['b0',420,cul,{surf:'gravel'}],['b4',520,cul,{surf:'gravel'}],['n3',560,cul,{}],['d1',520,cul,{}],['d2',520,cul,{surf:'gravel'}],['i1',420,cul,{}],['i2',380,cul,{}],['i3',420,cul,{}],['l1',420,cul,{}],['l8',450,cul,{}],['b7d',500,cul,{surf:'gravel'}],['k2',360,cul,{}],['m4',360,cul,{}]])for(const e of E.filter(x=>x.id===id||x.id===id+'x')){const L=e.raw.length*14;for(let s=150,k=rg()*2|0;s<L-120;s+=gap*(.7+rg()*.7),k++)arm(e,s/L,k%2?1:-1,t[rg()*t.length|0],o);}
// towns get a few short cross streets
for(const t of M.TOWNS){const n=N[t.node];if(!n){console.log('town without node',t.id);continue;}for(const e of E.filter(x=>x.a===t.node||x.b===t.node)){const L=e.raw.length*14;for(const s of[95,175])for(const sd of[-1,1]){const f=e.a===t.node?s/L:1-s/L;arm(e,f,sd,[[0,0],[0,95]],{town:1});}}}
const clean=e=>{const {raw,...o}=e;return o;};
writeFileSync(new URL('../src/net.js',import.meta.url),'// Made by tools/net.mjs\nexport const NET='+JSON.stringify({nodes:N,y:Yfix,edges:E.map(clean),deco:DECO})+';\n');
const len=l=>l.reduce((a,e)=>a+(e.raw?e.raw.length:e.p.length/2)*14,0)/1000;console.log('ridden',E.length,len(E).toFixed(0)+'km','scenery',DECO.length,len(DECO).toFixed(0)+'km');
