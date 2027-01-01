// The Crumpton: a bike that folds in three. Small wheels, one long curved tube with a hinge in it, a tall stem with another, and a rack on rollers.
// t is the kit from bikekit.js. Space is the same: +z forward, y up, -x is the drive side.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const FOLD={wr:.21,REAR:V(0,.21,-.43),FRONT:V(0,.21,.6),HT:V(0,.572,.504),HB:V(0,.487,.53),BAR:V(0,.955,.395),
 main:[V(0,.41,-.02),V(0,.4525,.23),.0205,.0215],seat:[V(0,.41,-.0565),V(0,.585,-.107),.0165,.0165]};
export function folder(t,BB,tape){const {l,p,loft,pl,rl,fin,plate,blobby,cyl,rod,ball,K,mats:{RUB,ALU,BLK,GLO,CARB}}=t,{REAR,FRONT,HT,HB,BAR}=FOLD,A=(P,o,r=0)=>l.push(rl(loft(P,o),r)),steel=[1,.16],u=HT.clone().sub(HB).normalize(),X=V(1,0,0);
 // main tube: dead straight past the lettering, then a long bend up to the head tube
 A([V(0,.4005,-.055),V(0,.411,.007),V(0,.4318,.13),V(0,.4525,.25),V(0,.476,.35),V(0,.512,.44),V(0,.531,.512)],{w:.0205,f:.0215,e:2,n:34,s:22});
 A([HB,HT],{w:.0195,e:2,n:2,s:24});for(const k of[0,1])A([HB.clone().lerp(HT,k).addScaledVector(u,k?-.008:-.002),HB.clone().lerp(HT,k).addScaledVector(u,k?.003:.009)],{w:.0225,e:2,n:1,s:24});
 // seat tube, bottom bracket, and the strut that braces it to the main tube
 A([BB.clone().add(V(0,.01,-.002)),V(0,.585,-.107)],{w:.0165,e:2,n:4,s:22});A([V(0,.325,-.02),V(0,.398,.035)],{w:.0095,e:2,n:2,s:14});
 // main hinge: two thick plates, a clamp and its big lever
 const hy=.4695,hz=.322,h=V(0,.215,.976).normalize();for(const s of[-1,1])A([V(0,hy,hz).addScaledVector(h,s*.004),V(0,hy,hz).addScaledVector(h,s*.0125)],{w:.0275,f:.0285,e:2.6,n:1,s:26});
 p.push(rod(V(.031,hy-.029,hz),V(.031,hy+.029,hz),.0075,'#c9ced1',{seg:16},ALU),fin(K.at(K.box(.017,.03,.034,'#17191c',{b:.004}),-.034,hy-.015,hz),GLO),rod(V(-.036,hy,hz),V(-.063,hy,hz),.0045,'#c9ced1',{seg:12},ALU),pl([V(-.058,hy,hz),V(-.061,hy+.018,hz+.004),V(-.055,hy+.052,hz+.01)],{ref:X,w:.005,f:[[0,.0085],[.6,.0075],[1,.0055]],e:2.6,n:8,s:12},'#17191c',GLO));
 // rear triangle, hung on a pivot behind the cranks so it can swing under
 for(const s of[-1,1]){A([V(s*.03,.262,-.062),V(s*.034,.25,-.16),V(s*.052,.225,-.3),V(s*.056,.212,-.422)],{w:.0088,f:.0105,e:2,n:16,s:14},1);A([V(s*.056,.222,-.43),V(s*.05,.31,-.335),V(s*.033,.405,-.215),V(s*.012,.447,-.158)],{w:.0072,f:.0078,e:2,n:16,s:14},1);
  l.push(rl(plate(blobby([V(0,.02,.004),V(0,.004,-.014),V(0,-.016,-.006),V(0,-.013,.014),V(0,.004,.024)]),.007).translate(s*.057,REAR.y,REAR.z),1));}
 A([V(-.04,.262,-.062),V(.04,.262,-.062)],{w:.0125,e:2,n:1,s:20},1);p.push(cyl(.0085,.0085,.092,'#c9ced1',18,.046,.262,-.062,ALU));A([V(-.034,.392,-.232),V(.034,.392,-.232)],{w:.0065,e:2,n:1,s:12},1);
 // the rubber block that is the whole suspension
 p.push(rod(V(0,.446,-.156),V(0,.474,-.108),.0205,'#c4342a',{seg:26},[0,.5]),rod(V(0,.442,-.163),V(0,.448,-.153),.0225,'#17191c',{seg:26},GLO),rod(V(0,.471,-.113),V(0,.478,-.101),.0225,'#17191c',{seg:26},GLO));
 // fork
 A([V(-.046,.45,.541),V(-.03,.463,.5375),V(0,.468,.5365),V(.03,.463,.5375),V(.046,.45,.541)],{ref:V(0,.95,-.3),w:.0125,f:.0125,e:2.2,n:12,s:14},1);for(const s of[-1,1]){A([V(s*.0465,.456,.539),V(s*.0485,.36,.5665),V(s*.049,.27,.586),V(s*.049,.214,.6)],{w:[[0,.0098],[1,.0062]],f:[[0,.0125],[1,.0072]],e:2,n:14,s:14},1);l.push(rl(plate(blobby([V(0,.014,-.004),V(0,.003,-.012),V(0,-.012,-.005),V(0,-.011,.007),V(0,.004,.012)]),.006).translate(s*.0495,FRONT.y,FRONT.z),1));}
 // axle nuts
 for(const [C,w] of[[REAR,.0605],[FRONT,.0525]])for(const s of[-1,1])p.push(cyl(.0085,.0085,.006,'#c9ced1',6,s*w+(s>0?.006:0),C.y,C.z,ALU),cyl(.0045,.0045,.009,'#8b9399',12,s*w+(s>0?.009:0),C.y,C.z,ALU));
 // rim brakes: two arms, two blocks, a bolt
 for(const [y,z,k,rz] of[[.44,.571,1,.602],[.418,-.262,-1,-.318]]){const wy=k>0?FRONT.y:REAR.y,wz=k>0?FRONT.z:REAR.z,d=V(0,y-wy,z-wz).normalize(),b=V(0,wy,wz).addScaledVector(d,.171);p.push(rod(V(0,y,z-.012*k),V(0,y,z+.02*k),.007,'#c9ced1',{seg:14},ALU));for(const s of[-1,1])p.push(pl([V(-s*.006,y+.012,z+.008*k),V(s*.024,y+.004,z+.01*k),V(s*.031,(y+b.y)/2,(z+b.z)/2+.006*k),V(s*.0185,b.y,b.z)],{w:.0052,f:.0085,e:3,n:12,s:12},'#2b2f33',ALU),fin(K.at(K.box(.008,.011,.044,'#101113',{b:.002}),s*.0175,b.y-.005,b.z),RUB));}
 // fenders that hug the small wheels, each with a stay
 for(const [C,a0,a1] of[[REAR,-1.85,.98],[FRONT,-1.0,.95]]){const P=[];for(let i=0;i<=14;i++){const a=a0+(a1-a0)*i/14;P.push(V(0,C.y+Math.cos(a)*.227,C.z+Math.sin(a)*.227));}p.push(pl(P,{w:.026,f:.0022,b:.0085,e:2.2,n:26,s:14},'#17191c',GLO));for(const s of[-1,1])p.push(rod(V(s*.053,C.y,C.z),V(s*.022,C.y+Math.cos(a0+.35)*.227,C.z+Math.sin(a0+.35)*.227),.0022,'#c9ced1',{seg:6},steel));}
 // rack, with the four little wheels it rolls away on when folded
 {const y=.468,R=(a,b,r=.0042)=>p.push(rod(V(...a),V(...b),r,'#1b1d20',{seg:10},GLO));for(const x of[-.042,-.014,.014,.042])R([x,y,-.29],[x,y,-.585]);for(const z of[-.29,-.44,-.585])R([-.046,y,z],[.046,y,z]);for(const s of[-1,1]){R([s*.044,y,-.55],[s*.056,.222,-.434],.0038);R([s*.042,y,-.29],[s*.03,.404,-.222],.0038);
   for(const [q,z] of[[y-.006,-.598],[y-.02,-.282]]){p.push(cyl(.0195,.0195,.013,'#101113',26,s*.058+.0065,q,z,RUB),cyl(.0125,.0125,.0145,'#d8dcde',20,s*.058+.00725,q,z,[.1,.4]),cyl(.0035,.0035,.026,'#8b9399',10,s*.053+.013,q,z,ALU));}}
  // two straps to hold down a briefcase
  for(const x of[-.028,.028])p.push(pl([V(x,y+.006,-.3),V(x,y+.0075,-.44),V(x,y+.006,-.575)],{ref:X,w:.006,f:.0014,n:8,s:8},'#c4342a',RUB));}
 // pump, clipped along the left stay
 p.push(rod(V(.069,.246,-.392),V(.05,.386,-.24),.0098,'#17191c',{seg:18},GLO),rod(V(.0702,.237,-.402),V(.069,.246,-.392),.0112,'#c9ced1',{seg:18},ALU),rod(V(.05,.386,-.24),V(.0478,.402,-.2225),.0118,'#2b2f33',{seg:18},RUB));
 // red light and a reflector
 p.push(fin(K.at(K.box(.034,.024,.012,'#c4142a',{b:.003}),0,.432,-.598),[.1,.15]),fin(K.at(K.box(.03,.02,.01,'#e9eef0',{b:.003}),0,.476,.566),[.2,.1]));
 // seat post, all of it, with its quick lever
 p.push(rod(V(0,.57,-.103),V(0,.872,-.1895),.0148,'#dfe4e6',{seg:26},[1,.12]));p.push(rod(V(0,.572,-.1032),V(0,.59,-.1084),.0195,'#1b1d20',{seg:24},ALU),pl([V(-.02,.58,-.114),V(-.04,.578,-.118),V(-.06,.57,-.09)],{ref:V(0,1,0),w:.0055,f:.004,n:8,s:10},'#c9ced1',ALU));
 // stem: a tall one, with its own hinge just above the headset
 const at=k=>HT.clone().addScaledVector(u,k),S=BAR.clone().sub(at(.055)),su=S.clone().normalize();p.push(rod(at(.002),at(.015),.0212,'#202327',{seg:24},ALU));A([at(.015),at(.05)],{w:.0185,e:2.4,n:1,s:22},1);A([at(.058),at(.058).addScaledVector(su,.05),BAR.clone().addScaledVector(su,-.008)],{w:[[0,.0185],[.3,.0155],[1,.0145]],f:[[0,.0185],[.3,.0155],[1,.0145]],e:2.1,n:8,s:22},1);for(const k of[.044,.056])A([at(k),at(k+.0085)],{w:.0255,f:.0265,e:2.6,n:1,s:24},1);
 p.push(fin(K.at(K.box(.016,.027,.03,'#17191c',{b:.004}),.032,at(.054).y-.0135,at(.054).z),GLO),pl([V(.044,at(.054).y,at(.054).z),V(.054,at(.054).y+.012,at(.054).z),V(.052,at(.054).y+.045,at(.054).z-.01)],{ref:X,w:.0045,f:.007,e:2.6,n:8,s:12},'#17191c',GLO));
 // bar: an M, clamped at its lowest point
 const b=(x,y,z)=>BAR.clone().add(V(x,y,z)),M=[b(-.262,.066,-.028),b(-.17,.066,-.012),b(-.122,.06,0),b(-.085,.018,.008),b(-.055,0,.006),b(0,-.001,.004),b(.055,0,.006),b(.085,.018,.008),b(.122,.06,0),b(.17,.066,-.012),b(.262,.066,-.028)];p.push(pl(M,{ref:V(0,0,1),w:.0112,f:.0112,e:2,n:54,s:14},'#dfe4e6',[1,.14]),pl([b(-.024,0,.004),b(.024,0,.004)],{ref:V(0,1,0),w:.0205,f:.0185,e:3,n:1,s:20},'#1c1f22',CARB));
 for(const s of[-1,1]){const g0=b(s*.165,.066,-.0115),g1=b(s*.266,.066,-.029);p.push(pl([g0,g1],{ref:V(0,1,0),w:.0162,f:.0162,n:1,s:18},tape,RUB),rod(g1,g1.clone().add(V(s*.004,0,-.0007)),.0175,'#17191c',{seg:18},GLO),pl([b(s*.142,.062,.004),b(s*.155,.052,.034),b(s*.235,.052,.026)],{ref:V(0,1,0),w:.0045,f:.0075,e:2.6,n:12,s:10},'#c9ced1',ALU),fin(K.at(K.box(.022,.02,.026,'#1c1f22',{b:.004}),s*.143,BAR.y+.05,BAR.z+.004),BLK));
  p.push(pl([b(s*.132,.056,.02),b(s*.075,.055,.085),V(s*.03,.8,.5),V(s*.026,.62,.555),V(s*.022,s<0?.5:.46,s<0?.42:.575)],{w:.0024,f:.0024,e:2,n:26,s:7},'#101113',RUB));}
 // a bell, because of course
 p.push(ball(.015,'#d8dcde',b(-.11,.075,.004),steel,[1,.7,1]));}
