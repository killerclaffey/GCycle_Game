// What a route has to offer, picked from the road itself: climbs, bridges, towns, sprints, shops and rough stuff.
import * as M from './map.js';import {SEGS,segWord} from './segs.js';
export function highlights(path,{climbs,spans,shops}){const o=[],L=path.L,T=path.total,add=(s,t,sub,p,k)=>{if(s>=0&&s<T)o.push({s,t,sub,p,k});};
 const nm=e=>e.name||'The road';
 for(const c of climbs){const q=path.at((c.a+c.b)/2,{});add(Math.max(c.a,c.b-90),nm(q.edge),{len:c.b-c.a,up:c.y1-path.at(c.a,{}).y,avg:c.avg},6+Math.min(6,(c.b-c.a)*c.avg/40),'Climb');}
 for(const q of SEGS)for(let i=0;i<L.length;i++)if(q.legs.every(([id,d],j)=>{const g=L[(i+j)%L.length];return g.e.id===id&&g.d===d;})){add(L[i].s0+q.a+(q.dur?30:q.kind==='kom'?q.len*.75:q.len*.4),q.name,q.dur?{note:q.note}:{len:q.len,up:q.kind==='kom'?q.up:0,note:q.note},q.sig?14:9,segWord[q.kind]);break;}
 const seen=new Set();for(const g of L){if(seen.has(g.e.id))continue;seen.add(g.e.id);const sp=spans[g.e.id];if(sp&&sp[1]-sp[0]>70){const m=(sp[0]+sp[1])/2;add(g.s0+(g.d>0?m:g.e.len-m),nm(g.e),{len:sp[1]-sp[0]},7,'Bridge');}
  if(g.e.surf&&g.e.len>400)add(g.s0+g.e.len*.5,nm(g.e),{len:g.e.len},4,g.e.surf==='cobble'?'Cobbles':'Gravel');
  for(const k in shops)if(shops[k].id===g.e.id)add(g.s0+(g.d>0?shops[k].s:g.e.len-shops[k].s)-12,shops[k].name,{note:shops[k].blurb},8,'Shop');}
 const N=Math.min(700,Math.ceil(T/30));const near=new Map(),q={};for(let i=0;i<N;i++){const s=i/N*T;path.at(s,q);for(const t of M.TOWNS){const d=Math.hypot(q.x-t.at[0],q.z-t.at[1]);if(d<230&&d<(near.get(t)?.[0]??1e9))near.set(t,[d,s]);}}
 for(const [t,[,s]] of near)add(s,t.name,{note:t.slogan},8.5,'Town');
 const pick=[],gap=Math.max(120,T*.055);for(const h of o.sort((a,b)=>b.p-a.p)){if(pick.length>=6)break;if(pick.some(p=>p.t===h.t||Math.min(Math.abs(p.s-h.s),T-Math.abs(p.s-h.s))<gap)||h.s<gap*.6)continue;pick.push(h);}
 pick.push({s:20,t:nm(path.at(20,{}).edge),sub:{},k:'Start',p:0});return pick.sort((a,b)=>a.s-b.s);}
