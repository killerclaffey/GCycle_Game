// The showroom: one bike on a turntable in a dark studio, the rest waiting beside it. Bikes you have not bought hide under a sheet.
// It draws on its own canvas, opens over the menu, and hands every purchase and choice back to the game through A:
// {S, purse, save(), bank(), kph, own(k), apply(), audio, closed()}
import * as THREE from 'three';import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import * as G from './garage.js';import {Rider} from './rider.js';import {partsMat,chip} from './paint.js';import {logoURL} from './logos.js';import {Cloth} from './cloth.js';import {COVER,tagTex} from './covers.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k)),fmt=n=>Math.floor(n).toLocaleString('en-US');
const TPL=`<div class="s-stage"></div><div class="s-load">Turning the lights on</div><div class="s-ui"><header><b>Showroom</b><nav class="s-tabs"></nav><div class="s-bank"><button class="s-exit" data-do="close">Back to menu</button><div class="s-coins"></div></div></header><section class="s-name" aria-live="polite"></section><section class="s-right"><div class="s-stats"></div></section><section class="s-bar"><div class="s-paint"></div><div class="s-views"></div><div class="s-act"></div></section><nav class="s-rail" aria-label="Every bike, cheapest first"></nav></div><button class="s-nav s-prev" aria-label="Previous bike"></button><button class="s-nav s-next" aria-label="Next bike"></button>`;
export function makeRoom(A_){
const root=document.createElement('div');root.className='shr';root.setAttribute('role','dialog');root.setAttribute('aria-label','Showroom');root.innerHTML=TPL;document.body.append(root);const $=s=>root.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,P0=A_.S,snd=A_.audio;
/* ---- what's for sale ---- */
const TIERS=[['junk','Junk',400],['entry','Entry',1000],['mid','Mid',2000],['high','High-end',6000],['dream','Dream',1e9]];
const tierOf=k=>TIERS.find(t=>G.priceOf(k)<t[2]),LIST={};for(const t in G.TYPES)LIST[t]=Object.keys(G.FRAMES).filter(k=>G.FRAMES[k].t===t&&!G.FRAMES[k].egg).sort((a,b)=>G.priceOf(a)-G.priceOf(b));
const first=t=>G.FRAMES[P0.bike].t===t?P0.bike:P0.mine?.[t]&&A_.own(P0.mine[t])?P0.mine[t]:LIST[t].find(A_.own)||LIST[t][0];
const S={type:'road',at:{},mine:{},view:'bike'},paintOf=k=>P0.pt?.[k],cw=()=>P0.wh[S.type],cur=()=>S.at[S.type],idx=()=>LIST[S.type].indexOf(cur());let coins=0;
/* ---- numbers, from the game's own ride physics ---- */
let MI,F1,F2,KMH,LB,SP;const unit=()=>{MI=P0.units==='mi';F1=MI?25:40;F2=MI?20:30;KMH=MI?1.609:1;LB=MI?2.20462:1;SP=MI?'mph':'km/h';},stat=(f,w)=>{const b=G.build(f,w),m=(P0.kg+b.kg)*9.81,v=F1*KMH/3.6,u=F2*KMH/3.6;return{air:.6*b.cda*v**3,kg:b.kg*LB,road:b.crr.road*m*v/(b.eff||1),rough:(b.type==='mtb'?b.crr.trail:b.crr.gravel)*m*u/(b.eff||1)};};
const RNG={},range=()=>{for(const t in LIST){const A=LIST[t].map(k=>stat(k,G.DEFW[t]));RNG[t]={};for(const k of['air','kg','road','rough']){const v=A.map(a=>a[k]).sort((a,b)=>a-b);RNG[t][k]=[v[0]*.98,v[Math.floor(v.length*.9)]*1.02];}}};
/* ---- the room ---- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!A_.test});R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;$('.s-stage').append(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.05,60);scene.background=new THREE.Color('#05080a');
const ENV=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(.012,.016,.02);const bx=(w,h,d,x,y,z,k,c='#ffffff')=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);s.add(m);};
 bx(1.3,.1,13,-3.4,5.6,0,15,'#fff6e8');bx(.5,.1,13,.4,6.4,0,10,'#fff6e8');bx(1.1,.1,13,4.2,5.2,0,9,'#e4f1ff');bx(.1,1.1,6,-9,1.7,-5.5,3.2,'#ffe3c4');bx(.1,2.6,1.1,-7,2.2,6.5,7,'#dff0ff');bx(6,1.4,.1,0,2.4,10,2.6,'#dff0ff');bx(30,.1,30,0,-2.4,0,.035);return new THREE.PMREMGenerator(R).fromScene(s,.012).texture;})();
const sun=new THREE.DirectionalLight('#fff4e4',.75);sun.position.set(-3,4,2);scene.add(sun);
const spot=(x,y,z,i,c)=>{const l=new THREE.SpotLight(c,i,14,.3,.7,1.6);l.position.set(x,y,z);l.target.position.set(0,.4,0);scene.add(l,l.target);return l;};const key=spot(-3.2,5,1.6,70,'#fff1dc'),rim=spot(3.4,4.2,-1.8,60,'#cfe6ff');
// overhead lamps you can see, and the soft glow on the back wall
const lampM=new THREE.MeshBasicMaterial({color:'#fff3df',toneMapped:false});const lamps=[];for(const [x,y,l] of[[6,1.5,5.4]]){const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.035,l),lampM.clone());m.position.set(x,y,0);scene.add(m);lamps.push(m);}
{const g=new THREE.CylinderGeometry(13,13,9,64,1,true),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float y=p.y+4.5;float a=exp(-y*1.05)*(.35+.65*smoothstep(-.5,1.,p.x/13.));vec3 c=mix(vec3(.016,.024,.03),vec3(.105,.155,.18),a);float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);gl_FragColor=vec4(c+(d-.5)/200.,1.);}'});const o=new THREE.Mesh(g,m);o.position.y=4.5;scene.add(o);}
const floor=new Reflector(new THREE.CircleGeometry(13,64),{textureWidth:1024,textureHeight:576,clipBias:.002,multisample:4,shader:{name:'floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},lit:{value:1}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vP;void main(){vU=textureMatrix*vec4(position,1.);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float lit;varying vec4 vU;varying vec3 vP;
 void main(){vec2 u=vU.xy/vU.w;vec3 e=normalize(cameraPosition-vP);float fr=pow(1.-max(e.y,0.),3.),r=length(vP.xz);vec3 s=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-1;j<=1;j++){float k=exp(-float(i*i)*.16-float(j*j)*.5);s+=texture2D(tDiffuse,u+vec2(float(j)*.0014,float(i)*.0026)).rgb*k;w+=k;}s/=w;
 vec3 base=vec3(.010,.014,.017)+vec3(.105,.094,.078)*exp(-r*r*.55)*lit;
 float ring=smoothstep(.012,.004,abs(r-1.16));vec3 c=base+s*mix(.16,.62,fr);if(r<1.16)c*=1.12;c=mix(c,vec3(.002),smoothstep(.022,.010,abs(r-1.185))*.85);c+=vec3(1.,.80,.56)*ring*.55*lit;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}});floor.rotation.x=-Math.PI/2;scene.add(floor);
const shTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.filter='blur(13px)';x.fillStyle='rgba(0,0,0,.85)';x.beginPath();x.ellipse(64,128,15,88,0,0,7);x.fill();x.filter='blur(4px)';for(const y of[62,195]){x.beginPath();x.ellipse(64,y,5,20,0,0,7);x.fill();}return new THREE.CanvasTexture(c);})();
const shM=new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false,toneMapped:false});
/* ---- a bike with nobody on it. The game's own materials stay as they are: these are copies lit by the studio ---- */
const copy=m=>{const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;return c;};
class Bike extends Rider{body(){this.W={};this.pose();}
 pose(){const f=this.phase=1.05;this.wr.rotation.x=this.w;this.wf.rotation.x=this.wf_||0;this.ck.rotation.x=f;for(const s of[1,-1]){const a=f+(s>0?0:Math.PI),o=this.pd[s>0?1:0];o.position.set(s*.108,.285-Math.cos(a)*.17,-.02-Math.sin(a)*.17);o.rotation.x=0;}}
 dress(){const old=this.fp.material,P=partsMat();this.ms=[];const seen=new Map();this.g.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!seen.has(m)){const c=m===old?P:copy(m);if('envMap'in c)c.envMap=ENV;seen.set(m,c);this.ms.push([c,m===old?1.15:Math.min(1.5,m.envMapIntensity??1)]);}o.material=seen.get(m);o.castShadow=false;});return this;}
 free(){for(const [m] of this.ms)m.dispose();}
 light(l){for(const [m,k] of this.ms)if('envMapIntensity'in m)m.envMapIntensity=k*l;}}
