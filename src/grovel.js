// The bikes that are in no shop and on no list. Each one waits in one world, and is yours once you stop beside it.
// new Grovel(scene, {x,y,z,rx,rz}, {has, found}, which). rx, rz: the point on the road it faces.
import * as THREE from 'three';import * as K from './kit.js';import {Rider} from './rider.js';import {mat} from './env.js';
export const GEARJOKES=['It has one gear. You are in it.','That button does nothing here, on purpose.','Shifting is a crutch.','32 by 18. It was 32 by 18 a minute ago as well.','You could always pedal harder. Or softer. That is the whole menu.'];
const {at,box,cyl,rod}=K,planks=(w,h,cols,n)=>{const o=[];for(let i=0;i<n;i++)o.push(at(box(w/n-.012,h,.07,cols[i*7%cols.length]),-w/2+w/n*(i+.5),0,0));return K.merge(o);};
// a shack 3.6 m wide and 2 m deep. Its front is at x=0 and looks along +x
function shack(cols,roof,open){const W=3.6,D=2,H=2.25,l=[at(box(D,.12,W,'#6d5138'),-D/2,0,0),at(planks(W,H+.35,cols,15),-D,0,0,0,Math.PI/2),...[-1,1].map(s=>at(planks(D,H+.1,cols,8),-D/2,0,s*(W/2-.03)))];
 if(!open)l.push(at(planks(W,H,cols,15),0,0,0,0,Math.PI/2),at(box(.08,1.85,.85,'#4c3a2b'),.03,.06,-1.05),at(K.ball(.04,'#c9b48a'),.1,1,-.72),at(box(.07,.12,1.05,cols[1]),.04,1.91,-1.05));
 else l.push(at(box(.1,.32,W,cols[1]),0,H-.28,0),...[-1,1].map(s=>at(box(.1,H,.14,cols[2]),0,0,s*(W/2-.05))));
 l.push(at(box(D+.8,.09,W+.5,roof),-D/2+.05,H+.12,0,0,0,-.17));for(let i=-4;i<=4;i++)l.push(at(box(D+.82,.05,.05,roof),-D/2+.05,H+.2,i*.43,0,0,-.17));return l;}
const SET={
 // ice that never melts, a hut with its front open, a hole, a rod and a bucket
 alaskin(){const l=shack(['#a9543f','#8f4433','#b8644c'],'#dfe8ec',1),ice=(x,z,r,y,c)=>at(cyl(r,r*1.04,.3,c,26),x,y,z);l.push(ice(0,0,8.5,-.3,'#cfe6ee'),ice(4.5,5.5,5.2,-.31,'#c2dfe9'),ice(-3.5,-6,5,-.31,'#dbedf2'),at(cyl(.3,.3,.03,'#1c4a5e',18),2.9,0,1.9),at(cyl(.4,.42,.05,'#f4fafc',18),2.9,-.03,1.9));
  l.push(rod([-1.5,2.1,1.1],[-1.5,3.35,1.1],.09,'#3a4045'),at(cyl(.15,.15,.08,'#3a4045',10),-1.5,3.35,1.1),rod([3.4,0,2.3],[2.95,1.05,1.95],.018,'#c9a25a'),rod([2.95,1.05,1.95],[2.9,0,1.9],.005,'#ffffff'),at(cyl(.17,.13,.3,'#f4b740',14),3.7,0,1.2),at(cyl(.17,.17,.36,'#8f6a42',12),3.5,0,2.75));return[l,-.75,1];},
 // the last mine shack before the road gives up
 singleOrigin(){const l=shack(['#8a7a68','#74675a','#9a8a76'],'#8b5a44',0);l.push(at(box(3.6,2.4,4.1,'#7d766c'),-.65,-2.42,0),at(box(.05,.34,1.3,'#c9b48a'),.06,1.5,.75),...[-.35,-.1,.15,.4].map(z=>at(box(.02,.05,.17,'#4c3a2b'),.09,1.64,.75+z)),at(cyl(.3,.25,.45,'#6d5138',12),.45,0,-1.95));return[l,.42,1.15];},
 teaLine(){return[[],0,0];}};
