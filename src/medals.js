// Every medal you own, from races and from Pain Cave challenges, in one record. The trophy case in the garage reads this.
// Saved as "medals": {"race:front-crit":{m:1,c:[2,0,1],d:first win of the best medal,l:last}}. m: best medal, 1 gold, 2 silver, 3 bronze. c: how many of each.
// The part before the colon says where it came from: race or cave.
export const MEDALS=[null,{n:'Gold',c:'#e3b23c'},{n:'Silver',c:'#c3ccd4'},{n:'Bronze',c:'#b8733a'}];
export const medalOf=(all,from,id)=>all[from+':'+id]?.m||0;
// adds one and returns {first, better}: first time any medal here, or a better one than before
export function award(all,from,id,m,now=Date.now()){if(!(m>=1&&m<=3))return{first:false,better:false};const k=from+':'+id,o=all[k],r=all[k]=o||{m,c:[0,0,0],d:now};const better=!o||m<o.m;if(better){r.m=m;r.d=now;}r.c[m-1]++;r.l=now;return{first:!o,better};}
export const tally=all=>Object.values(all).reduce((a,r)=>r.c.map((n,i)=>n+a[i]),[0,0,0]);
