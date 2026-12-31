// Real junctions: the roads widen into each other with rounded corners, and the paint follows. Everything is merged into a
// handful of meshes, so 80 crossings cost less than the old round patches did.
import * as THREE from 'three';import * as M from './map.js';import * as K from './kit.js';import {clamp,lerp} from './util.js';
const HW=4,RAD=8,SOFT={gravel:'gravel',trail:'gravel',champagne:'champagne',hardpack:'hardpack',seasonal:'seasonal'};
export function legsAt(){const o={};for(const e of M.EDGES)for(const [n,d] of[[e.a,1],[e.b,-1]])(o[n]=o[n]||[]).push({e,d});return o;}
const pt=(l,s,o,q={})=>{const e=l.e,u=clamp(l.d>0?s:e.len-s,0,e.len);M.edgePoint(e,u,q);const [x,z]=M.edgeDir(e,u),dx=x*l.d,dz=z*l.d;return[q.x-dz*o,q.y,q.z+dx*o,dx,dz];};
const meet=(a,b)=>{const c=a[3]*b[4]-a[4]*b[3];if(Math.abs(c)<.12)return null;const t=((b[0]-a[0])*b[4]-(b[2]-a[2])*b[3])/c;return[a[0]+a[3]*t,a[2]+a[4]*t];};
class Sheet{constructor(){this.p=[];this.u=[];this.c=[];this.i=[];}
 v(x,y,z,u,v,c){this.p.push(x,y,z);this.u.push(u,v);this.c.push(...c);return this.p.length/3-1;}
 strip(A,B,c,y=0){let q=null;for(let i=0;i<A.length;i++){const a=this.v(A[i][0],A[i][1]+y,A[i][2],A[i][0]/8,A[i][2]/12,c),own=Array.isArray(B[i][4]),b=this.v(B[i][0],B[i][1]+(own?0:y),B[i][2],B[i][0]/8,B[i][2]/12,own?B[i][4]:c);if(q){const P=this.p,g=(i,k)=>P[i*3+k],up=(g(q[1],2)-g(q[0],2))*(g(a,0)-g(q[0],0))-(g(q[1],0)-g(q[0],0))*(g(a,2)-g(q[0],2));up>0?this.i.push(q[0],q[1],a,q[1],b,a):this.i.push(q[0],a,q[1],q[1],a,b);}q=[a,b];}}
 mesh(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));const n=new Float32Array(this.p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const o=new THREE.Mesh(g,m);o.receiveShadow=true;return o;}}