const look=k=>{const p=paintOf(k);return{fid:k,pt:p==='own'?0:p||0,own:p==='own'?1:0,bike:P0.look.bike,wid:P0.wh[G.FRAMES[k].t]};};
/* ---- sheets ---- */
const cloth={},coverM={},kindOf=k=>{const f=G.FRAMES[k];return f.t==='mtb'||f.sh.bar?'flat':'drop';},rest=kind=>cloth[kind]??=(()=>{const c=new Cloth(kind).settle();return{p:c.p.slice(),geo:c.geo()};})();
const imgs=new Map(),logo=async(b,c)=>{const u=logoURL(b,c);if(!imgs.has(u)){const i=new Image();i.src=u;await i.decode().catch(()=>{});imgs.set(u,i);}return imgs.get(u);};
function covered(k){const g=new THREE.Group(),t=tierOf(k)[0],kd=kindOf(k),m=(coverM[t]??=COVER[t][1]()).clone();m.envMap=ENV;const s=new THREE.Mesh(rest(kd).geo,m);g.add(s);g.userData={s,m,k};
 const tag=new THREE.Group(),tm=new THREE.MeshStandardMaterial({roughness:.8,transparent:true,side:THREE.DoubleSide});const o=new THREE.Mesh(new THREE.PlaneGeometry(.5,.281).translate(.205,0,0),tm);o.rotation.y=-Math.PI/2;o.rotation.z=-.1;tag.add(o);
 const st=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.05,.24,-.03),V(.0,.1,-.02),V(0,0,0)]),16,.0028,5),new THREE.MeshStandardMaterial({color:'#e9dcc0',roughness:.9}));tag.add(st);tag.position.set(kd==='flat'?-.56:-.47,.63,.2);g.add(tag);g.userData.tag=tag;g.userData.tm=tm;
 logo(G.FRAMES[k].b,'#22201c').then(i=>{tm.map=tagTex(i,fmt(G.priceOf(k)),...(G.FRAMES[k].b==='bat'?['We both knew you\u2019d come.']:[]));tm.needsUpdate=true;});return g;}
