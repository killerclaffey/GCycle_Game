// A group ride while you ride it: tells the others where you are and puts them on your road. They join the ordinary list of riders,
// so draft, name tags, the small map and the groups panel all work on them like on anyone else.
import {Rider} from '../rider.js';import {pack,read,along,glide,cleanLook,cleanName,SEND_EVERY,STALE} from './protocol.js';import * as M from '../map.js';
export class GroupRide{
 // c: {scene,bots,me(),PH,path(),riding(),power(),cadence(),tag(name),toast(t)}, b: the backend, id: your own user id
 constructor(c,b,id){this.c=c;this.b=b;this.id=id;this.g=null;this.line=null;this.R=new Map();this.t=0;}
 async join(g){await this.leave();this.g=g;this.members=new Map(g.members.map(m=>[m.id,m]));try{this.line=await this.b.channel(g.id,(from,m)=>this.hear(from,m));}catch(e){this.g=null;throw e;}}
 async leave(){if(this.line)this.line.close();this.line=null;this.g=null;for(const id of[...this.R.keys()])this.drop(id);}
 hear(from,m){if(from===this.id||!this.g)return;if(m?.bye){this.drop(from);return;}if(!this.members.has(from)){this.refresh();return;}const p=read(m);if(!p)return;let r=this.R.get(from);if(!r)r=this.add(from);if(r.pk&&p.t<=r.pk.t)return;r.pk=p;r.at=performance.now();}
 // someone new is talking: look the group up again, at most every five seconds
 async refresh(){const n=performance.now();if(n-(this.asked||-1e9)<5000)return;this.asked=n;const id=this.g.id,g=(await this.b.groups().catch(()=>[])).find(g=>g.id===id);if(g&&this.g?.id===id)this.members=new Map(g.members.map(m=>[m.id,m]));}
 add(id){const u=this.members.get(id),name=cleanName(u.name),r=new Rider(cleanLook(u.look),{bot:true});this.c.scene.add(r.g);r.g.visible=false;const b={r,name,sp:'peer',by:this,off:1,wkg:3,ph:{v:0,m:80,cda:.32,crr:.0042},s:0,lat:1.7,home:1.7,t:0,cad:0,tag:this.c.tag(name),p:{},vis:false,gap:1e6};b.tag.classList.add('real');this.c.bots.push(b);const o={b,pk:null,at:0};this.R.set(id,o);this.c.toast(`${name} is on the road.`);return o;}
 drop(id){const o=this.R.get(id);if(!o)return;this.R.delete(id);const i=this.c.bots.indexOf(o.b);if(i>=0)this.c.bots.splice(i,1);this.c.scene.remove(o.b.r.g);o.b.tag.remove();}
 hide(b){b.off=1;b.vis=false;b.r.g.visible=false;b.gap=1e6;b.tag.style.display='none';}
 // where a rider should be on your path now, or null when they are somewhere you can not see
 spot(o){const p=o.pk,age=(performance.now()-o.at)/1000;if(!p||p.wd!==M.W||age>STALE)return null;const path=this.c.path(),me=this.c.me(),s=along(path,me.s,p);if(s===null)return null;const q=s+p.v*Math.min(age,3);return!path.loop&&(q<0||q>path.total-3)||path.loop&&q<0?null:q;}
 tick(dt){if(!this.line)return;if(this.c.riding()&&(this.t-=dt)<=0){this.t=SEND_EVERY;const me=this.c.me();if(me.p.edge)this.line.send(pack(me,this.c.PH,{now:this.b.now(),w:this.c.power(),cad:this.c.cadence()}));}
  for(const [id,o] of this.R){if(performance.now()-o.at>60000){this.drop(id);continue;}const s=this.spot(o);o.to=s;if(s===null||!this.c.riding()){if(!o.b.off)this.hide(o.b);}else if(o.b.off){o.b.off=0;o.b.s=s;o.b.lat=o.pk.x;o.b.yaw=undefined;}}}
 // the ride loop asks each rider to move and say how hard they work
 drive(b,dt){const o=[...this.R.values()].find(o=>o.b===b);if(!o?.pk||o.to==null)return 0;b.s=glide(b.s,o.to,o.pk.v,dt);b.ph.v=o.pk.v;b.home=o.pk.x;b.cad=o.pk.c;return o.pk.w;}
 rideOver(){this.line?.send({bye:1});}
}
