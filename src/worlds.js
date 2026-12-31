// Which code builds which world. To add one: call addWorld(key, map) in its map file, import that file here, and name its World class and its Eggs.
import {World} from './world.js';import {Eggs} from './eggs.js';
import './cloudmap.js';import {CloudWorld} from './cloudworld.js';import {CloudEggs} from './cloudeggs.js';
import './trailmap.js';import {TrailWorld} from './trailworld.js';import {TrailEggs} from './traileggs.js';
const BUILD={hub:World,cloud:CloudWorld,trail:TrailWorld},EGGS={hub:Eggs,cloud:CloudEggs,trail:TrailEggs};
export const makeWorld=(k,scene,q)=>new(BUILD[k]||World)(scene,q);
export const makeEggs=(k,w,env,o)=>new(EGGS[k]||Eggs)(w,env,o);
