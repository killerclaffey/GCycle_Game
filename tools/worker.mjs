// 'worker:name' is src/name.js as one finished script, for running in the background
import {build} from 'esbuild';
export const worker={name:'worker',setup(b){b.onResolve({filter:/^worker:/},a=>({path:a.path.slice(7),namespace:'worker'}));b.onLoad({filter:/.*/,namespace:'worker'},async a=>{const q=await build({entryPoints:[`src/${a.path}.js`],bundle:true,minify:true,format:'iife',write:false,target:'chrome110',legalComments:'none',loader:{'.svg':'text'}});return{contents:q.outputFiles[0].text,loader:'text'};});}};
