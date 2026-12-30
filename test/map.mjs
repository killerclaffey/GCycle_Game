import * as M from '../src/map.js';
let t=Date.now();const ny=M.buildRoads();console.log('roads',Date.now()-t);t=Date.now();const {H}=M.buildHeights();console.log('heights',Date.now()-t);
if(process.argv[2])console.log(ny);
for(const e of M.EDGES){let mg=0,br=0,up=0,minR=1e9,poke=0;for(let i=1;i<=e.n;i++){mg=Math.max(mg,Math.abs(e.Y[i]-e.Y[i-1])/e.st);up+=Math.max(0,e.Y[i]-e.Y[i-1]);br+=e.br[i];if(!e.br[i])for(const o of[-4,0,4]){const d=M.edgeDir(e,i*e.st);poke=Math.max(poke,M.heightAt(H,e.X[i]-d[1]*o,e.Z[i]+d[0]*o)-e.Y[i]);}
 if(i>2&&i<e.n-2){const a=M.edgeDir(e,(i-1.5)*e.st),b=M.edgeDir(e,(i+1.5)*e.st);const an=Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]));minR=Math.min(minR,3*e.st/Math.max(1e-4,an));}}
 if(mg>.15||minR<13||poke>1.5||e.len>4600||process.argv[2])console.log(e.id.padEnd(3),(e.len/1000).toFixed(2)+'km','up',up.toFixed(0),'maxg',(mg*100).toFixed(1),'bridge',br*4,'minR',minR.toFixed(0),'poke',poke.toFixed(2));}
if(!process.env.NOR)for(const r of M.ROUTES){let L=0,u=0,prev=null;for(const[id,d]of r.legs){const e=M.EMAP[id];const s=d>0?e.a:e.b;if(prev&&prev!==s)console.log('BROKEN',r.id,id);prev=d>0?e.b:e.a;L+=e.len;for(let i=1;i<=e.n;i++)u+=Math.max(0,d*(e.Y[i]-e.Y[i-1]));}const e0=M.EMAP[r.legs[0][0]];console.log(r.id,(L/1000).toFixed(1),u.toFixed(0),'closed',(r.legs[0][1]>0?e0.a:e0.b)===prev);}

console.log('edges',M.EDGES.length,'km',(M.EDGES.reduce((a,e)=>a+e.len,0)/1000).toFixed(1),'max Y',Math.max(...M.EDGES.map(e=>Math.max(...e.Y))).toFixed(0));
// roads whose removal cuts the network: routes to nowhere
for(const e of M.EDGES){const seen=new Set([e.a]),q=[e.a];while(q.length){const n=q.pop();for(const f of M.EDGES)if(f!==e)for(const [x,y] of[[f.a,f.b],[f.b,f.a]])if(x===n&&!seen.has(y)){seen.add(y);q.push(y);}}if(!seen.has(e.b))console.log('ONLY WAY',e.id,e.name);}
