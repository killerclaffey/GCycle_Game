// Cycletropolis and the country around it: an original map. x = east, z = south, metres.
import {NET} from './net.js';
import {clamp,lerp,sstep,fbm,ridge,vnoise,hash2} from './util.js';
export const HALF=6144, CELL=8, N=HALF*2/CELL+1;

export const REGIONS={
 port:{name:'Crankwater',tag:'Two rivers, one wooden bridge, too many bikes',x:-60,z:-60,r:560,color:'#ff6f59'},
 moss:{name:'Sprocket Woods',tag:'Old rainforest at the end of the bus line',x:-1650,z:-1650,r:1200,color:'#7fae3e'},
 kettle:{name:'Old Crank',tag:'A grumpy volcano with a road to the top',x:1900,z:-1950,r:1400,color:'#7f9bd8'},
 rim:{name:'Saddleback Hills',tag:'Dry benches, vineyards and a firm seat',x:2550,z:1050,r:1250,color:'#a8568f'},
 petal:{name:'Pedal Flats',tag:'Tulips, dairy cows and flat fast roads',x:250,z:2150,r:1050,color:'#f0a52b'},
 tide:{name:'Freewheel Coast',tag:'Sea stacks, driftwood and salt air',x:-2650,z:1000,r:1200,color:'#35a7b5'},
 maybe:{name:'Mount Derailleur',tag:'Where plans come off the rails',x:-600,z:-4200,r:1750,color:'#6f7fc9'},
 lake:{name:'Bottle Cage Lakes',tag:'Quiet water, loose gravel, loud ducks',x:2500,z:3950,r:1500,color:'#3f9fd0'},
 isle:{name:'The Spacers',tag:'Small round islands. Remove a few to go faster.',x:-4300,z:800,r:950,color:'#f08a5d'},
};
// Small towns: one or two per region, each with its own look and sense of humour
// Five regions you notice, each made of one to three landscapes that blend into each other
export const SUPER={port:'port',tide:'tide',isle:'tide',petal:'petal',moss:'maybe',kettle:'maybe',maybe:'maybe',rim:'rim',lake:'rim'};
export const AREAS={port:REGIONS.port,tide:{...REGIONS.tide,x:-3150,z:-300},petal:{...REGIONS.petal,x:500,z:1950},maybe:{name:'The Granny Gears',tag:'Rainforest, one volcano and mountains that need your easiest gear',x:-600,z:-3050,color:'#6f7fc9'},rim:{name:'Saddleback Hills',tag:'Dry benches, vineyards and long blue lakes',x:3050,z:2350,color:'#a8568f'}};
export const TOWNS=[
 {id:'damp',node:'M2',name:'Dampsock',region:'moss',at:[-2300,-900],r:300,pop:'412, moist',slogan:'Home of the world\u2019s second largest mug',walls:['#6f9a7c','#c9b48a','#8a6a52','#a9bd8a'],roofs:['#3f5f3a','#5a4a3c','#47705a'],awn:['#c8553d','#3f6b5a','#e0a63a'],cabins:1,legs:[['m2x',-1,40,270],['m4',1,30,250],['m3x',-1,34,200]]},
 {id:'salt',node:'T1',name:'Chainstay Bay',region:'tide',at:[-2700,380],r:330,pop:'1,030 and one very old gull',slogan:'Stay for the chowder.',walls:['#f4efe4','#9fd3dc','#f7c9b0','#7fb3c9','#f3e08f'],roofs:['#5f7f8c','#8a9aa0','#c96a55'],awn:['#2f8fa8','#ff6f59','#f4b740'],legs:[['t1',1,30,330],['t0',-1,34,230],['m4',-1,34,130]]},
 {id:'butter',node:'P2',name:'Chamois Butte',region:'petal',at:[-415,2352],r:320,pop:'780 people, 4,100 cows',slogan:'There is no butte.',walls:['#fff3d6','#c2473c','#f2c14e','#8fbad6','#f6d6dd'],roofs:['#6a7378','#8f4a3a','#4b6f7c'],awn:['#c2473c','#3f7fb5','#5d9a4a'],legs:[['p2',1,30,300],['p1',-1,30,280],['p0',-1,30,190],['l5',1,34,200]]},
 {id:'simmer',node:'K1',name:'Bonk',region:'kettle',at:[1000,-1050],r:310,pop:'655, all out of snacks',slogan:'The volcano is dormant. So are most visitors.',walls:['#a9764c','#e9d9bd','#b5563f','#7f9bb8'],roofs:['#3d5a6b','#6b3f36','#4a5a4a'],awn:['#4f7fd1','#e8604c','#f4b740'],cabins:1,legs:[['k0',-1,30,260],['b4',-1,34,230],['k2',1,34,230],['k3',1,34,170]]},
 {id:'cork',node:'R2',name:'Vino Max',region:'rim',at:[2150,1750],r:320,pop:'920, notes of blackberry',slogan:'Every road here is somehow uphill',walls:['#efd9b4','#e2b184','#f3ead8','#d79a78','#c9c29a'],roofs:['#b8583c','#a3553f','#8f5f4a'],awn:['#7a2f5a','#5d7f3a','#e0a63a'],legs:[['r0',-1,30,290],['r1',1,34,250],['r2',1,34,260]]},
 {id:'perhaps',node:'B1',name:'Dropchain',region:'maybe',at:[-600,-2180],r:300,pop:'238, all with black fingers',slogan:'Everyone stops here. Nobody plans to.',walls:['#b98a5c','#e9d9bd','#6f8fae','#c9705a'],roofs:['#46566b','#6b3f36','#3f5a4a'],awn:['#6f7fc9','#e8604c','#f4b740'],cabins:1,legs:[['b0',-1,30,240],['b4',1,34,220],['b1',1,34,170]]},
 {id:'quack',node:'L1',name:'Upper Bottom Bracket',region:'lake',at:[2100,3300],r:310,pop:'504, not counting ducks',slogan:'Please do not feed the mayor. He is a duck.',walls:['#8fc7dc','#f4efe4','#e6b07a','#7fa88a'],roofs:['#4f6f8a','#8f4a3a','#5a6a5a'],awn:['#3f9fd0','#f4b740','#5d9a4a'],cabins:1,legs:[['l0',-1,30,260],['l1',1,30,230],['l3',1,34,200]]},
 {id:'crumb',node:'I1',name:'Headset Harbor',region:'isle',at:[-3980,60],r:300,pop:'166 people, 1 bakery',slogan:'The ferry left. Take the bridge.',walls:['#ffd9c2','#f7efe0','#8fd0cf','#f3e08f','#f3a7a0'],roofs:['#c96a55','#5f8a9a','#7a7f8a'],awn:['#f08a5d','#2f8fa8','#fff3df'],legs:[['i1',1,30,210],['i2',1,34,190]]},
];
export const HOODS=[{name:'Riverfront',x:20,z:-250,r:210},{name:'The Point',x:80,z:90,r:150},{name:'Lower Gear',x:220,z:560,r:320},{name:'West Bank',x:-520,z:-60,r:260},{name:'Chainring Park',x:-820,z:-450,r:290}];
export const townAt=(x,z)=>TOWNS.find(t=>Math.hypot(x-t.at[0],z-t.at[1])<t.r);
// Downtown street grid: 64 m blocks, 8 m streets
export const CORE=[110,-130],GRID=[{o:[-40,-60],u:[.9877,-.1564],v:[-.1564,.9877]},{o:[-330,70],u:[1,0],v:[0,1]}]; // downtown lines up with the river
GRID[0].v=[.1564,.9877].map((q,i)=>i?q:-q);GRID[0].u=[GRID[0].v[1],-GRID[0].v[0]];
export const gridOf=(x,z)=>x>-170&&z<250&&z>-700&&x<430&&!(x>150&&chan(SKITTER,x,z)<400&&sideS(x,z))?0:1;
const sideS=(x,z)=>{let b=1e9,r=0;for(let i=1;i<SKITTER.length;i++){const p=SKITTER[i-1],q=SKITTER[i],m=(p[0]+q[0])/2-x,n=(p[1]+q[1])/2-z,d=m*m+n*n;if(d<b){b=d;r=(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]);}}return r<0;}; // left bank: across the Skitter from downtown
export const toGrid=(f,x,z)=>{const g=GRID[f],a=x-g.o[0],b=z-g.o[1];return[a*g.u[0]+b*g.u[1],a*g.v[0]+b*g.v[1]];};
export const fromGrid=(f,u,v)=>{const g=GRID[f];return[g.o[0]+u*g.u[0]+v*g.v[0],g.o[1]+u*g.u[1]+v*g.v[1]];};
const inTown=(x,z)=>{if(x>-190&&x<420&&z>-640&&z<260&&!(x>330&&z>-300))return Math.hypot(x-CORE[0],(z-CORE[1])*.8)*1.35;const w=Math.hypot((x+560)*.95,(z+90)*.8);if(x<-200&&w<330)return 445+w*.55;const q=Math.hypot(x-330,(z-560)*.95);if(q<330&&z>200)return 445+q*.6;return 999;};
export function city(x,z){const c=inTown(x,z);if(c>690)return null;const f=gridOf(x,z),[p,q]=toGrid(f,x,z),i=Math.floor((p+4)/64),j=Math.floor((q+4)/64),u=p+4-i*64,v=q+4-j*64;return{c,f,i,j,u,v,street:u<8||v<8,park:hash2(i+400+f*77,j+811)<.12&&c>120};}
export const RK=Object.keys(REGIONS),NR=RK.length;
const tmpW=new Float64Array(NR),RG=RK.map(k=>REGIONS[k]);
export function regionWeights(x,z,out=tmpW){let s=0;const wx=x+fbm(x*.0016,z*.0016,2)*330,wz=z+fbm(x*.0016+9,z*.0016+4,2)*330;
 for(let i=0;i<NR;i++){const r=RG[i],a=wx-r.x,b=wz-r.z;let d=Math.sqrt(a*a+b*b)/r.r;if(i===1){const a=wx-930,b=wz-20;d=Math.min(d,Math.sqrt(a*a+b*b)/420+.12);} // a belt of forest starts across the Skitter
  const w=1/Math.pow(.14+d,5.2);out[i]=w;s+=w;}
 for(let i=0;i<NR;i++)out[i]/=s;return out;}
