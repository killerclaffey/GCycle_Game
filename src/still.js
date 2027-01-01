// Most of the world never moves. three.js works out every object's matrix again on every frame anyway; this skips the ones whose
// position, turn, size and parent are what they were last time. Anything that moves is noticed by itself.
import {Object3D} from 'three';
const P=Object3D.prototype,full=P.updateMatrix,add=P.add;
P.updateMatrix=function(){if(this.pivot)return full.call(this);const p=this.position,q=this.quaternion,s=this.scale,c=this._was,e=this.matrix.elements;
 if(c){if(c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q._x&&c[4]===q._y&&c[5]===q._z&&c[6]===q._w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z&&this._in===this.parent&&c[10]===e[0]+e[12])return;}
 this._in=this.parent;this.matrix.compose(p,q,s);this.matrixWorldNeedsUpdate=true;const k=e[0]+e[12];
 if(c){c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;c[10]=k;}else this._was=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z,k];};
// put back under a parent that moved in the meantime: work it out again
P.add=function(...a){for(const o of a)if(o)o._in=undefined;return add.apply(this,a);};
