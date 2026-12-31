// Original stylised cyclist with IK legs, built in code.
import * as THREE from 'three';
import * as K from './kit.js';
import {mat} from './env.js';
import {clamp,lerp} from './util.js';import * as BKit from './bikekit.js';import {FRAMES,wheelFor} from './garage.js';import {paintMat,partsMat} from './paint.js';import * as BD from './body.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const DEF={skin:'#e6b08a',hair:'#5a3524',style:'short',jersey:'#ff6f59',accent:'#fff3df',shorts:'#1f3d42',helmet:'#fff3df',bike:'#2f8a8a',socks:'#f4b740',pattern:'hoop',eyes:'#5a3b24',build:'mid',quirk:'coffee',kind:'endure'};
export const OPT={eyes:['#5a3b24','#3f7fb5','#4d8f4a','#7a7f86','#2a1f1c'],skin:['#f6d2b8','#e6b08a','#c98a5f','#9a6240','#6e432c','#4a2c1f'],hair:['#241a17','#5a3524','#a5642c','#e0b25a','#c9c4bd','#e35d9a'],style:['short','bun','long','curly'],jersey:['#ff6f59','#f4b740','#8db548','#2f8a8a','#4f7fd1','#8a5ac2','#e35d9a','#25343a'],accent:['#fff3df','#25343a','#ff6f59','#f4b740','#7cd3e0'],pattern:['hoop','sash','peaks','plain'],helmet:['#fff3df','#25343a','#ff6f59','#f4b740','#2f8a8a'],bike:['#2f8a8a','#ff6f59','#f4b740','#25343a','#e35d9a','#eef2f0','#7a5ac2'],socks:['#fff3df','#f4b740','#ff6f59','#25343a']};
// bike space: +z forward, y up, origin on the road between the wheels
const BB=V(0,.285,-.02),HIP=V(0,.97,-.235),REAR=V(0,.34,-.43),FRONT=V(0,.34,.6),HEADT=V(0,.86,.44),HEADB=V(0,.74,.475),SEAT=V(0,.9,-.2),CR=.17;
// Brenda's extras: a battery, a motor, and a wicker basket with flowers and a baguette
function ebike(){const l=[K.rod([0,.37,.06],[0,.68,.4],.042,'#2b3036',{seg:8}),K.at(K.cyl(.075,.075,.09,'#2b3036',14),-.03,.285,-.02,0,0,Math.PI/2)];l.push(K.at(K.box(.36,.2,.24,'#b98a5c',{b:.04,top:'#d9b88a'}),0,.82,.73));for(let j=0;j<3;j++)l.push(K.at(K.box(.375,.018,.255,'#8a6238',{sharp:1}),0,.85+j*.06,.73));for(const [x,z,c] of[[-.1,.7,'#ff6f59'],[-.03,.77,'#f4b740'],[-.12,.79,'#ffffff'],[.02,.69,'#e58fb1']])l.push(K.at(K.blob(.05,c,'#ffffff',2,{d:1,rough:.2}),x,1.07,z),K.rod([x,.98,z],[x,1.05,z],.008,'#5aa04a',{seg:4}));l.push(K.rod([.09,.95,.76],[.17,1.24,.7],.035,'#d9a05a',{r1:.028,seg:8,top:'#f0c98a'}));l.push(K.at(K.cyl(.036,.036,.2,'#c8443d',12,{top:'#c8443d'}),0,.42,.13,.45),K.at(K.cyl(.03,.026,.06,'#e9edf0',12),0,.6,.215,.45));return K.merge(l);}
// Brenda rides a Rad Nana
let NB=null;const nana=()=>{if(!NB){const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#fff6e5';x.beginPath();x.roundRect(4,4,504,152,40);x.fill();x.fillStyle='#c8443d';x.textAlign='center';x.textBaseline='middle';x.font='800 92px "Bricolage Grotesque Variable",sans-serif';x.fillText('RAD NANA',256,66,470);x.fillStyle='#2f7f7a';x.font='600 34px Barlow,sans-serif';x.fillText('Nearly There',256,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;NB=new THREE.MeshStandardMaterial({map:t,roughness:.7,transparent:true});}const g=new THREE.Group();for(const [w,X,Z,r] of[[.32,0,.858,0],[.22,.193,.73,Math.PI/2],[.22,-.193,.73,-Math.PI/2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.3125),NB);m.position.set(X,.91,Z);m.rotation.y=r;g.add(m);}return g;};
const cap=(L,r0,r1,c,o={})=>{ // tapered limb along -y from origin
 const pts=[];for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;pts.push(new THREE.Vector2(Math.sin(a)*r1,-L-Math.cos(a)*r1));}const m=o.bulge||0;for(let i=1;i<5;i++){const t=i/5;pts.push(new THREE.Vector2(lerp(r1,r0,t)+Math.sin(t*Math.PI)*m,-L*(1-t)));}for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r0,Math.sin(a)*r0));}return K.paint(new THREE.LatheGeometry(pts,14),c,o);};
