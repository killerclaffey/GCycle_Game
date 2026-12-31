// the wind never takes or gives more than its share of FTP: node test/wind.mjs
import {Wind,WIND} from '../src/wind.js';import {step} from '../src/sim.js';
let bad=0;const ok=(n,c,v='')=>{console.log(c?'ok  ':'FAIL',n,v);if(!c)bad++;},rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const run=(P,ftp,sh,grade=0)=>{const b={v:7,m:84,cda:.32,crr:.005};for(let i=0;i<6000;i++)step(b,P,grade+sh(b.v),.1);return b.v;};
for(const ftp of[150,250,400]){let hi=0,lo=0,hg=0;for(let s=1;s<30;s++){const w=new Wind(rng(s*7919));for(let i=0;i<6000;i++){const a=i*.01*(s%5);w.tick(.2,{on:1,riding:1,dx:Math.sin(a),dz:Math.cos(a),lake:0});hi=Math.max(hi,w.watts(ftp,9)/ftp);lo=Math.min(lo,w.watts(ftp,9)/ftp);}w.storm();for(let i=0;i<1300;i++){w.tick(.2,{on:1,riding:1,lake:1,dx:-Math.sin(w.dir),dz:-Math.cos(w.dir)});hg=Math.max(hg,w.watts(ftp,9)/ftp);}}
 ok(`FTP ${ftp}: normal wind stays within 10%`,hi<=.1001&&lo>=-.1001&&hi>.07,`${(lo*100).toFixed(1)}% to ${(hi*100).toFixed(1)}%`);ok(`FTP ${ftp}: the gale stays within 20%`,hg<=.2001&&hg>.18,(hg*100).toFixed(1)+'%');}
{const w=new Wind(rng(5));w.dir=w.to=0;w.s=w.sTo=.1;w.next=1e9;const T=(o,n=300)=>{for(let i=0;i<n;i++)w.tick(.1,{on:1,riding:1,dx:0,dz:-1,...o});return w.share;};
 const h=T({});ok('square headwind is 10%',Math.abs(h-.1)<.002,h.toFixed(3));const d=T({draft:.28});ok('a wheel to sit on cuts it by more than half',d<h*.5,d.toFixed(3));T({});ok('no wind during a timed segment',Math.abs(T({held:1},60))<1e-3);T({});ok('side wind costs nothing',Math.abs(T({dx:1,dz:0}))<.002);T({dz:1});ok('tailwind gives it back',w.share<-.098,w.share.toFixed(3));
 w.now=0;w.share=0;let t=0;while(w.share<.09&&t<60){w.tick(.1,{on:1,riding:1,dx:0,dz:-1});t+=.1;}ok('builds over about ten seconds',t>7&&t<13,t.toFixed(1)+' s');
 T({});const F=240,P=180,v0=run(P,F,()=>0),v1=run(P,F,v=>w.slope(F,v,84)),v2=run(P-24,F,()=>0);ok('riding into it at 180 W feels like 156 W',Math.abs(v1-v2)<.12,`${(v0*3.6).toFixed(1)} then ${(v1*3.6).toFixed(1)} km/h, against ${(v2*3.6).toFixed(1)}`);ok('off means off',(w.tick(.1,{on:0}),w.share===0));}
process.exit(bad?1:0);
