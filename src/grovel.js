// The bike that is in no shop and on no list. It leans outside one cafe, in one world, and is yours once you stop there.
// Waits for Trailville: new Grovel(scene, {x,y,z,ry}, {has:()=>…, found:()=>…}).
import * as THREE from 'three';import * as K from './kit.js';import {Rider} from './rider.js';import {mat} from './env.js';
export const GEARJOKES=['It has one gear. You are in it.','That button does nothing here, on purpose.','Shifting is a crutch.','32 by 18. It was 32 by 18 a minute ago as well.','You could always pedal harder. Or softer. That is the whole menu.'];
// fid: which secret bike this is. Any of them can lean here, and each one is found once
export class Grovel{
 constructor(scene,at,o,fid='grovel'){this.at=at;this.o=o;this.fid=fid;const G=this.g=new THREE.Group(),r=new Rider({fid,pt:0});r.bodyOff();r.g.rotation.z=.13;G.add(r.g);
  const m=new THREE.Mesh(K.merge([K.at(K.cyl(.07,.06,1.15,'#8f5a38',8),-.24,0,-.05),K.at(K.cyl(.07,.06,1.15,'#8f5a38',8),-.24,0,.75),K.rod([-.24,1.05,-.2],[-.24,1.05,.9],.05,'#a96c43',{seg:8})]),mat({}));m.castShadow=true;G.add(m);G.position.set(at.x,at.y,at.z);G.rotation.y=at.ry||0;scene.add(G);}
 update(p,v){this.g.visible=!this.o.has();if(this.g.visible&&v<1&&Math.hypot(p.x-this.at.x,p.z-this.at.z)<16)this.o.found(this.fid);}
}
