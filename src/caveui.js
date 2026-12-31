// The Pain Cave: workouts, a builder, the FTP test, challenges, tutorials and races. This file holds the content and the screens.
// A workout is a list of blocks: [seconds, power, power at the end, cadence]. Power is a share of FTP. Same shape as WORK in main.js.
import {medal} from './medal.js';
const M=60,wu=(m,to=.75)=>[m*M,.45,to],cd=m=>[m*M,.6,.4],rep=(n,...b)=>Array.from({length:n},()=>b).flat(),W=(id,name,cat,blurb,b)=>({id,name,cat,blurb,b});
// sets with rest between them, and no rest after the last one
const sets=(n,rest,b)=>Array.from({length:n},(_,i)=>i?[rest,...b]:b).flat();
export const CATS=[['all','All'],['easy','Easy'],['endurance','Endurance'],['tempo','Tempo'],['sweet','Sweet spot'],['threshold','Threshold'],['vo2','VO2 max'],['sprint','Sprint'],['race','Race']];
export const LIB=[
 W('wake','Slow Coffee','easy','Clears tired legs. Nothing here should feel like work.',[[300,.45,.6],[600,.62],[300,.6,.4]]),
 W('second','Second Breakfast','easy','A recovery spin for the day after a hard one.',[wu(5,.55),[20*M,.55,undefined,90],cd(5)]),
 W('spinup','Loose Change','easy','Easy riding with six short spin-ups to smooth out your pedaling.',[wu(8,.6),...rep(6,[60,.6,undefined,110],[120,.55,undefined,85]),cd(6)]),
 W('longway','The Long Way Home','endurance','One steady hour. The base that everything else stands on.',[wu(8,.68),[44*M,.68],cd(8)]),
 W('postcard','Postcard','endurance','Ninety minutes that creep up so slowly you may not notice.',[wu(10,.62),[35*M,.65],[35*M,.72],cd(10)]),
 W('allday','All Day Menu','endurance','Two hours at a pace you could talk through.',[wu(10,.62),[50*M,.66],[50*M,.72],cd(10)]),
 W('cadladder','Cadence Ladder','endurance','Steady power while the cadence climbs from 70 to 105 and back.',[wu(8,.65),...[70,80,90,100,105,95,85,75].map(c=>[300,.68,undefined,c]),cd(7)]),
 W('mossy','Moss Builder','tempo','Three steady blocks. A good first workout with structure.',[[420,.45,.72],[360,.88],[180,.55],[360,.88],[180,.55],[360,.9],[240,.6,.4]]),
 W('brisk','Brisk Business','tempo','Three fifteens at a pace that takes some attention.',[wu(10),...sets(3,[300,.55],[[900,.82]]),cd(8)]),
 W('rolling','Rolling Pin','tempo','Tempo with a ten-second kick every four minutes, like a road that won\u2019t stay flat.',[wu(10),...sets(2,[300,.55],rep(5,[230,.8],[10,1.5])),cd(8)]),
 W('sweettooth','Sweet Tooth','sweet','Three tens just under threshold. Big return for the effort.',[wu(10),...sets(3,[300,.55],[[600,.9]]),cd(7)]),
 W('honey','Honey Do List','sweet','Four eights, short enough to keep every one tidy.',[wu(10),...sets(4,[180,.55],[[480,.92]]),cd(7)]),
 W('grinder','Low and Slow','sweet','Sweet spot at 60 rpm. Builds the strength for steep roads.',[wu(12),...sets(4,[240,.5,undefined,95],[[360,.9,undefined,60]]),cd(8)]),
 W('triple','Triple Scoop','sweet','Three fifteens. The step between tens and twenties.',[wu(10),...sets(3,[420,.55],[[900,.9]]),cd(8)]),
 W('double','Double Sugar','sweet','Two twenties. The classic, slightly under the edge.',[wu(10),...sets(2,[600,.55],[[1200,.9]]),cd(8)]),
 W('ridge','Ridge Line','threshold','Two twelves right at the edge.',[[540,.45,.78],[720,.96],[300,.55],[720,.96],[420,.6,.4]]),
 W('overunder','Over and Under','threshold','Two minutes under, two minutes over. Teaches your legs to recover while still working.',[wu(12),...sets(3,[360,.5],rep(3,[120,.95],[120,1.05])),cd(8)]),
 W('ladder','Step Ladder','threshold','Five, eight, ten, eight, five. The middle is the hard part.',[wu(12),[300,.97],[300,.52],[480,.97],[300,.52],[600,.97],[300,.52],[480,.97],[300,.52],[300,.97],cd(8)]),
 W('twenties','Two Twenties','threshold','The one everybody knows. Raises the power you can hold for an hour.',[wu(12),...sets(2,[600,.52],[[1200,.97]]),cd(8)]),
 W('geyser','Little Geysers','vo2','Eight short bursts with long rests. A gentle way into hard work.',[[480,.45,.75],...rep(8,[40,1.18],[80,.5]),[240,.55,.4]]),
 W('threes','Five Threes','vo2','Five times three minutes. The first two lie to you.',[wu(12),...sets(5,[180,.45],[[180,1.15]]),cd(8)]),
 W('fours','Four by Four','vo2','Four fours with equal rest. Raises how much oxygen you can use.',[wu(12),...sets(4,[240,.45],[[240,1.1]]),cd(8)]),
 W('twos','Six Twos','vo2','Shorter and sharper, with easy pedaling between.',[wu(12),...sets(6,[120,.55],[[120,1.2]]),cd(8)]),
 W('thirty','Thirty Thirties','vo2','Thirty on, thirty off. More time breathing hard, less time suffering.',[wu(12),...sets(2,[480,.52],rep(8,[30,1.3],[30,.55])),cd(8)]),
 W('fifteens','Thirty Fifteens','vo2','Three sets of thirteen. The rests are half as long as you want.',[wu(12),...sets(3,[180,.5],rep(13,[30,1.2],[15,.5])),cd(8)]),
 W('matches','Matchbook','sprint','Eight matches, one minute each. Three minutes to find the next one.',[wu(12),...sets(8,[180,.45],[[60,1.35]]),cd(8)]),
 W('towns','Town Signs','sprint','Six ten-second sprints with full rest. Every one is all you have.',[wu(12),...sets(6,[290,.5],[[10,2]]),cd(8)]),
 W('tabata','Eight by Twenty','sprint','Twenty on, ten off, eight times. Twice.',[wu(12),...sets(2,[600,.5],rep(8,[20,1.7],[10,.4])),cd(8)]),
 W('racesim','Final Kilometers','race','Tempo, then threshold, then hard, then a sprint. How races are actually lost.',[wu(10),...sets(2,[300,.52],[[720,.82],[300,.98],[120,1.13],[10,2]]),cd(8)]),
 W('breakaway','Breakaway','race','One big jump, then hold on. Three times.',[wu(12),...sets(3,[360,.5],[[30,1.5],[480,.98],[20,1.6]]),cd(8)])];