/* ---- the row: one bike on the turntable, its neighbors waiting in the dark ---- */
let slots=new Map(),pos=0,turn=-.42,spin=0,reveal=null,lit=0;
const drop=s=>{scene.remove(s.g);s.bike?.free();if(s.cover){s.cover.userData.m.dispose();s.cover.userData.tm.map?.dispose();s.cover.userData.tm.dispose();}};
function clear(){slots.forEach(drop);slots.clear();}
function slot(i){const k=LIST[S.type][i];let s=slots.get(i);if(s)return s;const g=new THREE.Group();s={g,k,i};const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.15,2.35),shM);sh.rotation.x=-Math.PI/2;sh.position.set(0,.003,.08);g.add(sh);if(A_.own(k))addBike(s);else{s.cover=covered(k);g.add(s.cover);sh.scale.set(1.5,1.12,1);}scene.add(g);slots.set(i,s);return s;}
function addBike(s){const w=s.bike?.w||0;if(s.bike){s.g.remove(s.bike.g);s.bike.free();}s.bike=new Bike(look(s.k),{}).dress();s.bike.w=w;s.bike.pose();s.g.add(s.bike.g);}
const rebuild=()=>{const s=slots.get(idx());if(s?.bike){addBike(s);s.bike.light(s.l||1);}};
/* ---- cameras: position and target around the parked bike ---- */
const VIEWS={bike:['Whole bike',null],badge:['Badge',V(-.5,.74,1.42),V(0,.79,.4)],drive:['Drivetrain',V(-1.12,.5,-.42),V(0,.33,-.2)],wheel:['Rear wheel',V(-1.25,.62,-1.05),V(0,.35,-.4)],bars:['Cockpit',V(-.72,1.42,-.18),V(0,.86,.38)]};
const cp=V(-4.6,1.05,0),ct=V(0,.4,0),A=V(0,0,0),B=V(0,0,0),MZ=V(0,1,0);
function goal(){const a=innerWidth/innerHeight;lamps[0].visible=a>1;const v=VIEWS[S.view],tan=Math.tan(cam.fov/2*Math.PI/180);if(!v[1]){const d=Math.max(2.12/2/tan,(a<1?2.15:3.3)/2/tan/a);A.set(-d,a<1?1.0:.92,0);B.set(0,a<.7?-.3:a<1?.0:.36,0);}else{const k=a<1.2?1.35:1;A.copy(v[1]).sub(v[2]).multiplyScalar(k).add(v[2]);B.copy(v[2]);}}
/* ---- one frame ---- */
let hubT=0;
function tick(dt){const n=LIST[S.type].length,I=idx();pos=ez(pos,I,5.5,dt);if(Math.abs(pos-I)<.001)pos=I;for(let i=Math.max(0,I-2);i<=Math.min(n-1,I+2);i++)slot(i);
 for(const [i,s] of slots){const d=i-pos,ad=Math.abs(d);if(ad>3||(ad>2.6&&Math.abs(i-I)>2)){drop(s);slots.delete(i);continue;}const c=1-cl(ad),e=c*c*(3-2*c),z=Math.sign(d)*(Math.min(ad,1)*2.75+Math.max(0,ad-1)*2.1),x=Math.min(ad,1)*2.5+Math.max(0,ad-1)*1.2;s.g.position.set(x,0,z);
  const here=i===I&&ad<.5,spinOk=s.bike&&!s.cover;let ry=spinOk?turn:Math.sin(hubT*.35)*.16-.2;s.g.rotation.y=ry*e+(1-e)*-.5*Math.sign(d||1);
  const l=.1+.9*e;s.l=l*(here?lit:1);s.bike?.light(s.l);if(s.cover){s.cover.userData.m.envMapIntensity=.12+.68*e;s.cover.userData.tag.visible=!s.pulled&&!!s.cover.userData.tm.map;s.cover.userData.tag.rotation.x=Math.sin(hubT*1.1+i)*.05;}
  if(s.bike&&here){if(spin>.02){s.bike.w-=spin/.342*dt;s.bike.pose();}}}
 lit=ez(lit,reveal&&reveal.t<.55?.16:1,3,dt);floor.material.uniforms.lit.value=.35+.65*lit;key.intensity=70*lit;rim.intensity=60*lit;for(const m of lamps)m.material.color.set('#fff3df').multiplyScalar(.25+.75*lit);
 hubT+=dt;const mine=A_.own(cur());
 if(S.view==='bike'){if(!drag&&mine&&!still&&!reveal)turn+=dt*.16;}else{const t=Math.round(turn/(Math.PI*2))*Math.PI*2;turn=ez(turn,t,4,dt);}
 spin*=Math.exp(-dt*.32);if(spin<.4)spin=0;if(spin&&mine)snd.coast(G.WHEELS[cw()].hub,spin,dt);
 if(reveal)step(dt);
 goal();const q=1-Math.exp(-dt*4.2);cp.lerp(A,q);ct.lerp(B,q);cam.position.copy(cp);cam.lookAt(ct);if(floor.visible)R.render(scene,cam);}
