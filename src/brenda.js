// Brenda's ride: a full electric dirt bike, completely unsuitable, with a wicker basket. She calls it her little scooter.
import * as THREE from 'three';import * as K0 from './kit.js';
// boxes and cylinders here are placed by their middle
const K={...K0,box:(w,h,d,c,o)=>K0.box(w,h,d,c,o).translate(0,-h/2,0),cyl:(a,b,h,c,s,o)=>K0.cyl(a,b,h,c,s,o).translate(0,-h/2,0)};
const BK='#17191c',AL='#a9b0b6',GOLD='#c99a3c';
const pair=(l,f)=>{for(const s of[1,-1])l.push(f(s));};
export const AX={rear:[0,.335,-.56],front:[0,.345,.74]};
export function moto(c='#8fd0c4'){const l=[],r=(a,b,q,k,o)=>K.rod(a,b,q,k,{seg:12,...o}),bx=(w,h,d,k,x,y,z,rx=0,ry=0,rz=0,b=.012)=>K.at(K.box(w,h,d,k,{b}),x,y,z,rx,ry,rz);
 // twin spar frame, head tube, cradle
 pair(l,s=>r([s*.035,.93,.36],[s*.085,.7,.08],.026,AL,{r1:.03}));pair(l,s=>r([s*.085,.7,.08],[s*.088,.4,-.12],.03,AL,{r1:.034}));l.push(r([0,1.0,.33],[0,.8,.41],.036,AL));pair(l,s=>r([s*.03,.82,.4],[s*.07,.36,.2],.017,AL));pair(l,s=>r([s*.07,.36,.2],[s*.08,.32,-.12],.017,AL));
 // battery, motor and cover
 l.push(bx(.135,.33,.24,BK,0,.6,.17,.28,0,0,.022),bx(.142,.05,.2,'#d8432e',0,.735,.11,.28));for(let i=0;i<5;i++)l.push(bx(.147,.01,.2,'#2c3035',0,.5+i*.038,.2-i*.011,.28,0,0,.002));
 l.push(K.at(K.cyl(.098,.098,.13,'#2b2f34',28),0,.39,-.06,0,0,Math.PI/2),K.at(K.cyl(.07,.07,.142,GOLD,28),0,.39,-.06,0,0,Math.PI/2),K.at(K.cyl(.022,.022,.16,BK,16),0,.39,-.06,0,0,Math.PI/2));for(let i=0;i<9;i++){const a=i/9*6.283;l.push(K.at(K.cyl(.006,.006,.148,BK,8),0,.39+Math.cos(a)*.054,-.06+Math.sin(a)*.054,0,0,Math.PI/2));}
 // swingarm, shock, chain
 pair(l,s=>r([s*.072,.4,-.13],[s*.088,.335,-.56],.027,AL,{r1:.02}));l.push(r([-.075,.45,-.16],[.075,.45,-.16],.018,AL),r([0,.46,-.2],[0,.71,-.05],.022,BK));for(let i=0;i<8;i++)l.push(K.at(K.paint(new THREE.TorusGeometry(.034,.006,6,18),'#d8432e'),0,.485+i*.026,-.185+i*.0156,Math.PI/2+.54));
 for(const y of[.045,-.052])l.push(r([-.078,.39+y*.6,-.06],[-.078,.335+y*1.5,-.56],.0055,'#3a3f45'));
 // seat, tail, plastics
 {const g=new THREE.CapsuleGeometry(.074,.44,6,20);g.rotateX(Math.PI/2);g.scale(1,.55,1);l.push(K.at(K.paint(g,BK,{top:'#2a2d31'}),0,.855,-.2,-.07));}l.push(bx(.13,.035,.5,c,0,.815,-.2,-.07,0,0,.014),bx(.135,.024,.36,c,0,.86,-.56,.24,0,0,.01),bx(.09,.03,.3,'#f4f1ea',0,.85,-.55,.24,0,0,.01),bx(.075,.03,.02,'#e23b30',0,.9,-.735,.24,0,0,.005));
 pair(l,s=>bx(.014,.15,.3,c,s*.089,.735,-.23,-.07,s*-.03,s*.05));pair(l,s=>bx(.014,.19,.24,c,s*.096,.8,.2,.5,s*.16,s*-.1));
 // upside-down fork, triple clamps, bars, mudguard
 pair(l,s=>r([s*.098,1.0,.375],[s*.098,.62,.56],.03,GOLD,{r1:.027}));pair(l,s=>r([s*.098,.62,.56],[s*.098,.345,.692],.0185,'#d5dade'));pair(l,s=>bx(.03,.09,.05,BK,s*.098,.36,.7,-.44));for(const [y,z] of[[.985,.365],[.83,.44]])l.push(bx(.25,.03,.085,BK,0,y,z,-.44));
 pair(l,s=>r([s*.05,1.01,.345],[s*.05,1.055,.33],.014,BK));pair(l,s=>r([0,1.06,.33],[s*.11,1.065,.33],.0145,BK));pair(l,s=>r([s*.11,1.065,.33],[s*.2,1.15,.3],.0145,BK));pair(l,s=>r([s*.2,1.15,.3],[s*.4,1.165,.235],.0145,BK));pair(l,s=>r([s*.29,1.158,.27],[s*.405,1.166,.233],.019,'#e58fb1'));l.push(r([-.17,1.125,.31],[.17,1.125,.31],.009,BK));
 pair(l,s=>r([s*.255,1.153,.295],[s*.36,1.158,.33],.005,AL));l.push(K.at(K.ball(.027,'#e8c25a',{w:16,h:10}),.2,1.182,.3));
 {const g=new THREE.TorusGeometry(.45,.05,8,20,1.15);g.scale(1,1,1.35);g.rotateY(Math.PI/2);l.push(K.at(K.paint(g,c),0,.345,.74,.86));}
 // round headlight, licence plate, pegs, stand
 l.push(K.at(K.cyl(.052,.045,.05,BK,24),0,.9,.485,Math.PI/2-.2),K.at(K.cyl(.045,.045,.012,'#fff6d8',24),0,.905,.512,Math.PI/2-.2));pair(l,s=>bx(.09,.018,.045,AL,s*.15,.3,-.02,0,0,0,.004));pair(l,s=>r([s*.07,.33,-.05],[s*.12,.3,-.02],.012,BK));
 // wicker basket: woven strips, liner, flowers, knitting, a baguette
 const bz=.62,by=1.06,W=.36,D=.25,H=.2;l.push(bx(W-.03,.012,D-.03,'#a9774a',0,by-H/2+.01,bz));for(let j=0;j<7;j++)for(let i=0;i<4;i++){const y=by-H/2+.015+j*.0285,k=j%2?'#c79660':'#b27f4c',e=.94+.06*j/6;const q=[[W*e,.024,.012,0,D/2*e],[W*e,.024,.012,0,-D/2*e],[.012,.024,D*e,W/2*e,0],[.012,.024,D*e,-W/2*e,0]][i];l.push(bx(q[0],q[1],q[2],k,q[3],y,bz+q[4],0,0,0,.005));}
 for(let i=0;i<13;i++){const x=(i/12-.5)*W;for(const z of[1,-1])l.push(r([x*.94,by-H/2,bz+z*(D/2*.94+.004)],[x,by+H/2-.005,bz+z*(D/2+.004)],.0062,'#d3a670',{seg:6}));}for(let i=0;i<9;i++){const z=(i/8-.5)*D;for(const x of[1,-1])l.push(r([x*(W/2*.94+.004),by-H/2,bz+z*.94],[x*(W/2+.004),by+H/2-.005,bz+z],.0062,'#d3a670',{seg:6}));}
 for(const [a,b] of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])l.push(r([a[0]*W/2,by+H/2,bz+a[1]*D/2],[b[0]*W/2,by+H/2,bz+b[1]*D/2],.013,'#8f6236'));pair(l,s=>r([s*.09,1.06,.34],[s*.09,.97,bz-D/2],.009,BK));
 l.push(bx(W-.03,.03,D-.03,'#fff6e5',0,by+.045,bz,0,0,0,.012));for(const [x,z,k,h] of[[-.12,.07,'#ff6f59',.13],[-.06,.02,'#f4b740',.16],[-.135,-.03,'#ffffff',.12],[-.07,.085,'#e58fb1',.1],[-.02,.075,'#8a6ac2',.12],[-.105,.01,'#ffb3a6',.08],[-.15,.03,'#8fb7e8',.09],[-.04,-.02,'#ffffff',.1]]){const y=by+.05+h;l.push(r([x,by+.04,bz+z],[x,y,bz+z],.004,'#5aa04a',{seg:5}));for(let i=0;i<7;i++){const a=i/7*6.283;l.push(K.at(K.ball(.017,k,{w:8,h:6}),x+Math.cos(a)*.022,y+.004,bz+z+Math.sin(a)*.022,Math.sin(a)*-.5,0,Math.cos(a)*.5,[1,.55,1]));}l.push(K.at(K.ball(.013,'#7a4a24',{w:8,h:6}),x,y+.004,bz+z));}
 l.push(K.at(K.ball(.052,'#c8443d',{w:18,h:14}),.045,by+.105,bz-.045));for(let i=0;i<6;i++)l.push(K.at(K.paint(new THREE.TorusGeometry(.0515,.0032,5,22),i%2?'#d9655c':'#b5362f'),.045,by+.105,bz-.045,i*.5,i*.6));l.push(r([.0,by+.08,bz-.09],[.1,by+.235,bz-.01],.0035,'#e6d3a8'),r([.09,by+.08,bz-.09],[.0,by+.235,bz-.02],.0035,'#e6d3a8'));
 l.push(r([.1,by-.02,bz+.075],[.165,by+.27,bz+.04],.031,'#d9a05a',{r1:.025}));for(let i=0;i<4;i++)l.push(K.at(K.box(.012,.006,.045,'#f3d6a0',{b:.002}),1/8+i*.0107,by+.09+i*.045,bz+.0905-i*.0055,.1,0,.6));
 return K.merge(l.map(g=>{for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g.index?g.toNonIndexed():g;}));}
