// The parts that move when you pedal and shift: chain, cassette, derailleur and its two little wheels.
// The chain is a loop of real half-inch links. It follows a path around every toothed wheel, so links, teeth and cranks always agree,
// and the derailleur cage swings until the loop is exactly as long as the chain, the way a spring would.
// Space is the bike's: +z forward, y up, -x is the drive side. Angles start at the top and grow the way the wheels turn.
import * as THREE from 'three';import * as K from './kit.js';import {C as CAS} from './bikes.js';import {FRAMES,build,wheelFor} from './garage.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
export const P=.0127,rOf=n=>n*P/TAU;const NP=12,RP=rOf(NP),NI=16;
// carry metal and roughness on every point, the way the parts material wants it
const fin=(g,mr=[.55,.36])=>{if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=mr[0];a[i*2+1]=mr[1];}g.setAttribute('mr',new THREE.BufferAttribute(a,2));return g;};
const ALU=[.95,.28],BLK=[.55,.36],BODY=[.6,.3],GLO=[.1,.16];
const memo=new Map(),once=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k);};
/* ---- shapes ---- */
// a toothed outline: round valleys the rollers sit in, and short pointed teeth between them
const gear=(n,fine=1)=>{const r=rOf(n),w=TAU/n,Q=[],S=fine?[[-.5,-.0039],[-.36,-.0033],[-.25,-.0012],[-.07,.0026],[.07,.0026],[.25,-.0012],[.36,-.0033]]:[[-.5,-.0038],[-.28,-.0024],[-.07,.0026],[.07,.0026],[.28,-.0024]];for(let i=0;i<n;i++)for(const [k,d] of S){const a=(i+k)*w;Q.push([Math.cos(a)*(r+d),Math.sin(a)*(r+d)]);}return Q;};
// a flat piece in the y,z plane from outlines of [y,z]. x is its middle
const sheet=(O,t,x,holes=[],bev=0)=>{const s=new THREE.Shape(),put=(p,Q)=>{Q.forEach(([y,z],i)=>i?p.lineTo(-z,y):p.moveTo(-z,y));return p;};put(s,O);for(const h of holes)s.holes.push(put(new THREE.Path(),h));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:8});g.translate(0,0,-t/2);g.rotateY(Math.PI/2);g.translate(x,0,0);return g;};
const ring=(r,y=0,z=0,n=24)=>Array.from({length:n},(_,i)=>[y+Math.cos(i/n*TAU)*r,z-Math.sin(i/n*TAU)*r]);
// a slot that follows the circle between two radii
const slot=(r0,r1,a0,a1,n=4)=>{const Q=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);Q.push([Math.cos(a)*r1,Math.sin(a)*r1]);}for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n);Q.push([Math.cos(a)*r0,Math.sin(a)*r0]);}return Q;};
// chainrings as they are drawn on the cranks
export const ringShape=(n,x,inner,t=.0021,holes=0)=>sheet(gear(n),t,x,[ring(inner,0,0,40),...Array.from({length:holes},(_,i)=>{const a=(i+.5)/holes*TAU,q=(rOf(n)+inner)/2-.0012;return ring(.003,Math.cos(a)*q,Math.sin(a)*q,10);})]);
/* ---- what a bike is geared with ---- */
export function gearing(id){const F=FRAMES[id];if(F.sh.fold)return{one:true,rings:[50],cogs:[13],type:F.t,steel:1};const b=build(id,wheelFor(id)),one=!!(F.sh.single||F.one);let cogs=CAS[b.cas];if(!cogs){const m=String(b.cas).match(/\d+/g)?.map(Number)||[20];if(m.length<2)cogs=[m[0]];else{const k=9;cogs=Array.from({length:k},(_,i)=>Math.round(m[0]*Math.pow(m[1]/m[0],i/(k-1))));}}
 const rings=(one?b.rings.slice(-1):b.rings).slice().sort((x,y)=>x-y);cogs=[...cogs].sort((x,y)=>y-x);return{one:one||cogs.length<2,rings,cogs:one?cogs.slice(0,1):cogs,type:F.t};}
