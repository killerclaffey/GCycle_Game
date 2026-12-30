// Keep one route where several are nearly the same ride. node tools/trim.mjs [write]
import fs from 'node:fs';import * as M from '../src/map.js';import {CAFES} from '../src/cafes.js';
M.buildRoads();const R=M.ROUTES,len=id=>M.EMAP[id].len;
for(const r of R){r.w=new Map();for(const [e] of r.legs)r.w.set(e,len(e));r.T=[...r.w.values()].reduce((a,b)=>a+b,0);r.cl=r.up/r.km;}
const share=(a,b)=>{let s=0;for(const [e,l] of a.w)if(b.w.has(e))s+=l;return s/Math.min(a.T,b.T);};
const src=fs.readFileSync('src/main.js','utf8')+fs.readFileSync('test/ble.mjs','utf8');
const score=r=>(r.pick?100:0)+(r.tour?6:0)+Math.min(8,r.w.size*.3)+(r.T/1000/r.km)*10+(r.blurb.length>38?4:0)-(r.laps>1?6:0);
const near=(a,b)=>{const q=Math.abs(Math.log(a.km/b.km)),c=Math.abs(a.cl-b.cl)<5&&Math.abs(a.up-b.up)<Math.max(60,.35*Math.max(a.up,b.up)),g=Math.abs(a.gravel-b.gravel)<.25,s=share(a,b),same=a.region===b.region;
 return s>.8&&q<.42||same&&g&&(q<.1||c&&q<.22)||g&&s>.55&&q<.22||a.km>60&&b.km>60&&q<.04;};
const keep=[];for(const r of [...R].sort((a,b)=>score(b)-score(a)))if(r.pick||!keep.some(k=>near(k,r)))keep.push(r);
// every road stays on at least one route where it was before
const cov=new Set(keep.flatMap(r=>[...r.w.keys()]));let miss=new Set(R.flatMap(r=>[...r.w.keys()]).filter(e=>!cov.has(e)));const m0=miss.size;let add=0;
while(miss.size){let b=null,bs=0;for(const r of R)if(!keep.includes(r)){let s=0;for(const e of r.w.keys())if(miss.has(e))s+=len(e);if(s>bs){bs=s;b=r;}}if(!b||bs<1200)break;keep.push(b);add++;for(const e of b.w.keys())miss.delete(e);}
keep.sort((a,b)=>R.indexOf(a)-R.indexOf(b));const c={};keep.forEach(r=>c[r.region]=(c[r.region]||0)+1);console.log(R.length,'to',keep.length,'uncovered',m0,'then',miss.size,'added',add,JSON.stringify(c));
for(const k in c)console.log(k,keep.filter(r=>r.region===k).map(r=>(r.km/1.609).toFixed(1)+'mi/'+Math.round(r.up*3.28)+(r.gravel>.3?'g':'')).sort((a,b)=>parseFloat(a)-parseFloat(b)).join(' '));
const all=keep.map(r=>r.km/1.609).sort((a,b)=>a-b);console.log('under 6mi',all.filter(x=>x<6).length,'6-19',all.filter(x=>x>=6&&x<19).length,'19-43',all.filter(x=>x>=19&&x<43).length,'43+',all.filter(x=>x>=43).length);
if(process.argv[2]){const K=new Set(keep.map(r=>r.id));const L=fs.readFileSync('src/routes.js','utf8').split('\n'),o=L.filter(l=>{const m=l.match(/^\s*\{\s*"?id"?:\s*["']([^"']+)/);return!m||K.has(m[1]);});fs.writeFileSync('src/routes.js',o.join('\n'));console.log('lines',L.length,o.length);}
