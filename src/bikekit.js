// Builds every frame and wheel in the garage from the shape numbers in garage.js. Space: +z forward, y up, -x is the drive side.
import * as THREE from 'three';import * as K from './kit.js';import {FRAMES,WHEELS} from './garage.js';import {word,wordW,badge} from './logos.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lp=(a,b,t)=>a.clone().lerp(b,t),dk='#25292d',mt='#c5cccd',D=-1;
const BB=V(0,.285,-.02),REAR=V(0,.34,-.43),FRONT=V(0,.34,.6),HT=V(0,.86,.44),HB=V(0,.74,.475),SEAT=V(0,.9,-.2);
const rod=(a,b,r,c,o)=>K.rod(a.toArray(),b.toArray(),r,c,{seg:10,...o});
// a tube with its own width (x) and depth, for aero and carbon shapes
function ov(a,b,w,d,c,o={}){const q=b.clone().sub(a),L=q.length(),g=new THREE.CylinderGeometry(1,1,L,o.sharp?8:14,1);if(o.sharp)g.rotateY(Math.PI/8);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/L+.5;p.setX(i,p.getX(i)*(w+(((o.w1??w)-w)*t)));p.setZ(i,p.getZ(i)*(d+(((o.d1??d)-d)*t)));}g.computeVertexNormals();g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),q.normalize()));g.translate(a.x,a.y,a.z);return K.paint(g,c,o.top?{top:o.top}:{});}
const curve=(P,w,d,c,o)=>{const C=new THREE.CatmullRomCurve3(P),q=C.getPoints(8),l=[];for(let i=1;i<q.length;i++)l.push(ov(q[i-1],q[i],w,d,c,o),K.at(K.ball(1,c,{w:12,h:8}),q[i].x,q[i].y,q[i].z,0,0,0,[w,w,w]));return l;};
// flat plate in the y,z plane, for fins, gussets and rockers
function plate(P,t,c){const s=new THREE.Shape();P.forEach((p,i)=>i?s.lineTo(-p.z,p.y):s.moveTo(-p.z,p.y));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2});g.translate(0,0,-t/2);g.rotateY(Math.PI/2);const h=g.index?g.toNonIndexed():g;return K.paint(h,c);}
export function frame(id,pal){const F=FRAMES[id],s=F.sh,[c,c2]=pal,l=[],m=F.t==='mtb',slope=s.slope||0,sh=!!s.sharp;
 const ST=V(0,(m?.7:.8)-slope,m?-.142:-.165-slope*-.2),TT=V(0,.835-(m?.02:0),.447),o={sharp:sh};
 // front triangle
 const dnA=BB.clone().add(V(0,.012,.012));l.push(ov(dnA,HB.clone().add(V(0,.012,-.006)),s.dn[0],s.dn[1],c,{...o,w1:s.dn[0]*.8,d1:s.dn[1]*.9}));
 l.push(ov(ST,TT,s.tt[0],s.tt[1],c,{...o,d1:s.tt[1]*1.15}));l.push(ov(HB.clone().add(V(0,-.012,.004)),HT,.023,s.ht||.027,c,o));
 if(s.bow||s.fin){const mid=lp(BB,ST,.5).add(V(0,0,s.bow?.028:.012));l.push(...curve([BB,mid,ST],s.st[0],s.st[1],c,o));}else l.push(ov(BB,ST,s.st[0],s.st[1],c,o));
 if(s.fin){const R=.36,P=[];for(let i=0;i<=8;i++){const a=.02+i*.085*(.55+s.fin*.45);P.push(V(0,REAR.y+R*Math.sin(a+.12),REAR.z+R*Math.cos(a+.12)));}P.push(lp(BB,ST,.8),lp(BB,ST,.1));l.push(plate(P,.018,c));}
 l.push(K.at(K.cyl(.032,.032,.092,c,16),.046,BB.y,BB.z,0,0,Math.PI/2),K.at(K.cyl(.024,.024,.1,dk,14),.05,BB.y,BB.z,0,0,Math.PI/2));
 const aero=s.st[1]>.03&&!m;l.push(ov(ST.clone().add(V(0,-.02,0)),SEAT,.0125,aero?.024:.0135,dk));l.push(K.at(K.cyl(.0165,.0165,.02,'#3a4046',12,{}),0,ST.y+.012,ST.z,-.2,0,0,[1,1,aero?1.7:1]));
 // back end
 const ss=lp(ST,BB,s.ss*1.1);
 for(const x of[-1,1]){const dr=V(x*.057,REAR.y,REAR.z),cs=BB.clone().add(V(x*.03,s.csdrop?-.022:0,-.03));
  if(m&&s.rear!=='hard'){const piv=s.rear==='high'?V(x*.03,.445,-.045):V(x*.034,.325,-.05);l.push(ov(piv,dr,.0125,.02,c2,{sharp:sh}));
   const top=s.rear==='high'?V(x*.032,.6,-.12):V(x*.032,s.rear==='hidden'?.63:s.rear==='flex'?.665:.61,s.rear==='flex'?-.09:-.13);l.push(ov(top,dr,.009,.014,c2,{sharp:sh}));if(s.rear==='high')l.push(ov(V(x*.034,.3,-.05),dr.clone().add(V(0,-.02,.05)),.009,.012,c));}
  else{l.push(...(s.csdrop?curve([cs,V(x*.045,.262,-.17),dr],.0095,.015,c,o):[ov(cs,dr,.0095,.0145,m?c2:c,o)]));l.push(ov(V(x*.013,ss.y,ss.z),dr,.0075,.0105,c2,o));}
  l.push(K.at(K.cyl(.017,.017,.014,mt,12),x*.066+.007,REAR.y,REAR.z,0,0,Math.PI/2));}
 if(s.pivot)l.push(K.at(K.cyl(.017,.017,.052,mt,14),.026,ss.y-.02,ss.z,0,0,Math.PI/2));
 // rear shocks: a different layout for each kind
 const shock=(a,b,coil)=>{l.push(rod(a,b,.0105,'#d9dfe0'),rod(a,lp(a,b,.58),.021,coil?dk:'#1f2327'),K.at(K.ball(.015,mt),a.x,a.y,a.z),K.at(K.ball(.015,mt),b.x,b.y,b.z));if(coil)for(let i=0;i<7;i++){const p=lp(a,b,.12+i*.115),t=new THREE.TorusGeometry(.026,.0055,6,14);t.rotateX(Math.PI/2);t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()));l.push(K.at(K.paint(t,'#f0b429'),p.x,p.y,p.z));}else l.push(K.at(K.ball(.012,'#f0b429'),...lp(a,b,.62).toArray()));};
 const rk=(P,cc=dk)=>{for(const x of[-1,1])l.push(K.at(plate(P,.008,cc),x*.034,0,0));for(const p of P)l.push(K.at(K.cyl(.008,.008,.082,mt,10),.041,p.y,p.z,0,0,Math.PI/2));};
 if(m){const r=s.rear;
  if(r==='flex'){shock(V(0,.755,.16),V(0,.705,-.045));rk([V(0,.705,-.045),V(0,.665,-.09),V(0,.625,-.075)],c2);}
  if(r==='hidden'){l.push(K.at(K.blob(1,c,c,2,{rough:.01,sx:.036,sy:.085,sz:.062}),0,.6,-.105),K.at(K.box(.074,.03,.03,dk),0,.585,-.075));}
  if(r==='link'){shock(V(0,.335,.03),V(0,.6,-.02),s.coil);rk([V(0,.6,-.02),V(0,.655,-.105),V(0,.61,-.135)],c2);}
  if(r==='rocker'){shock(V(0,.6,.245),V(0,.575,-.005));rk([V(0,.575,0),V(0,.68,-.085),V(0,.6,-.15),V(0,.53,-.07)],c2);}
  if(r==='dw'){shock(V(0,.4,.06),V(0,.615,-.02));rk([V(0,.615,-.02),V(0,.625,-.13)],c2);rk([V(0,.33,-.03),V(0,.37,-.075)],dk);}
  if(r==='switch'){shock(V(0,.375,.055),V(0,.62,.005));rk([V(0,.62,.005),V(0,.65,-.09),V(0,.61,-.13)],c2);l.push(K.at(K.box(.07,.075,.036,dk),0,.31,-.065,.15));for(const y of[.335,.36])l.push(K.at(K.cyl(.0085,.0085,.08,'#e0b53a',10),.04,y,-.068,0,0,Math.PI/2));}
  if(r==='high'){shock(V(0,.34,.045),V(0,.57,-.03));rk([V(0,.57,-.03),V(0,.66,-.1),V(0,.6,-.125)],c2);
   const q=V(D*.047,.462,-.05);l.push(K.at(K.cyl(.026,.026,.012,'#e0b53a',18),q.x+.006,q.y,q.z,0,0,Math.PI/2),K.at(K.cyl(.01,.01,.03,mt,10),q.x+.012,q.y,q.z,0,0,Math.PI/2));for(let i=0;i<14;i++){const a=i/14*6.283;l.push(K.at(K.box(.007,.008,.007,'#e0b53a',{sharp:1}),q.x,q.y+Math.cos(a)*.028-.004,q.z+Math.sin(a)*.028));}}
  l.push(ov(V(0,.66,-.135),ST,.0155,.0155,c));}
 // fork
 const E=V(0,.34,.6);
 if(m){const up=s.trav>.17?.24:.19;for(const x of[-1,1]){const T=V(x*.062,.735,.478),A=V(x*.062,E.y+up,E.z-.058);l.push(rod(T,A,.0145,s.trav>.17?'#d8b25a':'#d9dfe0'),rod(A.clone().add(V(0,.012,-.003)),V(x*.06,E.y-.012,E.z),.0215,'#23272b'));if(s.dc)l.push(rod(T,V(x*.062,.875,.436),.0165,'#d8b25a'));}
  l.push(rod(V(-.078,.735,.478),V(.078,.735,.478),.019,'#23272b'),rod(V(-.055,E.y+up+.07,E.z-.03),V(.055,E.y+up+.07,E.z-.03),.012,'#23272b'));if(s.dc)l.push(rod(V(-.078,.872,.437),V(.078,.872,.437),.015,'#23272b'));}
 else if(s.leaf){for(const x of[-1,1]){const A=V(x*.036,.722,.482),B=V(x*.048,.37,.566);l.push(ov(A,B,.011,.022,c));for(const y of[-.012,.026])l.push(...curve([V(x*.048,.37+y,.56),V(x*.05,.365+y,.6),V(x*.05,.344+y,.632)],.009,.004,c2));l.push(ov(V(x*.05,.38,.632),V(x*.05,.335,.602),.0095,.016,c));}l.push(K.at(K.box(.095,.038,.055,c),0,.704,.484));}
 else for(const x of[-1,1]){const A=V(x*.034,.722,.482),q=s.fk[1];l.push(ov(A,V(x*.049,E.y,E.z),s.fk[0],q*.8,s.ht>.05?c:c2,{sharp:sh,w1:s.fk[0]*.75,d1:q*.45}));}
 if(!m&&!s.leaf)l.push(K.at(K.box(.088,.04,.045+s.fk[1]*.6,s.ht>.05?c:c2),0,.704,.482));
 // extras that make a model itself
 if(s.hole){l.push(K.at(K.box(.034,.036,.008,'#0c0e10',{sharp:1}),0,ST.y-.055,ST.z+.028,-.2));const h=lp(ST,SEAT,.12);l.push(plate([V(0,h.y-.075,h.z+.055),V(0,h.y+.028,h.z+.012),V(0,h.y+.02,h.z-.02),V(0,h.y-.02,h.z-.02)],.016,c));}
 if(s.hatch)l.push(K.at(K.box(.062,.012,.15,dk,{sharp:1}),0,.435,.128,-.741),K.at(K.box(.02,.02,.022,'#e0b53a'),0,.485,.158,-.741));
 if(s.bags){const b='#8a6a42',b2='#6b5030';l.push(K.at(K.blob(1,b,'#a5814f',2,{rough:.03,sx:.05,sy:.062,sz:.17}),0,.845,-.335,.32),K.at(K.box(.052,.085,.24,b),0,.69,.17,-.08),K.at(K.cyl(.062,.062,.3,b,14),.15,.84,.615,0,0,Math.PI/2),K.at(K.box(.105,.012,.028,b2),0,.86,-.33,.3));for(const x of[-.1,.1])l.push(K.at(K.cyl(.0645,.0645,.018,b2,14),x+.009,.84,.615,0,0,Math.PI/2));}
 // saddle
 l.push(K.at(K.blob(1,dk,'#454b50',1,{rough:.02,sx:.065,sy:.026,sz:.13}),0,.915,-.2),K.at(K.blob(1,dk,'#454b50',1,{rough:.02,sx:.022,sy:.019,sz:.09}),0,.915,-.08));
 // cockpit
 const S0=V(0,.875,.435),S1=V(0,.9,.53),tape=pal[1]==='#23262b'||pal[1]==='#1c1f24'?dk:'#f4efe4';l.push(rod(HT,S0,.021,dk));
 if(s.vstem)for(const x of[-1,1])l.push(ov(V(x*.008,.877,.43),V(x*.05,.9,.53),.011,.013,dk));else l.push(ov(S0,S1,.0165,.0155,dk));
 if(m){for(const x of[-1,1]){l.push(rod(V(x*.37,.925,.5),V(0,.905,.53),.013,dk),rod(V(x*.25,.918,.513),V(x*.378,.926,.499),.0185,dk),K.at(K.cyl(.021,.021,.012,c2,12),x*.246+.006,.918,.514,0,0,Math.PI/2),rod(V(x*.215,.9,.53),V(x*.31,.885,.585),.0065,mt),K.at(K.box(.035,.028,.05,dk),x*.215,.905,.528));}}
 else{const fl=F.t==='gravel'?.05:0;l.push(ov(V(-.2,.9,.53),V(.2,.9,.53),.0125,.0125,dk));if(aero)l.push(K.at(K.box(.36,.012,.045,dk),0,.894,.53));if(s.deck)l.push(rod(V(-.13,.94,.47),V(.13,.94,.47),.011,dk),rod(V(-.13,.94,.47),V(-.15,.9,.53),.011,dk),rod(V(.13,.94,.47),V(.15,.9,.53),.011,dk));
  for(const x of[-1,1]){let p=V(x*.2,.9,.53);for(const q of[V(x*.205,.9,.6),V(x*.207,.87,.645),V(x*(.208+fl*.7),.81,.64),V(x*(.21+fl),.775,.575)]){l.push(rod(p,q,.0145,tape));p=q;}l.push(K.at(K.box(.028,.075,.04,dk),x*.207,.885,.63,-.3),rod(V(x*.21,.89,.66),V(x*(.214+fl*.5),.8,.668),.0058,mt));}}
 // bottle, computer
 if(!m||['flex','hidden','hard'].includes(s.rear)){const d=HB.clone().sub(BB).normalize(),u=V(0,d.z,-d.y),o0=BB.clone().addScaledVector(d,m?.2:.17).addScaledVector(u,s.dn[1]+.036),t=k=>o0.clone().addScaledVector(d,k);l.push(rod(t(0),t(.15),.0335,c2==='#ffffff'||c2===dk?'#e8604c':c2,{seg:14}),rod(t(.15),t(.168),.0335,'#fff3df',{r1:.02,seg:14}),rod(t(.168),t(.195),.013,dk));for(const x of[-1,1])l.push(rod(t(.01).add(V(x*.036,0,0)),t(.1).add(V(x*.036,0,0)),.004,dk,{seg:5}));}
 l.push(K.at(K.box(.055,.035,.015,dk),0,.912,.565,-.7));
 // chain, cassette and derailleur, all on the drive side
 const big=m?.056:F.t==='gravel'?.052:.043;for(let i=0;i<4;i++)l.push(K.at(K.cyl(big-i*.007,big-i*.007,.005,i%2?'#9aa3a6':mt,22),D*(.026+i*.006)+.0025,REAR.y,REAR.z,0,0,Math.PI/2));
 const X=D*.045;if(s.rear==='high'){l.push(rod(V(X,.37,-.02),V(X,.489,-.045),.0045,'#4b5358',{seg:4}),rod(V(X,.489,-.055),V(X,.34+big,-.43),.0045,'#4b5358',{seg:4}));}else l.push(rod(V(X,.37,-.02),V(X,.34+big,-.43),.0045,'#4b5358',{seg:4}));
 l.push(rod(V(X,.2,-.02),V(X,.245,-.4),.0045,'#4b5358',{seg:4}),K.at(K.box(.022,.06,.034,dk),D*.052,.262,-.44),K.at(K.cyl(.014,.014,.01,mt,12),X+.005,.272,-.425,0,0,Math.PI/2),K.at(K.cyl(.014,.014,.01,mt,12),X+.005,.232,-.41,0,0,Math.PI/2));
 return K.merge(l.flat(3).map(g=>g.index?g.toNonIndexed():g));}
