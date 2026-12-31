// People, oncoming traffic and gulls that keep the road ahead busy
import * as THREE from 'three';
import * as M from './map.js';import {loose} from './surf.js';
import * as K from './kit.js';
import {mat} from './env.js';
import {clamp} from './util.js';import {crowd,WALKERS,CARS} from './crowd.js';import {Person} from './people.js';
const memo=new Map(),mm=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k);};
const ICONS=['coffee','bike','sun','snack','heart','rain'];
function bubble(k){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(255,253,247,.96)';x.beginPath();x.arc(64,52,44,0,7);x.fill();x.beginPath();x.arc(40,103,9,0,7);x.arc(28,120,5,0,7);x.fill();x.strokeStyle='#12352f';x.fillStyle='#12352f';x.lineWidth=5.5;x.lineCap=x.lineJoin='round';x.beginPath();
 if(k==='coffee'){x.fillStyle='#b5764a';x.beginPath();x.roundRect(42,42,36,32,[4,4,14,14]);x.fill();x.stroke();x.beginPath();x.arc(80,54,9,-1.5,1.5);x.moveTo(52,33);x.lineTo(52,25);x.moveTo(67,33);x.lineTo(67,25);x.stroke();}
 if(k==='bike'){x.arc(44,62,14,0,7);x.moveTo(98,62);x.arc(84,62,14,0,7);x.moveTo(44,62);x.lineTo(56,40);x.lineTo(78,40);x.lineTo(64,62);x.closePath();x.moveTo(84,62);x.lineTo(76,33);x.lineTo(84,31);x.stroke();}
 if(k==='sun'){x.fillStyle='#f4b740';x.arc(64,52,15,0,7);x.fill();x.stroke();x.beginPath();for(let i=0;i<8;i++){const a=i*.785;x.moveTo(64+Math.cos(a)*22,52+Math.sin(a)*22);x.lineTo(64+Math.cos(a)*30,52+Math.sin(a)*30);}x.stroke();}
 if(k==='snack'){x.fillStyle='#e59bb8';x.arc(64,52,25,0,7);x.arc(64,52,8,0,7,true);x.fill();x.stroke();}
 if(k==='heart'){x.fillStyle='#ff6f59';x.moveTo(64,76);x.bezierCurveTo(26,50,40,24,64,40);x.bezierCurveTo(88,24,102,50,64,76);x.fill();x.stroke();}
 if(k==='rain'){x.fillStyle='#8fb7e8';x.arc(64,50,24,Math.PI,0);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(64,50);x.lineTo(64,74);x.arc(57,74,7,0,2.6);x.stroke();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true});}
