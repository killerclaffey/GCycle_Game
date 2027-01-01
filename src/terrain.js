// What each bike and each tire is good at. Every road and trail gets a few tags from what the map already knows about it, and the
// tables say how a frame or a tire rolls and holds on there. No screen needed: test/terrain.mjs checks that nothing is best everywhere.
// roll: rolling drag times this, below 1 is faster. grip: how much speed it holds on a steep descent before you have to brake
const row=(green,blue,black,climb,g=[1,1,1])=>({green,blue,black,climb,grip:{green:g[0],blue:g[1],black:g[2]}});
const MTB_TIRE={xc:row(.88,1,1.08,.97,[.9,.9,.8]),trail:row(1,.96,1,1,[1,1,.95]),enduro:row(1.07,1,.94,1.05,[1.1,1.1,1.15]),fat:row(1.12,1.04,1.02,1.06,[1.1,1.1,1.1])};
const MTB_FRAME={xc:row(.97,1,1.05,.97,[.9,.92,.82]),trail:row(1,.97,1,1,[1,1,.97]),enduro:row(1.04,1,.95,1.04,[1.12,1.1,1.18])};
const FRAME={aero:{flat:.98,climb:1.02,rough:1.06},climb:{flat:1,climb:.98,rough:1.04},endure:{flat:1.01,climb:1,rough:.96},race:{flat:.98,climb:.99,rough:1},adventure:{flat:1.02,climb:1,rough:.95}};
const TIRE={race:{smooth:.96,rough:1.06,fine:1.12,gravel:1.2,loose:1.3},all:{smooth:1,rough:1,fine:1.08,gravel:1.15,loose:1.25},armor:{smooth:1.04,rough:.96,fine:1.04,gravel:1.1,loose:1.2},fast:{smooth:1.02,rough:1,fine:.95,gravel:1,loose:1.08},mixed:{smooth:1.05,rough:.99,fine:1,gravel:.96,loose:1},loose:{smooth:1.09,rough:1,fine:1.05,gravel:1,loose:.93}};
// rain. w: extra rolling drag when soaked. g: share of the grip that goes
export const WET={race:[.05,.12],all:[.04,.1],armor:[.03,.08],fast:[.06,.15],mixed:[.04,.1],loose:[.01,.05],xc:[.07,.2],trail:[.04,.12],enduro:[.02,.06],fat:[0,.03]};
const CLASS={road:'smooth',paved:'smooth',dam:'smooth',brick:'rough',cobble:'rough',chip:'rough',champagne:'fine',hardpack:'fine',gravel:'gravel',two:'gravel',seasonal:'loose',trail:'loose',wide:'loose',narrow:'loose'};
export const classOf=s=>CLASS[s]||'smooth';
// worked out once for each road: its surface, its level if it is a trail, and how steep it is from end to end
export const tag=e=>e.tg??=(()=>{const g=e.Y?(e.Y[e.n]-e.Y[0])/e.len:0;return{c:classOf(e.surf),lvl:e.lvl||null,g,up:e.kind==='climb'};})();
// a road or gravel bike on a real trail: it gets through, and it is no fun
const SKINNY={green:1.1,blue:1.3,black:1.6};
const climbs=(t,d,mtb)=>{const g=t.g*d;return mtb?g>.06||t.up&&g>0:g>.04;};
// b: a bike from build(). e: the road, d: which way you ride it. wet: 0 dry to 1 soaked
export function fitOf(b,e,d=1,wet=0){const t=tag(e),r=b.rub,m=b.type==='mtb',up=climbs(t,d,m);let k=1;
 if(m){const l=t.lvl||'green',F=MTB_FRAME[b.spec];if(F)k*=F[l]*(up?F.climb:1);if(r.grade){const T=MTB_TIRE[r.grade];k*=r.grade==='fat'?t.c==='loose'?.9:t.c==='smooth'?1.3:T[l]:T[l]*(up?T.climb:1);}else k*=TIRE[r.use][t.c];}
 else{const F=FRAME[b.spec];if(F)k*=(t.c!=='smooth'?F.rough:up||Math.abs(t.g)>=.015?1:F.flat)*(up?F.climb:1);k*=TIRE[r.use][t.c]*(t.c==='loose'?SKINNY[t.lvl]||1:1);}
 return k*(1+wet*(r.w+(t.c==='loose'&&r.grade!=='fat'?.04:0)));}
// the fastest these tires and this frame hold on, in m/s. Only steep blue and black trails, and steep roads in the wet
const BASE={blue:11,black:8};
export function holdOf(b,e,grade,wet=0){if(grade>-.05)return Infinity;const t=tag(e),r=b.rub,rain=1-wet*r.g,m=b.type==='mtb';
 if(BASE[t.lvl])return BASE[t.lvl]*(m?(MTB_FRAME[b.spec]?.grip[t.lvl]??1)*(r.grade?MTB_TIRE[r.grade].grip[t.lvl]:.75):r.use==='race'?.7:r.use==='loose'||r.use==='mixed'?.85:.78)*rain;
 return wet>.3&&!t.lvl?18*rain:Infinity;}
export const gripBrake=(v,max)=>max===Infinity||v<=max?0:Math.min(4,.6+(v-max)*1.4);
// words
export const SPEC={aero:['aero road bike','flat pavement'],climb:['climbing road bike','paved climbs'],endure:['endurance road bike','rough pavement'],race:['gravel race bike','fast gravel'],adventure:['gravel adventure bike','rough gravel'],xc:['XC bike','green trails'],trail:['trail bike','blue trails'],enduro:['enduro bike','black trails'],fun:['fun bike','no road in particular']};
export const USE={race:['race tires','smooth pavement'],all:['all-round tires','everyday pavement'],armor:['armored tires','brick and chip seal'],fast:['fast gravel tires','hardpack and champagne gravel'],mixed:['mixed gravel tires','gravel roads'],loose:['mud tires','seasonal roads and mud'],xc:['XC tires','green trails'],trail:['trail tires','blue trails'],enduro:['enduro tires','black trails'],fat:['fat tires','mud and sand']};
export const kindOf=(r,mtb)=>mtb&&r.grade||r.use||r.grade;
