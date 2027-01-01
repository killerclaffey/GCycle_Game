// a labelled line-up of bikes. node test/lineup.mjs out.png '{"ids":[...],"cols":3}'
import {execFileSync} from 'node:child_process';import {chromium} from 'playwright-core';import {build} from 'esbuild';import fs from 'node:fs';
const [,,out,arg]=process.argv,A={cols:3,w:660,h:430,d:3.05,cy:.62,ty:.55,z:.1,tz:.1,ex:.72,...JSON.parse(arg)};
execFileSync('node',['test/garage.mjs',JSON.stringify(A)],{stdio:'inherit',env:{...process.env,OUT:out+'.raw.png'}});
const m=await build({stdin:{contents:"export * from './src/garage.js'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'}),G=await import('data:text/javascript;base64,'+Buffer.from(m.outputFiles[0].text).toString('base64'));
const L=A.ids.map((k,i)=>{const F=G.FRAMES[k];return`<div style="left:${i%A.cols*A.w}px;top:${(i/A.cols|0)*A.h}px;width:${A.w}px"><b>${G.BRANDS[F.b].name} ${F.n}</b><br>${F.paint[A.pts?.[i]||0].n}</div>`;}).join('');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'}),p=await b.newPage({viewport:{width:A.cols*A.w,height:Math.ceil(A.ids.length/A.cols)*A.h}});
await p.setContent(`<style>body{margin:0;font:15px/1.35 system-ui;color:#22303a}img{position:absolute}div{position:absolute;text-align:center;padding-top:14px}b{font-size:20px}</style><img src="data:image/png;base64,${fs.readFileSync(out+'.raw.png').toString('base64')}">${L}`);await p.screenshot({path:out});await b.close();fs.unlinkSync(out+'.raw.png');