function recolor(g,f){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))+Math.max(p.getY(i),p.getY(i+1),p.getY(i+2)))/2,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,k=f(x,y,z);if(k){const q=K.C(k);for(let j=0;j<3;j++)c.setXYZ(i+j,q.r,q.g,q.b);}}return g;}
const BW={slim:.9,mid:1,strong:1.13};
const PAT={hoop:(x,y)=>y>.25&&y<.345,sash:(x,y)=>Math.abs(y-.24+x*1.1)<.05,peaks:(x,y)=>y<.14+.1*Math.abs(((x*9+10)%1)-.5)*2,chev:(x,y)=>{const v=y-.3+Math.abs(x)*.9;return Math.abs(v)<.035||Math.abs(v+.1)<.022;},dots:(x,y,z)=>{const a=Math.atan2(x,z)*3.2+(Math.floor(y*13)%2)*.5;return Math.hypot((((a%1)+1)%1-.5)*1.1,((y*13)%1)-.5)<.33;},split:(x)=>x>0,band:(x,y)=>(y>.17&&y<.235)||(y>.4&&y<.44),check:(x,y,z)=>y>.2&&y<.4&&((Math.floor(y*20)+Math.floor(Math.atan2(x,z)*4+20))%2===0),cross:(x,y,z)=>{const a=Math.abs(x),v=y-.27;return Math.abs(v)<.15&&a<.026+Math.max(0,Math.abs(v)-.1)*.5||a<.095&&Math.abs(v-.03)<.024+Math.max(0,a-.07)*.5;},cow:(x,y,z)=>Math.sin(x*31+y*17+1)+Math.sin(y*37-z*29)+Math.sin((x+z)*23)>1.05};
function torso(L){const bw=BW[L.build]||1; // local: hip at origin, chest up +y, +z is the front
 const l=[];const g=new THREE.SphereGeometry(1,44,36);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y*.5+.5;const w=lerp(.145,.19,t),d=lerp(.115,.128,t);const sq=v=>Math.sign(v)*Math.pow(Math.abs(v),.86);p.setXYZ(i,sq(x)*w*bw,(t*1.14-.07)*.5,sq(z)*d-Math.sin(t*Math.PI)*.035);}
 g.computeVertexNormals();let b=K.paint(g,L.jersey);b=recolor(b,(x,y,z)=>{if(y<.03)return L.shorts;return PAT[L.pattern]?.(x,y,z)?L.accent:null;});l.push(b);
 l.push(K.at(cap(.07,.058,.062,L.skin),0,.545,.02));for(const s of[-1,1])l.push(K.at(K.ball(.074,L.jersey),s*.165,.435,0));l.push(K.at(K.box(.16,.075,.03,L.accent),0,.06,-.125,.1));return K.merge(l);}
