/**
 * @param {number} x
 * @param {number} a
 * @param {number} b
 */
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
/**
 * @param {number} a
 * @param {number} b
 * @param {number} t
 */
export const lerp=(a,b,t)=>a+(b-a)*t;
/**
 * @param {number} a
 * @param {number} b
 * @param {number} x
 */
export const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
/** @param {number} seed */
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
/**
 * @param {number} x
 * @param {number} y
 */
export function hash2(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
/**
 * @param {number} x
 * @param {number} y
 */
export function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);
 const a=hash2(xi,yi),b=hash2(xi+1,yi),c=hash2(xi,yi+1),d=hash2(xi+1,yi+1);return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1;}
/**
 * @param {number} x
 * @param {number} y
 */
export function fbm(x,y,o=4){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y);n+=a;a*=.5;const t=x*1.62-y*1.18+17.3;y=x*1.18+y*1.62-9.1;x=t;}return s/n;}
/**
 * @param {number} x
 * @param {number} y
 */
export function ridge(x,y,o=4){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*(1-Math.abs(vnoise(x,y)));n+=a;a*=.5;const t=x*1.62-y*1.18+17.3;y=x*1.18+y*1.62-9.1;x=t;}return s/n;}
/**
 * @param {number} a
 * @param {number} b
 */
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
