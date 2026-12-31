// Mountain bike tricks. Squeeze both paddles on the way in, let go at the lip, hold a button in the air, let go before you land.
// Between two pairs of flags the score adds up, and the second pair banks it. The rules live in Tricks and need no screen, so
// test/tricks.mjs can ride them. Everything worth adjusting after a real ride is in TUNE here and JT in jumps.js.
import {JT,zoneAt,halfAt,bump} from './jumps.js';import {clamp,lerp} from './util.js';
export const TUNE={early:.55,late:.28,perfect:.09,air:[1.0,.72,1.4],airV:8.5,minV:2.4,grow:.42,flip:1.1,safe:.3,mult:[1.5,1,2.2],repeat:.6,combo:1.5,style:1.3,sweet:50,hero:1.25,heroFor:600,heroRoll:.82,look:75,steerT:3.2};
export const TRICKS={whip:{n:'Whip',pts:100},table:{n:'Tabletop',pts:150},hands:{n:'No-hander',pts:120},flip:{n:'Backflip',pts:300}},ORDER=['whip','table','hands','flip'];
const STYLE={whip:{left:'Whip to the left',right:'Whip to the right',up:'Turndown whip',down:'Late whip'},table:{left:'Lefty tabletop',right:'Righty tabletop',up:'Inverted tabletop',down:'Flat tabletop'},hands:{left:'One-hander',right:'One-hander',up:'Superman',down:'No-hander, arms folded'},flip:{left:'Backflip with a lean',right:'Backflip with a lean',up:'Superman backflip',down:'Lazy backflip'}};
export class Tricks{
 constructor(o={}){this.on=o.on||(()=>{});this.best=o.best||{};this.hero=0;this.in={sq:false,held:{},dir:null};this.reset();}
 reset(){this.z=null;this.pre=null;this.lane=1;this.lat=null;this.air=null;this.jump=null;this.score=0;this.count={};this.lead=null;this.rel=null;this.sqz=0;this.log=[];}
 // is there anything to do here? then the buttons belong to the jumps
 get live(){return!!(this.z||this.pre);}
 steer(d){if(!this.live||this.air)return false;const n=clamp(this.lane+d,0,2);if(n!==this.lane){this.lane=n;this.on('lane',{lane:n});}return true;}
 squeeze(v){if(v===this.in.sq)return;this.in.sq=v;if(!v&&this.z&&!this.air)this.rel=this.t;if(v)this.rel=null;}
 hold(k,v){if(v)this.in.held[k]=this.in.held[k]||1;else delete this.in.held[k];}
 tick(dt,{e,s,d,v,riding=true}){this.t=(this.t||0)+dt;if(this.hero>0){this.hero-=dt;if(this.hero<=0)this.on('hero',{on:false});}
  if(!riding||d<0||!e?.zones){if(this.z)this.bank();if(this.live){this.z=this.pre=null;this.lane=1;this.on('end',{});}this.lat=null;this.air=null;this.e=e;return;}
  const z=zoneAt(e,s),nx=z||e.zones.find(q=>s<q.a&&q.a-s<TUNE.look+v*TUNE.steerT);this.e=e;
  if(z!==this.z){if(this.z)this.bank();this.z=z||null;if(z){this.score=0;this.count={};this.zn=e.zones.indexOf(z)+1;this.lead=null;this.on('open',{trail:e.name,n:this.zn,of:e.zones.length});}}
  if(!z&&nx!==this.pre){this.pre=nx||null;if(nx){this.lane=1;this.on('sign',{trail:e.name});}}if(z)this.pre=null;
  this.lat=z||this.pre&&this.pre.a-s<18?JT.lanes[this.lane]:null;this.sqz=this.in.sq&&this.z&&!this.air?Math.min(1,this.sqz+dt/.35):this.air?this.sqz:Math.max(0,this.sqz-dt*4);
  if(this.air){this.fly(dt,s);return;}if(!z){this.jump=null;return;}
  // the next lip, and how many seconds away it is
  const j=z.j.find(q=>s<q+JT.up+Math.max(1.5,v*TUNE.late));this.jump=j===undefined?null:{s:j+JT.up,t:(j+JT.up-s)/Math.max(1,v)};
  if(!this.jump||v<TUNE.minV||this.done===z.a+'|'+j)return;const past=-this.jump.t;
  if(this.rel!==null&&this.t-this.rel<TUNE.early+.02){if(past>=0){const off=(this.t-this.rel)-past;this.pop(e,s,v,j,Math.abs(off)<=TUNE.perfect?1:clamp(1-(Math.abs(off)-TUNE.perfect)/(off>0?TUNE.early:TUNE.late),0,1)*.85,z);}}
  else if(this.in.sq&&past>TUNE.late){this.pop(e,s,v,j,.12,z);}}
 pop(e,s,v,j,q,z){this.done=z.a+'|'+j;this.rel=null;const L=this.lane,T=TUNE.air[L]*(1-TUNE.grow+TUNE.grow*q)*clamp(v/TUNE.airV,.75,1.2),end=s+v*T;this.air={t:0,T,q,L,s0:s,y0:bump(e,s,JT.lanes[L]),y:bump(e,s,JT.lanes[L]),u:0,h:9.81*T*T/8*.92,done:[],cur:null,amt:0,spin:0,dir:null,e};this.on('pop',{q,perfect:q===1,T});}
 fly(dt,s){const a=this.air;a.t+=dt;const u=clamp(a.t/a.T,0,1),y1=bump(a.e,s,JT.lanes[a.L]);a.y=Math.max(y1,lerp(a.y0,y1,u)+4*a.h*u*(1-u));a.u=u;
  const want=ORDER.find(k=>this.in.held[k]===1)||null;if(!a.cur&&want&&a.T-a.t>.16){a.cur=want;a.amt=0;a.dir=this.in.dir;a.max=0;}
  if(a.cur){const k=a.cur,h=!!this.in.held[k];if(this.in.dir)a.dir=this.in.dir;if(k==='flip'){if(h||a.spin>.4)a.spin=Math.min(1,a.spin+dt/Math.min(TUNE.flip,a.T*.8));else a.spin=Math.max(0,a.spin-dt*2.5);a.amt=a.spin;a.max=Math.max(a.max,a.spin);if(a.spin>=1){this.got(k,1);this.in.held[k]&&(this.in.held[k]=2);}else if(!h&&a.spin<=0){a.cur=null;}}
   else{a.amt=clamp(a.amt+(h?dt/.2:-dt/.16),0,1);a.max=Math.max(a.max,a.amt);if(!h&&a.amt<=.12){if(a.max>.55)this.got(k,a.max);else a.cur=null;}}}
  if(a.t>=a.T)this.land();}
 got(k,m){const a=this.air;a.done.push({k,dir:a.dir,m});a.cur=null;a.amt=0;a.spin=0;this.on('trick',{k,name:this.name(k,a.dir)});}
 name(k,dir){return dir&&STYLE[k][dir]||TRICKS[k].n;}
 land(){const a=this.air,late=a.cur&&(a.cur==='flip'?a.spin>.12&&a.spin<.88:a.amt>TUNE.safe);if(a.cur&&!late&&a.max>.55)this.got(a.cur,1);let p=0;const names=[];for(const t of a.done){const id=t.k+(t.dir||''),n=this.count[id]||0;this.count[id]=n+1;p+=TRICKS[t.k].pts*(.7+.3*t.m)*(t.dir?TUNE.style:1)*TUNE.repeat**n;names.push(this.name(t.k,t.dir));}
  if(a.done.length>1)p*=TUNE.combo**(a.done.length-1);p+=20+(a.q===1?TUNE.sweet:0);p*=TUNE.mult[a.L]*(.7+.3*a.q)*(this.hero>0?TUNE.hero:1);if(late)p*=.25;p=Math.round(p/5)*5;this.score+=p;this.air=null;for(const k in this.in.held)this.in.held[k]=2;this.on('land',{p,late:!!late,names,perfect:a.q===1,big:a.T>1.1,total:this.score});}
 bank(){const n=this.score,k=this.e?.name;if(this.air)this.air=null;if(n>0){const b=this.best[k+this.zn]||0,rec=n>b;if(rec)this.best[k+this.zn]=n;this.on('bank',{n,rec:rec&&b>0,first:!b,trail:k});}this.score=0;this.done=null;this.rel=null;}
 rained(){this.hero=TUNE.heroFor;this.on('hero',{on:true});}
 // rolling resistance: hero dirt is faster
 roll(crr,surf){return this.hero>0&&surf&&surf!=='paved'&&surf!=='brick'?crr*TUNE.heroRoll:crr;}
 // how high the wheels are above the trail for this rider
 lift(e,s,d,lat,me,v=9){if(!e?.zones)return 0;if(me&&this.air)return this.air.y;const b=bump(e,s,lat*d);if(me||v<6.5)return b;const z=zoneAt(e,s);if(z)for(const j of z.j){const u=s-j-JT.up;if(u>0&&u<JT.top+3)return b+.62*Math.sin(Math.PI*u/(JT.top+3));}return b;}
}
// where a rider really is: across the trail, never wider than the trail, and up on the dirt of a jump
export function place(o,T,me,v){const p=o.p,e=p.edge,s=p.d>0?p.ls:e.len-p.ls;let k=p.lk??1;if(e.zones){const h=halfAt(e,s);k=lerp(k,1,clamp((h-e.hw)/(JT.wide-e.hw),0,1));}const home=me?o.lat:o.home??o.lat,x=home*k+(o.lat-home);return[p.x-p.dz*x,p.y+.02+(T?T.lift(e,s,p.d,x,me,v):0),p.z+p.dx*x];}