/* ---- pulling the sheet ---- */
function buy(){const k=cur(),p=G.priceOf(k);if(A_.own(k)||A_.purse.c<p||reveal)return;S.view='bike';const s=slot(idx()),kd=kindOf(k),c=new Cloth(kd);c.p.set(rest(kd).p);c.q.set(c.p);const g=rest(kd).geo.clone();s.cover.userData.s.geometry=g;s.cover.userData.s.frustumCulled=false;const from=A_.purse.c;A_.purse.c-=p;A_.purse.b.push(k);A_.bank();addBike(s);s.bike.light(.05);s.pulled=true;reveal={t:0,acc:0,c,g,s,hush:G.FRAMES[k].b==='bat'?1.15:0,from,to:A_.purse.c};turn=-.36;s.g.rotation.y=turn;snd.play('spare-change');if(reveal.hush)snd.hush(2.1);root.classList.add('reveal');ui();}
function step(dt){const r=reveal;r.t+=dt;coins=r.from+(r.to-r.from)*cl(r.t/.7);$('.s-coins b').textContent=fmt(coins);const go=.55+r.hush;if(r.t>go){if(!r.g_){r.g_=1;r.c.grab();snd.whoosh();}r.acc+=Math.min(dt,.05);while(r.acc>1/60){r.acc-=1/60;r.c.pull();}r.c.write(r.g);const u=cl((r.t-go-.95)/.5),m=r.s.cover.userData.m;m.transparent=true;m.opacity=1-u;m.depthWrite=u<.5;
  if(u>=1){r.s.g.remove(r.s.cover);r.s.cover=null;r.g.dispose();reveal=null;root.classList.remove('reveal');coins=r.to;ui();}}}
