// Cloud County: big prairie in the east, a wide ranch valley in the north, golden hills in the south west, high mining country in the west.
import {clamp,lerp,sstep,fbm,ridge,vnoise} from './util.js';import {spl,field,spines,weights} from './land.js';
// Everything below is drawn on an 18 km sheet and shrunk to 13 km, so something new turns up every few minutes.
export const K=.7,HS=.6,HALF=6451.2,CELL=8.4,N=1537,soft=34,pin=20,passes=60,NAME='Cloud County';const HALF0=9216;
export const REGIONS={
 basin:{name:'Flatbar Basin',tag:'Dead straight roads, windmills, irrigation and cows with opinions',at:[[4300,2600,3000],[2300,4300,1900],[6300,4300,1700]],color:'#b9b23c'},
 wash:{name:'The Washboards',tag:'The grassy rim above the basin, and no two flat miles',at:[[5600,-2700,1900],[8700,1500,1000],[3700,8100,1700],[7600,7900,1500]],color:'#c9a23c'},
 steam:{name:'Steamroller Valley',tag:'Fast ranch roads, hay barns and hot springs beside a drowned canyon',at:[[-600,-5300,2500],[-3300,-7300,1700],[2300,-4300,1800]],color:'#6da04c'},
 otter:{name:'Otter Side',tag:'Golden hills, old oaks and otters who judge you',at:[[-4300,5900,2500],[-1900,7300,1700]],color:'#d98b2e'},
 thin:{name:'The Thin Air',tag:'Old mining roads that run out of trees, then out of oxygen',at:[[-7000,-1500,2600],[-7300,-6000,2300],[-7600,2200,1500]],color:'#7b83c4'},
 grit:{name:'Grand Cassette',tag:'The town the dam workers built, and forgot to leave',at:[[-900,500,900]],color:'#b9573c'},
};
export const TOWNS=[{id:'grit',node:'G',name:'Grand Cassette',main:1},{id:'rattle',node:'D4',name:'Rattle'},{id:'soft',node:'S3',name:'Soft Pedal Springs'},{id:'otterly',node:'O2',name:'Otterly'},{id:'gasp',node:'T3',name:'Gasp'},{id:'cattle',node:'C6',name:'Cattle Grid'}];
export const RK=Object.keys(REGIONS),rw0=weights(REGIONS,700,.5);
export const regionWeights=(x,z,o)=>rw0(x/K,z/K,o);
export const regionAt=(x,z)=>{const w=regionWeights(x,z);let b=0;for(let i=1;i<RK.length;i++)if(w[i]>w[b])b=i;return RK[b];};
// The Slow Leak runs out of the ranch valley, fills a drowned canyon behind the dam, drops past town and cuts a coulee across the wheat country
export const LEVEL=62,DAM=[[-1230,-420],[110,-420]],damZ=x=>-420-175*Math.max(0,1-((x+560)/670)**2),HOLE=[125,-1060,17],BUTTE=[-2560,1560,250];
const LAKE=spl([[-560,-424,580],[-430,-1000,620],[-230,-1900,640],[-330,-2700,590],[-330,-3500,600],[-600,-4300,640],[-650,-5050,540],[-1150,-5900,300],[-1950,-6330,170],[-2650,-6900,70],[-3300,-7300,24],[-3500,-8050,22],[-4150,-8700,20],[-4300,-9500,18]],40),ARM=spl([[-500,-4950,330],[350,-5450,290],[1200,-5850,240],[2000,-6200,150],[2700,-6400,60]],40),
 RIV=spl([[-560,-400,90],[-520,60,62],[-420,620,58],[-120,1180,56],[420,1500,54],[1000,1720,52],[1500,2250,50],[2450,2500,50],[2900,3300,50],[3700,3650,50],[4100,4450,52],[4900,4950,54],[5250,5800,54],[6100,6350,56],[6400,7200,56],[7200,7900,58],[7500,8700,60],[8100,9600,64]],40),
 LK2=spl([[-1780,330,50],[-2020,640,120],[-2330,1080,170],[-2620,1560,430],[-2820,2080,190],[-2830,2560,150],[-2600,2960,60]],40), // Second Bottle Lake, in the dry coulee
 OT=[spl([[-5900,7000,60],[-5300,7250,190],[-4700,7050,240],[-4200,7400,170],[-3650,7300,70]],40),spl([[-4700,7050,180],[-4500,6500,90],[-4600,6050,30]],40),spl([[-5300,7250,150],[-5500,7800,110],[-5300,8300,40]],40)];
