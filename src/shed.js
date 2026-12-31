// The garage is somebody's bike shed: one bike in the repair stand, the rest on the wall, and a cat who works there.
import * as THREE from 'three';
export const LIFT=.3,HOOKS=[[-2.42,1.72],[2.42,1.72],[-2.42,.42],[2.42,.42],[0,2.08]],WALL=1.78;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const std=(o)=>new THREE.MeshStandardMaterial({roughness:.8,...o});
const line=(x,p,w,s)=>{x.strokeStyle=s;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();};
function planks(x,w,h,n,base){for(let i=0;i<n;i++){const y=i*h/n,p=h/n,k=.82+rnd()*.36;x.fillStyle=`rgb(${base.map(v=>v*k|0)})`;x.fillRect(0,y,w,p);for(let j=0;j<26;j++){x.strokeStyle=`rgba(0,0,0,${.05+rnd()*.1})`;x.lineWidth=1+rnd()*1.5;const yy=y+rnd()*p;x.beginPath();x.moveTo(rnd()*w,yy);x.bezierCurveTo(rnd()*w,yy+4,rnd()*w,yy-4,rnd()*w,yy);x.stroke();}for(let j=0;j<3;j++){const X=rnd()*w,Y=y+p*(.3+rnd()*.4);x.fillStyle='rgba(20,8,0,.35)';x.beginPath();x.ellipse(X,Y,9,5,0,0,7);x.fill();}x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,y+p-3,w,3);const e=rnd()*w;x.fillRect(e,y,3,p);}}
function pegboard(x,w,h){x.fillStyle='#9a7343';x.fillRect(0,0,w,h);x.fillStyle='#5a4024';for(let i=20;i<w;i+=24)for(let j=20;j<h;j+=24){x.beginPath();x.arc(i,j,2.6,0,7);x.fill();}
 const st='#d3d8d6',dk='#1b1d1f',red='#d0452f',bl='#2f7cc0',ye='#eab030',ring=(X,Y,r,l,s)=>{x.strokeStyle=s;x.lineWidth=l;x.beginPath();x.arc(X,Y,r,0,7);x.stroke();};
 for(let i=0;i<7;i++){const X=60+i*38,l=110+i*18;line(x,[[X,70],[X,70+l]],9,st);ring(X,70+l+10,9,7,st);x.strokeStyle=st;x.lineWidth=8;x.beginPath();x.arc(X,58,11,-.6,3.7);x.stroke();}
 for(let i=0;i<7;i++)line(x,[[350+i*24,60],[350+i*24,120+i*10],[366+i*24,120+i*10]],6,dk);
 for(let i=0;i<5;i++){const X=352+i*38;line(x,[[X,250],[X,284]],17,[red,ye,bl,red,dk][i]);line(x,[[X,292],[X,334]],6,st);}
 for(const [X,c] of[[570,red],[630,bl]]){line(x,[[X-15,150],[X,84],[X+15,150]],11,c);line(x,[[X-7,54],[X,84],[X+7,54]],11,st);}
 ring(860,170,46,10,st);ring(860,170,34,7,'#9aa1a2');ring(860,300,60,10,st);ring(860,300,46,7,'#9aa1a2');ring(985,120,34,9,st);line(x,[[560,220],[690,330]],11,st);x.setLineDash([9,6]);ring(700,250,30,8,'#454b4f');ring(700,250,40,8,'#454b4f');x.setLineDash([]);
 for(let i=0;i<4;i++){ring(1000+i*14,270+i*3,52,9,i%2?'#26292c':'#34383c');}
 // pinned note
 x.save();x.translate(1190,150);x.rotate(.05);x.fillStyle='#f6edcf';x.fillRect(-100,-92,210,190);x.fillStyle='#c4142a';x.beginPath();x.arc(4,-80,8,0,7);x.fill();x.fillStyle='#23303a';x.textAlign='center';x.font='600 34px "Barlow Condensed"';x.fillText('Bikes needed:',4,-22);x.font='700 60px "Barlow Condensed"';x.fillText('one more',4,46);x.restore();}