export function motoWheel(front){const l=[],R=.3,w=front?.036:.042,t=new THREE.TorusGeometry(R-.005,w,14,48);t.rotateY(Math.PI/2);l.push(K.paint(t,'#1c1d1f'));for(let i=0;i<38;i++){const a=i/38*6.283,ca=Math.cos(a),sa=Math.sin(a);for(const x of i%2?[-.026,.026]:[0,-.04,.04]){const q=R+w-.004-Math.abs(x)*Math.abs(x)*9;l.push(K.at(K.box(Math.abs(x)>.03?.016:.024,.02,.02,'#141517',{b:.003}),x,ca*q,sa*q,a));}}
 for(const x of[-.019,.019]){const g=new THREE.TorusGeometry(.248,.008,8,48);g.rotateY(Math.PI/2);l.push(K.at(K.paint(g,'#c99a3c'),x,0,0));}{const g=new THREE.CylinderGeometry(.25,.25,.036,48,1,true);l.push(K.at(K.paint(g,'#b0852f'),0,0,0,0,0,Math.PI/2));}
 for(let i=0;i<32;i++){const a=i/32*6.283,b=a+(i%4<2?.5:-.5),s=i%2?1:-1;l.push(K.rod([s*.03,Math.cos(b)*.034,Math.sin(b)*.034],[0,Math.cos(a)*.25,Math.sin(a)*.25],.0017,'#cfd4d8',{seg:4}));}l.push(K.at(K.cyl(.034,.034,.09,'#2b2f34',20),0,0,0,0,0,Math.PI/2));
 {const g=new THREE.RingGeometry(front?.075:.07,front?.112:.1,40);const m=g.clone();g.rotateY(Math.PI/2);m.rotateY(-Math.PI/2);for(const q of[g,m])l.push(K.at(K.paint(q,'#c3c8cc'),.052,0,0));}if(!front){for(const f of[1,-1]){const g=new THREE.RingGeometry(.045,.1,36);g.rotateY(f*Math.PI/2);l.push(K.at(K.paint(g,'#3a3f45'),-.078,0,0));}}
 return K.merge(l.map(g=>{for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g.index?g.toNonIndexed():g;}));}
