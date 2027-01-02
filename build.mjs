import {credits} from './tools/credits.mjs';
import {build,transform} from 'esbuild';import fs from 'node:fs';import {worker} from './tools/worker.mjs';
// An explicit local target is the only way to include multiplayer. Never overwrite the public artifact.
const target=process.argv[2]??'public';
if(!['public','bikely','prototype'].includes(target))throw Error('Unknown build target');
const out=target==='public'?'dist':('dist/'+target);
const define={'import.meta.bikely':String(target==='bikely'),'import.meta.prototypeRide':String(target==='prototype')};
const f=n=>fs.readFileSync(`node_modules/@fontsource-variable/${n}`).toString('base64');
const r=await build({define,entryPoints:['src/main.js'],bundle:true,plugins:[worker],minify:true,format:'iife',write:false,target:'chrome110',legalComments:'none',loader:{'.svg':'text','.ogg':'binary','.webp':'dataurl'}});
const face=(name,pkg,w)=>`@font-face{font-family:"${name}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
const css=`@font-face{font-family:"Bricolage Grotesque Variable";font-weight:200 800;src:url(data:font/woff2;base64,${f('bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')}) format("woff2")}`+[500,600,700].map(w=>face('Barlow','barlow',w)).join('')+[600,700].map(w=>face('Barlow Condensed','barlow-condensed',w)).join('')+fs.readdirSync('assets/fonts').filter(n=>n.endsWith('.woff2')).map(n=>`@font-face{font-family:"lf-${n.slice(0,-6)}";src:url(data:font/woff2;base64,${fs.readFileSync('assets/fonts/'+n).toString('base64')}) format("woff2")}`).join('')+(await transform(fs.readFileSync('src/ui.css','utf8')+fs.readFileSync('src/showroom.css','utf8')+fs.readFileSync('src/clean.css','utf8')+fs.readFileSync('src/cave.css','utf8')+fs.readFileSync('src/race.css','utf8')+fs.readFileSync('src/credits.css','utf8')+(target==='bikely'?fs.readFileSync('src/online/atlas.css','utf8'):''),{loader:'css',target:'chrome110',minify:true})).code;
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const keep=(await build({entryPoints:[target==='bikely'?'src/online/boot.js':'src/keep.js'],bundle:true,
 minify:true,target:'chrome110',format:'iife',write:false})).outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const policy=target==='bikely'?'':`<meta http-equiv="Content-Security-Policy" content="connect-src 'none'">`;
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/GrandCyclissimo.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${policy}<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:image/x-icon;base64,${fs.readFileSync('assets/logo/favicon.ico').toString('base64')}"><title>Grand Cyclissimo</title>${credits()}<script>${keep}</script><style>${css}</style></head><body><script>keep.then(()=>{${js}})</script></body></html>`);console.log((fs.statSync(out+'/GrandCyclissimo.html').size/1e6).toFixed(2)+' MB');