const quad=(O,U,W,uv)=>{const p=[],q=[];for(const [a,b] of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]]){const v=O.clone().addScaledVector(U,a).addScaledVector(W,b);p.push(v.x,v.y,v.z);q.push(uv[0]+(a+.5)*uv[2],uv[1]+(b+.5)*uv[3]);}return[p,q];};
// brand lettering on both sides of the down tube, plus the head badge and the model name on the top tube
export function decals(id,pal){const F=FRAMES[id],s=F.sh,cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d'),H=150,w=wordW(F.b,H),k=Math.min(1,1000/w);x.save();x.translate(8,20);x.scale(k,k);word(x,F.b,H,pal[2]);x.restore();badge(x,F.b,830,300,180);
 x.fillStyle=pal[2];x.font='700 92px "Figtree Variable",sans-serif';x.textBaseline='middle';const mw=Math.min(780,x.measureText(F.n).width);x.fillText(F.n,10,400,780);
 const P=[],Q=[],add=r=>{P.push(...r[0]);Q.push(...r[1]);},a=V(0,.297,-.008),b=V(0,.752,.469),dir=b.clone().sub(a),L=dir.length();dir.normalize();const up=V(0,dir.z,-dir.y),hh=Math.min(s.dn[1]*1.45,.062),ln=Math.min(L*.72,hh/((H*k+30)/(w*k+16))),h2=ln*(H*k+30)/(w*k+16),c=a.clone().addScaledVector(dir,L*.52);
 const st=V(0,(F.t==='mtb'?.7:.8)-(s.slope||0),-.15),tt=V(0,.835-(F.t==='mtb'?.02:0),.447),td=tt.clone().sub(st).normalize(),tu=V(0,td.z,-td.y),th=s.tt[1]*1.25,tl=th*mw/110;
 for(const sd of[-1,1]){const g=sd<0?1:-1;add(quad(c.clone().setX(sd*(s.dn[0]*.97+.0025)),dir.clone().multiplyScalar(ln*g),up.clone().multiplyScalar(h2),[0,1-(20+H*k+22)/512,(w*k+16)/1024,(H*k+30)/512]));
  add(quad(lpv(st,tt,.68).setX(sd*(s.tt[0]+.0025)),td.clone().multiplyScalar(tl*g),tu.clone().multiplyScalar(th),[8/1024,1-455/512,mw/1024,110/512]));}
 add(quad(V(0,.8,.458+(s.ht||.027)+.003),V(.04,0,0),V(0,.0385,-.011),[830/1024,1-480/512,180/1024,180/512]));
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));G.computeVertexNormals();const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return[G,new THREE.MeshStandardMaterial({map:t,roughness:.6,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})];}
const lpv=(a,b,t)=>a.clone().lerp(b,t);
const TIRE={road:.0145,gravel:.0225,mtb:.0305};
export const tireOf=id=>FRAMES[id].sh.tire||TIRE[FRAMES[id].t];
export function wheel(wk,tw,type,front){const W=WHEELS[wk],l=[],R=.342-tw,kn=type!=='road';const t=new THREE.TorusGeometry(R,tw,9,52);t.rotateY(Math.PI/2);l.push(K.paint(t,'#23272b'));if(type==='gravel'){const q=new THREE.TorusGeometry(R-tw*.25,tw*.96,6,52);q.rotateY(Math.PI/2);l.push(K.paint(q,'#8a6a48'));}
 if(kn)for(let i=0;i<56;i++){const a=i/56*6.283,s=[-1,0,1][i%3];l.push(K.at(K.box(tw*(type==='mtb'?.62:.4),type==='mtb'?.014:.008,.016,'#191c1f',{sharp:1}),s*tw*.62,Math.cos(a)*(.337-Math.abs(s)*tw*.18),Math.sin(a)*(.337-Math.abs(s)*tw*.18),a));}
 // rim: a ring with real depth
 const r1=R-tw*.55,r0=r1-W.d,n=W.wave?72:48,hw=Math.min(tw*.95,.0145),pr=[],ix=[],pos=[];const prof=[[r1,-hw],[lerp(r1,r0,.45),-hw*1.02],[r0+.002,-hw*.42],[r0,0],[r0+.002,hw*.42],[lerp(r1,r0,.45),hw*1.02],[r1,hw]];for(let i=0;i<=n;i++){const a=i/n*6.2832,wv=W.wave?Math.sin(i/n*6.2832*12)*.0055:0;for(const [r,x] of prof){const q=r<r1-.001?r+wv*((r1-r)/W.d):r;pos.push(x,Math.cos(a)*q,Math.sin(a)*q);}}for(let i=0;i<n;i++)for(let j=0;j<6;j++){const a=i*7+j,b=a+7;ix.push(a,b,a+1,a+1,b,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(pos.length/3*2).fill(0),2));g.setIndex([...ix,...ix.map((_,i)=>ix[i-i%3+2-i%3])]);g.computeVertexNormals();{const N=g.attributes.normal,p=g.attributes.position;for(let i=0;i<p.count;i++){const j=i%7,x=j<3?-1:j>3?1:0,a=Math.atan2(p.getZ(i),p.getY(i));const y=j===3?-1:-.25,L=Math.hypot(x,y);N.setXYZ(i,x/L,Math.cos(a)*y/L,Math.sin(a)*y/L);}}l.push(K.paint(g,W.rim));
 // spokes from hub to rim; string spokes are fat, pale and slightly fuzzy
 for(let i=0;i<W.sp;i++){const a=i/W.sp*6.2832,s=i%2?1:-1,tw_=(i%4<2?1:-1)*.32;l.push(K.rod([s*.024,Math.cos(a+tw_)*.022,Math.sin(a+tw_)*.022],[0,Math.cos(a)*(r0+.004),Math.sin(a)*(r0+.004)],W.str?.0034:.0021,W.sc,{seg:W.str?5:3}));}
 l.push(K.at(K.cyl(.014,.014,.068,W.hc,14),.034,0,0,0,0,Math.PI/2));for(const s of[-1,1])l.push(K.at(K.cyl(.0235,.0235,.006,W.hc,18),s*.024+.003,0,0,0,0,Math.PI/2));if(!front)l.push(K.at(K.cyl(.02,.02,.03,mt,16),-.02,0,0,0,0,Math.PI/2));
 const dr=type==='mtb'?.09:.075,d=new THREE.TorusGeometry(dr-.012,.012,3,26);d.rotateY(Math.PI/2);d.scale(.14,1,1);d.translate(.042,0,0);l.push(K.paint(d,'#b8c2c5'));for(let i=0;i<5;i++){const a=i*1.2566;l.push(K.rod([.042,Math.cos(a)*.018,Math.sin(a)*.018],[.042,Math.cos(a+.5)*(dr-.02),Math.sin(a+.5)*(dr-.02)],.0045,'#3a4046',{seg:4}));}
 return K.merge(l.map(g=>g.index?g.toNonIndexed():g));}
