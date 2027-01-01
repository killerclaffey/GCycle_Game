// Riders with a story: the Three Stravatiers, and Gary. They live in the ordinary pack list but drive themselves.
import * as THREE from 'three';import {Rider} from './rider.js';import {step} from './sim.js';import * as M from './map.js';import {clamp} from './util.js';
export const MUSK={name:'The Three Stravatiers',jersey:'#2456b8',accent:'#fff6e5',pattern:'cross',shorts:'#1b2440',helmet:'#2456b8',socks:'#c8402f'};
const {name:_n,...LOOK}=MUSK;
const TRIO=[['Wattos',{fc:2,skin:'#e6b08a',hair:'#241a17',bike:'#c8402f',style:'long',build:'slim'}],['Porthole',{fc:7,skin:'#9a6240',hair:'#241a17',bike:'#f4b740',style:'curly',build:'strong'}],['Aeromis',{fc:5,skin:'#f6d2b8',hair:'#a5642c',bike:'#eef2f0',style:'long',build:'mid'}]];
export const HOLD=300;
const SHOUT=['All for one! And one for the KOM!','En garde. Or at least, on our wheel.','We do not stop. Not even for pastry.','Elbows in, moustaches out.'];
const TALK={
 any:['Morning! Or afternoon. I have been out a while.','Is this the group ride?','I am in the wrong gear. I have been since Tuesday.','You go ahead. I will also go ahead.','I taper all year. Just in case.','Do you hear a creak? It is my knee.','My bike is lighter now. I lost a bolt.','They say never skip leg day. So I skipped arms. And stretching.','I had a power meter once. We disagreed.','You have a very smooth pedal stroke. Mine is more of a rumor.'],
 port:['I was going to get coffee. That was six laps ago.','The bridge is very blue. I checked.'],moss:['This is not mist. The air is just tired.','I saw something large and hairy. It waved.'],kettle:['They told me it is dormant. They said it quietly.','My tires like it warm.'],rim:['I am only here for the grapes. Do not tell the grapes.','Everything here tastes of blackberry. Even the chain lube.'],
 petal:['That cow has been staring at me since the last barn.','Dead flat. My favorite kind of climb.'],tide:['I brought a towel, but no swimsuit. Poor planning.','The gulls took my gel.'],isle:['I missed the ferry. On purpose, probably.','Small island. I have been past that bakery nine times. By choice.'],maybe:['Is there a summit, or do we just keep going?','I packed snacks for down. I should have packed snacks for up.'],lake:['The mayor quacked at me. I think I voted for him.','Something in that lake has a better helmet than me.'],
 cloud:['Headwind again. I turned around and it followed me.','I counted the corn. There is a lot.'],trail:['Was that a tree? That was several trees.','I ride rigid. Emotionally, too.']};
