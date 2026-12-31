// Easter eggs for Cloud County. Each one lives somewhere sensible, moves on its own, and remembers that you saw it.
import * as THREE from 'three';import * as M from './map.js';import {Eggs} from './eggs.js';import {mat} from './env.js';
export class CloudEggs{
 constructor(w,env,o){this.w=w;this.env=env;this.found=o.found;this.see=o.see;this.L=[];this.log={};this.g=new THREE.Group();w.scene.add(this.g);this.m=mat({side:THREE.DoubleSide});}
}
CloudEggs.prototype.update=Eggs.prototype.update;