export const len=b=>b.reduce((a,x)=>a+x[0],0);
// training load: 100 is one hour at FTP. Uses a thirty-second average, so short hard bursts count for more
export function load(b){const s=[];for(const[d,a,e=a]of b)for(let i=0;i<d;i+=5)s.push(a+(e-a)*i/d);let q=0,r=0;for(let i=0;i<s.length;i++){r+=s[i];if(i>=6)r-=s[i-6];q+=(r/Math.min(6,i+1))**4;}const f=(q/s.length)**.25;return{load:Math.round(len(b)/36*f*f),f};}
const COL=[[.55,'#a5a39c'],[.75,'#d8d4c8'],[.9,'#8db548'],[1.05,'#f4b740'],[1.2,'#ff8f4d'],[99,'#ff5a4a']],col=p=>COL.find(c=>p<=c[0]+.001)[1];
const clock=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`,mins=s=>Math.round(s/60),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let gid=0;
export function chart(b,o={}){const T=len(b),top=Math.max(1.3,...b.map(x=>Math.max(x[1],x[2]||0)))*1.04,H=100,gap=T*(o.gap??.002);let t=0,g='',s='';for(const[d,a,e=a]of b){const x0=t,x1=t+Math.max(d-gap,d*.6),y=p=>(H-p/top*H).toFixed(1);t+=d;let f=col((a+e)/2);if(col(a)!==col(e)){const id='cg'+gid++;g+=`<linearGradient id="${id}"><stop offset="0" stop-color="${col(a)}"/><stop offset="1" stop-color="${col(e)}"/></linearGradient>`;f=`url(#${id})`;}s+=`<path d="M${x0} ${H}V${y(a)}L${x1} ${y(e)}V${H}z" fill="${f}"/>`;}
 return`<svg class="wc ${o.c||''}" viewBox="0 0 ${T} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>${g}</defs>${s}${o.line===false?'':`<path d="M0 ${H-H/top}H${T}" stroke="#f6f1e6" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>`}${o.at?`<path d="M${o.at*T} 0V${H}" stroke="#fff" stroke-width="3" vector-effect="non-scaling-stroke"/>`:''}</svg>`;}

