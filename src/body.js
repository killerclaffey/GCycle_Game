// The rider's body: one smooth skinned mesh, so hips, knees, shoulders and elbows bend without seams.
// Built around the joints of an ordinary riding position, then moved by a flat set of bones.
import * as THREE from 'three';import * as K from './kit.js';import {mat} from './env.js';import {clamp,lerp} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),X_=V(1,0,0),DN=V(0,-1,0);
export const SP=[.215,.265],ARM=[.285,.255],LEG=[.4,.4],SHX=.168;
export const BONES=['pel','che','hed','thL','shL','ftL','uaL','faL','haL','thR','shR','ftR','uaR','faR','haR'];
const ID=Object.fromEntries(BONES.map((b,i)=>[b,i]));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
// smooth curve through [t,value] pairs
const curve=(k,t)=>{if(typeof k==='number')return k;const n=k.length;if(t<=k[0][0])return k[0][1];if(t>=k[n-1][0])return k[n-1][1];let i=0;while(t>k[i+1][0])i++;const s=j=>j<=0||j>=n-1?0:(k[j+1][1]-k[j-1][1])/(k[j+1][0]-k[j-1][0]),h=k[i+1][0]-k[i][0],u=(t-k[i][0])/h,a=u*u,b=a*u;return(2*b-3*a+1)*k[i][1]+(b-2*a+u)*h*s(i)+(3*a-2*b)*k[i+1][1]+(b-a)*h*s(i+1);};
// two-bone reach: where the knee or elbow goes
const t1=V(0,0,0),t2=V(0,0,0);
export function ik(a,b,l1,l2,pole,out){t1.copy(b).sub(a);let d=Math.min(t1.length(),l1+l2-.002);t1.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));t2.copy(pole).addScaledVector(t1,-pole.dot(t1)).normalize();return out.copy(a).addScaledVector(t1,x).addScaledVector(t2,h);}
const PATF={hoop:(x,y)=>y>.25&&y<.345,sash:(x,y)=>Math.abs(y-.24+x*1.1)<.05,peaks:(x,y)=>y<.14+.1*Math.abs(((x*9+10)%1)-.5)*2,chev:(x,y)=>{const v=y-.3+Math.abs(x)*.9;return Math.abs(v)<.035||Math.abs(v+.1)<.022;},dots:(x,y,z)=>{const a=Math.atan2(x,z)*3.2+(Math.floor(y*13)%2)*.5;return Math.hypot((((a%1)+1)%1-.5)*1.1,((y*13)%1)-.5)<.33;},split:x=>x>0,band:(x,y)=>(y>.17&&y<.235)||(y>.4&&y<.44),check:(x,y,z)=>y>.2&&y<.4&&((Math.floor(y*20)+Math.floor(Math.atan2(x,z)*4+20))%2===0),cross:(x,y,z)=>{const a=Math.abs(x),v=y-.27;return Math.abs(v)<.15&&a<.026+Math.max(0,Math.abs(v)-.1)*.5||a<.095&&Math.abs(v-.03)<.024+Math.max(0,a-.07)*.5;},cow:(x,y,z)=>Math.sin(x*31+y*17+1)+Math.sin(y*37-z*29)+Math.sin((x+z)*23)>1.05};
const HEM=.045,TOP=.5; // where the jersey starts and ends, measured up the spine from the hips
const TOR={w:[[-.135,.004],[-.13,.034],[-.116,.07],[-.085,.115],[-.03,.158],[.04,.16],[.13,.139],[.2,.142],[.29,.164],[.38,.182],[.435,.178],[.47,.142],[.497,.088],[.52,.06],[.56,.0525],[.64,.05]],f:[[-.135,.004],[-.13,.026],[-.112,.052],[-.06,.082],[0,.094],[.1,.098],[.2,.102],[.3,.11],[.38,.104],[.45,.078],[.5,.058],[.53,.052],[.64,.05]],b:[[-.135,.004],[-.13,.034],[-.112,.074],[-.07,.108],[-.01,.124],[.06,.108],[.15,.086],[.25,.09],[.35,.1],[.42,.092],[.47,.076],[.51,.058],[.55,.05],[.64,.05]],e:[[-.1,2],[.15,2.25],[.38,2.35],[.47,2.1],[.53,2]]};
// jersey drawn as a picture, worked out per pixel from where that pixel sits on the body
const TX=new Map();
function jersey(L){const k=[L.jersey,L.accent,L.pattern].join();if(TX.has(k))return TX.get(k);const W=768,H=400,JH=384,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data,rgb=h=>{const q=parseInt(h.slice(1),16);return[q>>16,q>>8&255,q&255];},A=rgb(L.jersey),B=rgb(L.accent),P=PATF[L.pattern];
 for(let j=0;j<H;j++){const t=j/(JH-1),s=HEM+(TOP-HEM)*t,w=curve(TOR.w,s),f=curve(TOR.f,s),b=curve(TOR.b,s),y=.03+t*.47;for(let i=0;i<W;i++){const o=(j*W+i)*4;if(j>=JH){d[o]=d[o+1]=d[o+2]=d[o+3]=255;continue;}const a=i/W*6.28319,X=Math.cos(a)*w,sn=Math.sin(a),Z=sn>0?sn*f:sn*b;let q=P?.(X,y,Z)?B:A,m=1;
  if(t>.955||t<.022)q=B;const back=sn<0,ax=Math.abs(X);if(!back&&Math.abs(X)<.0035)m=.72;else if(!back&&Math.abs(X)<.006)m=1.06; // zip
  if(back&&t<.36){if(Math.abs(t-.355)<.007&&ax<.115)m=.7;if((Math.abs(ax-.038)<.0022||Math.abs(ax-.115)<.0022)&&t>.03)m=.74;} // three pockets
  if(Math.abs(sn)<.035&&t<.8)m*=.86;d[o]=q[0]*m;d[o+1]=q[1]*m;d[o+2]=q[2]*m;d[o+3]=255;}}
 x.putImageData(im,0,0);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;T.wrapS=THREE.RepeatWrapping;T.flipY=false;
 const m=mat({map:T,roughness:1}),g=m.onBeforeCompile;m.onBeforeCompile=s=>{g(s);s.vertexShader='attribute float ro;varying float vRo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRo=ro;');s.fragmentShader='varying float vRo;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(dot(vViewPosition,vViewPosition)<.1)discard;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRo;');};m.customProgramCacheKey=()=>'body';TX.set(k,m);return m;}