// the Crumpton with everything tucked in, a round top on its saddle and a cup on that. There is never a chair
function table(){const G='#17452f',T='#17191c',S='#dfe4e6',l=[],wheel=(x,z)=>{const t=(r,w,c)=>at(K.paint(new THREE.TorusGeometry(r,w,8,30).rotateY(Math.PI/2),c),x,.225,z);l.push(t(.2,.022,T),t(.172,.009,S),at(cyl(.022,.022,.07,S,12).rotateZ(Math.PI/2),x+.035,.225,z));for(let i=0;i<14;i++){const a=i*Math.PI/7;l.push(rod([x+(i%2?.012:-.012),.225,z],[x,.225+Math.sin(a)*.17,z+Math.cos(a)*.17],.0022,S,{seg:3}));}const P=[...Array(9)].map((_,i)=>{const a=.35+i*.27;return[x,.225+Math.sin(a)*.24,z+Math.cos(a)*.24];});P.slice(1).forEach((p,i)=>l.push(rod(P[i],p,.014,T,{seg:6})));};
 wheel(.075,-.02);wheel(-.075,.06);const C=[[0,.3,-.26],[0,.36,-.1],[0,.4,.08],[0,.47,.22],[0,.56,.27]];C.slice(1).forEach((p,i)=>l.push(rod(C[i],p,.021,G),at(K.ball(.0215,G),...p)));
 l.push(at(box(.05,.075,.03,S),0,.365,.08),rod([0,.28,-.17],[0,.5,-.17],.018,G),rod([0,.45,-.17],[0,.7,-.17],.0145,S),at(K.blob(.11,T,'#2b2f33',3,{d:1,sy:.35,sz:1.3,rough:0}),0,.7,-.14),rod([.13,.2,.27],[.13,.62,.24],.014,S),rod([.13,.6,.24],[.13,.6,-.02],.012,S),at(box(.12,.012,.17,T),-.13,.17,-.1),rod([-.02,.27,-.17],[-.12,.18,-.1],.012,S));
 for(const z of[-.24,-.33])for(const x of[-.05,.05])l.push(at(cyl(.02,.02,.014,T,12).rotateZ(Math.PI/2),x,.02,z));l.push(rod([0,.02,-.285],[0,.3,-.26],.009,T));
 l.push(at(cyl(.36,.36,.026,'#f3ead4',36),0,.735,-.02),at(cyl(.367,.367,.014,G,36),0,.741,-.02),at(cyl(.075,.05,.012,'#ffffff',20),.1,.762,.06),at(cyl(.042,.03,.06,'#ffffff',18),.1,.774,.06),at(cyl(.036,.036,.004,'#4a2c1a',16),.1,.832,.06),at(K.paint(new THREE.TorusGeometry(.018,.005,6,14),'#ffffff'),.148,.805,.06));return l;}
// fid: which secret bike this is. Each one is found once
export class Grovel{
 constructor(scene,at,o,fid='singleOrigin'){this.at=at;this.o=o;this.fid=fid;const G=this.g=new THREE.Group(),dx=(at.rx??at.x+1)-at.x,dz=(at.rz??at.z)-at.z,mesh=l=>{const m=new THREE.Mesh(K.merge(l),mat({}));m.castShadow=m.receiveShadow=true;G.add(m);return m;};
  // near enough is the closest you can get by road, and a few bike lengths more
  this.r=Math.max(16,Math.hypot(dx,dz)+9);const [l,x,rack]=SET[fid]();if(rack)l.push(K.at(K.cyl(.05,.05,1,'#8f5a38',8),x-.24,.1,-.35),K.at(K.cyl(.05,.05,1,'#8f5a38',8),x-.24,.1,.35),K.rod([x-.24,1.02,-.45],[x-.24,1.02,.45],.04,'#a96c43',{seg:8}));if(l.length)mesh(l);
  const r=this.m=new Rider({fid,pt:0},{bot:true}),B=this.bike=new THREE.Group();r.bodyOff();r.g.rotation.z=rack?-.13:.06;r.g.rotation.y=Math.PI;r.g.rotation.order='ZYX';if(rack)r.g.rotation.z=.13;B.add(r.g);B.position.set(x,fid==='alaskin'?.12:0,0);G.add(B);if(fid==='teaLine')this.table=mesh(table());
  G.position.set(at.x,at.y,at.z);G.rotation.y=Math.atan2(-dz,dx);scene.add(G);this.update({x:1e9,z:0},9);}
 // the shacks stay when the bike has gone. The table is a table until you stop beside it, and then for a while it is a bike
 update(p,v){const has=this.o.has(this.fid),d=Math.hypot(p.x-this.at.x,p.z-this.at.z);if(!has&&v<1&&d<this.r){this.o.found(this.fid);if(this.o.has(this.fid))this.out=1;}else if(d>90)this.out=0;const own=this.o.has(this.fid);if(this.table){this.table.visible=!own;this.bike.visible=own&&!!this.out;}else this.bike.visible=!own||!!this.out;this.g.visible=d<900;if(d<900)this.m.near(d<70,d<30);}
}