const WRONG={aero:'I think these are the wrong tires. Very fast, very wrong.',xc:'Full mountain bike today. You never know when a mountain will happen.'};
const BYE=['Oh no. The oven.','I parked in a loading zone. In April.','My mother is calling. She is behind us.','I just remembered I live the other way.','Is that the time? I do not own a watch, but still.','I have to go. My other bike gets jealous.','Right. This is where my legs get off.'];
const NEAR=['Nearly there, dear.','Not far now, love.','Just around this corner, dear.','You are doing ever so well.','Is it the bike, dear? It might be the bike.','I would wait, but I have scones in.','Same again tomorrow?'];
const gap=(b,me)=>b.s-me.s;
const pick=a=>a[Math.random()*a.length|0];
// Trailville's trails are for mountain bikes and very few people, so the regulars stay on the pavement there
export const onTrail=s=>M.W==='trail'&&!/paved|brick/.test(s||'');
export class Social{
 // c: {scene,bots,me(),PH,ftp(),kg(),path(),toast,banner,fanfare,tag(),onHold(n)}
 constructor(c,world='hub'){this.c=c;this.w=world;const mk=(name,look,sp)=>{const r=new Rider(look,{bot:true});c.scene.add(r.g);r.g.visible=false;const b={r,name,sp,off:1,wkg:3,ph:{v:0,m:80,cda:.32,crr:.0042},s:0,lat:1.7,home:1.7,t:0,cad:92,tag:c.tag(name),p:{},vis:false,gap:1e6};c.bots.push(b);return b;};
  this.trio=TRIO.map(([n,l],i)=>mk(n,{...LOOK,...l,plume:1,tache:1,fid:['five','aerodent','mcDone'][i],wid:'fourOhSure',own:1},'sv'));this.gary=mk('Gary',{fc:1,skin:'#e6b08a',hair:'#c9c4bd',style:'short',jersey:'#8db548',accent:'#e35d9a',pattern:'dots',shorts:'#5a3150',helmet:'#f4b740',bike:'#e35d9a',socks:'#fff3df',tache:1,build:'strong',fid:'session',pt:1},'gary');this.brenda=mk('Brenda, 80',{fc:6,skin:'#f3cbb0',hair:'#ece9e4',style:'bun',jersey:'#d9839f',accent:'#fff6e5',trim2:'#8c4a6b',shorts:'#5b6478',socks:'#fff3df',build:'mid',bike:'#8fd0c4',eyes:'#4d7fa8',glass:'round',bare:1,face:{age:1,jaw:.98,cheek:1.12,long:-.004},lips:'#c4585f',wear:{top:'knit',leg:'long',shoe:'#b9a3c9',sit:1},moto:1},'brenda');this.all=[...this.trio,this.gary,this.brenda];this.reset();}
 reset(){this.sv={st:'wait',t:200+Math.random()*240,hold:0,lost:0};this.b={st:'wait',t:0,cool:0};this.g={st:'wait',t:420+Math.random()*480,n:0};for(const b of this.all)this.hide(b);}
 hide(b){b.off=1;b.vis=false;b.r.g.visible=false;b.gap=1e6;b.tag.style.display='none';this.say(b,'');}
 say(b,t){b.sayT=t?6.5:0;b.tag.innerHTML=(t?`<q>${t}</q>`:'')+b.name;}
 near(){return this.trio.filter(b=>!b.off);}
 show(b,s,lat){b.off=0;b.s=s;b.lat=lat;b.home=lat;b.ph.v=this.c.PH.v;b.t=Math.random()*9;b.yaw=undefined;}
 // once per frame while riding. free = the rider picks their own watts (no workout holding them)
 tick(dt,free,surf,region,climb){const {c}=this,me=c.me(),PH=c.PH,moving=PH.v>2.5;this.surf=surf;this.reg=region;
  for(const b of this.all)if(b.sayT>0&&(b.sayT-=dt)<=0)this.say(b,'');
  const v=this.sv,L=this.trio;
  if(v.st==='wait'){if(moving&&free&&M.W==='hub')v.t-=dt;if(v.t<=0&&this.g.st==='wait'&&this.room(400)){v.st='come';v.age=0;v.hold=0;v.lost=0;v.best=0;L.forEach((b,i)=>{this.show(b,me.s-46-i*3.1,me.lat+(me.lat>0?-1.9:1.9));b.ph.v=PH.v+3;});}}
  else{v.age+=dt;const tail=L[2],gap=tail.s-me.s;
   if(v.st==='come'&&gap>3.5||v.st==='come'&&v.age>40){v.st='hang';v.age=0;L.forEach(b=>b.home=me.lat);this.say(L[0],SHOUT[0]);c.banner('The Three Stravatiers','Hold their wheel for five minutes and their colors are yours.','');c.fanfare();v.say=60;}
   if(v.st==='hang'){v.say-=dt;if(v.say<0){v.say=55+Math.random()*30;this.say(pick(L),pick(SHOUT));}
    if(gap<16&&gap>-14){v.hold+=dt;v.lost=0;}else if(gap>16){v.lost+=dt;if(gap>70||v.lost>25){v.st='go';v.age=0;c.toast(v.hold>5?`They got away. You held on for ${Math.floor(v.hold/60)}:${String(Math.floor(v.hold%60)).padStart(2,'0')}.`:'The Stravatiers ride on. They will be back.');}}
    if(v.hold>=HOLD){v.st='go';v.age=0;this.say(L[0],'Magnifique! You ride with us now.');c.onHold();}
    if(v.age>900||!free){v.st='go';v.age=0;}}
   if(v.st==='go'&&(Math.abs(L[0].s-me.s)>230||v.age>60)){L.forEach(b=>this.hide(b));v.st='wait';v.t=540+Math.random()*540;}}
  // Brenda: on any big climb, once you have started to suffer, she comes past
  {const b=this.b,B=this.brenda;b.cool-=dt;if(b.st==='wait'){const hard=climb&&!climb.top&&climb.up>18&&me.p.grade>.035&&PH.v<8;b.t=hard?b.t+dt:0;if(b.t>14&&b.cool<0&&!onTrail(surf)&&(v.st==='wait'||v.st==='hang')&&me.s>45){this.show(B,me.s-34,me.lat+(me.lat>0?-1.5:1.5));B.ph.v=PH.v+3;b.st='pass';b.age=0;b.said=0;}}
   else{b.age+=dt;const d=B.s-me.s;if(!b.said&&d>-1.5){b.said=1;this.say(B,b.n?pick(NEAR):NEAR[0]);b.n=1;c.bell?.();}if(d>130||b.age>90){this.hide(B);b.st='wait';b.t=0;b.cool=240;}}}
  const g=this.g,G=this.gary;
  if(g.st==='wait'){if(moving)g.t-=dt;if(g.t<=0&&v.st==='wait'&&!onTrail(surf)&&this.room(300)){const k=/gravel|trail|two|wide|narrow|hardpack|seasonal|champagne|cobble/.test(surf||'')?'five':'session';G.r.setLook({...G.r.look,fid:k});g.k=k;this.show(G,me.s-30,me.lat+(me.lat>0?-1.35:1.35));G.ph.v=PH.v+2;g.st='with';g.age=0;g.stay=95+Math.random()*60;g.say=9;g.n=0;g.used=[];}}
  else if(g.st==='with'){g.age+=dt;g.say-=dt;G.home=me.lat+(me.lat>0?-1.35:1.35);if(g.say<0&&Math.abs(G.s-me.s)<8){g.say=15+Math.random()*7;const pool=g.n===1?[WRONG[g.k]]:g.n===0?['Hello! I am Gary.']:[...TALK.any,...(TALK[M.W==='hub'?region:this.w]||[]),...(TALK[M.W==='hub'?region:this.w]||[])].filter(q=>!g.used.includes(q));const q=pick(pool);g.used.push(q);g.n++;this.say(G,q);}if(g.age>g.stay&&g.say>4){g.st='bye';g.age=0;g.back=Math.random()<.5;this.say(G,pick(BYE));}}
  else if(g.st==='bye'){g.age+=dt;if(g.age>3&&(Math.abs(G.s-me.s)>120||g.age>40)){this.hide(G);g.st='wait';g.t=1500+Math.random()*1500;}}}
 room(n){const p=this.c.path(),me=this.c.me();return p.loop?p.total>n*1.5:me.s>60&&p.total-me.s>150;}
 // moves one of them; returns the watts to show, or null when hidden
 drive(b,dt){if(b.off)return null;const {c}=this,me=c.me(),PH=c.PH,gr=b.p.grade||0;b.ph.m=PH.m;b.ph.crr=PH.crr;b.ph.cda=PH.cda;let w;
  if(b.sp==='brenda'){const d=b.s-me.s,k=d>-4&&d<5?1.1:3.2;b.ph.v+=(PH.v+k-b.ph.v)*Math.min(1,dt*1.6);b.s+=b.ph.v*dt;b.cad=62;return 60;}
  if(b.sp==='gary'){const g=this.g;if(g.st==='bye'){if(g.age<2.2)b.ph.v+=(PH.v-b.ph.v)*Math.min(1,dt*2);else b.ph.v+=((g.back?Math.max(0,PH.v-5):PH.v+13)-b.ph.v)*Math.min(1,dt*.9);}
   else{const e=me.s+.35+Math.sin(b.t*.23)*.5-b.s;b.ph.v+=(PH.v+clamp(e*.7,-3,4)-b.ph.v)*Math.min(1,dt*3);}b.s+=Math.max(0,b.ph.v)*dt;b.cad=PH.v<.5?0:58;return 150;}
  const i=this.trio.indexOf(b),L=this.trio[0],v=this.sv;
  if(i===0){const f=v.st==='hang'?1.12:v.st==='come'?1:2.1;w=c.ftp()*f*(gr<-.03?.6:1);if(v.st==='come')b.ph.v+=(PH.v+3.2-b.ph.v)*Math.min(1,dt*2);else{step(b.ph,w,gr,dt,{draft:0});if(v.st==='hang'&&v.age<20)b.ph.v=Math.min(b.ph.v,PH.v+(gap(b,me)>9?.4:1.2));}if(v.st==='hang'&&this.trio[2].s-me.s<1.4)b.ph.v=Math.max(b.ph.v,PH.v+.9);b.s+=b.ph.v*dt;}
  else{const e=L.s-i*3.05-b.s;b.ph.v+=(L.ph.v+clamp(e*1.2,-3,4)-b.ph.v)*Math.min(1,dt*4);b.s+=b.ph.v*dt;w=c.ftp()*(v.st==='go'?1.6:.9);}
  b.cad=94+i*3;return w;}
}