export class Life{
 constructor(w,q){this.w=w;this.g=new THREE.Group();w.scene.add(this.g);this.m=mat({roughness:.7});this.R=Math.random;this.peds=[];this.cars=[];this.gulls=[];const bub=ICONS.map(bubble);
  for(let i=0;i<q.peds;i++){const o=new Person(i*5);const s=new THREE.Sprite(bub[i%6]);s.scale.setScalar(.75);s.position.set(.42,2.1,0);s.visible=false;o.g.add(s);o.bb=s;o.g.scale.setScalar(.97+((i*7)%10)*.016);o.g.visible=false;this.g.add(o.g);this.peds.push(o);}
  const cc=['#ff6f59','#8fb7e8','#f4b740','#fff6e5','#4ea09a','#e58fb1'],mk=(t,c)=>mm('c'+t+c,()=>K.car(c,t));const kinds=[['hatch',0],['hatch',1],['van',2],['hatch',3],['van',4],['hatch',5],['pickup',1],['pickup',0],['bus',4],['tractor',2]];kinds.slice(0,q.cars).concat(q.cars<9?[kinds[8],kinds[9]]:[]).forEach(([t,c])=>{const m=new THREE.Mesh(mk(t,cc[c]),this.m);m.castShadow=true;m.receiveShadow=true;m.visible=false;this.g.add(m);this.cars.push({m,t,s:-1,v:9,p:{}});});
  const wing=s=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.14,s*.95,.05,-.02,0,0,.16],3));g.computeVertexNormals();return K.paint(g,'#e8eef0',{top:'#ffffff'});};const bg=K.merge([K.at(K.ball(.13,'#ffffff',{w:8,h:6}),0,0,0,0,0,0,[.8,.8,2.4]),K.at(K.ball(.05,'#f4b740',{w:6,h:4}),0,-.01,.34,0,0,0,[.6,.6,1.6])]),wm=mat({side:THREE.DoubleSide,rim:0});for(let i=0;i<8;i++){const g=new THREE.Group();g.add(new THREE.Mesh(bg,this.m));const a=new THREE.Mesh(wing(-1),wm),b=new THREE.Mesh(wing(1),wm);g.add(a,b);this.g.add(g);this.gulls.push({g,a,b,i});}}
 // how busy a stretch of road is
 busy(e,es,x,z){const c=Math.hypot(x-M.CENTER[0],z-M.CENTER[1]);if(c<520)return 1;const t=M.townAt(x,z);if(t)return .8;if(c<900)return .45;return .1;}
 walk(e,s){return this.w.walk.some(q=>q[0]===e.id&&s>=Math.max(20,q[1])&&s<=Math.min(e.len-20,q[2]));}
 reset(){this.peds.forEach(p=>{p.on=0;p.g.visible=false;});this.cars.forEach(c=>{c.s=-1;c.m.visible=false;});this.fresh=1;}
 update(dt,t,path,s,v,meP,weights){const o={};const span=path.loop?path.total*.45:path.total-s-40;let tries=0,out=this.peds.filter(p=>p.on).length,drv=this.cars.filter(c=>c.s>=0).length;
  for(const p of this.peds){if(p.on&&(p.s<s-28||p.s>s+300)){p.on=0;out--;}if(!p.on){p.g.visible=false;if(tries++>5&&!this.fresh)continue;const d=this.fresh?-15+this.R()*230:130+this.R()*110;if(d>span)continue;path.at(s+d,o);const lv=crowd(o.x,o.z);if(out>=Math.round(this.peds.length*WALKERS[lv])||o.edge.hw&&loose(o.edge.surf))continue;const es=o.d>0?o.ls:o.edge.len-o.ls;if(o.ls<24||o.edge.len-o.ls<24)continue;const sw=this.walk(o.edge,es);p.s=s+d;p.sd=this.R()<.5?-1:1;p.lat=sw?5.3+this.R()*2.7:8.4+this.R()*1.5;p.sw=sw;p.mode=this.R()<.62?'walk':this.R()<.6?'cheer':'chat';p.v=p.mode==='walk'?(this.R()<.5?-1:1)*(1+this.R()*.6):0;p.f=this.R()*6;p.on=1;out++;p.hold=0;p.bt=this.R()*14;p.g.visible=true;}
   p.s+=p.v*dt;path.at(p.s,o);if((o.ls<22||o.edge.len-o.ls<22)&&p.v)p.v*=-1,p.s+=p.v*dt*3;const x=o.x-o.dz*p.lat*p.sd,z=o.z+o.dx*p.lat*p.sd,y=p.sw?o.y+.13:this.w.h(x,z);if(y<1.5){p.on=0;continue;}const d=p.s-s;p.g.position.set(x,y,z);const face=Math.atan2(meP.x-x,meP.z-z);
   if(p.mode==='walk')p.g.rotation.y=Math.atan2(o.dx*p.v,o.dz*p.v);else if(p.mode==='cheer')p.g.rotation.y=face;else p.g.rotation.y=p.f;p.dt=(p.dt||0)+dt;p.fr=(p.fr||0)+1;
   if(d>-14&&d<90||p.fr%4===0){const ch=p.mode==='cheer',near=d<55&&d>-12;p.pose(ch&&!near?'stand':p.mode,Math.min(p.dt,.2),Math.abs(p.v),p.mode==='walk'&&near?clamp(Math.atan2(Math.sin(face-p.g.rotation.y),Math.cos(face-p.g.rotation.y)),-.9,.9)*.7:0);p.dt=0;}p.g.position.y+=p.up;
   p.bt-=dt;if(p.bt<-4)p.bt=9+this.R()*16;p.bb.visible=p.bt<0&&d<60;}
  this.fresh=0;
  // oncoming cars, on the far side of the road from you
  for(const c of this.cars){if(c.s>=0){c.s-=c.v*dt;if(c.s<s-45||c.s<2)c.s=-1;}
   if(c.s<0){c.m.visible=false;c.w=(c.w??this.R()*9)-dt;if(c.w>0)continue;c.w=1+this.R()*5;const d=240+this.R()*110;if(d>span)continue;path.at(s+d,o);const b=this.busy(o.edge,0,o.x,o.z),rg=M.regionAt(o.x,o.z);if(c.t==='bus'&&b<.4||c.t==='tractor'&&!/petal|rim|lake|basin|wash|otter/.test(rg)||c.t==='pickup'&&b>.9)continue;if(drv>=Math.max(1,Math.round(this.cars.length*CARS[crowd(o.x,o.z)]))||this.R()>.25+b*.75)continue;if(o.edge.hw)continue;if(o.edge.surf==='trail'||o.edge.surf==='seasonal'||loose(o.edge.surf)&&this.R()<.7)continue;if(this.cars.some(k=>k!==c&&k.s>0&&Math.abs(k.s-s-d)<26))continue;c.s=s+d;drv++;c.v=c.t==='tractor'?5:b>.7?7.5:12;}
   path.at(c.s,o);const L=-2.25;c.m.visible=true;c.m.position.set(o.x-o.dz*L,o.y+.02,o.z+o.dx*L);const yw=Math.atan2(-o.dx,-o.dz);c.y=c.y===undefined?yw:c.y+Math.atan2(Math.sin(yw-c.y),Math.cos(yw-c.y))*Math.min(1,dt*8);c.m.rotation.set(Math.atan(o.grade),c.y,0,'YXZ');}
  const gw=(weights[M.RK.indexOf('tide')]||0)>.3||M.shore(meP.x,meP.z)<230;for(const u of this.gulls){u.g.visible=gw;if(!gw)continue;const a=t*(.16+u.i*.013)+u.i*1.9,r=22+u.i*7;u.g.position.set(meP.x+Math.cos(a)*r+Math.sin(t*.05+u.i)*20,Math.max(meP.y,3)+13+u.i*1.8+Math.sin(t*.7+u.i)*2,meP.z+Math.sin(a)*r);u.g.rotation.set(0,-a,.3);const f=Math.sin(t*6+u.i*2)*(.5+.3*Math.sin(t*.6+u.i));u.a.rotation.z=-f;u.b.rotation.z=f;}}
}