export function buildJunctions(w,{tarmac,mats,tintAt,ground,city}){
 const tar=new Sheet(),dirt={},verge=new Sheet(),paint=new Sheet(),signs=[],faces=[],L=legsAt(),W=[.93,.91,.86],Y=[.92,.6,.13];w.junc={};
 for(const k in L){const N=M.NODES[k],l=L[k],y0=w.nodeY[k];for(const q of l){q.hw=HW*(q.e.surf==='trail'?.8:1);q.lim=Math.min(32,q.e.len*.42);const v=pt(q,Math.min(16,q.lim),0);q.a=Math.atan2(v[2]-N[1],v[0]-N[0]);q.soft=!!SOFT[q.e.surf];}
  l.sort((a,b)=>a.a-b.a);const n=l.length,soft=l.every(q=>q.soft),brick=l.every(q=>q.e.surf==='brick'),mk=brick?'brick':soft?['champagne','gravel','hardpack','seasonal'].find(m=>l.some(q=>SOFT[q.e.surf]===m)):'',S=mk?dirt[mk]||(dirt[mk]=new Sheet()):tar,tc=tintAt(N[0],N[1]).map(v=>v*(soft?1:1)),inCity=l.some(q=>q.e.city)||city(N[0],N[1]);
  for(const q of l)q.D=n===1?9:HW+3;
  for(let i=0;i<n&&n>1;i++){const a=l[i],b=l[(i+1)%n];let th=b.a-a.a;if(th<=0)th+=Math.PI*2;if(th<Math.PI){const D=Math.max(a.hw,b.hw)/Math.tan(th/2)+RAD;a.D=Math.max(a.D,Math.min(D,a.lim));b.D=Math.max(b.D,Math.min(D,b.lim));}}
  w.junc[k]=l.map(q=>({id:q.e.id,d:q.d,D:q.D}));
  // outline, one corner at a time: along the right-hand edge of a road, round to the left-hand edge of the next
  const ring=[];const cor=[];
  if(n===1){const q=l[0],a=[];const R=8.5;for(let i=0;i<=26;i++){const t=q.a+.5+(Math.PI*2-1)*i/26;a.push([N[0]+Math.cos(t)*R,y0,N[1]+Math.sin(t)*R]);}const p1=pt(q,q.D,q.hw),p0=pt(q,q.D,-q.hw);ring.push(p0,p1,...a);cor.push([p1,...a,p0]);}
  else for(let i=0;i<n;i++){const a=l[i],b=l[(i+1)%n],A=pt(a,a.D,a.hw),B=pt(b,b.D,-b.hw);let C=meet(A,B);const mid=[(A[0]+B[0])/2,(A[2]+B[2])/2],far=Math.hypot(A[0]-B[0],A[2]-B[2]);if(!C||Math.hypot(C[0]-mid[0],C[1]-mid[1])>far*1.2)C=mid;const c=[A];for(let j=1;j<12;j++){const t=j/12,u=1-t;c.push([A[0]*u*u+2*C[0]*u*t+B[0]*t*t,lerp(lerp(A[1],B[1],t),y0,4*t*u*.6),A[2]*u*u+2*C[1]*u*t+B[2]*t*t]);}c.push(B);cor.push(c);ring.push(pt(a,a.D,-a.hw),...c.slice(0,-1));}
  const c0=S.v(N[0],y0,N[1],N[0]/8,N[1]/12,tc),r=ring.map(q=>S.v(q[0],q[1],q[2],q[0]/8,q[2]/12,tc));for(let i=0;i<r.length;i++)S.i.push(c0,r[(i+1)%r.length],r[i]);
  // soft shoulder and the white edge line both follow the corner
  const off=(c,d)=>c.map((q,i)=>{const p=c[Math.max(0,i-1)],m=c[Math.min(c.length-1,i+1)],x=m[0]-p[0],z=m[2]-p[2],s=Math.hypot(x,z)||1;return[q[0]-z/s*d,q[1],q[2]+x/s*d];});
  for(const c of cor){const sg=(()=>{const o=off(c,1),m=c.length>>1;return Math.hypot(o[m][0]-N[0],o[m][2]-N[1])>Math.hypot(c[m][0]-N[0],c[m][2]-N[1])?1:-1;})();
   if(!inCity)verge.strip(c.map(q=>[q[0],q[1]-.012,q[2]]),off(c,2*sg).map((q,i)=>{const far=off(c,4.6*sg)[i];return[q[0],q[1]-.3,q[2],0,ground(far[0],far[2])];}),[.62,.55,.42]);
   if(!mk)paint.strip(off(c,-.36*sg),off(c,-.5*sg),W,.012);}
  if(mk||n===1)continue;
  // which two roads carry straight on; the others give way
  let thru=null,bd=n===2?9:.62;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let d=Math.abs(l[i].a-l[j].a);d=Math.abs(Math.PI-d);if(l[i].soft!==l[j].soft&&n>2)d+=.5;if(d<bd){bd=d;thru=[i,j];}}
  if(thru&&n<4){const a=pt(l[thru[0]],l[thru[0]].D,0),b=pt(l[thru[1]],l[thru[1]].D,0),C=meet(a,b)||[(a[0]+b[0])/2,(a[2]+b[2])/2],len=Math.hypot(a[0]-b[0],a[2]-b[2]),ds=Math.max(1,Math.round(len/6)),cv=t=>{const u=1-t;return[a[0]*u*u+2*C[0]*u*t+b[0]*t*t,lerp(lerp(a[1],b[1],t),y0,2.4*t*u),a[2]*u*u+2*C[1]*u*t+b[2]*t*t];};for(let q=0;q<ds;q++){const g=[];for(let j=0;j<=4;j++)g.push(cv((q+.22+.56*j/4)/ds));paint.strip(off(g,-.08),off(g,.08),Y,.012);}}
  l.forEach((q,i)=>{if(q.soft||n<3)return;const cross=inCity&&q.D+3.4<q.e.len*.45;
   if(cross)for(let o=-3.3;o<3.5;o+=1.1){const s0=q.D-.6,s1=q.D+2.2;paint.strip([pt(q,s0,o-.28),pt(q,s0,o+.28)],[pt(q,s1,o-.28),pt(q,s1,o+.28)],W,.03);}
   if(n>3||!thru?.includes(i)){const s=q.D+(cross?3:.4);paint.strip([pt(q,s,-3.5),pt(q,s,-.2)],[pt(q,s+.5,-3.5),pt(q,s+.5,-.2)],W,.03);
    if(!inCity){const p=pt(q,q.D+1.2,-5.3),ry=Math.atan2(p[3],p[4]);signs.push(K.rod([p[0],p[1]-.6,p[2]],[p[0],p[1]+2.5,p[2]],.05,'#8c979b',{seg:6}));const g=new THREE.CylinderGeometry(.44,.44,.05,8);g.rotateY(Math.PI/8);g.rotateX(Math.PI/2);signs.push(K.at(K.paint(g,'#c8261d'),p[0],p[1]+2.45,p[2],0,ry));const f=new THREE.CircleGeometry(.43,8,Math.PI/8);faces.push(f.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(p[0]+p[3]*.04,p[1]+2.45,p[2]+p[4]*.04)));}}});
 }
 const root=w.root,add=(s,m)=>{if(s.i.length)root.add(s.mesh(m));};add(verge,new THREE.MeshStandardMaterial({color:'#e6e6e6',vertexColors:true,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 const t2=tarmac.clone();t2.side=THREE.DoubleSide;t2.polygonOffsetFactor=t2.polygonOffsetUnits=-4;const gs=Object.keys(dirt).map(k=>{const g=mats[k].clone();g.polygonOffsetFactor=g.polygonOffsetUnits=-4;add(dirt[k],g);return g;}),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});add(tar,t2);add(paint,pm);
 if(signs.length){w.stat(K.merge(signs));const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#c8261d';x.fillRect(0,0,128,128);x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;x.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);}x.closePath();x.stroke();x.fillStyle='#fff';x.font='700 46px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('STOP',64,68);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;root.add(new THREE.Mesh(K.merge(faces),new THREE.MeshStandardMaterial({map:t,roughness:.5})));}
 return[t2,...gs,pm];}
