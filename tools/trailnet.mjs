// Trailville's streets, greenway and trails: node tools/trailnet.mjs > src/trailnet.js. Run tools/ways.mjs after it
import * as W from '../src/trail.js';const M=W.design;import {layout} from './lay.mjs';import {tidy,spur} from './junc.mjs';import {writeFileSync} from 'node:fs';import {fbm} from '../src/util.js';
const L=layout(M,16),{N,E,S,put,cut,smooth,resample,route,arm,rg}=L;const P=(k,a,b)=>N[k]=[a,b];
const pave=(n,o={})=>({name:n,surf:'paved',kind:'greenway',lvl:'green',mg:.05,passes:200,...o}),street=n=>({name:n,surf:'brick',kind:'street',lvl:'green',mg:.05});
// open up every bend tighter than R so nobody gets whipped back and forth
const rad=(p,i,k=2)=>{const a=p[Math.max(0,i-k)],b=p[i],c=p[Math.min(p.length-1,i+k)],A=Math.hypot(b[0]-c[0],b[1]-c[1]),B=Math.hypot(a[0]-c[0],a[1]-c[1]),C=Math.hypot(a[0]-b[0],a[1]-b[1]),S=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));return S<1e-3?1e9:A*B*C/(2*S);};
const ease=(p,R)=>{let q=resample(p,7);for(let t=0;t<700;t++){let bad=0;const w=new Float32Array(q.length);for(let i=2;i<q.length-2;i++)if(rad(q,i)<R){bad++;for(let k=-7;k<=7;k++)if(i+k>0&&i+k<q.length-1)w[i+k]=Math.max(w[i+k],1-Math.abs(k)/9);}if(!bad)break;q=q.map((v,i)=>w[i]?[v[0]+((q[i-1][0]+q[i+1][0])/2-v[0])*w[i],v[1]+((q[i-1][1]+q[i+1][1])/2-v[1])*w[i]]:v);if(t%12===11)q=resample(q,7);}return q;};
// a trail: least-effort line, then a rider's line on top of it. w = [swing, wavelength]
const T=(id,a,b,name,lvl,kind,w=[0,1],ro={},via=[],o={})=>{const Q=[N[a],...via.map(v=>typeof v==='string'?N[v]:v),N[b]];let p=[];for(let i=1;i<Q.length;i++){const q=route(Q[i-1],Q[i],{bend:4,g:.05,max:.1,pad:46,cross:7,sm:2,...ro,out:i>1?[p.at(-1)[0]-p.at(-3)[0],p.at(-1)[1]-p.at(-3)[1]]:undefined});p.push(...(i>1?q.slice(1):q));}
 p=smooth(resample(p,8),3);if(w[0]){const n=p.length,ph=N[a][0]*.01;let s=0;p=p.map((v,i)=>{if(!i||i===n-1)return v;const A=p[i-1],B=p[i+1],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1;s+=l/2;const e=Math.min(1,i/12,(n-1-i)/12),m=.65+.5*fbm(s*.004+ph,3,2),q=Math.sin(6.283*s/w[1]+ph+1.3*fbm(s*.003,ph,2))*w[0]*m*e;return[v[0]-dz/l*q,v[1]+dx/l*q];});p=smooth(resample(p,7),1);}
 p=ease(p,kind==='twotrack'?27:lvl==='black'?21:24);
 return put(id,a,b,p,{name,surf:kind==='twotrack'?'gravel':'dirt',kind,lvl,mg:lvl==='black'?.145:lvl==='blue'?.12:.09,...o});};
