// every new wheel on a bike that suits it, with prices. node test/wheels.mjs out.png [wheel=bike ...]
import {execFileSync} from 'node:child_process';import fs from 'fs';
const [,,out,...pk]=process.argv;const {build}=await import('esbuild');const {chromium}=await import('playwright-core');
const m=await build({stdin:{contents:"export * from './src/garage.js'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'}),G=await import('data:text/javascript;base64,'+Buffer.from(m.outputFiles[0].text).toString('base64'));
const P=pk.map(q=>q.split('=')),cols=4,w=600,h=430,A={ids:P.map(q=>q[1]),dw:P.map(q=>q[0]),cols,w,h,d:3.35,cy:.78,ty:.62,z:.1,tz:.12,ex:.72};
execFileSync('node',['test/garage.mjs',JSON.stringify(A)],{env:{...process.env,OUT:out+'.raw.png'}});
const L=P.map(([k],i)=>{const W=G.WHEELS[k];return`<div style="left:${i%cols*w}px;top:${(i/cols|0)*h}px;width:${w}px"><b>${G.wfull(k)}</b><br>${W.t==='mtb'?'Mountain':W.t==='road'?'Road':'Gravel'} \u00b7 ${G.wheelPrice(k).toLocaleString('en-US')} Spare Change</div>`;}).join('');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'}),pg=await b.newPage({viewport:{width:cols*w,height:Math.ceil(P.length/cols)*h}});
await pg.setContent(`<style>body{margin:0;font:17px/1.5 system-ui;color:#22303a}img{position:absolute}div{position:absolute;text-align:center;padding-top:8px}b{font-size:22px}</style><img src="data:image/png;base64,${fs.readFileSync(out+'.raw.png').toString('base64')}">${L}`);await pg.screenshot({path:out});await b.close();fs.unlinkSync(out+'.raw.png');console.log('wheels',P.length);