export const RX=-.045,ringX=(G,i)=>G.one?-.0425:RX+(G.rings.length>1&&!i?.0085:0),SP=.0031,cogX=(G,i)=>G.one?-.0425:-.0205-i*SP;
const steps=(g,c,r0,r1,dark=.32)=>{const p=g.attributes.position,a=[],k=new THREE.Color(c);for(let i=0;i<p.count;i++){const r=Math.hypot(p.getY(i),p.getZ(i)),f=lerp(dark,1.12,clamp((r-r0)/(r1-r0),0,1));a.push(k.r*f,k.g*f,k.b*f);}g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g;};
export function cassette(G,steel='#c3c9cc'){return once('cs'+G.cogs+G.one+G.steel+steel,()=>{const l=[],n=G.cogs.length,CU=G.steel?'#aeb5b9':'#c98a3a';G.cogs.forEach((t,i)=>{const r=rOf(t),nx=G.cogs[i+1],q=nx?rOf(nx):0,x=cogX(G,i);if(G.one){l.push(fin(K.paint(sheet(gear(t),.0026,x,[ring(.0172),...Array.from({length:5},(_,j)=>ring(.0045,Math.cos(j*1.2566)*(r*.5+.011),Math.sin(j*1.2566)*(r*.5+.011),12))].slice(0,r<.034?1:9)),CU),ALU));return;}
  const h=[ring(Math.min(r-.0062,Math.max(.0135,q?q-.009:.0135)),0,0,28)];if(q&&r-q>.0086)for(let j=0,m=i<2?12:9;j<m;j++)h.push(slot(q+.0022,r-.0068,(j+.16)/m*TAU,(j+.84)/m*TAU));
  l.push(fin(steps(sheet(gear(t,0),i>n-4?.0019:.0016,x,h),i>n-3?'#878e93':steel,Math.max(q-.003,r-.013),r+.002),[.92,i%2?.24:.36]));});
  const x=cogX(G,n-1);if(G.one)l.push(fin(K.at(K.cyl(.0185,.0185,.026,CU,22),x+.013,0,0,0,0,Math.PI/2),ALU));else l.push(fin(K.at(K.cyl(.0165,.0165,.036,'#5d6469',20),-.0195,0,0,0,0,Math.PI/2),ALU),fin(K.paint(sheet(ring(.0148,0,0,30),.0026,x-.0022,[ring(.0098,0,0,20)]),'#2b2f33'),ALU));
  // splines inside the lockring
  if(!G.one)for(let i=0;i<12;i++){const a=i/12*TAU;l.push(fin(K.at(K.box(.0024,.0016,.0014,'#2b2f33',{sharp:1}),x-.0022,Math.cos(a)*.0096,Math.sin(a)*.0096,a),ALU));}
  return K.merge(l);});}

