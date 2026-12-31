// Which code builds which world. To add one: call addWorld(key, map) in its map file, import that file here, and name its World class.
import {World} from './world.js';import {Eggs} from './eggs.js';
const BUILD={hub:World},EGGS={hub:Eggs};
export const makeWorld=(k,scene,q)=>new(BUILD[k]||World)(scene,q);
export const makeEggs=(k,w,env,o)=>new(EGGS[k]||Eggs)(w,env,o);
