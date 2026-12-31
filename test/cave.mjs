// The Pain Cave without a screen: every workout reads and writes back, the editor keeps workouts legal, and good and bad riders get the results they earned
import assert from 'node:assert';import * as W from '../src/workouts.js';import * as D from '../src/drills.js';
/* workouts */
const ids=new Set(),names=new Set();for(const w of W.LIBRARY){assert(!ids.has(w.id)&&!names.has(w.name),w.name);ids.add(w.id);names.add(w.name);assert(W.WHY[w.k]&&W.KINDS.some(k=>k[0]===w.k),w.k);assert.equal(W.write(W.parse(W.write(w.t))),W.write(w.t));assert(w.st.t===W.len(w.b)&&w.st.int>.4&&w.st.int<1);const last=w.b.at(-1),end=last[2]??last[1];assert(end<=.45&&w.b[0][1]<=.5,`${w.name} warms up and cools down`);}
for(const [k,n] of W.KINDS)assert(W.LIBRARY.filter(w=>w.k===k).length>=5,`${n} has a choice`);
for(const [k,max] of[['easy',.6],['endure',.72],['tempo',.8],['short',1]])for(const w of W.LIBRARY.filter(w=>w.k===k))assert(w.st.int<=max,w.name);for(const w of W.LIBRARY.filter(w=>w.k==='short'))assert(w.st.t<30*60);
assert.equal(W.stats([[3600,1,undefined,{}]]).load,100);
for(const s of['','10m','10m 5','2s 50','10m 90@300','3x(5m 90','99x(5m 90)','10m 90 90','3x(2x(5m 50))','40x(3h 50)','abc','5m free free'])assert.throws(()=>W.parse(s),undefined,s);assert.equal(W.own({id:'x',name:'x',src:'nope'}),null);assert(W.own({id:'x',name:'x',src:'10m 50'}).b.length===1);
{const f=W.flat(W.parse('1m 50-100, 2x(30s 90@95, 15s max)'));assert.equal(W.len(f),150);assert.equal(W.at(f,30).a,.75);const q=W.at(f,106);assert.deepEqual([q.i,q.o.c,q.o.set,q.left],[3,95,[2,2],29]);assert.equal(W.at(f,140).o.k,'max');assert.equal(W.at(f,150),null);}
/* editor: a thousand random changes never make a workout that can not be saved */
{let t=W.FRESH(),a=[0],s=7;const R=n=>(s=(s*48271)%2147483647)%n;for(let i=0;i<4000;i++){const L=t.flatMap((x,i)=>x.r?[[i],...x.r.map((_,j)=>[i,j])]:[[i]]);a=L[R(L.length)];const x=W.get(t,a),k=R(9),d=R(2)?1:-1;if(k<4){const ks=x.r?['n']:x.k?['d','c']:x.b!==undefined?['d','a','b','c']:['d','a','c'];t=W.edit(t,a,ks[R(ks.length)],d);}else if(k===4)[t,a]=W.add(t,a,Object.keys(W.NEW)[R(5)]);else if(k===5)[t,a]=W.copy(t,a);else if(k===6)[t,a]=W.remove(t,a);else if(k===7)[t,a]=W.move(t,a,d);else if(!x.r&&R(2))t=W.edit(t,a,'type',['steady','ramp','free','max'][R(4)]);else if(a.length===1)t=W.group(t,a[0]);assert(W.get(t,a)||k===8,'still points at a step');assert.equal(W.write(W.parse(W.write(t))),W.write(t));}}
/* challenges */
const ride=(id,f,ftp=200)=>{const d=new D.Drill(D.DRILL[id],ftp);let n=0,ev=[];const dt=.1;while(!d.done&&n++<20000){const [p,c]=f(d.ph,d);const e=d.tick(dt,p*ftp,c);if(e)ev.push(e);}assert(d.done,id+' ends');return{d,s:d.score(),m:d.medal(),ev};};
let no=1;const noise=()=>Math.sin(no++*.37)+Math.sin(no*.113);
const ideal=(h,k=1)=>[(h.p??h.erg??(h.max?4.2:1.2))*k,h.c??(h.go&&h.erg?140:90)];
for(const d of D.DRILLS){assert(d.m.length===3&&(D.lowWins(d)?d.m[0]<d.m[2]:d.m[0]>d.m[2]),d.id);const g=ride(d.id,(h,r)=>{if(d.how==='split'&&h.go)return[r.i===2?.98:.9,90];if(d.how==='last')return[1.22,90];if(d.id==='minute')return[1.9,90];return ideal(h);});assert.equal(g.m,0,`${d.id}: a perfect rider gets gold, not ${g.s}`);const b=ride(d.id,h=>[.3,50]);assert.equal(b.m,-1,`${d.id}: soft pedaling gets nothing, not ${b.s}`);assert(d.m.every(m=>D.goal(d,m))&&D.unit(d,g.s));}
// a human wobbles: 4% on power and 2 rpm. That should be worth a medal, not always gold
for(const d of D.DRILLS.filter(d=>/off|in|rpm/.test(d.how))){const r=ride(d.id,h=>{const [p,c]=ideal(h);return[p*(1+.03*noise()),c+1.5*noise()];});assert(r.m>=0,`${d.id}: a steady human gets a medal, not ${r.s}`);}
{const r=ride('five',(h,q)=>[q.t%20<10?1:.8,90]);assert.equal(r.m,-1);}
{const r=ride('last',(h,q)=>[q.S.length<100?1.2:.7,90]);assert(r.s>=94&&r.s<=102,`stopped at ${r.s}`);assert.equal(r.m,2);}
{const r=ride('matches',(h,q)=>[h.max?(q.i===1?2:1.2):.5,90]);assert.equal(r.m,-1,'five fake sprints');}
{const r=ride('settle',h=>[h.surge?.85:h.p??.85,90]);assert.equal(r.m,-1,'never surged');}
{const d=new D.Drill(D.DRILL.one,200);for(let i=0;i<500;i++)d.tick(.1,0,0);assert(d.waiting&&d.elapsed===0,'waits for you');}
/* tutorials */
for(const l of D.LESSONS){const q=new D.Lesson(l);let n=0;const DT=.25;const seen=[];while(!q.done&&n++<4000){const i=q.i,ev=[];let x={cad:88,draft:.2,gap:6,P:120,p:.6};if(l.id==='shift')ev.push(['shift',i===2?-1:1]);if(l.id==='draft'&&i===2)x.gap=-7;if(l.id==='erg'){x.cad=[90,100,68,90,90][i];ev.push(['shift',1]);}if(l.g==='mtb'){ev.push(['rolled',{lane:i===1?0:2}],['land',{q:1,perfect:true,late:false,did:[{k:['whip','table','hands','flip'][i],dir:'left'},{k:'whip'}]}],['bank',{n:900}]);}const r=q.tick({dt:DT,ftp:200,ev,...x});if(r)seen.push(r);}assert(q.done,l.id+' can be finished');assert.equal(seen.filter(s=>s==='ok').length,l.b.length-1);
 const z=new D.Lesson(l);for(let i=0;i<2000;i++)z.tick({dt:.25,ftp:200,ev:[],cad:0,draft:0,gap:30,P:0,p:0});assert(!z.done&&z.i===0,l.id+' needs doing');}