/* ---- controls and words ---- */
const coin='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f4b740"/><circle cx="12" cy="12" r="4.4" fill="#17191c"/></svg>';
function ui(){const k=cur(),F=G.FRAMES[k],own=A_.own(k),show=own&&!reveal,p=G.priceOf(k),t=tierOf(k),b=G.BRANDS[F.b],T=S.type,me=S.mine[T],pt=paintOf(k),pal=F.paint[pt==='own'?0:pt||0],W=cw(),kind={road:'road bike',gravel:'gravel bike',mtb:'mountain bike'}[T];
 root.dataset.view=S.view;root.classList.toggle('locked',!show);
 $('.s-tabs').innerHTML=Object.entries(G.TYPES).map(([a,n])=>`<button data-type="${a}" aria-pressed="${a===T}">${n}</button>`).join('');
 $('.s-coins').innerHTML=`${coin}<b>${fmt(coins)}</b>`;
 const hidden={junk:'Whatever it is, the tarp cost more.',entry:'Somebody slept on this. The sheet, not the bike.',mid:'Sensible, presumably. The sheet gives nothing away.',high:'The satin is a clue about the price.',dream:'It has its own velvet. You may look at the velvet.'}[t[0]];
 $('.s-name').innerHTML=`<img src="${logoURL(F.b,'#f6f1e6')}" alt="${b.name}"><h1>${show?F.n:'Under the sheet'}</h1><p class="s-ln">${b.ln}</p><p>${show?F.bl:hidden}</p><p class="s-spec">${show?`${F.mat||(T==='mtb'?'Mountain bike':T==='gravel'?'Gravel bike':'Road bike')}, ${G.build(k,W).group}`:`${t[1]} ${kind}. Buy it to find out which one.`}</p>`;
 const a=stat(k,W),c=stat(me,W),mineName=G.FRAMES[me].n,same=k===me,on=P0.bike===k,row=(l,key,u,d=0,sub)=>{const [lo,hi]=RNG[T][key],q=v=>cl(1-(v-lo)/(hi-lo),.04)*100,df=a[key]-c[key],near=Math.abs(df)<(d?.05:.5);return`<div class="s-st"><span>${l}<small>${sub}</small></span><b>${a[key].toFixed(d)} ${u}</b><i><u style="width:${q(a[key])}%"></u>${same?'':`<em style="left:${q(c[key])}%"></em>`}</i><small class="${near?'':df<0?'up':'dn'}">${same?'':near?'Same':`${Math.abs(df).toFixed(d)} ${u} ${key==='kg'?(df<0?'lighter':'heavier'):(df<0?'easier':'harder')}`}</small></div>`;};
 $('.s-stats').innerHTML=`<h2>${same?on?'You ride this one':'Your pick for these roads':`Against your ${mineName}`}</h2>${row('Air drag','air','W',0,`at ${F1} ${SP}`)}${row('Weight','kg',MI?'lb':'kg',1,'with these wheels')}${row('Pavement','road','W',0,`at ${F1} ${SP}`)}${row(T==='mtb'?'Trail':'Gravel','rough','W',0,`at ${F2} ${SP}`)}`;
 const short=p-A_.purse.c;$('.s-act').innerHTML=show?(on?`<button class="s-go" disabled>You ride this one</button>`:`<button class="s-go" data-do="ride">Ride this one</button>`):reveal?'':`<button class="s-go" data-do="buy" ${short>0?'disabled':''}>${coin}Buy for ${fmt(p)}</button>${short>0?`<p>${fmt(Math.ceil(short))} short. ${(h=>h<1.5?'About an hour of riding.':`About ${h} hours of riding.`)(Math.max(1,Math.round(short/200)))}</p>`:''}`;
 $('.s-paint').innerHTML=show?`<span><small>Paint</small>${pt==='own'?'My own color':pal.n}</span><div>${F.paint.map((c,i)=>`<button data-paint="${i}" aria-label="${c.n}" title="${c.n}" aria-pressed="${(pt||0)===i}" style="background:${chip(c)}"></button>`).join('')}</div>`:'';
 $('.s-views').innerHTML=show?Object.entries(VIEWS).map(([a,v])=>`<button data-view="${a}" aria-pressed="${a===S.view}">${v[0]}</button>`).join('')+'<button data-do="spin">Spin the wheel</button>':'';
 $('.s-rail').innerHTML=TIERS.map(x=>{const L=LIST[T].filter(k=>tierOf(k)===x);return`<div style="flex:${L.length}"><span>${x[1]}</span><p>${L.map(q=>{const o=A_.own(q);return`<button data-go="${q}" class="${o?'own':''} ${q===k?'on':''}" aria-label="${o?G.full(q):`${G.BRANDS[G.FRAMES[q].b].name}, under a sheet, ${fmt(G.priceOf(q))} Spare Change`}" ${q===k?'aria-current="true"':''} ${o?`style="--c:${paintOf(q)==='own'?P0.look.bike:chip(G.FRAMES[q].paint[paintOf(q)||0])}"`:''}></button>`;}).join('')}</p></div>`;}).join('');
 const I=idx();$('.s-prev').disabled=I===0||!!reveal;$('.s-next').disabled=I===LIST[T].length-1||!!reveal;}