export const bodyMat=jersey;
const WHITE=[.5,(392)/400];
// places every joint. p: hip point, pelvis and chest angles, hands, feet, how far the elbows point out. Everything in bike space
export function joints(p,J={}){const c=(k)=>J[k]??=V(0,0,0);const dir=(a,s,o,f)=>o.copy(f).add(V(0,Math.cos(a)*s,Math.sin(a)*s));
 const H=c('H').copy(p.hip),M=dir(p.tp,SP[0],c('M'),H),N=dir(p.tc,SP[1],c('N'),M);J.tp=p.tp;J.tc=p.tc;c('hd').copy(N).add(V(0,p.hy??.118,p.hz??.05));J.hr=p.hr??.1;J.hyaw=p.hyaw||0;J.roll=p.roll||0;
 if(J.roll){const s=Math.sin(J.roll),k=Math.cos(J.roll);for(const v of[H,M,N,J.hd])v.set(v.x*k-v.y*s*.55,v.y+(v.x*s),v.z);}
 for(const s of[1,-1]){const n=s>0?'L':'R',sh=c('S'+n).set(s*SHX,Math.cos(p.tc)*.2+Math.sin(p.tc)*.012+(p.shy||0),Math.sin(p.tc)*.2-Math.cos(p.tc)*.012).add(M),h=c('W'+n).set(s*p.hand[0],p.hand[1],p.hand[2]);ik(sh,h,ARM[0],ARM[1],t3.set(s*p.el,-1,-.3),c('E'+n));
  const an=c('A'+n).copy(s>0?p.footL:p.footR),hj=c('T'+n).set(s*.088,-.005,0).add(H);ik(hj,an,LEG[0],LEG[1],t3.set(s*(p.kn??.05),.35,1),c('K'+n));}return J;}
