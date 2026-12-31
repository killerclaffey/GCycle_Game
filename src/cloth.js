// A sheet over a bike. Simulated once at load so it drapes over the real shape, and again live when it gets pulled off.
import * as THREE from 'three';
const NX=54,NZ=68,W=1.86,L=2.42,H=1/60;
// The bike as the sheet feels it: solid slabs, each a height along the bike and a half width.
const cl=g=>g>6?6:g<-6?-6:g;
const arc=(z,c,r,y)=>Math.abs(z-c)<r?y+Math.sqrt(r*r-(z-c)**2):-1,bump=(z,a,b,y,r=.03)=>z<a||z>b?-1:y-r*Math.max(0,1-Math.min(z-a,b-z)/r)**2;
const SHAPE={drop:[[z=>Math.max(arc(z,-.43,.35,.34),arc(z,.6,.35,.34),z>-.2&&z<.45?.8+(z+.2)*.09:-1),.04],[z=>bump(z,-.36,-.02,.99),.075],[z=>bump(z,.4,.66,.975),.225]],
 flat:[[z=>Math.max(arc(z,-.44,.37,.34),arc(z,.69,.37,.35),z>-.2&&z<.42?.72+(z+.2)*.3:-1),.05],[z=>bump(z,-.36,-.02,.99),.075],[z=>bump(z,.34,.5,1.04),.4]]};
export class Cloth{
 constructor(kind){this.S=SHAPE[kind];this.dp=kind==='flat'?.17:.1;const n=this.n=NX*NZ;this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);this.fix=new Uint8Array(n);const C=[];const id=(i,j)=>j*NX+i,dx=W/(NX-1),dz=L/(NZ-1),D=Math.hypot(dx,dz);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=id(i,j)*3;this.p[k]=(i/(NX-1)-.5)*W;this.p[k+1]=1.12+.012*Math.sin(i*.9+j*.35)*Math.cos(j*.6);this.p[k+2]=(j/(NZ-1)-.5)*L+.09;
   if(i<NX-1)C.push(id(i,j),id(i+1,j),dx,1);if(j<NZ-1)C.push(id(i,j),id(i,j+1),dz,1);if(i<NX-1&&j<NZ-1){C.push(id(i,j),id(i+1,j+1),D,.35);C.push(id(i+1,j),id(i,j+1),D,.35);}if(i<NX-2)C.push(id(i,j),id(i+2,j),dx*2,.12);if(j<NZ-2)C.push(id(i,j),id(i,j+2),dz*2,.12);}
  this.C=new Float32Array(C);this.q.set(this.p);}
 step(it=10,damp=.985,wind=0){const p=this.p,q=this.q,C=this.C,g=-9.8*H*H;for(let k=0;k<p.length;k+=3){if(this.fix[k/3])continue;for(let a=0;a<3;a++){const v=Math.max(-.09,Math.min(.09,(p[k+a]-q[k+a])*damp));q[k+a]=p[k+a];p[k+a]+=v+(a===1?g:0);}}
  for(let s=0;s<it;s++){for(let c=0;c<C.length;c+=4){const a=C[c]*3,b=C[c+1]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,fa=this.fix[C[c]],fb=this.fix[C[c+1]];if(fa&&fb)continue;const m=(d-C[c+2])/d*C[c+3]*(fa||fb?1:.5);if(!fa){p[a]+=x*m;p[a+1]+=y*m;p[a+2]+=z*m;}if(!fb){p[b]-=x*m;p[b+1]-=y*m;p[b+2]-=z*m;}}this.hit();}}
 hit(){const p=this.p,q=this.q;for(let k=0;k<p.length;k+=3){if(this.fix[k/3])continue;let x=p[k],y=p[k+1],z=p[k+2],t=0;for(const [top,w] of this.S){const ax=Math.abs(x);if(ax>=w)continue;const h=top(z);if(h<0||y>=h)continue;const D=h-y;if(w>.2&&D>this.dp)continue;if(D<.1&&(ax<w*.72||D<w-ax)){const e=.006,g=cl((top(z+e)-top(z-e))/(2*e)),n=1/(1+g*g);y+=D*n;z-=D*n*g;t=.6;}else{x=(x<0?-1:1)*w;t=.3;}}
   if(y<.008){y=.008;t=this.mu??.8;const ax=Math.abs(x);if(this.mu<.1&&ax<.3)x+=(x<0?-1:1)*.004;}if(t){q[k]+=(x-q[k])*t;q[k+2]+=(z-q[k+2])*t;}p[k]=x;p[k+1]=y;p[k+2]=z;}}
 settle(){this.mu=.8;for(let i=0;i<230;i++)this.step(i<60?8:12,i<150?.985:.94);this.q.set(this.p);this.mu=.8;return this;}
 // the top edge gets grabbed near the saddle and hauled up, back and out of the light
 grab(){this.G=[];this.t=0;for(let k=0;k<this.n;k++){const x=this.p[k*3],y=this.p[k*3+1],z=this.p[k*3+2];if(y>.9&&Math.abs(x)<.16&&z<.02&&z>-.42){this.fix[k]=1;this.G.push([k,x,y,z]);}}}
 pull(){this.t+=H;const u=Math.min(1,this.t/.85),e=u*u*(3-2*u);for(const [k,x,y,z] of this.G){this.p[k*3]=x*(1-.6*e)+1.5*e*e;this.p[k*3+1]=y+1.25*Math.sin(Math.min(1,u*1.15)*Math.PI*.5);this.p[k*3+2]=z-3.6*e*e;}this.step(9,.99);}
 geo(){const g=new THREE.BufferGeometry(),uv=[],ix=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)uv.push(i/(NX-1),j/(NZ-1));for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i;ix.push(a,a+NX,a+1,a+1,a+NX,a+NX+1);}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
 write(g){g.attributes.position.array.set(this.p);g.attributes.position.needsUpdate=true;g.computeVertexNormals();}
}
