// Trailville: a small town in a creek valley with a mountain, a mossy forest, a sandstone rim and a scatter of kettle lakes around it.
import {clamp,lerp,sstep,fbm,ridge} from './util.js';import {spl,field,spines,weights} from './land.js';
export const K=.82,HALF=4096*.82,CELL=16/3*.82,N=1537,soft=14,pin=12,passes=26,NAME='Trailville',bridge=5;
export const REGIONS={
 town:{name:'Trailville',tag:'Where the bike lane is the road',at:[[0,200,520]],color:'#e8604c'},
 send:{name:'Mount Sendmore',tag:'Four ways up, seven ways down, four stone faces, all in helmets',at:[[250,-2650,1350]],color:'#7b83c4'},
 loam:{name:'The Loam Zone',tag:'Moss, roots, ferns, and dirt you could frost a cake with',at:[[-2500,-500,1350],[-2700,-2300,700]],color:'#4f8a45'},
 rock:{name:'The Rock Garden',tag:'Sandstone slabs that grip better than your tires do',at:[[2600,-300,1350],[2500,-2200,700]],color:'#c9713c'},
 pot:{name:'The Potholes',tag:'Little lakes, oak hills, and a trail that never stops turning',at:[[-200,2700,1500],[-2200,2300,900],[2100,2300,900]],color:'#3f9fd0'},
};
export const RK=Object.keys(REGIONS),rw0=weights(REGIONS,330,1.4),regionWeights=(x,z,o)=>rw0(x/K,z/K,o);
export const regionAt=(x,z)=>{const w=regionWeights(x,z);let b=0;for(let i=1;i<RK.length;i++)if(w[i]>w[b])b=i;return RK[b];};
export const TOWNS=[{id:'trail',node:'Q',name:'Trailville',main:1}];
const CR=[[[-1350,-4300,4],[-1250,-3500,5],[-900,-2900,5],[-1000,-2200,6],[-700,-1600,6],[-820,-1000,7],[-480,-560,7],[-400,-60,8],[-190,340,8],[-260,760,9],[60,1150,9],[-60,1600,10],[-330,2000,12]],
 [[3400,-1500,4],[2700,-1250,5],[2150,-900,5],[1500,-760,6],[1000,-350,6],[620,-240,7],[330,60,7],[60,480,8],[-190,640,8]],
 [[-3500,700,4],[-2800,640,5],[-2100,900,5],[-1400,880,6],[-900,1200,7],[-420,1150,8],[-60,1250,8]]].map(l=>spl(l,22));
const LK=[[[-900,2060,30],[-620,2240,110],[-260,2160,130],[-60,2330,80],[40,2520,40]],[[-560,2260,90],[-640,2560,70],[-560,2780,24]],[[880,2280,30],[1050,2420,85],[1240,2360,70],[1330,2520,30]],[[-1900,2350,28],[-1760,2480,76],[-1560,2440,64],[-1500,2600,26]],[[300,3130,26],[480,3200,74],[640,3120,40]],[[1950,1850,22],[2060,1960,60],[2200,1930,34]],[[-1100,3220,24],[-960,3300,62],[-800,3250,30]],[[2350,2850,24],[2480,2960,66],[2640,2900,30]],[[-2850,1750,22],[-2740,1850,58],[-2610,1830,26]]].map(l=>spl(l,18));
const crD=field(4096,12,CR,420),lkD=field(4096,12,LK,420);export const river=(x,z)=>crD(x/K,z/K)*K;
function shore0(x,z){const w=fbm(x*.006,z*.006,3),w3=fbm(x*.02,z*.02,2);return Math.min(crD(x,z)+w3*4,lkD(x,z)+w*42+w3*12);}
const up=spines(4096,[[[-900,-4400,240,900],[300,-3150,400,1450],[900,-2500,190,900]],[[300,-3150,330,1100],[-250,-2150,170,800]],[[-3500,-2600,170,900],[-2850,-900,215,1150],[-2700,200,120,800]],[[4200,-2600,190,1000],[3000,-1900,120,800]],[[3900,-900,200,1100],[2900,-350,185,1000],[2750,700,120,800]],[[-3700,3900,90,900],[0,4300,80,800],[3700,3900,90,900]]],1.2);
const wB=new Float64Array(5);
function base0(x,z){const s=shore0(x,z);if(s<-80)return-14;const w=rw0(x,z,wB),n=fbm(x*.0034,z*.0034,4),n2=fbm(x*.013,z*.013,3);
 const kame=Math.max(0,fbm(x*.0052+20,z*.0052,3));
 let h=w[0]*(9+n*3)+w[1]*(34+n*22+n2*7)+w[2]*(30+n*26+n2*7)+w[3]*(28+n*20+n2*3)+w[4]*(12+60*kame+n2*7);
 const u=up(x,z);if(u>1){const wx=x+n*190,wz=z+fbm(x*.0034+40,z*.0034+9,3)*190;h+=u*(.5+.72*ridge(wx*.0014+3,wz*.0014,5));}
 // sandstone steps up in benches
 if(w[3]>.2){const st=26,q=h/st,f=q-Math.floor(q),t=(Math.floor(q)+sstep(.30,.72,f))*st;h=lerp(h,t,clamp((w[3]-.2)*1.3,0,.8));}
 const cv=crD(x,z);if(cv<400){const cut=lerp(5,h,sstep(6,(w[0]>.4?330:210)+n*70,cv));if(h>5)h=lerp(h,cut,.94);}
 if(s>0)h=lerp(1.2,h,sstep(0,60,s));else h=lerp(1.2,-12,sstep(0,-46,s));return h;}

export const baseHeight=(x,z)=>base0(x/K,z/K)*K,shore=(x,z)=>shore0(x/K,z/K)*K;
export const design={HALF:4096,baseHeight:base0,shore:shore0,soft,bridge,edge:3720};