const t3=V(0,0,0);
const q0=new THREE.Quaternion(),e0=new THREE.Euler();
export function setBones(B,J,p){const rx=(b,a,at,yaw=0)=>{b.position.copy(at);b.quaternion.setFromEuler(e0.set(a,yaw,J.roll,'YXZ'));},aim=(b,a,c)=>{b.position.copy(a);b.quaternion.setFromUnitVectors(DN,t1.copy(c).sub(a).normalize());};
 rx(B.pel,J.tp,J.H);rx(B.che,J.tc,J.M);rx(B.hed,J.hr,J.hd,J.hyaw);for(const n of['L','R']){const s=n==='L'?1:-1;aim(B['th'+n],J['T'+n],J['K'+n]);aim(B['sh'+n],J['K'+n],J['A'+n]);aim(B['ua'+n],J['S'+n],J['E'+n]);aim(B['fa'+n],J['E'+n],J['W'+n]);
  B['ft'+n].position.copy(J['A'+n]);B['ft'+n].quaternion.setFromEuler(e0.set(n==='L'?p.tipL:p.tipR,0,0));B['ha'+n].position.copy(J['W'+n]);B['ha'+n].quaternion.setFromEuler(e0.set(p.hp??.12,s*(p.hyw??-.1),s*(p.hroll??-.25),'YXZ'));}}
const BIND=()=>{const f=V(.1,.4,.06);return{hip:V(0,.97,-.235),tp:.7,tc:1.05,hand:[.207,.957,.575],el:.7,footL:f.clone(),footR:f.clone().setX(-.1),tipL:.2,tipR:.2};};
// mesh writer: rings with position, color, roughness, picture coordinates and bone weights
function maker(){const P=[],N=[],C=[],R=[],U=[],SI=[],SW=[],I=[];const vert=(v,c,ro,uv,w)=>{P.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);R.push(ro);U.push(uv[0],uv[1]);const k=Object.entries(w);let t=0;for(const e of k)t+=e[1];for(let i=0;i<4;i++){SI.push(k[i]?ID[k[i][0]]:0);SW.push(k[i]?k[i][1]/t:0);}return P.length/3-1;};
 return{P,I,vert,
  // sections along a path. at(t) gives {c,w,f,b,e,col,ro,wt,uv}
  tube(n,s,at,ref=X_,caps=3){let last=null;const q=[];for(let i=0;i<=n;i++)q.push(at(i/n));for(let i=0;i<=n;i++){const a=q[i],T=q[Math.min(n,i+1)].c.clone().sub(q[Math.max(0,i-1)].c).normalize(),X=(a.ref||ref).clone().addScaledVector(T,-(a.ref||ref).dot(T)).normalize(),Z=X.clone().cross(T);const ring=[];for(const col of a.cols||[a.col]){const st=P.length/3;for(let j=0;j<=s;j++){const th=j/s*6.28319,cs=Math.cos(th),sn=Math.sin(th),e=2/(a.e||2);let x=Math.sign(cs)*Math.abs(cs)**e*a.w,z=Math.sign(sn)*Math.abs(sn)**e*(sn>0?a.f:a.b??a.f);if(a.d){const k=a.d(th);x*=k;z*=k;}vert(V(a.c.x+X.x*x+Z.x*z,a.c.y+X.y*x+Z.y*z,a.c.z+X.z*x+Z.z*z),K.C(col),a.ro||.6,a.uv?[j/s,a.uv]:WHITE,a.wt);}ring.push(st);}
    if(last!==null)for(let j=0;j<s;j++){const A=last+j,B=ring[0]+j;I.push(A,B,A+1,B,B+1,A+1);}last=ring[ring.length-1];if((i===0&&caps&1)||(i===n&&caps&2)){const o=vert(a.c,K.C(a.cols?a.cols[0]:a.col),a.ro||.6,WHITE,a.wt);for(let j=0;j<s;j++)i?I.push(o,last+j+1,last+j):I.push(o,last+j,last+j+1);}}},
  // a finished colored piece carried by one bone, given in that bone's own space
  rigid(g,m,w,ro=.5){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=g.attributes.color,v=V(0,0,0),st=P.length/3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);vert(v,{r:c.getX(i),g:c.getY(i),b:c.getZ(i)},ro,WHITE,w);I.push(st+i);}},
  done(){const g=new THREE.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));f('position',P,3);f('color',C,3);f('ro',R,1);f('uv',U,2);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));f('skinWeight',SW,4);g.setIndex(I);g.computeVertexNormals();
   // rings meet themselves and color changes repeat a ring: share the normals so neither shows
   const N=g.attributes.normal,m=new Map();for(let i=0;i<P.length;i+=3){const k=(P[i]*4e3|0)+','+(P[i+1]*4e3|0)+','+(P[i+2]*4e3|0);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i/3);}for(const a of m.values())if(a.length>1){let x=0,y=0,z=0;for(const i of a){x+=N.getX(i);y+=N.getY(i);z+=N.getZ(i);}const l=Math.hypot(x,y,z)||1;for(const i of a)N.setXYZ(i,x/l,y/l,z/l);}return g;}};}