/* ---- challenges: one clear target each, and each one trains something ---- */
const P=(id,n,kind,s,why,m,x={})=>({id,n,kind,s,why,m,...x}),HELD=['95% of the time on target','85%','70%'];
export const CHALLENGES=[
 P('hold1','One Minute Hold','power','Hold 110% of FTP for 60 seconds.','Teaches you to settle into a hard effort without spiking it.',HELD,{p:1.1,d:60}),
 P('hold5','Five Minute Hold','power','Hold 105% of FTP for 5 minutes.','Raises the power you can hold on a short climb.',HELD,{p:1.05,d:300}),
 P('hold12','The Twelve','power','Hold 92% of FTP for 12 minutes.','Long, steady work just under threshold. The fastest way to a higher FTP.',HELD,{p:.92,d:720}),
 P('repeat','Copy Paste','power','Six 20-second efforts at 150%, each one the same.','Repeating hard efforts is what decides group rides.',['all within 3%','within 6%','within 10%'],{p:1.5,d:360}),
 P('peak','Fifteen Seconds','power','Your best average power for 15 seconds.','Sprint power, and the nerve to use it.',['250% of FTP','210%','170%'],{p:2.5,d:15}),
 P('cad90','Ninety','cadence','Hold 90 rpm for 3 minutes.','A steady cadence saves your legs for later.',HELD,{c:90,d:180}),
 P('cad110','Quick Feet','cadence','Hold 110 rpm for 60 seconds without bouncing.','Smooths out your pedal stroke.',HELD,{c:110,d:60}),
 P('cad60','Heavy Gear','cadence','Hold 60 rpm at 85% of FTP for 4 minutes.','Leg strength for climbs that are steeper than your gears.',HELD,{c:60,p:.85,d:240}),
 P('cadswap','Gear Change','cadence','Swap between 70 and 100 rpm every 30 seconds, at the same power.','Lets you shift without losing speed.',HELD,{c:100,d:240}),
 P('overunder','Edge of the Table','pacing','Swap between 95% and 105% every minute for 8 minutes.','Your legs learn to recover while still working.',HELD,{p:1,d:480}),
 P('evenhill','Even Up the Hill','pacing','Climb Reservoir Hill at one steady power.','Even pacing is free speed. Most people start too hard.',['swings under 4%','under 8%','under 12%'],{p:1,d:300}),
 P('hrcap','Under the Ceiling','pacing','Ride 20 minutes below 75% of your highest heart rate.','Keeps easy days easy, so hard days can be hard.',HELD,{d:1200})];
const KIND={power:'Power',cadence:'Cadence',pacing:'Pacing'},PAY=[60,35,15];

/* ---- tutorials ---- */
export const LESSONS=[
 {id:'draft',g:'Riding',n:'Drafting',t:'4 min',s:'Sit behind a rider and save power.',st:['Ride up to the rider ahead','Stay within two bike lengths','Watch your watts drop while your speed stays','Pull out, pass, and let them follow you']},
 {id:'shift',g:'Riding',n:'Shifting',t:'3 min',s:'Keep the same cadence when the road changes.',st:['Find 85 to 95 rpm on the flat','Shift down before the hill, not on it','Shift up over the top','Do it once more without looking']},
 {id:'climb',g:'Riding',n:'Pacing a climb',t:'6 min',s:'Reach the top with something left.',st:['Start easier than feels right','Hold one power to the halfway mark','Add a little for the last third','Keep pressing over the top']},
 {id:'sprint',g:'Riding',n:'Sprinting',t:'4 min',s:'When to go, and in which gear.',st:['Watch the sprint tank fill','Shift up one or two gears early','Go at 200 yards','Hold it to the line']},
 {id:'erg',g:'Riding',n:'ERG and hill mode',t:'3 min',s:'Who sets the resistance, and when to change it.',st:['Let the trainer hold a target','Raise and lower the target','Switch back to the hills']},
 {id:'jump',g:'Trailville',n:'Your first jump',t:'4 min',s:'Squeeze, let go at the lip, land it.',st:['Pick the green line','Hold Space on the way in','Let go right at the lip','Land three in a row']},
 {id:'tricks',g:'Trailville',n:'The four tricks',t:'6 min',s:'Whip, tabletop, no-hander and backflip.',st:['Whip: hold 1 in the air','Tabletop: hold 2','No-hander: hold 3','Backflip: hold 4, and use a big jump','Let go of the button before you land']},
 {id:'line',g:'Trailville',n:'Riding a whole line',t:'7 min',s:'Link tricks between the flags and bank the score.',st:['Choose blue, green or black','Do a different trick on each jump','Get past the second flags to bank it']}];