export function garageRoom(){const g=new THREE.Group(),add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;},box=(w,h,d,m,x,y,z,ry=0)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,ry),cyl=(r,h,m,x,y,z,r2=r,rx=0,rz=0)=>add(new THREE.CylinderGeometry(r2,r,h,28),m,x,y,z,rx,0,rz);
 const wood=std({map:cv(2048,1024,(x,w,h)=>planks(x,w,h,15,[104,80,58]))}),dark=std({color:'#3a2616'}),bench=std({map:cv(1024,128,(x,w,h)=>planks(x,w,h,3,[168,116,68]))}),iron=std({color:'#26292c',metalness:.6,roughness:.45}),steel=std({color:'#aeb5b8',metalness:.35,roughness:.38}),red=std({color:'#b92f22',roughness:.4}),c=s=>std({color:s,roughness:.6});
 // walls, roof and floor
 add(new THREE.PlaneGeometry(9.4,3.7),wood,1.96,1.85,0,0,-Math.PI/2);for(const z of[-4.7,4.7]){const w=add(new THREE.PlaneGeometry(6.4,3.7),wood,-1.2,1.85,z,0,z<0?0:Math.PI);w.userData.side=1;}
 for(const z of[-3.75,-1.3,1.3,3.75])box(.09,3.7,.11,dark,1.93,1.85,z);box(.12,.13,9.4,dark,1.9,3.16,0);
 add(new THREE.PlaneGeometry(9.4,9.4),std({roughness:.72,map:cv(1024,1024,(x,w,h)=>{x.fillStyle='#6d6a64';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){x.fillStyle=`rgba(${rnd()>.5?'255,250,240':'0,0,0'},${rnd()*.07})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*5,2+rnd()*5);}for(let i=0;i<9;i++){const X=w*(.3+rnd()*.4),Y=h*(.35+rnd()*.35),r=14+rnd()*44,q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba(12,10,8,.6)');q.addColorStop(1,'rgba(12,10,8,0)');x.fillStyle=q;x.fillRect(X-r,Y-r,r*2,r*2);}line(x,[[0,380],[240,410],[420,360],[700,420],[1024,370]],2,'rgba(0,0,0,.5)');})}),-1.5,0,0,-Math.PI/2);
 // rubber mat under the stand
 box(1.25,.014,2.15,std({color:'#1c1e20',roughness:.95}),.05,.007,.05);
 // window onto a wet night
 {const m=new THREE.MeshBasicMaterial({map:cv(512,320,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#142a44');q.addColorStop(1,'#3d6076');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#e9eef0';x.beginPath();x.arc(395,80,26,0,7);x.fill();for(let i=0;i<15;i++){const X=i*38-8,t=110+rnd()*80;x.fillStyle='#0b1a22';x.beginPath();x.moveTo(X,h);x.lineTo(X+30,h-t);x.lineTo(X+60,h);x.fill();}for(let i=0;i<90;i++)line(x,[[rnd()*w,rnd()*h]].flatMap(([a,b])=>[[a,b],[a-3,b+12+rnd()*16]]),1.4,'rgba(200,225,240,.35)');})});add(new THREE.PlaneGeometry(1.5,.82),m,1.93,2.56,0,0,-Math.PI/2);for(const [w,h,y,z] of[[1.64,.07,2.98,0],[1.64,.07,2.13,0],[.05,.84,2.56,0]])box(.06,h,w,bench,1.92,y,z);for(const z of[-.79,.79])box(.06,.92,.07,bench,1.92,2.56,z);}
 // pegboard and bench
 add(new THREE.PlaneGeometry(2.36,.84),std({map:cv(1320,470,pegboard)}),1.9,1.55,0,0,-Math.PI/2);
 box(.56,.055,2.55,bench,1.66,.9,0);for(const z of[-1.2,1.2])for(const x of[1.44,1.88])box(.07,.88,.07,dark,x,.44,z);box(.46,.035,2.35,dark,1.68,.24,0);
 for(let i=0;i<3;i++){box(.02,.15,.62,bench,1.39,.785,-.8+i*.8);cyl(.014,.03,iron,1.37,.785,-.8+i*.8,.014,0,Math.PI/2);}
 for(const [z,w,h,s] of[[-.95,.4,.24,'#b98d58'],[-.45,.44,.32,'#a97b47'],[.95,.42,.28,'#b98d58']])box(.32,h,w,c(s),1.66,.26+h/2,z);
 for(const [z,s,h] of[[1.06,'#2f7cc0',.17],[.96,'#eab030',.13],[.87,'#3c9a56',.19],[-1.12,'#e9e4d6',.15]]){cyl(.032,h,c(s),1.72,.93+h/2,z);cyl(.014,.05,iron,1.72,.95+h,z,.008);}
 // vise, radio, mug, coffee can of spokes
 box(.12,.1,.15,red,1.5,.98,-.93);box(.06,.07,.15,iron,1.5,1.06,-.88);box(.06,.07,.15,iron,1.5,1.06,-.99);
 box(.13,.2,.34,c('#7a3b24'),1.74,1.03,.55);cyl(.066,.012,iron,1.67,1.03,.47,.066,0,Math.PI/2);box(.012,.06,.1,c('#f0d48a'),1.672,1.06,.62);const an=cyl(.004,.32,steel,1.76,1.27,.68);an.rotation.x=.35;
 cyl(.036,.085,c('#f4f1e6'),1.5,.97,.24);cyl(.05,.14,c('#3c6e74'),1.74,.998,-.62);for(let i=0;i<7;i++){const q=cyl(.0025,.27,steel,1.74+(i%3-1)*.018,1.13,-.62+(i-3)*.012);q.rotation.x=(i-3)*.05;}
 // the cat
 const cat=new THREE.Group(),fur=c('#d9823a'),pale=c('#f3dcb8'),el=(r,s,x,y,z,m=fur)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,26,18),m);o.scale.set(...s);o.position.set(x,y,z);cat.add(o);return o;};const bod=el(.12,[.85,.66,1.32],0,.075,0);el(.066,[1,.9,1],-.055,.075,.13);el(.024,[1,.7,1.2],-.113,.06,.13,pale);for(const z of[.098,.165]){const e=new THREE.Mesh(new THREE.ConeGeometry(.022,.042,4),fur);e.position.set(-.045,.138,z);cat.add(e);const l=new THREE.Mesh(new THREE.TorusGeometry(.011,.0026,6,12,Math.PI),iron);l.position.set(-.117,.083,z);l.rotation.set(Math.PI,Math.PI/2,0);cat.add(l);}for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.TorusGeometry(.1,.007,6,24,2.2),c('#a9571f'));s.position.set(0,.056,-.09+i*.06);s.scale.set(.88,.94,1);s.rotation.z=.47;cat.add(s);}
 const tl=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.02,.04,-.15),V(-.08,.03,-.15),V(-.13,.025,-.06),V(-.125,.025,.04)]),24,.019,10),fur);cat.add(tl);cat.position.set(1.6,.93,-.24);g.add(cat);
 // tool chest, tires, floor pump
 {const x=1.3,z=1.62;box(.42,.66,.5,red,x,.4,z);for(let i=0;i<5;i++){box(.012,.1,.45,std({color:'#c9402f',roughness:.35}),x-.212,.15+i*.122,z);box(.012,.014,.26,steel,x-.224,.18+i*.122,z);}for(const a of[-1,1])for(const b of[-1,1])cyl(.035,.03,iron,x+a*.16,.036,z+b*.19,.035,Math.PI/2);}
 for(let i=0;i<4;i++){const t=add(new THREE.TorusGeometry(.32,.026,12,60),std({color:i%2?'#1b1d1f':'#26292b',roughness:.95}),1.25+i*.012,.03+i*.05,-1.72+i*.02,Math.PI/2);t.userData.t=1;}
 {const x=.75,z=-1.36;cyl(.024,.56,c('#eab030'),x,.32,z);box(.24,.02,.12,iron,x,.02,z);cyl(.007,.2,steel,x,.69,z);cyl(.014,.24,iron,x,.79,z,.014,Math.PI/2);cyl(.045,.035,c('#f4f1e6'),x-.03,.1,z,.045,0,Math.PI/2);}
 // string lights
 const bulbs=[];{const P=[];for(let i=0;i<=44;i++){const u=i/44,z=-4.4+u*8.8,s=Math.abs(Math.sin(u*Math.PI*5));P.push(V(1.72,3.04-s*.17,z));}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),160,.005,5),iron,0,0,0);for(let i=1;i<44;i+=2){const m=new THREE.MeshBasicMaterial({color:['#ffd08a','#ff8f6b','#8fd6e0','#ffe9b8'][i%4>>0]});const b=add(new THREE.SphereGeometry(.024,12,10),m,P[i].x,P[i].y-.03,P[i].z);bulbs.push(b);}}
 // hanging lamp, out of frame above the stand
 const L=new THREE.PointLight('#ffdcb0',15,9,1.7);L.position.set(-.7,2.95,0);const L2=new THREE.PointLight('#ffb870',3.6,5,1.7);L2.position.set(1.1,2.5,-2.4);const L3=L2.clone();L3.position.z=2.4;g.add(L,L2,L3,new THREE.HemisphereLight('#8fa6b8','#3a2a1c',.5));
 // hooks
 for(const [z,y] of HOOKS)for(const s of[-.43,.585]){const o=add(new THREE.TorusGeometry(.03,.007,8,20,4.2),iron,WALL,y+.665,z+s,0,Math.PI/2);o.rotation.z=2.6;box(.14,.018,.018,iron,WALL+.1,y+.69,z+s);}
 // repair stand
 const st=new THREE.Group(),sa=(geo,m,p,q)=>{const o=new THREE.Mesh(geo,m);o.position.copy(p);if(q)o.quaternion.setFromUnitVectors(V(0,1,0),q.clone().normalize());st.add(o);return o;},rod=(a,b,r,m)=>{const d=b.clone().sub(a);return sa(new THREE.CylinderGeometry(r,r,d.length(),20),m,a.clone().add(b).multiplyScalar(.5),d);};const px=.36,pz=-.2,cy=.852+LIFT,blue=std({color:'#2766b8',metalness:.3,roughness:.32});
 rod(V(px,.09,pz),V(px,.72,pz),.024,blue);rod(V(px,.6,pz),V(px,cy+.1,pz),.017,steel);for(const a of[.35,2.45,4.55]){const f=V(px+Math.cos(a)*.44,.018,pz+Math.sin(a)*.44);rod(V(px,.27,pz),f,.013,blue);sa(new THREE.SphereGeometry(.024,14,10),iron,f);}sa(new THREE.CylinderGeometry(.036,.036,.06,20),iron,V(px,.28,pz));sa(new THREE.CylinderGeometry(.034,.034,.07,20),iron,V(px,.72,pz));
 sa(new THREE.BoxGeometry(.07,.075,.07),iron,V(px,cy+.06,pz));rod(V(px,cy,pz),V(.05,cy,pz),.015,blue);for(const s of[-1,1])sa(new THREE.BoxGeometry(.075,.07,.017),iron,V(.012,cy,pz+s*.029));const k=rod(V(.12,cy,pz),V(.12,cy-.09,pz-.02),.007,red);sa(new THREE.SphereGeometry(.013,12,10),red,V(.12,cy-.095,pz-.021));g.add(st);
 g.userData={stand:st,L,tick:t=>{bod.scale.y=.66+.022*Math.sin(t*1.7);tl.rotation.y=Math.max(0,Math.sin(t*.5)-.86)*.9;L.intensity=16*(1+.012*Math.sin(t*9)*Math.sin(t*2.3));bulbs.forEach((b,i)=>b.scale.setScalar(1+.12*Math.sin(t*1.3+i*1.9)));}};return g;}
// a strip of masking tape with the bike's name on it
export function tapeLabel(n){const t=cv(512,96,(x,w,h)=>{x.font='600 52px "Barlow Condensed"';const k=Math.min(w-30,x.measureText(n).width+50),a=(w-k)/2;x.fillStyle='#e8dcb4';x.beginPath();x.moveTo(a,10);for(let y=10;y<=86;y+=8)x.lineTo(a+(y/8%2?5:0),y);x.lineTo(a+k,86);for(let y=86;y>=10;y-=8)x.lineTo(a+k-(y/8%2?5:0),y);x.fill();x.fillStyle='#23262a';x.textAlign='center';x.textBaseline='middle';x.fillText(n,w/2,50,w-50);});const m=new THREE.Mesh(new THREE.PlaneGeometry(.75,.14),new THREE.MeshBasicMaterial({map:t,transparent:true,color:'#b9b09a'}));m.rotation.y=-Math.PI/2;return m;}
