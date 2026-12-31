// The roads out to the other worlds, laid after the networks are made: node tools/ways.mjs (safe to run again)
// One geography for all three: Trailville is north of Crankwater, Cloud County is east of it. Each road leaves from a junction with room for one more
// leg, on the side of the map where that world lies, and turns to face it. from: the junction. a: where it sets off, aim: where it ends up heading
// (degrees clockwise from north). cut: puts a new junction in this road, so many meters along it. The far part gets an x after its id, and the routes
// that use the road are put right in the same go.
import {writeFileSync,readFileSync} from 'node:fs';import * as M from '../src/map.js';import '../src/cloudmap.js';import '../src/trailmap.js';
const WAYS={hub:['net',{trail:{from:'N1',a:32,aim:0,len:240,surf:'paved'},cloud:{from:'E4',a:18,aim:65,len:180,surf:'paved'}}],
 cloud:['cloudnet',{hub:{from:'T9',a:-56,aim:-90,len:240,surf:'chip'},trail:{from:'T8',a:-54,aim:-45,len:240,surf:'chip'}}],
 trail:['trailnet',{hub:{cut:['r10',385],a:-72,aim:-135,len:112,surf:'paved'},cloud:{cut:['r5',460],a:97,aim:90,len:112,surf:'paved'}}]};
const NAME={hub:'Crankwater Valley',cloud:'Cloud County',trail:'Trailville'},D=Math.PI/180,wr=a=>((a+540)%360)-180,r1=v=>+v.toFixed(1);
function cut(NET,to,id,s){const n='V'+to,far=id+'x';if(NET.edges.some(e=>e.id===far&&e.a===n))return n;const i=NET.edges.findIndex(e=>e.id===id),e=NET.edges[i],m=M.EMAP[id],P=m.pts;let k=0,L=0;while(L<s){k++;L+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);}
 const pack=q=>{const o=[];let X=0,Z=0;for(const [x,z] of q){const a=r2(x),b=r2(z);o.push(r2(a-X),r2(b-Z));X=a;Z=b;}return o;},r2=v=>+v.toFixed(2);NET.nodes[n]=P[k].map(r2);NET.y[n]=r1(M.edgePoint(m,L,{}).y);NET.edges.splice(i,1,{...e,b:n,p:pack(P.slice(0,k+1))},{...e,id:far,a:n,p:pack(P.slice(k))});
 const u=new URL('../src/trailroutes.js',import.meta.url);writeFileSync(u,readFileSync(u,'utf8').replace(new RegExp(`(?<=[" ])${id}([+-])(?=[" ])`,'g'),(q,d)=>d==='+'?`${id}+ ${far}+`:`${far}- ${id}-`));return n;}
for(const w in WAYS){if(w!=='hub')M.useWorld(w);const Y=M.buildRoads(),[f,L]=WAYS[w],url=new URL(`../src/${f}.js`,import.meta.url),src=readFileSync(url,'utf8'),i=src.indexOf('{',src.indexOf('NET=')),NET=JSON.parse(src.slice(i,src.lastIndexOf('}')+1));
 for(const to in L){const {a:a0,aim,len,surf}=L[to],k='P'+to+'2',st=8,from=L[to].from||cut(NET,to,...L[to].cut),P=[NET.nodes[from].slice()];let a=a0,[x,z]=P[0];
  for(let s=st;s<=len;s+=st){if(s>45){const d=wr(aim-a);a+=Math.sign(d)*Math.min(Math.abs(d),st/95/D);}x+=Math.sin(a*D)*st;z-=Math.cos(a*D)*st;P.push([x,z]);}
  let X=0,Z=0;const p=[];for(const q of P){const u=r1(q[0]),v=r1(q[1]);p.push(r1(u-X),r1(v-Z));X=u;Z=v;}
  const y0=NET.y[from]??Y[from],h=M.baseHeight(X,Z),m=len*.055;NET.nodes[k]=[X,Z];NET.y[k]=r1(Math.max(y0-m,Math.min(y0+m,h)));NET.y[from]??=r1(y0);
  const e={id:'portal_'+to,a:from,b:k,name:'Road to '+NAME[to],portal:to,surf,mg:.085,p};const j=NET.edges.findIndex(q=>q.id===e.id);j<0?NET.edges.push(e):NET.edges[j]=e;console.log(w,to,from,P.length*st,'m',r1(y0),'to',NET.y[k]);}
 writeFileSync(url,src.slice(0,i)+JSON.stringify(NET)+';\n');}