/* ---- races: workouts in disguise, a set for each world. b is the effort a rider near your level will need ---- */
const R=(w,id,n,k,r,laps,f,s,tr,pay,b)=>({w,id,n,k,r,laps,f,s,tr,pay,b});
export const RACES=[
 R('hub','crit','Front Street Crit','Crit','front-street-crit',10,16,'Ten short laps through town. Every corner is a small sprint.','Short bursts over threshold',[300,180,90],[...rep(9,[70,.82],[15,1.5],[75,.86],[12,1.4]),[90,1.05],[20,1.8]]),
 R('hub','bell','Bell Lap Bistro','Elimination','bell-lap-bistro',8,12,'Last across the line each lap goes home. Nobody waits until the end.','A hard minute every lap',[300,180,90],[...rep(7,[130,.8],[50,1.2]),[120,1],[25,1.9]]),
 R('hub','silo','Hilly Not Hilly','Time trial','hilly-not-hilly',2,12,'Alone against the clock. Riders leave 30 seconds apart.','Steady power, no drafting',[350,210,100],[[60,1.1],[780,.99],[60,1.15]]),
 R('hub','wash','Washboard Abs','Gravel','washboard-abs',4,14,'Half gravel, no flat bits. The group will not stay together.','Threshold with short climbs',[400,240,120],[...rep(4,[150,.85],[80,1.15],[180,.88],[60,1.2]),[40,1.5]]),
 R('hub','quack','Quack Attack','Gravel','quack-attack',3,14,'Lakeshore gravel and hop fields. Long enough to pay for a fast start.','Sweet spot and patience',[500,300,150],[[240,1.02],...rep(3,[420,.88],[100,1.12],[300,.86]),[60,1.4]]),
 R('hub','derail','Derailed Later','Summit finish','derailed-later',1,12,'One mountain. Whoever paces it best wins.','One long threshold effort',[450,270,130],[[180,.85],[600,.98],[420,1.02],[90,1.2]]),
 R('cloud','payday','Payday Points','Points race','c-payday-crit',12,14,'A sprint for points every other lap. The finish counts double.','Repeated sprints with short rests',[350,210,100],[...rep(6,[150,.8],[20,1.7],[130,.72])]),
 R('cloud','lunch','Lunch Whistle','Handicap','c-lunch-whistle',3,10,'Slower riders leave first. Everyone meets near the end.','Chasing at threshold',[300,180,90],[[120,1.05],[600,.95],[240,1.02],[30,1.5]]),
 R('trail','short','Squirrel!','XC short track','t-squirrel',3,14,'Tight, twisty and over in twenty minutes. The start is half the race.','Hard starts and constant changes',[300,180,90],[[90,1.3],...rep(6,[60,.8],[30,1.35],[70,.85],[20,1.5]),[60,1.25]]),
 R('trail','berm','Berm Notice','XC','t-berm-notice',3,16,'Lakes, oaks and one climb you will know well by lap three.','Climbing over threshold, resting on the way down',[400,240,120],[[90,1.25],...rep(3,[300,1.03],[60,1.25],[200,.55]),[45,1.5]]),
 R('trail','half','Half Suspended','XC','t-half-suspended',2,16,'Singletrack out, pavement home. Get to the trees first.','Long climbs, short rests',[450,270,130],[[90,1.25],...rep(2,[480,.98],[80,1.2],[240,.55],[300,.9]),[60,1.4]]),
 R('trail','marathon','The Full Suspension','XC marathon','t-the-full-suspension-of-disbelief',1,20,'The whole ring in one go. Eat something first.','An hour and a half of sweet spot',[800,480,240],[[180,1.1],...rep(6,[540,.88],[60,1.15],[240,.55]),[90,1.3]])];
const CLASS=[['easy','Relaxed'],['fair','Fair'],['hard','Hard']];

/* ---- the builder ---- */
const KINDS={warm:['Warm up',{d:600,a:.45,b:.75}],steady:['Steady',{d:600,a:.88}],sets:['Intervals',{n:5,d:180,a:1.15,off:180,oa:.5}],ramp:['Ramp',{d:300,a:.7,b:1}],cool:['Cool down',{d:480,a:.6,b:.4}]};
const expand=i=>i.t==='sets'?rep(i.n,[i.d,i.a,undefined,i.c],[i.off,i.oa]):[[i.d,i.a,i.b,i.c]];
const SHAPE={warm:'<path d="M3 20V15L21 6v14z"/>',steady:'<path d="M3 20V9h18v11z"/>',sets:'<path d="M3 20V7h4v13zM10 20V7h4v13zM17 20V7h4v13z"/>',ramp:'<path d="M3 20V16L21 4v16z"/>',cool:'<path d="M3 20V6l18 9v5z"/>'};