const wheelie=(n,c='#30353a')=>{const r=rOf(n),h=Array.from({length:6},(_,i)=>slot(r*.42,r*.72,(i+.17)/6*TAU,(i+.83)/6*TAU));return K.merge([fin(K.paint(sheet(gear(n),.0022,0,[ring(.0042,0,0,14),...h]),c),[.5,.35]),fin(K.paint(sheet(ring(.0072,0,0,20),.0042,0,[ring(.0042,0,0,14)]),'#c9ced1'),ALU)]);};
const cyl=(r,h,c,x,y,z,mr=ALU,s=22)=>fin(K.at(K.cyl(r,r,h,c,s),x,y,z,0,0,Math.PI/2),mr);
// the two arms, hanging from the origin to (0,-1,0) times LA
const LA=.06;const arms=()=>once('arms',()=>{const bar=(x,z,w,d,c)=>{const g=K.box(w,LA*.8,d,c,{b:Math.min(w,d)*.3});return fin(K.at(g,x,-LA*.9,z),BODY);};return K.merge([bar(-.0075,-.0035,.0055,.019,'#202428'),bar(.0065,.0045,.0045,.0135,'#2c3136'),fin(K.at(K.box(.0012,LA*.3,.0042,'#8b9399',{sharp:1}),-.0106,-LA*.65,-.0035),ALU),cyl(.0036,.0022,'#c9ced1',-.0102,-.017,-.0035,ALU,14),cyl(.0036,.0022,'#c9ced1',-.0102,-LA+.017,-.0035,ALU,14)]);});
// the cage, hanging down from the upper pulley at the origin. D is how far down the lower one is
const cage=D=>once('cage'+D,()=>{const R=.0135,O=[],k=(y,w,i=1)=>O.push([y,w*i]);// a long bone shape, a little fatter where the pulleys bolt on
 const S=[[.0135,0],[.0115,.0085],[.003,.0138],[-.012,.0112],[-D*.35,.0074],[-D*.62,.0072],[-D+.014,.0098],[-D-.001,.0128],[-D-.0105,.0078]];for(const [y,z] of S)k(y,z);k(-D-.0128,0);for(const [y,z] of S.slice(1).reverse())k(y,z,-1);
 const Q=new THREE.CatmullRomCurve3(O.map(([y,z])=>V(0,y,z)),true,'centripetal').getPoints(66).slice(0,-1).map(v=>[v.y,v.z]),win=[slot2(-D*.3,-D*.44,.0032),slot2(-D*.52,-D*.68,.0032)],l=[];
 for(const [x,c,t] of[[-.0066,'#1c1f23',.0019],[.0066,'#2b2f34',.0017]])l.push(fin(K.paint(sheet(Q,t,x,win,.0003),c),[.45,.28]));
 for(const y of[0,-D])l.push(cyl(.0043,.0166,'#c9ced1',.0,y,0,ALU,16),cyl(.0021,.0172,'#0c0d0e',.0,y,0,BLK,6));
 // spring housing and its cap: this is what the arms carry
 l.push(cyl(.0148,.0165,'#202428',-.0088,.0,0,BODY,30),cyl(.0154,.0028,'#3b4146',-.0112,0,0,ALU,30),cyl(.0098,.0022,'#c9ced1',-.0252,0,0,ALU,24),cyl(.0038,.0026,'#0c0d0e',-.0255,0,0,BLK,6));
 return K.merge(l);});
const slot2=(y0,y1,w)=>{const Q=[];for(let i=0;i<=5;i++){const a=i/5*Math.PI;Q.push([y0+Math.sin(a)*w,Math.cos(a)*w]);}for(let i=0;i<=5;i++){const a=i/5*Math.PI;Q.push([y1-Math.sin(a)*w,-Math.cos(a)*w]);}return Q;};
// the part bolted to the frame: hanger, upper knuckle and battery. H is the axle
export function hanger(H){const y=H.y-.022,z=H.z-.017,l=[];l.push(fin(K.at(K.box(.0095,.036,.0225,'#202428',{b:.004}),-.0645,H.y-.0275,H.z-.0195,.5),BODY),cyl(.0148,.0215,'#202428',-.0572,y,z,BODY,30),cyl(.0155,.0024,'#3b4146',-.0605,y,z,ALU,30),cyl(.01,.0022,'#c9ced1',-.0787,y,z,ALU,24),cyl(.0045,.0026,'#0c0d0e',-.0789,y,z,BLK,6));
 l.push(fin(K.at(K.box(.0185,.034,.0205,'#111315',{b:.0035}),-.0672,y-.0385,z-.0285,.2),GLO),fin(K.at(K.box(.0192,.004,.0212,'#3b4146',{b:.001}),-.0672,y-.0045,z-.0215,.2),ALU),fin(K.at(K.box(.006,.006,.0035,'#c9ced1',{b:.001}),-.0672,y-.001,z-.031,.2),ALU),fin(K.at(K.ball(.0014,'#7dff8a',{w:8,h:6}),-.0785,y-.0125,z-.0125),[0,.2]));return l;}
