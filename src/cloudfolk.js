// The locals of Cloud County. They ride in the ordinary pack list, like the Stravatiers, but drive themselves.
import * as THREE from 'three';import * as K from './kit.js';import * as Q from './cloudkit.js';import * as M from './map.js';import {Rider} from './rider.js';import {step} from './sim.js';import {mat} from './env.js';import {clamp} from './util.js';import {loose} from './surf.js';
const {at,box,cyl,ball,rod,merge}=K,pick=a=>a[Math.random()*a.length|0];
export const TUMBLE={name:'The Tumbleweeds',jersey:'#b98a4e',accent:'#6b4428',pattern:'hoop',shorts:'#3a2a20',helmet:'#d9b67a',socks:'#8f5f38'};
const CORN=['Corn\u2019s up.','That\u2019s corn. That over there is also corn.','Knee high by the Fourth. Whose knee, they never say.','Sweet corn\u2019s for people. That\u2019s for cows.','Rows run north to south. You\u2019ll want to know that.','Had beans in here one year. Won\u2019t be doing that again.','You can hear it grow if you stop talking.','Twenty-five\u2019s plenty.','Wind\u2019ll turn. It does that.','My brother grows wheat. We don\u2019t discuss it.','Rain by Thursday. Or not.','That scarecrow\u2019s got a better bike than me.'];
const CALL=['Next elevator. Loser buys pie.','Last one to the elevator washes the bikes.','See that elevator? So do we.'];
const TW=[['Dusty',{fc:3,skin:'#c98e66',hair:'#5a3a22',style:'short',build:'strong',tache:1}],['Clay',{fc:7,skin:'#8a5636',hair:'#241a17',style:'short',build:'slim'}],['Sandy',{fc:4,skin:'#f0c6a4',hair:'#d9a441',style:'long',build:'mid'}],['Grit',{fc:5,skin:'#e6b08a',hair:'#8a8078',style:'bun',build:'mid'}]];
export const dale=()=>{const g='#3f7a3a',l=[at(box(1.15,1.05,2.5,g,{top:'#5f9a4a'}),0,.85,.75),at(box(1.2,.16,2.55,'#e0b13a'),0,1.12,.76),at(box(1.5,.2,1.6,'#e0b13a'),0,1.15,-.85),at(box(.7,.16,.6,'#2b2f31'),0,1.5,-.95),at(box(.7,.7,.12,'#2b2f31'),0,1.6,-1.25),rod([.38,1.8,1.4],[.38,3,1.4],.06,'#2b3338'),rod([0,1.7,.1],[0,2.05,-.25],.04,'#2b3338')];
 {const t=new THREE.TorusGeometry(.24,.025,6,18);t.rotateX(-.9);l.push(at(K.paint(t,'#25292d'),0,2.08,-.28));}
 for(const s of[-1,1])for(const [z,r,w] of[[1.5,.45,.28],[-.95,.88,.46]]){l.push(at(cyl(r,r,w,'#23272b',20).rotateZ(Math.PI/2),s*.92+w/2,r,z),at(cyl(r*.5,r*.5,w+.05,'#e0b13a',14).rotateZ(Math.PI/2),s*.92+w/2+.025,r,z));}
 // Dale, in a straw hat
 l.push(at(box(.5,.62,.32,'#4f7fd1',{b:.08}),0,1.72,-.92),at(box(.52,.3,.34,'#c2473c',{b:.08}),0,2.2,-.92),at(ball(.17,'#e6b08a'),0,2.68,-.88),at(cyl(.36,.38,.05,'#e6c878',18),0,2.79,-.88),at(cyl(.17,.2,.18,'#e6c878',14),0,2.83,-.88),rod([.26,2.35,-.9],[.16,2.05,-.36],.06,'#c2473c'),rod([-.26,2.35,-.9],[-.16,2.05,-.36],.06,'#c2473c'),rod([.12,1.75,-.8],[.2,1.35,-.2],.09,'#4f7fd1'),rod([-.12,1.75,-.8],[-.2,1.35,-.2],.09,'#4f7fd1'));
 // a hay trailer, which is the part you want to be behind
 l.push(at(box(2,.14,3,'#8f5a38'),0,.7,-3.6),rod([0,.7,-1.6],[0,.7,-2.2],.06,'#2b2f31'),...[-1,1].map(s=>at(cyl(.4,.4,.22,'#23272b',16).rotateZ(Math.PI/2),s*.98+.11,.4,-3.8)),...[0,1,2,3,4,5].map(i=>at(box(.92,.62,.95,i%2?'#d9b35a':'#e2c06a',{b:.05,top:'#f3d98a'}),(i%2?.48:-.48),.84,-2.65-(i>>1)*.97)),...[0,1,2].map(i=>at(box(1.2,.6,.9,'#d9b35a',{b:.05,top:'#f3d98a'}),(i%2)*.1,1.47,-2.65-i*.97)));return merge(l);};