export function makeCave({S,store,redraw,nums,world}){
 const D=Object.assign({got:{},mine:[],done:{}},store.get('cave',{})),V={tab:'work',cat:'all',wk:'threes',ch:'hold5',ls:'draft',rc:{hub:'crit',cloud:'payday',trail:'berm'},cls:'fair',ftp:'ramp',edit:null,at:1};
 const keep=()=>store.set('cave',D),w=p=>Math.round(p*S.ftp),lib=()=>[...D.mine.map(m=>({...m,cat:'mine',b:m.items.flatMap(expand)})),...LIB];
 const TABS=[['work','Workouts'],['ftp','FTP test'],['ch','Challenges'],['learn','Tutorials']];
 const tabs=()=>`<div class="otabs" role="tablist">${TABS.map(([k,n])=>`<button role="tab" data-cv="tab:${k}" aria-selected="${V.tab===k}">${n}</button>`).join('')}</div>`;
 const row=(k,id,on,a,h,s,x='')=>`<button class="rt cr ${a?'':'na'}" data-cv="${k}:${id}" aria-pressed="${on}">${a}<span class="ct"><b>${h}</b><span>${s}</span></span>${x}</button>`;
 const medals=(L,pay)=>`<div class="lm">${L.map((m,i)=>`<div>${medal(i,30)}<b>${['Gold','Silver','Bronze'][i]}</b><span>${m}</span><em>${coin}${pay[i]}</em></div>`).join('')}</div>`,coin='<i class="co"></i>';
 const steps=b=>{const o=[];for(let i=0;i<b.length;i++){const same=(p,q)=>p&&q&&p[0]===q[0]&&p[1]===q[1]&&p[2]===q[2]&&p[3]===q[3];let n=1;while(same(b[i],b[i+n*2])&&(same(b[i+1],b[i+n*2+1])||i+n*2+1>=b.length||true)&&n<40)n++;const t=x=>`${x[0]<60?x[0]+' s':x[0]%60?clock(x[0]):x[0]/60+' min'} ${x[2]?`${w(x[1])} to ${w(x[2])}`:`at ${w(x[1])}`} W${x[3]?`, ${x[3]} rpm`:''}`;if(n>1){o.push([`${n} x`,t(b[i]),b[i+1]?t(b[i+1])+' easy':'',b[i]]);i+=n*2-2+(same(b[i+1],b[i+n*2-1])?1:0);}else o.push(['',t(b[i]),'',b[i]]);}return o;};
 const list={
  work(){const L=lib().filter(q=>V.cat==='all'||q.cat===V.cat),c=D.mine.length?[...CATS,['mine','Mine']]:CATS;return`<div class="seg">${c.map(([k,n])=>`<button data-cv="cat:${k}" aria-pressed="${V.cat===k}">${n}</button>`).join('')}</div><div class="routes"><button class="rt cr bl" data-cv="new:1"><span class="ct"><b>Build your own</b><span>Start from a blank page, or change any workout below.</span></span><svg class="pl_" viewBox="0 0 24 24" width="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>${L.map(q=>row('wk',q.id,V.wk===q.id,'',esc(q.name),`${mins(len(q.b))} min, load ${load(q.b).load}`,chart(q.b,{c:'mini',line:false}))).join('')}</div>`;},
  ftp(){return`<div class="routes">${[['ramp','Ramp test','About 20 min. Gets harder every minute until you stop.'],['twenty','20 minute test','45 min. Better if you know how to pace yourself.']].map(([k,n,s])=>row('ftp',k,V.ftp===k,'',n,s)).join('')}</div><div class="svf"><small>Your FTP now</small><b class="fb">${S.ftp} W</b><span>${(S.ftp/S.kg).toFixed(1)} W/kg. Every workout, challenge and race is set from this number.</span></div>`;},
  ch(){return Object.entries(KIND).map(([k,n])=>`<h3 class="gh_">${n}</h3><div class="routes">${CHALLENGES.filter(c=>c.kind===k).map(c=>row('ch',c.id,V.ch===c.id,medal(D.got[c.id]?.[0]??-1,34),c.n,c.s)).join('')}</div>`).join('');},
  learn(){return['Riding','Trailville'].map(g=>`<h3 class="gh_">${g}</h3><div class="routes">${LESSONS.filter(l=>l.g===g).map(l=>row('ls',l.id,V.ls===l.id,tick(D.done[l.id]),l.n,`${l.t}. ${l.s}`)).join('')}</div>`).join('');},
  race(){return`<div class="routes">${RACES.filter(r=>r.w===world()).map(r=>row('rc',r.id,V.rc[world()]===r.id,medal(D.got['r-'+r.id]?.[0]??-1,34),r.n,`${r.k}, ${r.laps>1?r.laps+' laps':'one lap'}, ${mins(len(r.b))} min`)).join('')}</div>`;}};
 const tick=on=>`<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${on?'#a5d86a':'none'}" stroke="${on?'#a5d86a':'rgba(246,241,230,.45)'}" stroke-width="2"/>${on?'<path d="M12 20.500l6 6 11-12" fill="none" stroke="#17191c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>`;
 const det={
  work(){const q=lib().find(q=>q.id===V.wk)||LIB[0],l=load(q.b),st=steps(q.b);return[`<h2>${esc(q.name)}</h2><p>${esc(q.blurb||'Your own workout.')}</p>${chart(q.b,{c:'big'})}${nums([[mins(len(q.b)),'minutes'],[l.load,'load'],[Math.round(l.f*100)+'%','of FTP'],[w(Math.max(...q.b.map(x=>Math.max(x[1],x[2]||0))))+' W','hardest']])}<div class="stp">${st.map(([n,a,e,b])=>`<div><i style="background:${col((b[1]+(b[2]??b[1]))/2)}"></i><b>${n}</b><span>${a}${e?`<br><small>${e}</small>`:''}</span></div>`).join('')}</div><button class="btn q sm" data-cv="edit:${q.id}">Change this workout</button>`,'Start the workout'];},
  ftp(){const r=V.ftp==='ramp',s=S.ftp<175||S.kg<60?10:20,b=r?[[300,.5],...Array.from({length:16},(_,i)=>[60,.5+(i+1)*s/S.ftp])]:[[600,.45,.75],[180,1.1],[120,1.2],[360,.5],[1200,1],[420,.55,.4]];return[r?`<h2>Ramp test</h2><p>${s} watts more every minute. Stay seated, keep pedaling, and stop when you can\u2019t turn the cranks.</p>${chart(b,{c:'big'})}<div class="stp"><div><i style="background:#a5a39c"></i><b></b><span>5 min easy warm up</span></div><div><i style="background:#ff8f4d"></i><b></b><span>${s} W more each minute, as far as you get</span></div><div><i style="background:#f4b740"></i><b></b><span>Your FTP is 75% of your best minute</span></div></div>`:`<h2>20 minute test</h2><p>The best power you can hold for 20 minutes. Start a little easier than you want to.</p>${chart(b,{c:'big'})}<div class="stp"><div><i style="background:#d8d4c8"></i><b></b><span>10 min warm up, then 5 min hard to open the legs</span></div><div><i style="background:#f4b740"></i><b></b><span>20 min at your own pace, with the hills off</span></div><div><i style="background:#f4b740"></i><b></b><span>Your FTP is 95% of your average</span></div></div>`,'Start the test'];},
  ch(){const c=CHALLENGES.find(c=>c.id===V.ch),g=D.got[c.id],tg=[c.p&&[w(c.p)+' W','target'],c.c&&[c.c+' rpm','cadence'],[clock(c.d),'long']].filter(Boolean);return[`<h2>${c.n}</h2><p>${c.s}</p>${nums(tg)}${medals(c.m,PAY)}<p class="ex"><small>What it helps</small>${c.why}</p><p class="bst">${g?`Your best: <b>${g[1]}</b>`:'You have not tried this one.'}</p>`,'Start the challenge'];},
  learn(){const l=LESSONS.find(l=>l.id===V.ls);return[`<h2>${l.n}</h2><p>${l.s}</p><ol class="les">${l.st.map(s=>`<li>${s}</li>`).join('')}</ol><p class="bst">${l.t}. ${l.g==='Trailville'?'Takes you to Trailville on your mountain bike.':'You can leave at any time.'}</p>`,D.done[l.id]?'Do it again':'Start the tutorial'];},
  race(){const r=RACES.find(r=>r.id===V.rc[world()]),l=load(r.b),g=D.got['r-'+r.id];return[`<h2>${r.n}</h2><p>${r.s}</p>${nums([[r.laps,r.laps>1?'laps':'lap'],[r.f,'riders'],[mins(len(r.b)),'minutes'],[l.load,'load']])}<div class="sec"><label>The workout inside</label>${chart(r.b,{c:'big'})}<p class="hint">${r.tr}.</p></div><div class="sec"><label>The other riders</label><div class="seg">${CLASS.map(([k,n])=>`<button data-cv="cls:${k}" aria-pressed="${V.cls===k}">${n}</button>`).join('')}</div></div><div class="pz">${r.pay.map((c,i)=>`<div>${medal(i,30)}<em>${coin}${c}</em></div>`).join('')}</div><p class="bst">${g?`Your best: <b>${g[1]}</b>`:'You have not raced this one.'}</p>`,'Join the race'];}};
 /* the builder takes the whole page */
 const fld=(k,l,v,sub='')=>`<div class="stq"><small>${l}</small><div><button data-cv="step:${k}:-1" aria-label="${l}, less">\u2212</button><b>${v}${sub?`<u>${sub}</u>`:''}</b><button data-cv="step:${k}:1" aria-label="${l}, more">+</button></div></div>`;
 const builder=()=>{const E=V.edit,b=E.items.flatMap(expand),l=load(b),T=len(b),top=Math.max(1.3,...b.map(x=>Math.max(x[1],x[2]||0)))*1.04,i=E.items[V.at],pw=p=>[Math.round(p*100)+'%',w(p)+' W'];
  return`<div class="bld"><div class="mh"><button class="tx" data-cv="leave:1">Back</button><input id="bname" aria-label="Name of the workout" maxlength="28" value="${esc(E.name)}"></div>
  <div class="bs">${nums([[mins(T),'minutes'],[l.load,'load'],[Math.round(l.f*100)+'%','of FTP'],[w(Math.max(...b.map(x=>Math.max(x[1],x[2]||0))))+' W','hardest']])}<div class="row"><button class="btn q" data-cv="save:0">Save</button><button class="btn go" data-cv="save:1">Save and ride</button></div></div>
  <div class="bch"><span class="fl" style="bottom:${100/top}%">FTP ${S.ftp} W</span>${chart(b,{c:'full'})}<div class="bhit">${E.items.map((q,j)=>`<button data-cv="at:${j}" aria-pressed="${j===V.at}" aria-label="${KINDS[q.t][0]}, block ${j+1}" style="flex:${len(expand(q))} 0 0"></button>`).join('')}</div></div>
  <div class="bpal"><small>Add a block</small>${Object.entries(KINDS).map(([k,v])=>`<button data-cv="add:${k}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SHAPE[k]}</svg>${v[0]}</button>`).join('')}</div>
  ${i?`<div class="bed"><div class="bh"><h2>${KINDS[i.t][0]}</h2><button data-cv="move:-1" ${V.at?'':'disabled'}>Move left</button><button data-cv="move:1" ${V.at<E.items.length-1?'':'disabled'}>Move right</button><button data-cv="copy:1">Copy</button><button data-cv="del:1">Remove</button></div><div class="bf">${i.t==='sets'?fld('n','Repeats',i.n):''}${fld('d',i.t==='sets'?'Work':'Time',clock(i.d))}${fld('a',i.b!==undefined?'Starts at':'Power',...pw(i.a))}${i.b!==undefined?fld('b','Ends at',...pw(i.b)):''}${i.t==='sets'?fld('off','Rest',clock(i.off))+fld('oa','Rest power',...pw(i.oa)):''}${fld('c','Cadence',i.c||'Any',i.c?'rpm':'')}</div></div>`:'<p class="bed">Add a block to begin.</p>'}</div>`;};
 const unpack=q=>{if(q.items)return structuredClone(q.items);const o=[],b=q.b;for(let i=0;i<b.length;i++){const s=(x,y)=>x&&y&&x[0]===y[0]&&x[1]===y[1]&&x[2]===y[2];let n=1;while(s(b[i],b[i+2*n])&&(s(b[i+1],b[i+2*n+1])||!s(b[i],b[i+2*n+2])))n++;if(n>1&&b[i][1]>b[i+1][1]&&!b[i+1][2]){o.push({t:'sets',n,d:b[i][0],a:b[i][1],off:b[i+1][0],oa:b[i+1][1],c:b[i][3]});i+=2*n-1;continue;}const[d,a,e,c]=b[i];o.push(e===undefined?{t:'steady',d,a,c}:{t:i===0?'warm':i===b.length-1?'cool':'ramp',d,a,b:e,c});}return o;};
 const STEP={n:[1,1,30],d:[30,10,7200],off:[15,5,1800],a:[.01,.3,2.5],b:[.01,.3,2.5],oa:[.05,.3,1],c:[5,45,130]};
 const act={tab:v=>{V.tab=v;},cat:v=>{V.cat=v;},wk:v=>{V.wk=v;},ftp:v=>{V.ftp=v;},ch:v=>{V.ch=v;},ls:v=>{V.ls=v;},rc:v=>{V.rc[world()]=v;},cls:v=>{V.cls=v;},
  new:()=>{V.edit={name:'My workout',items:['warm','steady','cool'].map(t=>({t,...KINDS[t][1]}))};V.at=1;},edit:v=>{const q=lib().find(q=>q.id===v);V.edit={id:q.items&&q.id,name:q.items?q.name:q.name+', my version',items:unpack(q)};V.at=Math.min(1,V.edit.items.length-1);},leave:()=>{V.edit=null;},
  at:v=>{V.at=+v;},add:v=>{const L=V.edit.items,j=L.length&&L.at(-1).t==='cool'&&v!=='cool'?Math.min(V.at+1,L.length-1):v==='warm'?0:L.length;L.splice(j,0,{t:v,...KINDS[v][1]});V.at=j;},move:v=>{const L=V.edit.items,j=V.at+ +v;[L[V.at],L[j]]=[L[j],L[V.at]];V.at=j;},copy:()=>{V.edit.items.splice(V.at+1,0,{...V.edit.items[V.at]});V.at++;},del:()=>{V.edit.items.splice(V.at,1);V.at=Math.max(0,Math.min(V.at,V.edit.items.length-1));},
  step:(k,s)=>{const i=V.edit.items[V.at],[d,lo,hi]=STEP[k];if(k==='c'){const n=i.c?i.c+s*d:s>0?90:85;i.c=n<lo||n>hi?undefined:n;return;}const st=k==='d'&&i.d<60+(s>0?0:1)?5:k==='d'&&i.d>=600?60:d;i[k]=Math.min(hi,Math.max(lo,+(i[k]+s*st).toFixed(2)));},
  save:v=>{const E=V.edit;if(!E.items.length)return;const id=E.id||'my'+Date.now().toString(36);D.mine=[{id,name:E.name.trim()||'My workout',blurb:'',items:E.items},...D.mine.filter(m=>m.id!==id)];keep();V.wk=id;V.cat='all';V.edit=null;if(v==='1')return'go';}};
 return{V,D,keep,get building(){return V.tab==='work'&&!!V.edit;},builder,view(race){const k=race?'race':V.tab,[d,go]=det[k]();return{b:(race?'':tabs())+list[k](),det:d,go};},
  click(v){const[k,...a]=v.split(':'),r=act[k](a[0],+a[1]||0);redraw();return r;},rename(v){if(V.edit)V.edit.name=v;},
  // what a ride from here should use: a workout for now. Challenges, tests, tutorials and races are drawn, not wired
  workout:()=>V.tab==='work'?lib().find(q=>q.id===V.wk):null,route:()=>RACES.find(r=>r.id===V.rc[world()]).r,won:()=>Object.entries(D.got).map(([k,[m,r]])=>({m,r,n:(k.startsWith('r-')?RACES.find(q=>'r-'+q.id===k):CHALLENGES.find(c=>c.id===k))?.n||k})).reverse(),races:()=>RACES.filter(r=>r.w===world())};}

/* ---- panels over the ride ---- */
// a target with a band around it. off: -1 to 1 across the bar, band: half its width in percent
export const live=o=>`<div class="lh"><span>${o.n}</span><b>${o.left}</b></div><div class="lb"><i style="inset:0 ${50-o.band}%"></i><s style="left:${50+o.off*50}%"></s></div><div class="lf"><span>${o.word}</span><span class="nw">${o.m===undefined?o.right:medal(o.m,24)+o.right}</span></div>`;
export const lesson=(l,i,say)=>`<div class="lh"><span>${l.n}</span><em>${i+1} of ${l.st.length}</em></div><div class="ls">${l.st.map((_,j)=>`<i class="${j<i?'d':j===i?'n':''}"></i>`).join('')}</div><p class="lt_">${l.st[i]}</p><p class="ly">${say}</p>${l.g==='Trailville'?'<b class="hi" hidden></b>':''}`;
export const board=(L,o)=>`<div class="rp"><b>${o.p}</b><span>of ${o.of}</span></div><p class="rl">${o.lap}</p><div class="rb">${L.map(([p,n,g,me])=>`<div class="${me?'me':''}"><u>${p}</u><span>${n}</span><em>${g}</em></div>`).join('')}</div>`;
export const result=o=>`<div class="card lr" role="dialog" aria-label="Result">${o.m===undefined?'':medal(o.m,118)}<h2>${o.h}</h2><p>${o.s}</p>${o.x||''}<div class="sum">${o.st.map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('')}</div>${o.say?`<p class="ex"><small>${o.sl}</small>${o.say}</p>`:''}<div class="row">${o.go.map((g,i)=>`<button class="btn ${i?'q':'go'}">${g}</button>`).join('')}</div></div>`;
// the FTP test while it runs, with the ladder you are climbing
export const ramp=o=>`<div class="lh"><span>Step ${o.i}</span><b>${o.left}</b></div>${chart(o.b,{c:'rmp',at:o.at})}<div class="lf"><span>Hold ${o.w} W</span><span>Next ${o.nx} W</span></div>`;
export const podium=L=>`<div class="pod">${[1,0,2].map(i=>`<div style="--c:${['#f4b740','#cfd3d6','#c98352'][i]};padding-bottom:${[46,24,8][i]}px"><b>${i+1}</b><span>${L[i][0]}</span><small>${L[i][1]}</small></div>`).join('')}</div>`;
export const prize=n=>`<p class="pay"><i class="co"></i>${n} Spare Change</p>`;
