// A gold coin standing in your lane now and then. Ride through it for Spare Change. The first comes early so you learn what it is
import * as THREE from 'three';
export const GRAB={first:5000,every:25000,ahead:90,reach:3.2};
export class Pickup{
 constructor(scene){const m=new THREE.MeshStandardMaterial({color:'#f4b740',metalness:.55,roughness:.32,emissive:'#7a4f00'}),g=this.g=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.08,24).rotateX(Math.PI/2),m),r=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,8,28),m),h=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.1,18).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#17191c',roughness:.8}));g.add(c,r,h);g.visible=false;scene.add(g);this.next=GRAB.first;this.t=0;this.on=false;}
 reset(){this.next=GRAB.first;this.on=false;this.g.visible=false;}
 // path.at and the lane you ride in, the same way your bike is placed
 spot(path,s,lat){const p=path.at(path.loop?((s%path.total)+path.total)%path.total:Math.min(s,path.total-2),{});this.g.position.set(p.x-p.dz*lat,p.y+1.05,p.z+p.dx*lat);}
 // dist: how far you have ridden. Returns true the moment you collect one
 tick(dt,dist,me,path,off){if(off){this.g.visible=this.on=false;return false;}this.t+=dt;
  if(!this.on){if(dist<this.next)return false;this.spot(path,me.s+GRAB.ahead,me.lat);this.at=dist;this.on=this.g.visible=true;return false;}
  this.g.rotation.y=this.t*2.4;const q=this.g.position,d=Math.hypot(q.x-me.p.x,q.z-me.p.z);
  if(d<GRAB.reach){this.on=this.g.visible=false;this.next=dist+GRAB.every;return true;}
  if(dist-this.at>GRAB.ahead+60){this.on=this.g.visible=false;this.next=dist+150;}return false;}} // you turned off before reaching it: another one shortly