const ar=l=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${l?'M15 4l-8 8 8 8':'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
$('.s-prev').innerHTML=ar(1);$('.s-next').innerHTML=ar(0);
const go=k=>{if(reveal)return;const L=LIST[S.type],i=L.indexOf(k);if(i<0)return;if(Math.abs(i-pos)>3){pos=i+Math.sign(pos-i)*2.4;for(const [j,s] of slots)if(Math.abs(j-i)>2){drop(s);slots.delete(j);}}S.at[S.type]=k;S.view='bike';spin=0;turn=-.42;ui();},move=d=>{const L=LIST[S.type];go(L[cl(idx()+d,0,L.length-1)]);};
const setType=t=>{if(reveal||t===S.type)return;clear();S.type=t;S.view='bike';spin=0;pos=idx();turn=-.42;lit=0;ui();};
const paint=i=>{const k=cur(),n=G.FRAMES[k].paint.length;if(!A_.own(k)||reveal)return;P0.pt={...P0.pt,[k]:(i+n)%n};A_.save();if(P0.bike===k)A_.apply();rebuild();lit=.55;ui();},step1=d=>{const p=paintOf(cur());paint(p==='own'?0:(p||0)+d);},doSpin=()=>{if(!A_.own(cur())||reveal)return;spin=11;S.view='wheel';ui();};
const ride=()=>{const k=cur();if(!A_.own(k)||reveal)return;S.mine[S.type]=k;P0.mine={...P0.mine,[S.type]:k};P0.bike=k;A_.apply();A_.save();ui();},prime=()=>A_.own(cur())?ride():buy(),types=Object.keys(G.TYPES),view=()=>{if(!A_.own(cur())||reveal)return;const L=Object.keys(VIEWS);S.view=L[(L.indexOf(S.view)+1)%L.length];ui();};
const DO={ride,buy,spin:doSpin,close:()=>close()};
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,f=document.activeElement===b;if(d.type)setType(d.type);else if(d.go)go(d.go);else if(d.paint)paint(+d.paint);else if(d.view){S.view=d.view;ui();}else if(d.do)DO[d.do]();else if(b.classList.contains('s-prev'))move(-1);else if(b.classList.contains('s-next'))move(1);
 if(f&&!b.isConnected){const a=['type','go','paint','view','do'].find(a=>d[a]);if(a)$(`button[data-${a}="${d[a]}"]`)?.focus({preventScroll:true});}});