// draws: dry most of the year, a splash of water after a storm
const CR=[[[8700,-2600,5],[7900,-1900,6],[7300,-900,7],[6500,-500,8],[6050,400,8],[5300,900,9],[4900,1800,9],[4000,2200,10],[3500,3000,11],[3100,3350,12]],
 [[8900,2300,5],[8100,2800,6],[7500,3700,7],[6700,4000,8],[6300,4900,9],[5500,5200,10],[5150,5450,11]],
 [[500,7900,5],[1100,7000,6],[1900,6500,7],[2300,5700,8],[3200,5300,9],[3900,4700,10],[4150,4500,11]],
 [[3300,-3300,5],[2800,-2300,6],[2000,-1700,7],[1700,-800,8],[1500,200,9],[1250,1100,10],[1050,1650,11]],
 [[-6100,-900,5],[-5200,-300,6],[-4300,-500,7],[-3300,100,8],[-2500,500,9]],
 [[2700,-6800,5],[1900,-6200,6],[900,-6000,7],[100,-5500,8],[-450,-5250,10]]].map(l=>spl(l,40));
const lakeD=field(HALF0,24,[LAKE,ARM],1100),rivD=field(HALF0,24,[RIV],1100),crD=field(HALF0,24,CR,500),l2D=field(HALF0,24,[LK2],800),otD=field(HALF0,24,OT,500);
const river0=(x,z)=>Math.min(rivD(x,z),lakeD(x,z));
const wob=(x,z)=>fbm(x*.0034,z*.0034,3),butte=(x,z)=>Math.hypot(x-BUTTE[0],(z-BUTTE[1])*.72)-BUTTE[2]+wob(x,z)*70;
const parts=(x,z)=>{const w=wob(x,z),w3=fbm(x*.011,z*.011,2),up=z<damZ(x)+3;return[up?1e3:rivD(x,z)+w*14+w3*6,up?lakeD(x,z)+(w*95+w3*24)*sstep(-600,-900,z):1e3,Math.max(l2D(x,z)+w*60+w3*18,-(butte(x,z)-26)),otD(x,z)+w*80+w3*24];};
function shore0(x,z){const p=parts(x,z);return Math.min(p[0],p[1],p[2],p[3]);}
const level0=(x,z)=>{const p=parts(x,z),m=Math.min(...p);return m===p[1]||m===p[2]?LEVEL:m===p[3]?26:0;};
const up=spines(HALF0,[[[-8300,-10200,414,2700],[-7900,-7600,483,2700],[-7300,-5200,529,2700],[-7700,-2600,575,2900],[-7600,-300,552,2700],[-8300,2400,414,2300],[-9200,4800,230,2000]],
 [[-7300,-5200,322,1700],[-5700,-4600,239,1500],[-4300,-3900,251,1300],[-3000,-2100,105,1000]],
 [[-2500,-10100,414,2300],[200,-9500,377,2300],[2700,-9000,322,2100],[5200,-9300,239,2000],[8800,-8600,294,2100]],
 [[-6300,3600,161,1100],[-4700,4300,175,1000],[-3100,4500,161,1000],[-1900,5600,147,1000],[-1500,7100,133,1000],[-2700,8700,168,1300]],[[-7600,5900,230,1300],[-7100,7900,251,1400],[-5000,9600,266,1300]]]);