export function regionAt(x,z){const w=regionWeights(x,z);let b=0;for(let i=1;i<NR;i++)if(w[i]>w[b])b=i;return RK[b];}
// ---------- water. Rivers and lakes are chains of points with a half-width, bent into smooth curves and baked into a
// distance grid, so shorelines get bends, bays, points and narrows instead of straight edges and ovals.
const spl=(l,st=26)=>{const o=[];for(let i=0;i<l.length-1;i++){const a=l[i-1]||l[i],b=l[i],c=l[i+1],d=l[i+2]||c,n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)));}}o.push(l.at(-1));return o;};
const RAMBLE=spl([[3350,-6500,40],[3080,-6060,42],[3190,-5640,44],[2820,-5360,46],[2430,-5420,46],[2160,-5120,48],[2230,-4720,50],[1960,-4440,50],[1560,-4480,52],[1290,-4180,54],[1400,-3800,54],[1210,-3480,56],[860,-3420,56],[640,-3130,58],[730,-2790,58],[590,-2480,52],[380,-2250,50],[330,-1960,58],[470,-1680,64],[330,-1390,70],[60,-1230,78],[-90,-980,84],[-60,-700,90],[-112,-420,95],[-172,0,97],[-250,300,108],[-420,520,130]]),
 SKITTER=spl([[4700,-900,20],[4380,-760,22],[4180,-480,24],[3900,-520,26],[3700,-330,30],[3050,-340,34],[2820,-190,32],[2560,-250,31],[2380,-450,30],[2110,-430,30],[1960,-230,31],[1720,-190,31],[1560,-370,32],[1340,-460,33],[1170,-300,33],[960,-290,34],[800,-470,34],[620,-590,35],[450,-490,35],[375,-300,36],[335,-90,36],[215,150,36],[30,262,38],[-150,320,42]]),
 WATER=[
 // Upper Lower Lake: a long bent valley lake with two arms and a narrows
 spl([[2280,4560,60],[2520,4390,150],[2800,4220,215],[3050,4090,120],[3270,3990,95],[3500,3870,200],[3700,3700,150],[3830,3500,70]]),spl([[2760,4230,150],[2700,3980,95],[2610,3790,45]]),spl([[3480,3900,150],[3620,4150,110],[3660,4400,50]]),
 // Heron Lake
 spl([[1080,4290,40],[1230,4210,105],[1420,4180,140],[1580,4080,80],[1740,4060,45]]),spl([[1400,4180,110],[1450,4350,60]]),
 // the one below the vineyards
 spl([[3060,2580,35],[3220,2500,95],[3400,2450,120],[3530,2320,70],[3640,2210,30]]),
 // east lake, long and thin
 spl([[4690,2820,35],[4620,3010,80],[4510,3200,115],[4530,3420,130],[4440,3620,60],[4470,3780,25]]),
 // Wagon Lake on the edge of town
 spl([[1500,170,30],[1440,300,95],[1330,430,120],[1290,600,105],[1360,770,125],[1330,930,60],[1250,1020,25]]),spl([[1330,620,90],[1480,680,55]]),
 // the widening of the Skitter
 spl([[3000,-350,60],[3150,-370,105],[3330,-300,125],[3500,-340,90],[3680,-330,40]])];