// the ends of a through axle: a stepped cap with a hex socket, outside the dropouts. w: half the width it holds together
// old: a quick release, with a nut on the drive side and a curved lever on the other
export function axle(w,C,old=0){const l=[],y=C.y,z=C.z;if(old){const CR=[1,.14];l.push(cyl(.0088,.0065,'#c9ced1',-w,y,z,CR,8),cyl(.0062,.0035,'#8b9399',-w-.0065,y,z,CR,18),cyl(.0082,.009,'#c9ced1',w+.009,y,z,CR,20),cyl(.0042,.0022,'#8b9399',w+.0112,y,z,CR,14));const s=new THREE.CatmullRomCurve3([V(w+.006,y,z),V(w+.0125,y+.012,z-.012),V(w+.0125,y+.026,z-.024),V(w+.008,y+.038,z-.033)]);l.push(fin(K.paint(new THREE.TubeGeometry(s,10,.0034,8),'#c9ced1'),CR),fin(K.at(K.ball(.0044,'#c9ced1',{w:10,h:8}),w+.008,y+.038,z-.033),CR));return l;}for(const s of[-1,1]){const at=(r,h,c,x,mr,n=26)=>cyl(r,h,c,s<0?-x:x+h,y,z,mr,n);l.push(at(.0112,.0042,'#2b2f33',w,ALU),at(.0092,.0022,'#8b9399',w+.0042,ALU),at(.0042,.0004,'#08090a',w+.0064,BLK,6));}return l;}
// one link: two plates shaped like a figure eight. Wide links carry the pins, narrow ones the rollers
const link=wide=>once('link'+wide,()=>{const h=P/2,O=[],a=2.15,m=6;for(const s of[1,-1])for(let i=0;i<=m;i++){const q=lerp(-a,a,i/m);O.push([Math.sin(q)*.0041*s,s*(h+Math.cos(q)*.0041)]);if(i===m)O.push([s*.0027,0]);}const l=[],c=wide?'#8b9399':'#565d62';for(const s of[-1,1])l.push(fin(K.paint(sheet(O,.0009,s*(wide?.00255:.0016)),c),ALU));for(const s of[-1,1])l.push(wide?cyl(.00175,.0066,'#dfe3e4',0,0,s*h,ALU,7):cyl(.0036,.0024,'#6b7378',0,0,s*h,ALU,8));return K.merge(l);});
/* ---- the path ---- */
// circles: {y,z,x,r,s} with s 1 when the chain wraps the way the wheel turns, -1 the other way. Returns straight runs and arcs in order of travel
function loop(W){const n=W.length,T=[];for(let i=0;i<n;i++){const a=W[i],b=W[(i+1)%n],Dy=b.y-a.y,Dz=b.z-a.z,L=Math.hypot(Dy,Dz),h=a.s*a.r-b.s*b.r,k=Math.sqrt(Math.max(1e-9,L*L-h*h)),ey=Dy/L,ez=Dz/L,my=k/L*ez+h/L*ey,mz=-k/L*ey+h/L*ez;T.push([a.y+a.s*a.r*my,a.z+a.s*a.r*mz,Math.atan2(a.s*mz,a.s*my),b.y+b.s*b.r*my,b.z+b.s*b.r*mz,Math.atan2(b.s*mz,b.s*my),k]);}
 let s=0;const S=[];for(let i=0;i<n;i++){const a=W[i],q0=T[(i+n-1)%n][5];let d=(T[i][2]-q0)*a.s;d=((d%TAU)+TAU)%TAU;if(d>TAU-.35)d=0;S.push({s,l:d*a.r,w:a,q:q0});s+=d*a.r;const c=Math.hypot(T[i][6],W[(i+1)%n].x-a.x);S.push({s,l:c,t:T[i],x0:a.x,x1:W[(i+1)%n].x});s+=c;}S.L=s;return S;}