const wB=new Float64Array(6);
// height of the wheat country: high by the dam, easing down toward the south east
// the basin: a broad dead-flat floor the lake waters, walled in by a basalt rim. >0 = metres inside the rim
const basin=(x,z)=>{const u=Math.abs(x-4300)/4150,v=Math.abs(z-2850)/3850;return(1-Math.pow(u**5+v**5,.2))*3900+wob(x,z)*170+fbm(x*.011,z*.011,2)*40;};
const plateau=(x,z)=>142;
const step2=(d,a,b,c,e,lo,mid,hi)=>d<c?lerp(lo,mid,sstep(a,b,d)):lerp(mid,hi,sstep(c,e,d)); // floor, cliff, bench, cliff
function base0(x,z){const P=parts(x,z),s=Math.min(...P),w=rw0(x,z,wB),n=fbm(x*.0016,z*.0016,4),n2=fbm(x*.007,z*.007,3),pl=plateau(x,z);
 const a=x+fbm(x*.0009,z*.0009+8,3)*700,b=z+fbm(x*.0009+5,z*.0009,3)*700,r=.5+.5*Math.sin(a*.0052+Math.sin(b*.0021)*1.6)*Math.cos(b*.0047+1),r2=.5+.5*Math.sin(b*.0113+a*.004);
 let h=(w[0]+w[1])*(pl-30+48*sstep(.12,.8,r)+17*r2+n*12)+w[2]*(88+n*18+n2*4)+w[3]*(66+n*34+r2*22+n2*6)+w[4]*(104+n*34+n2*8)+w[5]*(pl+n*8+n2*4);
 const u=up(x,z);if(u>1){const wx=x+n*520,wz=z+fbm(x*.0016+40,z*.0016+9,3)*520;h+=u*(.36+.86*ridge(wx*.0006+3,wz*.0006,5));}
 const cv=crD(x,z);if(cv<260)h-=Math.min(46,h*.45)*(1-sstep(4,230+n*60,cv));
 {const q=basin(x,z);if(q>-420){const fl=15+n*6+n2*1.6+r2*3;h=q>0?fl:Math.min(h,step2(-q,0,90,170,420,fl,fl+34,h));if(cv<200)h-=4*(1-sstep(4,200,cv));}}
 // the canyon below the dam: river flats, a basalt wall, a bench, another wall
 if(P[0]<1000){const tw=Math.exp(-((x+950)**2+(z-520)**2)/(2*450*450)),d=P[0]+n*60*(1-tw),f=lerp(120,800,tw),open=sstep(2600,7500,Math.hypot(x+500,z)),c1=lerp(130,330,open);if(basin(x,z)<=0)h=Math.min(h,step2(d,f,f+c1,f+c1+90,f+c1*2+150,9+Math.max(0,d)*.006,Math.min(h,lerp(70,34,open)),h));}
 // the drowned canyon above it
 if(P[1]<900){const d=P[1]+n*50*sstep(-500,-900,z);const tw=Math.exp(-((x+1300)**2+(z+790)**2)/(2*300*300));if(z<damZ(x)+3)h=Math.min(h,step2(d,-10,60,190+330*tw,430+330*tw,LEVEL+2,LEVEL+lerp(12,7,tw),h));}
 // the dry coulee, with a flat-topped rock standing in its lake
 if(P[2]<700){const d=P[2]+n*50;h=Math.min(h,step2(d,-10,70,150,330,LEVEL+1,LEVEL+13,h));const q=butte(x,z);if(q<60)h=Math.max(h,lerp(LEVEL-6,168+n2*5,sstep(24,-52,q)));}
 if(P[3]<300)h=lerp(27.2,h,sstep(0,190,P[3]));
 // both ends of the dam sit on rock at road height
 for(const [dx,dz] of DAM){const q=Math.hypot(x-dx,(z-dz)*.8);if(q<230)h=lerp(h,LEVEL+7,sstep(230,110,q));}
 if(s<0){const lv=s===P[1]||s===P[2]?LEVEL:s===P[3]?26:0;h=lerp(lv+1.2,lv-(lv===LEVEL?26:14),sstep(0,-60,s));}
 else if(s===P[0]&&s<90)h=lerp(1.2,h,sstep(0,90,s));
 return h;}
export const baseHeight=(x,z)=>base0(x/K,z/K)*HS,shore=(x,z)=>shore0(x/K,z/K)*K,level=(x,z)=>level0(x/K,z/K)*HS,river=(x,z)=>river0(x/K,z/K)*K;
export const design={HALF:HALF0,baseHeight:(x,z)=>base0(x,z)*HS/K,shore:shore0,soft:50,bridge:6,ease:1.5,edge:8350};