const down={ow:1};
// ---- town
P('Q',0,200);P('Qn',20,-60);P('Qs',0,450);P('Qe',210,200);P('Qw',-150,150);
S('a1','Qn','Q',[],street('Handlebar Street'));S('a2','Q','Qs',[],street('Handlebar Street'));S('a3','Qw','Q',[],street('Mural Alley'));S('a4','Q','Qe',[],street('Mural Alley'));S('a5','Qn','Qe',[[150,-60,60],[210,40,60]],street('Easel Street'));S('a6','Qe','Qs',[[210,380,60],[150,450,60]],street('Espresso Lane'));
// ---- trailheads, each its own small hub
P('HN',330,-1330);P('HW',-1780,-330);P('HE',1780,120);P('HS',180,1880);P('HX',-1450,1560);P('HY',1560,1560);P('HZ',-1150,-1420);P('HV',1500,-1330);
// ---- the paved ring on the old railway: gentle bends, long bridges, three tunnels
const G=(id,a,b,name,ro={},via=[],o={})=>L.R(id,a,b,{bend:16,g:.07,max:.13,sm:9,pad:46,bridge:3,...ro},pave(name,{ring:1,...o}),via);
P('U1',760,-1420);P('U2',1080,-1420);P('U3',-1560,-960);P('U4',-1640,-690);P('U5',1840,620);P('U6',1800,960);
const tun=n=>pave(n,{ring:1,tunnel:1,span:1});
G('r1','HN','U1','The Big Ring');S('r1t','U1','U2',[],tun('Light at the End'));G('r2','U2','HV','The Big Ring');G('r3','HV','HE','The Big Ring');G('r4','HE','U5','The Big Ring');S('r4t','U5','U6',[],tun('The Echo Chamber'));G('r5','U6','HY','The Big Ring');G('r6','HY','HS','The Big Ring');G('r7','HS','HX','The Big Ring',{shore:60},[[-400,1880]]);G('r8','HX','HW','The Big Ring');G('r9','HW','U4','The Big Ring');S('r9t','U4','U3',[],tun('Glowworm Tunnel'));G('r10','U3','HZ','The Big Ring');G('r11','HZ','HN','The Big Ring',{},[[-350,-1450]]);
// ---- greenway spokes from the square to the trailheads
const K=(id,a,b,ro,via)=>L.R(id,a,b,{bend:12,g:.06,max:.1,sm:7,bridge:3,...ro},pave('Mild Thing'),via);
K('m1','Qn','HN');K('m2','Qs','HS');K('m3','Qe','HE');K('m4','Qw','HW');
// ---- high points and forks
P('NT',300,-3080);P('NM',-220,-2230);P('NE',1080,-2380);P('WT',-2830,-850);P('WM',-2350,-1500);P('WS',-2750,420);P('ET',2920,-420);P('EM',2450,-1250);P('ES',2780,820);P('SA',-520,3080);P('SB',1180,2900);P('SC',-2250,2650);P('SD',2350,2350);P('WL',-3180,-420);P('EL',3230,-60);P('RN',-1200,-2600);P('RE',3350,-1550);
// ---- Mount Sendmore
T('n1','HN','NM','Walk of Shame','green','twotrack',[0,1],{bend:7,max:.12});T('n2','NM','NT','Walk of Shame','blue','twotrack',[0,1],{bend:7,max:.13});T('n3','HN','NE','Are We There Yeti','blue','climb',[7,120],{max:.12,g:.07,bend:3});T('n4','NE','NT','Are We There Yeti','blue','climb',[7,120],{max:.12,g:.07,bend:3});
T('n5','NT','NM','OTB Express','black','tech',[9,110],{max:.17,g:.12},[],down);T('n6','NT','HN','Gravity of the Situation','black','tech',[10,120],{max:.18,g:.13},[[420,-2300]],down);T('n7','NM','HN','Dropper Like It\u2019s Hot','blue','jump',[12,170],{max:.17,g:.12},[[40,-1750]],{...down,trick:1});T('n8','NT','NE','Air Apparent','blue','jump',[14,170],{max:.17,g:.11},[[780,-3050]],{...down,trick:1});T('n9','NE','HV','Huck Around and Find Out','black','jump',[11,150],{max:.17,g:.11},[],{...down,trick:1});T('n10','NM','HZ','Shred Pitt','green','flow',[16,150],{max:.13,g:.08},[],{...down,trick:1});T('n11','NE','HN','Sasquatch Watch','blue','tech',[10,130],{max:.12},[[850,-1800]]);
// ---- The Loam Zone
T('w1','HW','WT','Slug Life','blue','climb',[7,110],{max:.12,g:.07,bend:3});T('w2','HZ','WM','Loam Ranger','green','twotrack',[0,1],{bend:7,max:.12});T('w3','WM','WT','Loam Ranger','blue','twotrack',[0,1],{bend:7,max:.13});T('w4','WT','HW','Moss Def','black','tech',[10,100],{max:.18,g:.12},[[-2300,-620]],down);T('w5','WM','HW','Rooty Tooty','blue','tech',[11,100],{max:.17,g:.11},[],down);T('w6','WT','WS','Fern Gully Washer','green','flow',[15,150],{max:.13});T('w7','WS','HX','Lichen Subscribe','blue','flow',[13,140],{max:.12});T('w8','WS','HW','Banana Slugfest','blue','climb',[8,120],{max:.09});
// ---- The Rock Garden
T('e1','HE','ET','Chain of Regret','blue','climb',[6,120],{max:.12,g:.07,bend:3});T('e2','HV','EM','Granny\u2019s Revenge','green','twotrack',[0,1],{bend:7,max:.12});T('e3','EM','ET','Granny\u2019s Revenge','blue','twotrack',[0,1],{bend:7,max:.13});T('e4','ET','HE','Insurance Deductible','black','tech',[9,110],{max:.18,g:.13},[[2350,-320]],down);T('e5','EM','HE','Case Closed','blue','jump',[13,170],{max:.17,g:.11},[],{...down,trick:1});T('e6','ET','ES','Slab Happy','blue','tech',[8,140],{max:.12});T('e7','ES','HE','Berms and Recreation','green','flow',[16,150],{max:.13},[],{...down,trick:1});T('e8','ES','HY','Rock Bottom','blue','tech',[9,120],{max:.13});
// ---- The Potholes
T('s1','HX','SA','Berm Notice','green','flow',[15,140],{shore:45});T('s2','SA','HS','Pine and Dandy','green','xc',[12,130],{shore:50});T('s3','HS','SB','Squirrel!','blue','xc',[14,95]);T('s4','SB','HY','Strava or It Didn\u2019t Happen','blue','xc',[9,170]);T('s5','HX','SC','Puddle Jumper','green','xc',[12,120]);T('s6','HY','SD','Mostly Harmless','green','xc',[12,130]);T('s7','SA','SB','Oak and Dagger','blue','xc',[13,110],{});
// ---- the 34 km ring: The Full Suspension of Disbelief, always turning, never far from a way home
const Z=(id,a,b,via,w=[8,120],ro={})=>T(id,a,b,'The Full Suspension of Disbelief','blue','ring',w,{max:.135,g:.085,pad:40,bend:5,...ro},via,{big:1,mg:.115});
Z('z1','NM','RN',[],[8,120],{max:.17,g:.12});Z('z2','RN','WM',[[-1950,-2350]]);Z('z3','WM','WL',[]);Z('z4','WL','WS',[]);Z('z5','WS','SC',[[-2950,1300],[-2800,2150]]);Z('z6','SC','SA',[[-1700,3250]]);Z('z7','SA','SB',[[350,3380]]);Z('z8','SB','SD',[]);Z('z9','SD','ES',[[2850,1800]]);Z('z10','ES','EL',[]);Z('z11','EL','EM',[]);Z('z12','EM','NE',[[2350,-2150]]);Z('z13','NE','NM',[]);
T('w9','WL','WT','Moss Boss','blue','climb',[6,110],{max:.13});T('e9','EL','ET','Slickrock and Roll','blue','climb',[6,120],{max:.13});
T('x1','RN','HZ','Creek Performance','green','flow',[13,140],{max:.09});
spur(L,'m2',[0,980],130,1,'hub','Portal to Crankwater Valley');spur(L,'m3',[950,200],130,1,'cloud','Portal to Cloud County');
tidy(N,E,{D:62,straight:15,fixed:e=>e.kind==='street'||!!e.tunnel});for(const e of E)if(e.kind!=='street'&&!e.portal)e.raw=ease(e.raw,e.kind==='greenway'?22:15);
tidy(N,E,{D:50,straight:14,min:58,fixed:e=>e.kind==='street'||!!e.tunnel});
{let worst=[];for(const e of E)if(!/^[a]/.test(e.id)){let m=1e9;for(let i=2;i<e.raw.length-2;i++)m=Math.min(m,rad(e.raw,i));if(m<11.5)worst.push(e.id+' '+m.toFixed(0));}console.log('bends under 11.5 m:',worst.join(', ')||'none');}
// four surfaces, fastest first: paved, two-track, wide singletrack, narrow singletrack
for(const e of E)e.surf=e.kind==='street'||e.kind==='greenway'||e.portal?(e.surf==='brick'?'brick':'paved'):e.kind==='twotrack'?'two':/^(flow|jump)$/.test(e.kind)||/^z(6|7|8|9|1|2)j?k?$/.test(e.id)||/Yeti|Strava|Berms/.test(e.name)?'wide':'narrow';
const scale=o=>{const k=W.K,f=v=>+(v*k).toFixed(2);for(const n in o.nodes)o.nodes[n]=o.nodes[n].map(f);for(const n in o.y)o.y[n]=+(o.y[n]*k).toFixed(2);for(const e of[...o.edges,...o.deco])e.p=e.p.map(f);return o;};
writeFileSync(new URL('../src/trailnet.js',import.meta.url),'// Made by tools/trailnet.mjs\nexport const NET='+JSON.stringify(scale(L.out()))+';\n');
const km=f=>(E.filter(f).reduce((a,e)=>{let l=0;e.raw.forEach((v,i)=>{if(i)l+=Math.hypot(v[0]-e.raw[i-1][0],v[1]-e.raw[i-1][1])});return a+l},0)/1000).toFixed(1);console.log('edges',E.length,km(()=>1)+'km ring',km(e=>e.big),'paved ring',km(e=>e.ring));