export class CloudFolk{
 // c: {scene,bots,me(),PH,ftp(),path(),world(),toast,banner,fanfare,tag(),win()}
 constructor(c){this.c=c;const add=(r,name,sp)=>{c.scene.add(r.g);r.g.visible=false;const b={r,name,sp,off:1,wkg:3,ph:{v:0,m:80,cda:.32,crr:.006},s:0,lat:1.7,home:1.7,t:0,cad:90,tag:c.tag(name),p:{},vis:false,gap:1e6,by:this};c.bots.push(b);return b;};
  {const g=new THREE.Group(),lean=new THREE.Group(),m=new THREE.Mesh(dale(),mat({side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;lean.add(m);g.add(lean);this.dale=add({g,lean,look:{},near(){},update(dt,v){m.position.y=Math.abs(Math.sin((this.q=(this.q||0)+dt*17)))*.02;},setLook(){},setMood(){}},'Dale','dale');this.dale.draw=1.9;this.dale.len=5.1;}
  const {name:_,...L}=TUMBLE;this.gang=TW.map(([n,l],i)=>add(new Rider({...L,...l,fid:'sfive',own:1,bike:['#8f5f38','#c2473c','#6f7f5a','#d9b67a'][i]},{bot:true}),n,'gang'));
  this.star=add(new Rider({fc:2,skin:'#f0cdb0',hair:'#17120f',style:'short',jersey:'#2f62b5',accent:'#2f62b5',pattern:'plain',shorts:'#1a1c22',helmet:'#2f62b5',socks:'#1a1c22',bike:'#d5dade',build:'slim',fid:'session'},{bot:true}),'Star Schlep','star');
  {const h=this.star.r.hd,m=h.material;for(const s of[-1,1]){const e=new THREE.Mesh(K.paint(new THREE.ConeGeometry(.0125,.048,8),'#f0cdb0'),m);e.position.set(s*.083,.026,-.016);e.rotation.set(-.25,0,-s*.32);h.add(e);}}
  this.all=[this.dale,...this.gang,this.star];this.reset();}
 reset(){const R=Math.random;this.d={st:'wait',t:110+R()*260};this.g={st:'wait',t:260+R()*380};this.s={st:'wait',t:500+R()*900,n:0};for(const b of this.all)this.hide(b);}
 hide(b){b.off=1;b.vis=false;b.r.g.visible=false;b.gap=1e6;b.tag.style.display='none';this.say(b,'');}
 say(b,t){b.sayT=t?6.5:0;b.tag.innerHTML=(t?`<q>${t}</q>`:'')+b.name;}
 show(b,s,lat){b.off=0;b.s=s;b.lat=lat;b.home=lat;b.ph.v=this.c.PH.v;b.t=Math.random()*9;b.yaw=undefined;}
 // how far along the road ahead the next grain elevator stands
 elevator(from,to){const P=this.c.path(),E=this.c.world().elev||[],q={};let b=null;for(let s=from;s<to&&(P.loop||s<P.total-40);s+=20){P.at(s,q);for(const e of E){const d=Math.hypot(e[0]-q.x,e[2]-q.z);if(d<52&&(!b||d<b.d))b={s,d};}if(b&&s>b.s+90)break;}return b?.s;}
 // free: the rider picks their own watts. calm: nothing else is going on
 tick(dt,free,reg,calm){if(M.W!=='cloud')return;const {c}=this,me=c.me(),PH=c.PH,go=PH.v>2.5,D=this.dale,P=c.path();for(const b of this.all)if(b.sayT>0&&(b.sayT-=dt)<=0)this.say(b,'');
  const room=P.loop?P.total>1500:P.total-me.s>280;
  // Dale. Always twenty-five kilometers an hour, up hill and down
  {const d=this.d;if(d.st==='wait'){if(go&&/basin|wash|otter/.test(reg))d.t-=dt;if(d.t<=0&&room&&this.g.st==='wait'){this.show(D,me.s+150,1.7);D.ph.v=25/3.6;d.st='on';d.t=0;d.say=5;}}
   else{d.t+=dt;const gap=D.s-me.s;if(gap<40&&gap>-20&&(d.say-=dt)<0){d.say=17+Math.random()*12;d.u=(d.u||[]).slice(-7);const q=pick(CORN.filter(x=>!d.u.includes(x)));d.u.push(q);this.say(D,q);}D.home=gap<D.len+1.2&&gap>-7&&PH.v>D.ph.v-.4&&gap<D.len+.6?-2.5:1.7;if(Math.abs(gap)>330||d.t>600){this.hide(D);d.st='wait';d.t=700+Math.random()*700;}}}
  // the Tumbleweeds come up behind you, name an elevator, and go
  {const g=this.g,G=this.gang;if(g.st==='wait'){if(go&&free&&calm&&/basin|wash|grit/.test(reg)&&loose(me.p.edge.surf))g.t-=dt;if(g.t<=0&&this.d.st==='wait'&&room){const e=this.elevator(me.s+480,me.s+1700);if(e){g.st='come';g.age=0;g.end=e;G.forEach((b,i)=>{this.show(b,me.s-40-i*2.6,me.lat>0?-.4:1.8);b.ph.v=PH.v+3;});}else g.t=12;}}
   else{g.age+=dt;const L=G[0],gap=L.s-me.s,left=g.end-me.s;if(g.st==='come'&&(gap>2||g.age>30)){g.st='hang';g.age=0;this.say(L,pick(CALL));c.banner('The Tumbleweeds',`First to the grain elevator, ${c.dist(Math.max(0,left))}`,'');}
    if(g.st==='hang'&&(left<330||g.age>70)){g.st='race';g.age=0;this.say(G[1],'Go!');}
    if((g.st==='hang'||g.st==='race')&&L.off){g.st='go';g.age=0;}
    if(g.st==='hang'||g.st==='race'){if(left<=0||L.s>=g.end){const won=left<=0&&L.s<g.end,near=L.s-me.s<25;if(won){c.win('tumble',TUMBLE.name);this.say(L,'Fine. What kind of pie?');}else{this.say(L,near?'Close one. Cherry, please.':'We\u2019ll save you a slice.');c.toast('The Tumbleweeds take the elevator. They will ask again.');}g.st='go';g.age=0;}}
    if(!free&&g.st!=='go'){g.st='go';g.age=0;}
    if(g.st==='go'&&(Math.abs(gap)>220||g.age>45)){G.forEach(b=>this.hide(b));g.st='wait';g.t=620+Math.random()*520;}}}
  // one rider in blue
  {const s=this.s,S=this.star;if(s.st==='wait'){if(go)s.t-=dt;if(s.t<=0&&room&&this.g.st==='wait'){this.show(S,me.s-60,me.lat>0?-.2:1.8);S.ph.v=PH.v+2.4;s.st='pass';s.age=0;s.said=0;}}else{s.age+=dt;const gap=S.s-me.s;if(!s.said&&gap>-1){s.said=1;this.say(S,'Your pacing is illogical.');}if(gap>150||s.age>100){this.hide(S);s.st='wait';s.t=1800+Math.random()*1800;}}}}
 // free roam drops the road behind you now and then, and everything on it moves up
 cut(n){if(this.g.end)this.g.end-=n;}
 // moves one of them; returns the watts to show
 drive(b,dt){if(b.off)return null;const {c}=this,me=c.me(),PH=c.PH,gr=b.p.grade||0;b.ph.m=PH.m;b.ph.cda=PH.cda;b.ph.crr=PH.crr;
  if(b===this.dale){b.ph.v=25/3.6;b.s+=b.ph.v*dt;b.cad=0;return 0;}
  if(b===this.star){const d=b.s-me.s,k=d>-6&&d<7?1:2.6;b.ph.v+=(PH.v+k-b.ph.v)*Math.min(1,dt*1.5);b.s+=b.ph.v*dt;b.cad=90;return 210;}
  const i=this.gang.indexOf(b),L=this.gang[0],g=this.g;let w=c.ftp();
  if(i===0){if(g.st==='come')b.ph.v+=(PH.v+3-b.ph.v)*Math.min(1,dt*2);else if(g.st==='hang'){const e=me.s+5.5-b.s;b.ph.v+=(PH.v+clamp(e*.5,-2.5,2.5)-b.ph.v)*Math.min(1,dt*2);}else{w=c.ftp()*(g.st==='race'?1.5:.8)*(gr<-.03?.7:1);step(b.ph,w,gr+(c.slope?.(w,b.ph.v,b.ph.m)||0),dt,{});}b.s+=b.ph.v*dt;}
  else{const e=L.s-i*2.5-b.s;b.ph.v+=(L.ph.v+clamp(e*1.2,-3,4)-b.ph.v)*Math.min(1,dt*4);b.s+=b.ph.v*dt;w*=g.st==='race'?1.35:.85;}
  b.cad=g.st==='race'?106+i*3:88+i*3;return w;}
}