const WG=16,WN=HALF*2/WG+1,wgR=new Float32Array(WN*WN).fill(900),wgL=new Float32Array(WN*WN).fill(900);
{const paint=(g,l,R)=>{for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],m=R+Math.max(p[2],q[2]),x0=Math.max(0,Math.floor((Math.min(p[0],q[0])-m+HALF)/WG)),x1=Math.min(WN-1,Math.ceil((Math.max(p[0],q[0])+m+HALF)/WG)),z0=Math.max(0,Math.floor((Math.min(p[1],q[1])-m+HALF)/WG)),z1=Math.min(WN-1,Math.ceil((Math.max(p[1],q[1])+m+HALF)/WG)),dx=q[0]-p[0],dz=q[1]-p[1],L=dx*dx+dz*dz||1;
  for(let b=z0;b<=z1;b++)for(let a=x0;a<=x1;a++){const X=a*WG-HALF-p[0],Z=b*WG-HALF-p[1],t=clamp((X*dx+Z*dz)/L,0,1),d=Math.hypot(X-dx*t,Z-dz*t)-lerp(p[2],q[2],t);if(d<g[b*WN+a])g[b*WN+a]=d;}}};
 paint(wgR,RAMBLE,700);paint(wgR,SKITTER,420);for(const l of WATER)paint(wgL,l,420);}