// arrows and controllers: left and right walk the row, up and down change the paint, the shoulder buttons change the kind of bike
const nav=d=>{if(d==='left')move(-1);else if(d==='right')move(1);else if(d==='up')step1(-1);else if(d==='down')step1(1);else if(d==='prev'||d==='next')setType(types[(types.indexOf(S.type)+(d==='next'?1:2))%3]);else if(d==='ok')prime();else if(d==='back'){if(S.view!=='bike'){S.view='bike';ui();}else close();}return true;};
const keys=e=>{if(!api.open||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='escape')nav('back');else if(k==='v')view();else if(k==='s')doSpin();else return;e.preventDefault();e.stopImmediatePropagation();};addEventListener('keydown',keys,true);
let drag=null;const st=$('.s-stage');st.addEventListener('pointerdown',e=>{drag=e.clientX;st.setPointerCapture(e.pointerId);});st.addEventListener('pointermove',e=>{if(drag===null)return;turn+=(e.clientX-drag)*.008;drag=e.clientX;});for(const n of['pointerup','pointercancel'])st.addEventListener(n,()=>drag=null);
let sw=0;function size(){const w=innerWidth,h=innerHeight,d=A_.test||Math.min(devicePixelRatio||1,A_.pr);if(sw===w+h*1e4+d)return;sw=w+h*1e4+d;R.setPixelRatio(d);R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();}
function close(){if(!api.open||reveal)return;api.open=false;spin=0;root.classList.remove('ready','on','modal');api.live=false;clear();A_.closed();}
// if frames come slowly, draw fewer pixels
let ft=0,fn=0,q=1;function pace(dt){ft+=dt;if(++fn<45)return;const f=fn/ft;ft=fn=0;if(f<40&&q>.55){q-=.15;R.setPixelRatio(Math.min(devicePixelRatio||1,A_.pr)*q);R.setSize(innerWidth,innerHeight);}}
const api={open:false,root,S,nav,go,setType,paint,buy,ride,prime,view:v=>{S.view=v;ui();},spin:doSpin,close,get busy(){return!!reveal;},
 show(){if(api.open)return;api.open=true;unit();range();coins=A_.purse.c;S.type=G.FRAMES[P0.bike].t;for(const t in G.TYPES)S.at[t]=S.mine[t]=first(t);S.view='bike';pos=idx();turn=-.42;lit=0;root.classList.add('on','modal');ui();
  setTimeout(()=>{rest('drop');rest('flat');size();goal();cp.copy(A).multiplyScalar(1.25);ct.copy(B);tick(.016);root.classList.add('ready');$('.s-act .s-go:not([disabled])')?.focus({preventScroll:true});api.live=true;},40);},
 tick(dt){if(!api.live)return;size();if(!A_.test)pace(dt);tick(Math.min(.05,dt));},
 // for the tests: let time pass without drawing it
 run(sec,h=.05){const v=floor.visible;floor.visible=false;for(let t=0;t<sec;t+=h)tick(h);floor.visible=v;tick(.0001);}};
return api;}