const shade=(c,k)=>k<0?K.C(c).multiplyScalar(1+k).getStyle():K.C(c).lerp(K.C('#fff'),k).getStyle();
function head(L,mood=0){const l=[],hm=L.skin==='#f6d2b8'||L.skin==='#e6b08a';const g=new THREE.SphereGeometry(.122,30,24),p=g.attributes.position; // cheeks, jaw and chin shaped from a sphere
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const dn=clamp(-y/.122,0,1);x*=.93-.2*dn*dn;y*=1.1;if(z>0){z*=1-.07*dn;z+=.012*Math.exp(-(((Math.abs(x)-.055)/.03)**2+((y+.035)/.035)**2));z+=.01*Math.exp(-((x/.03)**2+((y+.115)/.025)**2));}p.setXYZ(i,x,y,z);}g.computeVertexNormals();l.push(K.paint(g,L.skin));
 for(const s of[-1,1]){const ex=s*.045;l.push(K.at(K.ball(.0285,'#ffffff',{w:14,h:10}),ex,.006,.1,0,s*.22,0,[1.02,mood===2?.8:1.12,.55]),K.at(K.ball(.0178,L.eyes||'#5a3b24',{w:12,h:8}),ex*.97,.005,.1115,0,s*.2,0,[1,1.08,.42]),K.at(K.ball(.0102,'#17110f',{w:10,h:7}),ex*.97,.005,.1172,0,s*.2,0,[1,1.08,.35]),K.at(K.ball(.0042,'#ffffff',{w:6,h:5}),ex*.97+.006,.013,.1195));
  l.push(K.at(K.ball(.0285,shade(L.skin,-.1),{w:12,h:8}),ex,mood===2?.022:.031,.0955,-.2,s*.22,0,[1.04,.42,.56]),K.at(K.rod([-.021,0,0],[.021,0,0],.0034,'#2a1c17',{seg:5}),ex,mood===2?.0195:.0285,.114,0,s*.35,s*-.1));
  l.push(K.at(K.rod([-.02,0,0],[.019,0,0],.0062,shade(L.hair,-.15),{r1:.0042,seg:6}),ex,.056+(mood===1?.005:0),.1085,0,s*.35,s*(mood===2?.28:-.14)));
  l.push(K.at(K.ball(.028,L.skin,{w:10,h:8}),s*.112,-.004,-.004,0,0,0,[.5,1.05,.8]),K.at(K.ball(.024,hm?'#f59a86':shade(L.skin,.1),{w:10,h:7}),s*.066,-.036,.0985,0,s*.6,0,[1,.7,.16]));}
 l.push(K.at(K.ball(.0165,shade(L.skin,.06),{w:10,h:8}),0,-.02,.124,0,0,0,[1.05,.85,1]),K.at(K.ball(.0095,L.skin,{w:8,h:6}),0,.002,.119,0,0,0,[.8,2.2,.8]));
 if(mood===1){l.push(K.at(K.ball(.03,'#7a2f2a',{w:14,h:8}),0,-.058,.102,-.2,0,0,[1.15,.52,.4]),K.at(K.box(.046,.0095,.008,'#ffffff',{sharp:1}),0,-.0565,.1125,-.2));}
 else if(mood===2)l.push(K.at(K.ball(.015,'#7a2f2a',{w:12,h:8}),0,-.06,.108,-.2,0,0,[1,1.2,.45]));
 else{const t=new THREE.TorusGeometry(.03,.0042,6,14,Math.PI*.8);t.rotateZ(Math.PI*1.1);{const q=t.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i);q.setZ(i,q.getZ(i)-x*x*4);}}l.push(K.at(K.paint(t,'#b5524a'),0,-.043,.1005,.12));}
 if(L.tache){const c=shade(L.hair,-.1);for(const s of[-1,1])l.push(K.at(K.ball(.013,c,{w:8,h:6}),s*.012,-.035,.121,0,0,s*-.2,[1.3,.8,.8]),K.rod([s*.012,-.036,.122],[s*.05,-.036,.112],.0105,c,{r1:.007,seg:6}),K.rod([s*.05,-.036,.112],[s*.072,-.012,.1],.007,c,{r1:.002,seg:6}));if(L.plume)l.push(K.at(K.ball(.015,c,{w:8,h:6}),0,-.12,.082,.2,0,0,[.8,1.5,.7]));}
 if(L.plume){let p=[.075,.13,.03];for(let i=0;i<9;i++){const t=i/8,q=[.075+.05*Math.sin(t*2.4),.13+.15*Math.sin(t*2.1),.03-.34*t];l.push(K.rod(p,q,.02+.022*Math.sin(t*3),'#fff6e5',{seg:6,top:'#ffffff'}));p=q;}l.push(K.at(K.ball(.02,'#f4b740',{w:8,h:6}),.078,.125,.035));}
 // hair under the helmet
 const h=(x,y,z,r,sy=1)=>l.push(K.at(K.blob(r,L.hair,K.C(L.hair).lerp(K.C('#fff'),.18).getStyle(),r*99,{d:2,rough:L.style==='curly'?.4:.12,sy}),x,y,z));
 h(0,.0,-.045,.12,.95);for(const s of[-1,1])h(s*.093,.03,.02,.02,1.7);if(L.style==='bun')h(0,-.05,-.15,.052);if(L.style==='long'){h(0,-.1,-.085,.085,1.5);h(-.06,-.09,-.05,.055,1.6);h(.06,-.09,-.05,.055,1.6);}if(L.style==='curly'){for(const s of[-1,1]){h(s*.09,-.02,-.05,.055);h(s*.06,-.07,-.09,.055);}}
 // helmet
 const hg=new THREE.SphereGeometry(.153,26,14,0,6.2832,0,1.55);hg.scale(.93,.86,1.16);let hh=K.paint(hg,L.helmet);hh=recolor(hh,(x,y,z)=>y<.012?'#25343a':null);{const on=(x,z)=>[x,.132*Math.sqrt(Math.max(0,1-(x/.1423)**2-(z/.1775)**2)),z],v=[hh];for(const [x,a,b] of[[0,-.1,.12],[.042,-.11,.12],[-.042,-.11,.12],[.083,-.08,.085],[-.083,-.08,.085]])for(let i=0;i<6;i++)v.push(K.rod(on(x,a+(b-a)*i/6),on(x,a+(b-a)*(i+1)/6),.0075,'#25343a',{seg:6}));hh=K.merge(v);}l.push(K.at(hh,0,.044,-.012,-.17));
 for(const s of[-1,1])l.push(K.rod([s*.114,.03,.02],[s*.103,-.055,.034],.0045,'#25343a',{seg:5}),K.rod([s*.103,-.055,.034],[s*.05,-.122,.046],.0045,'#25343a',{seg:5}),K.rod([s*.05,-.122,.046],[0,-.141,.05],.0045,'#25343a',{seg:5}));return K.merge(l);}