/* FTP tests: a rider with a known FTP gets it back */
const fit=(id,set,real)=>{const T=new D.FtpTest(D.TEST[id],set),f=T.f;let s=0,tank=real*75,cad=90;while(!T.done&&s<W.len(f)){const q=W.at(f,s),t=(q.o.test?real/set*1.052:q.a)*set;tank-=Math.max(0,t-real);if(tank<=0)cad=Math.max(0,cad-6);T.row(s++,cad<60?t*.6:t,cad,q.o.k?0:t);}return[T.result()?.ftp,s/60];};
for(const real of[120,200,320])for(const set of[150,200,260]){const [v,m]=fit('ramp',set,real);if(real/set>.65&&real/set<1.7)assert(Math.abs(v/real-1)<.12,`ramp ${set} set, ${real} real: ${v} in ${m}`);}
{const [v]=fit('gentle',200,140);assert(Math.abs(v/140-1)<.15,'gentle '+v);const [t]=fit('twenty',200,240);assert(Math.abs(t-240)<4,'twenty '+t);}
{const T=new D.FtpTest(D.TEST.ramp,200);for(let s=0;s<330;s++)T.row(s,100,90,100);assert.equal(T.result(),null,'too short');}
console.log(`cave ok: ${W.LIBRARY.length} workouts, ${D.DRILLS.length} challenges, ${D.LESSONS.length} tutorials, ${D.TESTS.length} FTP tests`);