const M4=new THREE.Matrix4(),X_=V(0,0,0),Y_=V(0,0,0),Z_=V(0,0,0);
// b: the rider's lean group. geo: axle and bottom bracket. idler: [x,y,z] on bikes with a pulley up high
export class Drive{
 constructor(par,id,mat,geo,o={}){const G=this.G=gearing(id);this.g=new THREE.Group();par.add(this.g);this.g.position.x=-(geo.dx||0);this.H=geo.REAR;this.B=geo.BB;this.idl=o.idler&&V(...o.idler);this.D=G.type==='mtb'?.088:G.type==='gravel'?.078:.066;
  const add=(geo_,sh=0)=>{const m=new THREE.Mesh(geo_,mat);m.receiveShadow=!o.bot;m.castShadow=!!sh;this.g.add(m);return m;};this.cs=add(cassette(G),1);this.cs.position.copy(this.H);
  if(!G.one){this.ar=add(arms(),1);this.cg=add(cage(this.D),1);this.pu=[0,1].map(()=>add(once('pul',()=>wheelie(NP))));if(this.idl){this.ip=add(once('idl',()=>wheelie(NI,'#2a2e33')));this.ip.position.copy(this.idl);}}
  this.ri=G.rings.length-1;this.ci=G.one?0:Math.round((G.cogs.length-1)*.5);this.rn=G.rings[this.ri];this.rx=ringX(G,this.ri);this.cn=this.ci;
  // chain length: big ring to big cog with the cage pulled well forward, then rounded to a whole pair of links
  if(!G.one){const s=this.solve(G.rings.at(-1),ringX(G,1),0,1.02);this.N=2*Math.ceil(s.L/P/2);}else this.N=2*Math.round(this.solve(G.rings[0],ringX(G,0),0,0).L/P/2);
  this.ln=[1,0].map(w=>{const m=new THREE.InstancedMesh(once(G.one&&!G.steel?'cu'+w:'st'+w,()=>{const g=link(w).clone();if(G.one&&!G.steel){const a=g.attributes.color,c=new THREE.Color(w?'#e0a24e':'#c98a3a');for(let i=0;i<a.count;i++)a.setXYZ(i,c.r,c.g,c.b);}return g;}),mat,this.N/2);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.boundingSphere=new THREE.Sphere(V(-.045,(this.H.y+this.B.y)/2,(this.H.z+this.B.z)/2),.5);m.receiveShadow=!o.bot;this.g.add(m);return m;});
  this.meshes=[this.cs,this.ar,this.cg,...(this.pu||[]),this.ip,...this.ln].filter(Boolean);this.fit();this.turn(1.05);}
 // everything about one gear with the cage at one angle. ci may lie between two cogs in the middle of a shift
 solve(rn,rx,ci,th){const G=this.G,H=this.H,B=this.B,i=Math.min(G.cogs.length-1,Math.floor(ci)),f=ci-i,cn=lerp(G.cogs[i],G.cogs[i+1]??G.cogs[i],f),cx=cogX(G,ci),W=[{y:H.y,z:H.z,x:cx,r:rOf(cn),s:1,n:cn}];if(this.idl)W.push({y:this.idl.y,z:this.idl.z,x:this.idl.x,r:rOf(NI),s:1});W.push({y:B.y,z:B.z,x:rx,r:rOf(rn),s:1,n:rn});const R=W.length-1;
  if(!G.one){const t=ci/(G.cogs.length-1),r0=rOf(G.cogs[0]),mt=G.type==='mtb'?.043:G.type==='gravel'?.034:.0225,gy=H.y-lerp(r0+RP+.0065,rOf(G.cogs.at(-1))+RP+mt,t),gz=H.z-lerp(.004,.012,t);W.push({y:gy-this.D*Math.cos(th),z:gz+this.D*Math.sin(th),x:cx,r:RP,s:1},{y:gy,z:gz,x:cx,r:RP,s:-1});}
  const S=loop(W);S.W=W;S.R=R;S.th=th;S.cn=cn;return S;}
 fit(){const a=[this.rn,this.rx,this.cn],G=this.G;if(G.one)this.S=this.solve(...a,0);else{const want=this.N*P;let lo=-1.25,hi=1.35;for(let i=0;i<18;i++){const m=(lo+hi)/2;this.solve(...a,m).L>want?lo=m:hi=m;}const S=this.S=this.solve(...a,(lo+hi)/2),[T,U]=[S.W.at(-2),S.W.at(-1)];
   this.cg.position.set(U.x,U.y,U.z);this.cg.rotation.x=-S.th;this.pu[0].position.set(U.x,U.y,U.z);this.pu[1].position.set(T.x,T.y,T.z);
   Y_.set(-.0672,this.H.y-.022,this.H.z-.017);this.ar.position.copy(Y_);Y_.sub(Z_.set(U.x-.0165,U.y,U.z));const l=Y_.length();Y_.divideScalar(l);X_.set(1,0,0).addScaledVector(Y_,-Y_.x).normalize();Z_.crossVectors(X_,Y_);this.ar.quaternion.setFromRotationMatrix(M4.makeBasis(X_,Y_,Z_));this.ar.scale.set(1,l/LA,1);}this.last=undefined;}
 // pick real cogs for a ratio on the virtual list. The two lists are not the same length, so this keeps the feel: easy is small to big, hard is big to small
 gear(ratio,snap=0){const G=this.G;if(G.one||!(ratio>0))return;const [v0,v1]=G.type==='mtb'?[.6,4.28]:[.75,5.2],a=G.rings[0]/G.cogs[0],b=G.rings.at(-1)/G.cogs.at(-1),u=clamp(Math.log(ratio/v0)/Math.log(v1/v0),0,1),r=a*Math.pow(b/a,u),ri=G.rings.length>1&&u>.44?1:0;let ci=0,e=9;G.cogs.forEach((c,i)=>{const d=Math.abs(Math.log(G.rings[ri]/c/r));if(d<e){e=d;ci=i;}});this.ri=ri;this.ci=ci;if(snap){this.rn=G.rings[ri];this.rx=ringX(G,ri);this.cn=ci;this.fit();}}
 // slide toward the picked gear. Real chains only move while they turn
 shift(dt,moving){const G=this.G,n=G.rings[this.ri],x=ringX(G,this.ri);if(!moving||this.rn===n&&this.cn===this.ci)return;const st=(v,t,q)=>v<t?Math.min(t,v+q):Math.max(t,v-q);this.cn=st(this.cn,this.ci,dt*7);const k=dt*4;this.rn=st(this.rn,n,Math.max(1,Math.abs(G.rings.at(-1)-G.rings[0]))*k);this.rx=st(this.rx,x,.0085*k);this.fit();}
 // f: how far the cranks have turned
 turn(f){if(f===this.last)return;this.last=f;const S=this.S,W=S.W,Rg=S[S.R*2],L=S.L,N=this.N,p=L/N,at=Rg.s+Rg.w.r*(f+Math.PI/this.rn-Rg.q);
  const mesh=(i,o,n)=>{const g=S[i*2];o.rotation.x=(g.q+g.w.s*(at-g.s)/g.w.r-Math.PI/n)%TAU;};mesh(0,this.cs,S.cn);if(!this.G.one){mesh(W.length-1,this.pu[0],NP);mesh(W.length-2,this.pu[1],NP);if(this.ip)mesh(1,this.ip,NI);}
  let s=((at%(2*p))+2*p)%(2*p),j=0,py=0,pz=0,px=0,y0,z0,x0;const A=this.ln[0].instanceMatrix.array,B=this.ln[1].instanceMatrix.array;
  for(let k=0;k<=N;k++){let q=s+k*p;if(q>=L){q-=L;if(j>1)j=0;}while(j<S.length-1&&q>=S[j].s+S[j].l)j++;const g=S[j],u=q-g.s;let y,z,x;if(g.w){const a=g.q+g.w.s*u/g.w.r;y=g.w.y+Math.cos(a)*g.w.r;z=g.w.z+Math.sin(a)*g.w.r;x=g.w.x;}else{const t=g.l?u/g.l:0,T=g.t;y=lerp(T[0],T[3],t);z=lerp(T[1],T[4],t);x=lerp(g.x0,g.x1,t);}
   if(k){const M=k&1?A:B,o=(k-1>>1)*16;let dx=x-px,dy=y-py,dz=z-pz;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;const h=Math.hypot(dy,dz)||1;// x axis stays level, z runs along the link
     M[o]=h;M[o+1]=-dx*dy/h;M[o+2]=-dx*dz/h;M[o+3]=0;M[o+4]=0;M[o+5]=dz/h;M[o+6]=-dy/h;M[o+7]=0;M[o+8]=dx;M[o+9]=dy;M[o+10]=dz;M[o+11]=0;M[o+12]=(x+px)/2;M[o+13]=(y+py)/2;M[o+14]=(z+pz)/2;M[o+15]=1;}
   px=x;py=y;pz=z;}
  for(const m of this.ln)m.instanceMatrix.needsUpdate=true;}
 set mat(m){for(const o of this.meshes)o.material=m;}
 // colors a rider picked in the garage. paint(mesh,[[from,to,surface],...]) makes a private copy
 dress(paint,c){const chain=c.chain,metal=c.group;if(chain)for(const m of this.ln)paint(m,['#565d62','#6b7378','#8b9399','#dfe3e4','#c98a3a','#e0a24e'].map(h=>[h,chain,[.95,.24]]));if(metal){this.cs.geometry=cassette(this.G,metal[2]);paint(this.cg,[['#202428',metal[3],[.7,.25]]]);paint(this.ar,[['#202428',metal[3],[.7,.25]]]);}}
 free(){this.g.removeFromParent();for(const m of this.ln)m.dispose();}
}
