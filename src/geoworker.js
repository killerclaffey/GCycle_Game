// Runs in the background. Gets [number, which model, its settings], sends back the finished points.
import {JOBS} from './geojobs.js';
const pack=(g,tr)=>{const a={};const buf=x=>{const c=x.byteOffset||x.byteLength!==x.buffer.byteLength?x.slice():x;if(!tr.includes(c.buffer))tr.push(c.buffer);return c;};for(const k in g.attributes){const t=g.attributes[k];a[k]=[buf(t.array),t.itemSize,t.normalized];}return{a,i:g.index?[buf(g.index.array),1]:null,g:g.groups,d:g.drawRange.count};};
onmessage=e=>{const [n,job,args]=e.data;try{const r=JOBS[job](...args),tr=[],l=Array.isArray(r)?r:[r];postMessage([n,l.map(g=>pack(g,tr)),Array.isArray(r)],tr);}catch(x){postMessage([n,null,String(x)]);}};