const grid=(g,x,z)=>{const u=clamp((x+HALF)/WG,0,WN-1.001),v=clamp((z+HALF)/WG,0,WN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*WN+i;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+WN]*(1-a)+g[k+WN+1]*a)*b;};
export const river=(x,z)=>grid(wgR,x,z);
const lakeD=(x,z)=>grid(wgL,x,z);
function chan(l,x,z){let b=999;for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i];const dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)-lerp(p[2],q[2],t);if(d<b)b=d;}return b;}
// islands: each a few overlapping lobes, so they get coves and points
const ISL=[[-4000,60,330],[-3820,-110,210],[-4190,220,220],[-3930,300,170],[-4850,700,340],[-5030,900,250],[-4700,960,190],[-4980,470,170],[-4180,1640,300],[-4010,1500,200],[-4330,1790,190],[-4080,1830,160],[-4560,-160,120],[-4660,-60,90],[-5250,1500,110],[-5200,1610,80],[-3560,820,80],[-3500,900,60]];
// >0 = land metres-ish from shore, <0 = water
export function shore(x,z){
 const w1=fbm(x*.0011+7,z*.0011,3),w2=fbm(x*.0034,z*.0034,3),w3=fbm(x*.011,z*.011,2),wob=w2*95+w3*26;
 let d=x-(-3080+Math.sin(z*.0011+1)*150)+w1*420+w2*170+w3*30;        // ocean: headlands and bays
 {const e=Math.hypot((x+1000)/850,(z-650)/480);d=Math.min(d,(e-1)*520+w1*70+w2*120+w3*26);} // the inlet: town sits at its head
 {const ax=-1450,az=880,bx=-3700,bz=2250,t=clamp(((x-ax)*(bx-ax)+(z-az)*(bz-az))/((bx-ax)**2+(bz-az)**2),0,1);d=Math.min(d,Math.hypot(x-lerp(ax,bx,t),z-lerp(az,bz,t)-Math.sin(t*6.5)*90)-(135+t*190)+w2*150+w3*26);}
 const rv=river(x,z);if(rv<300)d=Math.min(d,rv+w2*22+w3*9);
 let is=-999;if(x<-3200)for(const [ix,iz,ir] of ISL)is=Math.max(is,ir-Math.hypot(x-ix,z-iz));d=Math.max(d,is+w2*110+w3*34);
 const lk=lakeD(x,z);if(lk<380)d=Math.min(d,lk+w2*70+w3*24);
 return d;}
const wB=new Float64Array(NR);
const LODGE=[-560,-3730];
// mountain ranges: spines with a height and a half-width. Ridges branch off them and foothills step down to the water.
const SPINE=[[[-2500,-6300,620,1100],[-1750,-5600,760,1250],[-1150,-4900,860,1300],[-650,-4300,900,1350],[-900,-3500,480,900],[-1450,-2700,190,800],[-1900,-1900,120,700]],
 [[900,-6400,560,1000],[1000,-5700,480,900]],
 [[3900,-6400,760,1300],[4300,-5200,720,1300],[4000,-4200,560,1200],[3300,-3400,230,1000],[2700,-2700,170,900],[1900,-1950,100,800]],
 [[4300,-5200,720,1300],[5500,-3900,760,1200],[5700,-2300,680,1100],[5900,-600,600,1000],[5900,1300,540,950],[6000,3200,500,950],[5800,5200,440,1000],[4400,6100,360,900],[2600,6300,300,850],[400,6400,240,800]]];
