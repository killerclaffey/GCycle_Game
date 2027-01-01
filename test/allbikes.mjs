// every bike of one kind on one sheet, cheapest first. node test/allbikes.mjs road out.png
import {execFileSync} from 'node:child_process';import fs from 'fs';
const [,,t,out]=process.argv;const {build}=await import('esbuild');const {chromium}=await import('playwright-core');
const m=await build({stdin:{contents:"export * from './src/garage.js'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'}),G=await import('data:text/javascript;base64,'+Buffer.from(m.outputFiles[0].text).toString('base64'));
const T=p=>p<400?'Junk':p<1000?'Entry':p<2000?'Mid':p<6000?'High-end':'Dream';
const ids=Object.keys(G.FRAMES).filter(k=>G.FRAMES[k].t===t&&G.FRAMES[k].b!=='grov').sort((a,b)=>G.priceOf(a)-G.priceOf(b));
const cheap=k=>Object.keys(G.WHEELS).find(w=>G.WHEELS[w].t===t);const cols=5,w=480,h=350,A={ids,dw:ids.map(k=>G.priceOf(k)<1000?cheap(k):G.DEFW[t]),cols,w,h,d:3.35,cy:.78,ty:.62,z:.1,tz:.12,ex:.72};
execFileSync('node',['test/garage.mjs',JSON.stringify(A)],{env:{...process.env,OUT:out+'.raw.png'}});
const C={Junk:'#8a7a66',Entry:'#3f7a4a',Mid:'#2f6a9a','High-end':'#7a3f9a',Dream:'#b07a10'};
const L=ids.map((k,i)=>{const F=G.FRAMES[k],p=G.priceOf(k);return`<div style="left:${i%cols*w}px;top:${(i/cols|0)*h}px;width:${w}px"><b>${G.BRANDS[F.b].name} ${F.n}</b><br><i style="background:${C[T(p)]}">${T(p)}</i> ${p.toLocaleString('en-US')} · ${F.paint[0].n}</div>`;}).join('');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'}),pg=await b.newPage({viewport:{width:cols*w,height:Math.ceil(ids.length/cols)*h}});
await pg.setContent(`<style>body{margin:0;font:14px/1.5 system-ui;color:#22303a}img{position:absolute}div{position:absolute;text-align:center;padding-top:6px}b{font-size:18px}i{font-style:normal;color:#fff;border-radius:4px;padding:1px 7px;font-weight:600}</style><img src="data:image/png;base64,${fs.readFileSync(out+'.raw.png').toString('base64')}">${L}`);await pg.screenshot({path:out});await b.close();fs.unlinkSync(out+'.raw.png');console.log(t,ids.length);
