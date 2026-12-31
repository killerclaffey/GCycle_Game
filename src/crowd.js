// How many people a place should have: 0 the city, 1 a town, 2 the edge of town, 3 country roads, 4 the back of beyond.
import * as M from './map.js';
export function crowd(x,z){const c=Math.hypot(x-M.CENTER[0],z-M.CENTER[1]);if(c<520)return 0;if(M.townAt(x,z))return 1;let n=c-520;for(const t of M.TOWNS)n=Math.min(n,Math.hypot(x-t.at[0],z-t.at[1])-t.r);return n<380?2:n<1200?3:4;}
// the share of all walkers and of all cars that may be out in each
export const WALKERS=[.85,.5,.16,.05,.02],CARS=[1,.7,.45,.25,.1];