// number plate and side panels
let M=null;export function plates(){if(!M){const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';f(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.6,transparent:true,polygonOffset:true,polygonOffsetFactor:-2});};
  M=[mk(320,300,x=>{x.fillStyle='#fff6e5';x.beginPath();x.roundRect(6,6,308,288,56);x.fill();x.lineWidth=8;x.strokeStyle='#c8443d';x.stroke();x.fillStyle='#17191c';x.font='800 188px "Bricolage Grotesque Variable",sans-serif';x.fillText('80',160,142);x.fillStyle='#c8443d';x.font='700 38px Barlow,sans-serif';x.fillText('RAD NANA',160,250);}),
   mk(512,200,x=>{x.fillStyle='#17191c';x.font='italic 800 104px "Bricolage Grotesque Variable",sans-serif';x.fillText('SIR RON',256,78,480);x.fillStyle='#c8443d';x.font='700 46px Barlow,sans-serif';x.fillText('LIGHT TEA X',256,158);}),
   mk(512,128,x=>{x.fillStyle='#17191c';x.beginPath();x.roundRect(4,4,504,120,26);x.fill();x.fillStyle='#f4b740';x.font='700 66px Barlow,sans-serif';x.fillText('NEARLY THERE',256,68,470);})];}
 const g=new THREE.Group(),p=(m,w,h,x,y,z,rx,ry)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M[m]);o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');g.add(o);};p(0,.2,.188,0,1.045,.768,0,0);for(const s of[1,-1])p(1,.26,.1,s*.0985,.735,-.23,0,s*Math.PI/2-.03*s);p(2,.19,.048,0,.83,-.765,.2,Math.PI);return g;}