const BW={slim:.9,mid:1,strong:1.13},DK='#1b2226';
// L: the look, lo: a lighter model for the distance
export function bodyGeo(L,lo=0){const p=BIND(),J=joints(p),M=maker(),bw=BW[L.build]||1,D=lo?.45:1,n=x=>Math.max(3,Math.round(x*D)),B=Object.fromEntries(BONES.map(b=>[b,new THREE.Object3D()]));setBones(B,J,p);for(const b in B)B[b].updateMatrix();
 const up=(v,k)=>K.C(v).lerp(K.C(k<0?'#000':'#fff'),Math.abs(k)).getStyle();
 // torso and neck, following a softly curved spine
 const S0=-.135,S1=.635,dp=V(0,Math.cos(p.tp),Math.sin(p.tp)),dc=V(0,Math.cos(p.tc),Math.sin(p.tc)),pt=[J.H.clone().addScaledVector(dp,S0),J.H.clone().addScaledVector(dp,-.02),J.H.clone().addScaledVector(dp,.1),J.M.clone().addScaledVector(dc,.012),J.M.clone().addScaledVector(dc,.13),J.N.clone().addScaledVector(dc,-.02),J.N.clone().add(V(0,.05,.028)),J.hd.clone().add(V(0,-.005,-.012))],ps=[S0,-.02,.1,.225,.345,.46,.545,S1];
 const cs=['x','y','z'].map(a=>pt.map((q,i)=>[ps[i],q[a]])),NT=n(48);const marks=[HEM,TOP];
 M.tube(NT,n(34),t=>{let s=t<.15?lerp(S0,-.07,Math.pow(t/.15,1.8)):lerp(-.07,S1,(t-.15)/.85);const st=(S1+.07)/(NT*.85);let cols=null;for(const m of marks)if(Math.abs(s-m)<=st/2+1e-6)s=m,cols=m===HEM?[L.shorts,'#fff']:['#fff',L.skin];const jer=s>=HEM&&s<=TOP,w=smooth(.06,.34,s),h=smooth(.5,.61,s);
  return{c:V(0,curve(cs[1],s),curve(cs[2],s)),w:curve(TOR.w,s)*(s<.5?bw:1),f:curve(TOR.f,s)*(s<.5?lerp(1,bw,.8):1),b:curve(TOR.b,s)*(s<.5?lerp(1,bw,.6):1),e:curve(TOR.e,s),cols,col:jer?'#fff':s<HEM?L.shorts:L.skin,ro:s<HEM?.52:jer?.66:.58,uv:jer?(383*(s-HEM)/(TOP-HEM)+.5)/400:0,wt:h?{che:1-h,hed:h}:{pel:1-w,che:w},
   d:s>-.09&&s<.02?th=>{const a=Math.sin(th);return 1-.09*Math.exp(-((Math.cos(th)/.22)**2))*(a<0?1:0);}:s>.05&&s<.3&&!lo?th=>1+.011*Math.sin(s*90+Math.sin(th*2)*2.2)*Math.sin(th*3+s*20):null};},X_,1);
 for(const m of[['L',1],['R',-1]]){const[k,s]=m;
  // leg: hip to ankle in one piece, with a real thigh, kneecap and calf
  {const T=J['T'+k],Kn=J['K'+k],A=J['A'+k],u=Kn.clone().sub(T).normalize(),v=A.clone().sub(Kn).normalize(),bis=u.clone().sub(v).normalize(),P=[T.clone().addScaledVector(u,-.07),T.clone().addScaledVector(u,.12),T.clone().addScaledVector(u,.32),Kn.clone().addScaledVector(bis,-.004),Kn.clone().addScaledVector(v,.08),Kn.clone().addScaledVector(v,.24),A.clone().addScaledVector(v,.012)],q=[-.07,.12,.32,.4,.48,.64,.812],cc=['x','y','z'].map(a=>P.map((z,i)=>[q[i],z[a]]));
   const W=[[-.07,.02],[-.03,.062],[0,.078],[.05,.084],[.16,.077],[.28,.061],[.36,.052],[.41,.05],[.46,.047],[.53,.05],[.6,.046],[.7,.033],[.76,.0285],[.812,.031]],F=[[-.07,.02],[-.03,.066],[0,.086],[.08,.094],[.18,.086],[.3,.066],[.37,.056],[.4,.057],[.45,.046],[.55,.04],[.7,.031],[.76,.029],[.812,.034]],Bk=[[-.07,.02],[-.03,.07],[.01,.09],[.08,.09],[.2,.074],[.32,.056],[.4,.046],[.46,.052],[.53,.062],[.59,.058],[.68,.037],[.76,.031],[.812,.036]],HE=.285,SO=.66,n1=n(40);
   M.tube(n1,n(22),t=>{let z=lerp(-.07,.812,t),cols=null;const st=.882/n1;if(Math.abs(z-HE)<=st/2+1e-6){z=HE;cols=[L.shorts,L.skin];}else if(Math.abs(z-SO)<=st/2+1e-6){z=SO;cols=[L.skin,L.socks];}const w=smooth(.32,.48,z),h=1-smooth(-.09,.07,z),gr=Math.abs(z-HE)<.012?1.02:1;return{c:V(...cc.map(a=>curve(a,z))),w:curve(W,z)*lerp(bw,1,smooth(.3,.8,z))*gr,f:curve(F,z)*lerp(bw,1,smooth(.3,.8,z))*gr,b:curve(Bk,z)*lerp(bw,1,smooth(.3,.8,z))*gr,e:2.05,cols,col:z<HE?L.shorts:z<SO?L.skin:L.socks,ro:z<HE?.5:z<SO?.56:.75,wt:h>0?{pel:h*.55,['th'+k]:1-h*.55}:{['th'+k]:1-w,['sh'+k]:w}};},X_);}
  // arm: starts inside the chest so the shoulder is round
  {const S=J['S'+k],E=J['E'+k],H=J['W'+k],u=E.clone().sub(S).normalize(),v=H.clone().sub(E).normalize(),P=[S.clone().add(V(-s*.06,.004,-.01)),S.clone().add(V(-s*.012,.006,0)),S.clone().addScaledVector(u,.075),E.clone().addScaledVector(u,-.05),E.clone().addScaledVector(v,.05),H.clone().addScaledVector(v,-.06),H.clone().addScaledVector(v,.012)],q=[-.062,-.014,.075,.235,.335,.48,.552],cc=['x','y','z'].map(a=>P.map((z,i)=>[q[i],z[a]])),ref=u.clone().cross(v).normalize().multiplyScalar(-1);
   if(ref.lengthSq()<.5)ref.copy(X_);const R1=[[-.062,.056],[-.014,.066],[.05,.062],[.12,.05],[.2,.043],[.27,.037],[.32,.04],[.36,.0405],[.43,.033],[.5,.0255],[.552,.0265]],R2=[[-.062,.056],[-.014,.066],[.05,.06],[.13,.052],[.2,.045],[.285,.04],[.33,.041],[.4,.036],[.5,.0215],[.552,.022]],HE=.165,n1=n(30);
   M.tube(n1,n(18),t=>{let z=lerp(-.062,.552,t),cols=null;const st=.614/n1;if(Math.abs(z-HE)<=st/2+1e-6){z=HE;cols=[L.accent,L.skin];}const w=smooth(.21,.36,z),h=1-smooth(-.04,.07,z),g=z<=HE&&z>HE-.03?1.035:1;return{c:V(...cc.map(a=>curve(a,z))),w:curve(R1,z)*lerp(1,bw,.8)*g,f:curve(R2,z)*lerp(1,bw,.8)*g,cols,col:z<HE-.018?L.jersey:z<HE?L.accent:L.skin,ro:z<HE?.66:.56,wt:h>0?{che:h*.8,['ua'+k]:1-h*.8}:{['ua'+k]:1-w,['fa'+k]:w}};},ref);}
  // hand: palm, four curled fingers and a thumb in a glove
  {const m=B['ha'+k].matrix,w={['ha'+k]:1},at=q=>V(...q).applyMatrix4(m),ref=V(1,0,0).transformDirection(m),G=(Q,rw,rf,c,nn,ss)=>{const pts=Q.map(at),C=new THREE.CatmullRomCurve3(pts);M.tube(n(nn),n(ss),t=>({c:C.getPoint(t),w:curve(rw,t),f:curve(rf,t),e:2.3,col:typeof c==='function'?c(t):c,ro:.8,wt:w}),ref);};
   G([[0,.004,-.022],[0,.004,.02],[0,.002,.06],[0,-.004,.088]],[[0,.027],[.35,.031],[.7,.04],[1,.037]],[[0,.021],[.5,.019],[1,.013]],DK,8,14);
   if(lo)G([[0,-.004,.085],[0,-.026,.112],[0,-.05,.1]],.036,.011,DK,4,8);else for(let i=0;i<4;i++){const x=(i-1.5)*.0195,l=[.9,1,.97,.8][i];G([[x,-.002,.08],[x*1.04,-.012,.08+.026*l],[x*1.04,-.034,.08+.034*l],[x,-.054,.08+.014*l],[x,-.058,.08-.008*l]],[[0,.0102],[.6,.0092],[1,.007]],[[0,.0105],[1,.0072]],t=>t>.62?L.skin:DK,8,8);}
   G([[-s*.022,-.002,.012],[-s*.044,-.012,.036],[-s*.047,-.03,.056],[-s*.04,-.044,.066]],[[0,.014],[.6,.0108],[1,.0075]],[[0,.014],[1,.0075]],t=>t>.72?L.skin:DK,6,8);}
  // shoe
  {const m=B['ft'+k].matrix,w={['ft'+k]:1},g=[];const sh=(P,rw,ff,bb,c,e,nn=16,ss=18)=>{const C=new THREE.CatmullRomCurve3(P.map(q=>V(...q)));M.tube(n(nn),n(ss),t=>({c:C.getPoint(t).applyMatrix4(m),w:curve(rw,t),f:curve(ff,t),b:curve(bb,t),e,col:typeof c==='function'?c(t):c,ro:.28,wt:w}),V(1,0,0).transformDirection(m));},ac=L.accent;
   sh([[0,-.03,-.062],[0,-.03,-.03],[0,-.034,.03],[0,-.042,.1],[0,-.048,.17]],[[0,.016],[.08,.028],[.25,.033],[.45,.035],[.68,.043],[.88,.036],[1,.012]],[[0,.03],[.1,.033],[.6,.026],[1,.012]],[[0,.02],[.1,.044],[.3,.052],[.5,.036],[.75,.019],[1,.007]],ac,2.5);
   sh([[0,-.064,-.062],[0,-.063,0],[0,-.066,.09],[0,-.06,.17]],[[0,.018],[.12,.03],[.4,.031],[.7,.044],[.9,.035],[1,.012]],.006,.007,'#15181b',3,12,14);
   if(!lo){const d=[K.at(K.cyl(.012,.012,.01,'#2a2f34',14),-s*-.03,.0,.035,0,0,-s*.9),K.at(K.box(.03,.012,.034,'#15181b',{b:.003}),0,-.077,.07)];for(const g of d)M.rigid(g,m,w,.4);const st=new THREE.CatmullRomCurve3([V(-.036,-.034,.052),V(-.024,-.004,.05),V(0,.006,.048),V(.024,-.004,.05),V(.036,-.034,.052)]);M.tube(12,6,t=>({c:st.getPoint(t).applyMatrix4(m),w:.0085,f:.0022,col:'#2a2f34',ro:.4,wt:w}),V(0,0,1).transformDirection(m));}}
 }
 return M.done();}
let INV=null;
const inverses=()=>{if(!INV){const p=BIND(),B=Object.fromEntries(BONES.map(b=>[b,new THREE.Object3D()]));setBones(B,joints(p),p);INV=BONES.map(b=>{B[b].updateMatrix();return B[b].matrix.clone().invert();});}return INV;};
// bones all hang straight off the bike's group; each is placed in full every frame
export function skeleton(parent){const B={},l=BONES.map(b=>{const o=new THREE.Bone();B[b]=o;parent.add(o);return o;});return{B,sk:new THREE.Skeleton(l,inverses())};}