const upG=new Float32Array((HALF*2/64+1)**2),UN=HALF*2/64+1;for(let j=0;j<UN;j++)for(let i=0;i<UN;i++){const x=i*64-HALF,z=j*64-HALF;let m=0;for(const l of SPINE)for(let k=1;k<l.length;k++){const p=l[k-1],q=l[k],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)/lerp(p[3],q[3],t);if(d<1){const v=lerp(p[2],q[2],t)*Math.pow(1-d,1.35);m=Math.max(m,v)+Math.min(m,v)*.12;}}upG[j*UN+i]=m;}
const uplift=(x,z)=>{const u=clamp((x+HALF)/64,0,UN-1.001),v=clamp((z+HALF)/64,0,UN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*UN+i;return(upG[k]*(1-a)+upG[k+1]*a)*(1-b)+(upG[k+UN]*(1-a)+upG[k+UN+1]*a)*b;};
// the bluff above the inlet: high at the coast end, running down to the west bank
export const bluff=(x,z)=>{const n=z-lerp(330,120,clamp((x+1900)/1000,0,1));return 92*sstep(-760,-1560,x)*sstep(-2420,-1900,x)*sstep(-640,-330,n)*sstep(330,200,n);};
export const rolls=(x,z)=>sstep(2420,2800,z+fbm(x*.002+3,z*.002,2)*160)*sstep(4650,4250,z)*sstep(-2250,-1850,x)*sstep(2050,1650,x);
export function baseHeight(x,z){
 const s=shore(x,z);if(s<-95)return -16;
 const w=regionWeights(x,z,wB);
 const n=fbm(x*.0022,z*.0022,4),n2=fbm(x*.009,z*.009,3);
 let h=0;
 h+=w[0]*(8.5+n*2);
 h+=w[1]*(44+n*46+n2*8);
 h+=w[2]*(66+n*28+n2*7);
 h+=w[3]*(52+n*46+n2*3);
 h+=w[4]*(13+n*7);
 h+=w[5]*(24+n*30+n2*5);
 h+=w[6]*(74+n*42+n2*7)+w[7]*(26+n*24+n2*4)+w[8]*(19+n*18+n2*4);
 {const q=rolls(x,z);if(q>0){const a=x+fbm(x*.0015,z*.0015+8,2)*260,b=z+fbm(x*.0015+5,z*.0015,2)*260;h+=q*(15+11*Math.sin(a*.0142)*Math.cos(b*.0049+1)+12*Math.sin(b*.0151+a*.0035)+6*Math.sin(a*.0083-b*.0061));}}
 // ranges: warped ridges scaled by the uplift under them
 const up=uplift(x,z);if(up>1){const wx=x+n*420,wz=z+fbm(x*.0022+40,z*.0022+9,3)*420,r=ridge(wx*.00085+3,wz*.00085,5);h+=up*(.34+.9*r)*(1-.55*w[0]);}
 // Old Kettle
 const kx=x-1900,kz=z+1950,kd=Math.hypot(kx,kz),ka=Math.atan2(kz,kx);
 if(kd<1700){const cr=1+.12*Math.sin(ka*5+kd*.0025)+.06*Math.sin(ka*11+kd*.003);const t=clamp(1-kd/(1560*cr),0,1);let c=430*Math.pow(t,1.25);
  c+=t*(1-t)*110*(ridge(x*.0032,z*.0032,4)-.5);h+=c;const rim=sstep(620,430,kd);if(rim>0){const base=lerp(392,250,sstep(352,255,kd))+66;h=lerp(h,base,rim);}}
 // Mount Maybe
 {const mx=x+650,mz=z+4300,md=Math.hypot(mx,mz);if(md<2500){const a=Math.atan2(mz,mx),cr=1+.16*Math.sin(a*5+1+md*.0011)+.08*Math.sin(a*9-md*.0017),t=clamp(1-md/(1750*cr),0,1);h+=620*Math.pow(t,1.35)+t*(1-t)*200*(ridge(x*.0026+5,z*.0026,4)-.5);
  const bd=Math.hypot(x-LODGE[0],z-LODGE[1]);if(bd<900){const q=sstep(900,60,bd);h=lerp(h,Math.max(h,930-bd*.42),q);if(bd<230)h=lerp(h,905,sstep(230,120,bd));}}}
 // rivers cut valleys: steep walls in high ground, wide flats low down
 {const rv=river(x,z);if(rv<640){const fl=9+Math.max(0,-z-700)*.006,q=sstep(20,300+n*170,rv+n2*30);const cut=fl+(h-fl)*q;if(h>fl)h=lerp(h,cut,.88);}}
 // Chainring Park, the town's own hill, and the bluff
 h+=70*Math.exp(-((x+880)**2+(z+520)**2)/(2*250*250));
 h+=bluff(x,z);
 // the wall above Corkscrew
 h+=78*Math.exp(-((x-2640)**2+(z-1090)**2)/(2*230*230));
 const cl=clamp(bluff(x,z)/60,0,1),coast=lerp(lerp(sstep(0,120,s),sstep(0,300,s),clamp(w[0]+w[4]*.5,0,1)),sstep(0,46,s),cl);
 if(s>0)h=lerp(1.2,h,coast);else h=lerp(1.2,-16,sstep(0,-90,s));
 return h;}

// The road network is designed in tools/net.mjs and baked into net.js
export const NODES=NET.nodes;
const un=(p,q)=>{const o=[];let x=0,z=0;for(let i=0;i<p.length;i+=2){x+=p[i];z+=p[i+1];o.push([x,z]);}return o;};
export const EDGES=NET.edges.map(e=>({...e,pts:un(e.p)})),DECO=NET.deco.map(e=>({...e,deco:1,pts:un(e.p)})),ROADS=[...EDGES,...DECO];
export const EMAP=Object.fromEntries(EDGES.map(e=>[e.id,e])),CITY_E=EDGES.filter(e=>e.city).map(e=>e.id);

for(const t of TOWNS){t.at=NODES[t.node];t.legs=EDGES.filter(e=>(e.a===t.node||e.b===t.node)&&e.surf!=='trail').map(e=>[e.id,e.a===t.node?1:-1,30,Math.min(250,Math.hypot(e.pts[0][0]-e.pts.at(-1)[0],e.pts[0][1]-e.pts.at(-1)[1])-60)]);}
const STEP=4;
function catmull(pts,closed,pre,post){ // centripetal-ish dense sampling
 const out=[];const n=pts.length;
 for(let i=0;i<n-1;i++){const p1=pts[i],p2=pts[i+1];
  const p0=i?pts[i-1]:pre?pre:closed?pts[n-2]:[2*p1[0]-p2[0],2*p1[1]-p2[1]],p3=i<n-2?pts[i+2]:post?post:closed?pts[1]:[2*p2[0]-p1[0],2*p2[1]-p1[1]];
  const d=(a,b)=>Math.max(1e-3,Math.sqrt(Math.hypot(a[0]-b[0],a[1]-b[1])));
  const t1=d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3);
  for(let k=0;k<60;k++){const t=lerp(t1,t2,k/60);const f=j=>{const A1=(t1-t)/t1*p0[j]+t/t1*p1[j],A2=(t2-t)/(t2-t1)*p1[j]+(t-t1)/(t2-t1)*p2[j],A3=(t3-t)/(t3-t2)*p2[j]+(t-t2)/(t3-t2)*p3[j];
    const B1=(t2-t)/t2*A1+t/t2*A2,B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;return(t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2;};out.push([f(0),f(1)]);}}
 out.push(pts[n-1].slice());return out;}
// punches put in by hand: the three farm rollers, and the dips where Lookout Road drops into its coves
const KICK={h6:[[190,300,8],[490,300,9.5],[790,300,11]],t0:[[430,240,-6],[780,250,-7],[1110,220,-5.5]]};
function smoothBase(x,z){let s=0;for(let i=0;i<8;i++){const a=i*.785;s+=Math.max(1,baseHeight(x+Math.cos(a)*50,z+Math.sin(a)*50));}return s/8;}
export function buildRoads(){
 const nodeY={};for(const k in NODES)nodeY[k]=Math.max(4.5,smoothBase(...NODES[k]));
 for(const k in NET.y||{})nodeY[k]=NET.y[k];
 for(const e of ROADS){if(e.deco){const P=EMAP[e.on];const q=e.pts[0];if(P){let b=1e9;for(let i=0;i<=P.n;i++){const d=(P.X[i]-q[0])**2+(P.Z[i]-q[1])**2;if(d<b){b=d;nodeY[e.id+'a']=P.Y[i];}}}else nodeY[e.id+'a']=nodeY[e.on]??Math.max(4,smoothBase(...q));const z=e.pts.at(-1);nodeY[e.id+'b']=NODES[e.to]?nodeY[e.to]:Math.max(4,smoothBase(...z));e.a=e.id+'a';e.b=e.id+'b';}
  const raw=e.pts;
  const cum=[0];for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const L=cum.at(-1),n=Math.round(L/STEP),X=new Float32Array(n+1),Z=new Float32Array(n+1),Y=new Float32Array(n+1),br=new Uint8Array(n+1);
  let j=0;for(let i=0;i<=n;i++){const s=i/n*L;while(j<raw.length-2&&cum[j+1]<s)j++;const t=(s-cum[j])/Math.max(1e-6,cum[j+1]-cum[j]);X[i]=lerp(raw[j][0],raw[j+1][0],t);Z[i]=lerp(raw[j][1],raw[j+1][1],t);}
  const st=L/n,pin=Math.ceil(26/st);
  for(let i=0;i<=n;i++){const b=baseHeight(X[i],Z[i]);br[i]=b<-.5?1:0;Y[i]=br[i]?(e.deck||6.5):Math.max(4,smoothBase(X[i],Z[i]));}
  if(e.span)for(let i=0;i<=n;i++){Y[i]=lerp(nodeY[e.a],nodeY[e.b],i/n);} // high bridge straight across a gorge
  const fl=regionAt(X[n>>1],Z[n>>1]),passes=KICK[e.id]&&e.roll?1600:e.roll?60:e.hill?70:fl==='petal'||fl==='lake'?1500:fl==='port'||fl==='tide'||fl==='isle'?600:240;let a=Y,b=new Float32Array(n+1);
  if(e.deco&&!NODES[e.to]){const r=(e.mg||.078)*st*Math.max(1,n-2*pin-2);nodeY[e.b]=clamp(nodeY[e.b],nodeY[e.a]-r,nodeY[e.a]+r);}
  const fix=q=>{for(let i=0;i<=pin;i++){q[i]=nodeY[e.a];q[n-i]=nodeY[e.b];}};
  fix(a);
  for(let p=0;p<passes;p++){for(let i=0;i<=n;i++){const l=Math.max(0,i-1),r=Math.min(n,i+1);b[i]=(a[l]+2*a[i]+a[r])/4;}[a,b]=[b,a];fix(a);}
  const MG=(e.mg||.078)*st; // grade limit: Lipschitz envelope, then lift back up to the fixed ends
  for(let i=1;i<=n;i++)a[i]=Math.min(a[i],a[i-1]+MG);for(let i=n-1;i>=0;i--)a[i]=Math.min(a[i],a[i+1]+MG);
  for(let i=0;i<=n;i++)a[i]=Math.max(a[i],nodeY[e.a]-MG*Math.max(0,i-pin),nodeY[e.b]-MG*Math.max(0,n-i-pin));
  for(let i=0;i<=n;i++)a[i]=Math.min(a[i],nodeY[e.a]+MG*Math.max(0,i-pin),nodeY[e.b]+MG*Math.max(0,n-i-pin));
  for(let p=0;p<14;p++){for(let i=0;i<=n;i++){const l=Math.max(0,i-1),r=Math.min(n,i+1);b[i]=(a[l]+2*a[i]+a[r])/4;}[a,b]=[b,a];a[0]=nodeY[e.a];a[n]=nodeY[e.b];}
  for(const [q,w,h] of KICK[e.id]||[])for(let i=0;i<=n;i++){const t=(i*st-q)/w;if(t>0&&t<1)a[i]+=h*Math.sin(t*Math.PI)**2;}
  // nothing in any world is steeper than 15%: midway between the tightest curves above and below that hold the limit
  {const C=.147*st,lo=a.slice(),hi=a.slice();for(let i=1;i<=n;i++){lo[i]=Math.min(lo[i],lo[i-1]+C);hi[i]=Math.max(hi[i],hi[i-1]-C);}for(let i=n-1;i>=0;i--){lo[i]=Math.min(lo[i],lo[i+1]+C);hi[i]=Math.max(hi[i],hi[i+1]-C);}for(let i=0;i<=n;i++)a[i]=(lo[i]+hi[i])/2;}
  e.X=X;e.Z=Z;e.Y=a;e.br=br;e.n=n;e.len=L;e.st=st;
 }
 // two roads that cross on the level meet at the same height
 for(const [p,q] of [['k5','b7c']]){const A=EMAP[p],B=EMAP[q];if(!A||!B)continue;let bd=1e9,a=0,b=0;for(let i=12;i<A.n-12;i++)for(let j=12;j<Math.min(B.n-12,400);j++){const d=(A.X[i]-B.X[j])**2+(A.Z[i]-B.Z[j])**2;if(d<bd){bd=d;a=i;b=j;}}if(bd>60)continue;const h=(B.Y[b]-A.Y[a])/2;for(const [e,c,s] of [[A,a,1],[B,b,-1]])for(let i=0;i<=e.n;i++){const t=Math.min(1,Math.abs(i-c)/Math.min(c,60));e.Y[i]+=s*h*(.5+.5*Math.cos(Math.PI*t));}}
 return nodeY;}
export function edgePoint(e,s,out){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,t=f-i;out.x=lerp(e.X[i],e.X[i+1],t);out.y=lerp(e.Y[i],e.Y[i+1],t);out.z=lerp(e.Z[i],e.Z[i+1],t);return out;}
export function edgeGrade(e,s){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,a=Math.max(0,i-3),b=Math.min(e.n,i+4);return(e.Y[b]-e.Y[a])/((b-a)*e.st);}
export function edgeDir(e,s){const f=clamp(s/e.st,0,e.n-1e-4),i=f|0,a=Math.max(0,i-1),b=Math.min(e.n,i+2);const dx=e.X[b]-e.X[a],dz=e.Z[b]-e.Z[a],l=Math.hypot(dx,dz);return[dx/l,dz/l];}

// Height grid conformed to the roads
export function buildHeights(progress){
 const H=new Float32Array(N*N),D=new Float32Array(N*N).fill(999),B=new Float32Array(N*N).fill(999),WY=new Float64Array(N*N),WW=new Float64Array(N*N);
 const R=11;
 for(const e of ROADS)for(let i=0;i<=e.n;i++){if(e.br[i]||e.Y[i]-baseHeight(e.X[i],e.Z[i])>9&&e.br[Math.min(e.n,i+30)]+e.br[Math.max(0,i-30)]>0)continue;
  const gx=Math.round((e.X[i]+HALF)/CELL),gz=Math.round((e.Z[i]+HALF)/CELL);
  for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const ix=gx+a,iz=gz+b;if(ix<0||iz<0||ix>=N||iz>=N)continue;const dx=ix*CELL-HALF-e.X[i],dz=iz*CELL-HALF-e.Z[i],d=Math.sqrt(dx*dx+dz*dz);if(d>88)continue;const k=iz*N+ix;if(d<D[k])D[k]=d;const c=e.cliff?d*2.1:d;if(c>88)continue;if(c<B[k])B[k]=c;const w=1/(d*d*d*d+30);WY[k]+=w*e.Y[i];WW[k]+=w;}}
 for(let iz=0;iz<N;iz++){for(let ix=0;ix<N;ix++){const k=iz*N+ix;let h=baseHeight(ix*CELL-HALF,iz*CELL-HALF);if(B[k]<88)h=lerp(WY[k]/WW[k]-.22,h,sstep(17,86,B[k]));H[k]=h;}if(progress&&iz%128===0)progress(iz/N);}
 // Lookout Road: nothing on the sea side stands taller than the road, so the view stays open all the way
 for(const e of EDGES)if(e.cliff)for(let i=4;i<e.n-4;i+=2){const sr=shore(e.X[i],e.Z[i]),gx=Math.round((e.X[i]+HALF)/CELL),gz=Math.round((e.Z[i]+HALF)/CELL);if(sr>120)continue;for(let b=-14;b<=14;b++)for(let a=-14;a<=14;a++){const k=(gz+b)*N+gx+a,x=(gx+a)*CELL-HALF,z=(gz+b)*CELL-HALF,d=Math.hypot(x-e.X[i],z-e.Z[i]);if(d<11||d>112||d>D[k]*1.12+3)continue;const s=shore(x,z);if(s<sr-6)H[k]=Math.min(H[k],Math.max(s>0?1.2:-16,e.Y[i]-.5-Math.max(0,d-13)*.5));}}
 // the ground never comes up through a road
 for(const e of ROADS)for(let i=0;i<=e.n;i++){if(e.br[i])continue;const y=e.Y[i]-.12,r=9.5,x0=Math.floor((e.X[i]-r+HALF)/CELL),x1=Math.ceil((e.X[i]+r+HALF)/CELL),z0=Math.floor((e.Z[i]-r+HALF)/CELL),z1=Math.ceil((e.Z[i]+r+HALF)/CELL);for(let b=z0;b<=z1;b++)for(let a=x0;a<=x1;a++){if(a<0||b<0||a>=N||b>=N)continue;const d=Math.hypot(a*CELL-HALF-e.X[i],b*CELL-HALF-e.Z[i]);if(d<12.5){const k=b*N+a;if(H[k]>y+d*.03)H[k]=y+d*.03;}}}
 return{H,D};}
export function heightAt(H,x,z){const fx=clamp((x+HALF)/CELL,0,N-1.001),fz=clamp((z+HALF)/CELL,0,N-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*N+i;
 // match the mesh triangulation (diagonal from +x to +z)
 return u+v<1?H[k]+(H[k+1]-H[k])*u+(H[k+N]-H[k])*v:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-u)+(H[k+1]-H[k+N+1])*(1-v);}

export {ROUTES} from './routes.js';