const lerp=(a,b,t)=>a+(b-a)*t;
// lettering around the rim, both sides
export function rimDecal(wk,tw){const W=WHEELS[wk],R=.342-tw-tw*.55,d=W.d*.74,r1=R-W.d*.1,r0=r1-d,hw=Math.min(tw*.95,.0145)+.0012,c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d'),col=W.rim==='#aeb6ba'?'#2b3136':W.str?'#8fb4f0':W.b==='karen'?'#f3a6d8':W.b==='ind'?W.sc:'#f1efe6',k=(r0+r1)*Math.PI/3/d/16; // one label covers a third of the wheel
 x.save();x.scale(1/k,1);const w=wordW(W.b,34);x.translate(40,15);word(x,W.b,34,col);x.translate(w+44,0);x.font='600 26px "Figtree Variable",sans-serif';x.textBaseline='middle';x.fillStyle=col;x.globalAlpha=.8;x.fillText(W.n,0,18);x.restore();
 const n=60,P=[],Q=[],ix=[];for(const s of[-1,1]){const o=P.length/3;for(let i=0;i<=n;i++){const a=i/n*6.2832*(s<0?-1:1)*-1,u=i/n*3;for(const [r,v,q] of[[r1,1,1.02],[R-W.d*.45,.527,1.04],[r0,0,.64]]){P.push(s*hw*q,Math.cos(a)*r,Math.sin(a)*r);Q.push(u,v);}}for(let i=0;i<n;i++)for(const j of[0,1]){const a=o+i*3+j;ix.push(a,a+1,a+3,a+3,a+1,a+4);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));g.setIndex(ix);{const N=new Float32Array(P.length);for(let i=0;i<P.length;i+=3)N[i]=Math.sign(P[i]);g.setAttribute('normal',new THREE.BufferAttribute(N,3));}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return[g,new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.6,side:THREE.DoubleSide})];}
