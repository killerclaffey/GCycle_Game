import {build} from 'esbuild';import fs from 'node:fs';
const f=n=>fs.readFileSync(`node_modules/@fontsource-variable/${n}`).toString('base64');
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false,target:'chrome110',legalComments:'none'});
const css=`@font-face{font-family:"Bricolage Grotesque Variable";font-weight:200 800;src:url(data:font/woff2;base64,${f('bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')}) format("woff2")}@font-face{font-family:"Figtree Variable";font-weight:300 900;src:url(data:font/woff2;base64,${f('figtree/files/figtree-latin-wght-normal.woff2')}) format("woff2")}`+fs.readFileSync('src/ui.css','utf8');
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/Cycletropolis.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cycletropolis</title><style>${css}</style></head><body><script>${js}</script></body></html>`);console.log((fs.statSync('dist/Cycletropolis.html').size/1e6).toFixed(2)+' MB');