const cache=new Map();const memo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k);};
let PM,BM;
const down=V(0,-1,0),q=new THREE.Quaternion(),t1=V(0,0,0),t2=V(0,0,0),t3=V(0,0,0),t4=V(0,0,0);
function aim(o,a,b){o.position.copy(a);o.quaternion.setFromUnitVectors(down,t4.copy(b).sub(a).normalize());}
function ik(a,b,l1,l2,pole,out){t1.copy(b).sub(a);let d=Math.min(t1.length(),l1+l2-.002);t1.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));t2.copy(pole).addScaledVector(t1,-pole.dot(t1)).normalize();return out.copy(a).addScaledVector(t1,x).addScaledVector(t2,h);}
export class Rider{
 constructor(look={},o={}){PM=PM||mat({roughness:.55});this.g=new THREE.Group();this.lean=new THREE.Group();this.g.add(this.lean);this.o=o;this.phase=Math.random()*6;this.w=0;this.setLook({...DEF,...look});}
 setLook(L){this.look=L;const old=[...this.lean.children];old.forEach(c=>this.lean.remove(c));const M=g=>{const m=new THREE.Mesh(g,PM);m.castShadow=true;m.receiveShadow=!this.o.bot;this.lean.add(m);return m;};
  const F=FRAMES[L.fid]?L.fid:'regular',T=FRAMES[F].t,W=wheelFor(F,L.wid),tw=BKit.tireOf(F),own=L.own,pal=own?Object.assign([L.bike,K.C(L.bike).multiplyScalar(.45).getStyle(),K.C(L.bike).getHSL({}).l>.55?'#23262b':'#ffffff'],{f:L.fin||'gloss'}):FRAMES[F].paint[L.pt||0]||FRAMES[F].paint[0];this.kind=FRAMES[F].sh.drop?'gravel':T==='mtb'?'xc':FRAMES[F].sh.st[1]>.03?'aero':T==='gravel'?'gravel':'endure';this.bar=FRAMES[F].sh.bar;BM=BM||partsMat();
  // each bike piece has a full model for close up and a light one for the distance
  this.dec=[];this.lods=[];this.nr=undefined;const dec=(k,f,par)=>{const [g,m]=memo(k,f),o=new THREE.Mesh(g,m);o.renderOrder=2;par.add(o);this.dec.push(o);},B=(k,f,mt=BM)=>{const o=new THREE.Mesh(memo(k+'|1',()=>f(0)),mt);o.castShadow=true;o.receiveShadow=!this.o.bot;this.lean.add(o);this.lods.push([o,()=>memo(k+'|0',()=>f(1)),()=>memo(k+'|1',()=>f(0))]);return o;};
  const tape=pal.t||(K.C(pal[0]).getHSL({}).l>.72&&T==='road'?'#f3f1ea':'#15171a'),fk='f'+F+tape,pair=lo=>memo(fk+lo,()=>BKit.frame(F,tape,lo)),pk='p'+F+pal.join()+(pal.n||'')+(pal.f||'');
  this.fr=B(fk+'a',lo=>pair(lo)[0],memo(pk,()=>paintMat(pal)));this.fp=B(fk+'b',lo=>pair(lo)[1]);if(!L.ebike)dec('d'+pk,()=>BKit.decals(F,pal),this.lean);if(L.ebike){M(memo('eb',ebike));this.lean.add(nana());}
  this.wr=B('w'+W+tw,lo=>BKit.wheel(W,tw,T,0,lo));this.wr.position.copy(REAR);this.wf=B('v'+W+tw,lo=>BKit.wheel(W,tw,T,1,lo));const G=BKit.geoOf(F);this.wf.position.copy(G.FRONT);this.hd_=G.BAR?[.315,G.BAR.y+.052,G.BAR.z-.018]:null;for(const w of[this.wr,this.wf])dec('r'+W+tw,()=>BKit.rimDecal(W,tw),w);
  this.ck=B('c'+T,lo=>BKit.crank(T,lo));this.ck.position.copy(BB);this.pd=[-1,1].map(x=>{const o=B('pd'+T,()=>BKit.pedal(T));o.userData.s=x;return o;});if(!this.o.bot)this.near(true);
  this.body();}
 // the rider: one skinned mesh for the body, one for the head
 body(){const L=this.look,k='b'+[L.jersey,L.accent,L.shorts,L.skin,L.socks,L.build].join();const g=this.bg=new THREE.Group();this.lean.add(g);const {B,sk}=BD.skeleton(g),m=this.bm=new THREE.SkinnedMesh(memo(k+'|1',()=>BD.bodyGeo(L)),BD.bodyMat(L));m.castShadow=true;m.receiveShadow=!this.o.bot;m.boundingSphere=new THREE.Sphere(V(0,.85,.05),1.1);g.add(m);m.bind(sk,new THREE.Matrix4());this.B=B;this.J={};this.lods.push([m,()=>memo(k+'|0',()=>BD.bodyGeo(L,1)),()=>memo(k+'|1',()=>BD.bodyGeo(L))]);
  this.hd=new THREE.Mesh(this.hg(this.mood||0),PM);this.hd.scale.setScalar(.92);this.hd.castShadow=true;this.hd.receiveShadow=!this.o.bot;g.add(this.hd);this.W??={climb:0,stand:0,sprint:0,draft:0,tuck:0,drop:0};this.pose();}
 bodyOff(){this.bg.visible=false;}
 hg(m){const L=this.look;return memo('h'+[L.skin,L.hair,L.style,L.helmet,L.eyes,L.plume,L.tache,m],()=>head(L,m));}
 near(v,close=v){const k=v?close?2:1:0;if(this.nr!==k){this.nr=k;for(const o of this.dec)o.visible=v;for(const [o,a,b] of this.lods)o.geometry=k===2?b():a();}}
 setMood(m){if(this.mood===m)return;this.mood=m;this.hd.geometry=this.hg(m);}
 // which position the ride calls for, eased from one to the next
 update(dt,v,cad,lean=0,power=0,grade=0,draft=0){const W=this.W,mt=this.kind==='xc',ped=cad>20&&power>0,ftp=this.ftp||230;this.w+=v/.342*dt;this.cad=cad;this.tm=(this.tm||0)+dt;
  if(cad>3)this.phase+=cad/60*Math.PI*2*dt;else if(v>1){const h=Math.PI,x=((this.phase-h/2)%h+h)%h;this.phase+=(h-x)%h*Math.min(1,dt*2.5);} // stop pedaling and the cranks come level
  const hard=ped&&power>ftp*(this.spr?1.45:1.8)&&cad>62&&v>5&&grade<.07;this.spr=hard&&!this.o.noStand;
  this.hill=grade>.045&&ped?(this.hill||0)+dt:Math.max(0,(this.hill||0)-dt*3);const every=grade>.08?26:40,up=ped&&cad<82&&grade>.045&&this.hill>4&&this.hill%every<(grade>.08?13:10); // out of the saddle in spells
  const go={sprint:this.spr?1:0,stand:!this.spr&&up&&!this.o.noStand?1:0,climb:ped&&grade>.03?clamp((grade-.03)/.035,0,1):0,draft:draft>.02&&ped&&grade<.03&&v>6&&!this.bar?1:0,tuck:!ped&&grade<-.025&&v>9&&!mt&&!this.bar?1:0,drop:!ped&&grade<-.025&&v>4&&mt?1:0};
  for(const k in go)W[k]=lerp(W[k],go[k],1-Math.exp(-dt*(k==='sprint'?3.2:k==='stand'?2:1.4)));this.lz=lerp(this.lz||0,lean,1-Math.exp(-dt*6));this.pose();}
 pose(){const f=this.phase,W=this.W,sn=Math.sin(f),t=this.tm||0;this.wr.rotation.x=this.w;this.wf.rotation.x=this.w;this.ck.rotation.x=f;const mv=Math.min(1,(this.cad||0)/50),sw=!!this.bar,ape=this.bar==='ape',mt=this.kind==='xc'&&!sw,road=!sw&&!mt;
  // bike and body rock against each other when the rider is up
  const rock=-sn*(.075*W.stand+.15*W.sprint)*mv;this.lean.rotation.z=(this.lz||0)+rock;
  const p={y:.97,z:-.235,tp:.72,tc:1.08,hx:.207,hY:.957,hZ:.575,el:.7,kn:.05,hr:.1},to=(q,k)=>{if(k>.001)for(const i in q)p[i]=lerp(p[i],q[i],k);};
  if(ape)Object.assign(p,{tp:.12,tc:.25,hx:.292,hY:1.19,hZ:.3,el:.5});else if(sw)Object.assign(p,{tp:.42,tc:.62,hx:.285,hY:.99,hZ:.25,el:.7});else if(mt){const h=this.hd_||[.315,.965,.52];Object.assign(p,{tp:.62,tc:.92,hx:h[0],hY:h[1]+.012,hZ:h[2],el:1.3});}
  to(road?{tp:.64,tc:.94,z:-.25,hx:.13,hY:.945,hZ:.5,el:.95}:mt?{tp:.8,tc:1.14,z:-.215}:{},W.climb*(1-W.stand));
  to({tp:.85,tc:1.27,el:.95,hr:.02},W.draft);
  to(ape||sw?{y:1.06,z:-.1}:{y:1.09,z:-.035,tp:.5,tc:.78,el:.55},W.stand);
  to(road?{y:1.08,z:-.065,tp:.93,tc:1.24,hx:.212,hY:.842,hZ:.555,el:.8,hr:-.02}:mt?{y:1.09,z:-.07,tp:.75,tc:1.06}:{y:1.05,z:-.12},W.sprint);
  to({y:.955,z:-.27,tp:1.16,tc:1.5,hx:.212,hY:.842,hZ:.555,el:.35,kn:-.02,hr:-.05},W.tuck);
  to({y:1.07,z:-.3,tp:.9,tc:1.16,el:1.6,kn:.22,hr:0},W.drop);
  const P=this.P??={hip:V(0,0,0),hand:[0,0,0],footL:V(0,0,0),footR:V(0,0,0)};P.hip.set(-sn*.006*mv-rock*.25,p.y+Math.sin(f*2)*(.004+.012*(W.stand+W.sprint))*mv,p.z);P.tp=p.tp;P.tc=p.tc+Math.sin(t*1.7)*.008;P.hand[0]=p.hx;P.hand[1]=p.hY;P.hand[2]=p.hZ;P.el=p.el;P.kn=p.kn;P.hr=p.hr+Math.sin(t*.8)*.02;P.hyaw=(this.look_||0)+Math.sin(t*.33)*.06;P.roll=-rock*.75+sn*.014*mv;
  for(const s of[1,-1]){const a=f+(s>0?0:Math.PI),y=BB.y-Math.cos(a)*CR,z=BB.z-Math.sin(a)*CR,tip=.18+.22*Math.sin(a+.5)+.12*W.sprint,o=this.pd[s>0?1:0];o.position.set(s*.108,y,z);o.rotation.x=tip;(s>0?P.footL:P.footR).set(s*.1,y+.075+.1*Math.sin(tip),z-.105*Math.cos(tip));P[s>0?'tipL':'tipR']=tip;}
  const J=BD.joints(P,this.J);BD.setBones(this.B,J,P);this.hd.position.copy(J.hd);this.hd.rotation.set(P.hr,P.hyaw,J.roll,'YXZ');}
}
