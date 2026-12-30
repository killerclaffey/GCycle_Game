// Bluetooth: FTMS smart trainer control, cycling-power fallback, heart-rate strap.
// Byte layouts follow the Bluetooth SIG Fitness Machine Service 1.0.
const S={ftms:0x1826,cps:0x1818,csc:0x1816,hr:0x180d,bat:0x180f};
const C={bike:0x2ad2,cp:0x2ad9,status:0x2ada,feat:0x2acc,prange:0x2ad8,cpm:0x2a63,hrm:0x2a37};
export const enc={
 request:()=>new Uint8Array([0x00]),start:()=>new Uint8Array([0x07]),reset:()=>new Uint8Array([0x01]),
 power(w){const b=new DataView(new ArrayBuffer(3));b.setUint8(0,0x05);b.setInt16(1,Math.round(w),true);return new Uint8Array(b.buffer);},
 sim({wind=0,grade=0,crr=.004,cw=.51}){const b=new DataView(new ArrayBuffer(7));b.setUint8(0,0x11);b.setInt16(1,Math.round(wind*1000),true);b.setInt16(3,Math.round(grade*10000),true);b.setUint8(5,Math.min(255,Math.round(crr*10000)));b.setUint8(6,Math.min(255,Math.round(cw*100)));return new Uint8Array(b.buffer);}};
export function parseBike(v){let o=2;const f=v.getUint16(0,true),r={},need=n=>o+n<=v.byteLength;const u16=()=>{const x=v.getUint16(o,true);o+=2;return x;};
 if(!(f&1)&&need(2))r.speed=u16()/100;if(f&2&&need(2))u16();if(f&4&&need(2))r.cadence=u16()/2;if(f&8&&need(2))u16();if(f&16&&need(3))o+=3;if(f&32&&need(2))o+=2;if(f&64&&need(2)){r.power=v.getInt16(o,true);o+=2;}if(f&128&&need(2))o+=2;if(f&256&&need(5))o+=5;if(f&512&&need(1)){const h=v.getUint8(o);if(h)r.hr=h;}return r;}
export function parseCPM(v,st){const f=v.getUint16(0,true);const r={power:v.getInt16(2,true)};let o=4;if(f&1)o+=1;if(f&4)o+=2;if(f&16)o+=6;if(f&32&&o+4<=v.byteLength){const n=v.getUint16(o,true),t=v.getUint16(o+2,true);if(st.n!==undefined){const dn=(n-st.n)&0xffff,dt=(t-st.t)&0xffff;if(dn&&dt&&dn<8){r.cadence=dn*60*1024/dt;st.at=performance.now();}else if(performance.now()-(st.at||0)>2600)r.cadence=0;}st.n=n;st.t=t;}return r;}
export const parseHR=v=>v.getUint8(0)&1?v.getUint16(1,true):v.getUint8(1);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
class Emitter extends EventTarget{emit(t,d){this.dispatchEvent(new CustomEvent(t,{detail:d}));}on(t,f){this.addEventListener(t,e=>f(e.detail));return this;}}
export class Trainer extends Emitter{
 constructor(){super();this.state='off';this.power=0;this.cadence=0;this.last=0;this.canControl=false;this.name='';this.mode=null;this.sent=null;this.queue=Promise.resolve();}
 static available(){return typeof navigator!=='undefined'&&!!navigator.bluetooth;}
 set(s,m){this.state=s;this.emit('state',{state:s,msg:m});}
 async connect(){if(!Trainer.available())throw new Error('This browser has no Bluetooth. Open the game in Google Chrome or Microsoft Edge.');
  const dev=await navigator.bluetooth.requestDevice({filters:[{services:[S.ftms]},{services:[S.cps]},{namePrefix:'KICKR'},{namePrefix:'Wahoo'}],optionalServices:[S.ftms,S.cps,S.csc,S.bat]});
  if(this.dev&&this.dev!==dev){this.bye=true;try{this.dev.gatt.disconnect();}catch{}}
  this.dev=dev;this.name=dev.name||'Smart trainer';if(!dev._rs){dev._rs=true;dev.addEventListener('gattserverdisconnected',()=>{if(this.dev===dev)this.lost();});}this.bye=false;await this.open();}
 async open(){this.set('connecting');this.canControl=false;this.cp=null;const g=await this.dev.gatt.connect();let got=false;
  try{const s=await g.getPrimaryService(S.ftms);const d=await s.getCharacteristic(C.bike);d.addEventListener('characteristicvaluechanged',e=>this.data(parseBike(e.target.value),'ftms'));await d.startNotifications();got=true;
   try{const cp=await s.getCharacteristic(C.cp);cp.addEventListener('characteristicvaluechanged',e=>this.reply(e.target.value));await cp.startNotifications();this.cp=cp;const ok=await this.cmd(enc.request());if(!ok)throw new Error('control refused');await this.cmd(enc.start(),true);this.canControl=true;}catch(e){this.cp=null;this.ctlErr=e.message;}
  }catch(e){this.svcErr=e.message;}
  if(!got||this.needPower){try{const s=await g.getPrimaryService(S.cps),c=await s.getCharacteristic(C.cpm),st={};c.addEventListener('characteristicvaluechanged',e=>this.data(parseCPM(e.target.value,st),'cps'));await c.startNotifications();got=true;}catch(e){}}
  if(!got){this.bye=true;this.dev.gatt.disconnect();this.set('off');throw new Error('Connected, but it did not offer trainer data. Update the KICKR CORE firmware in the Wahoo app, then try again.');}
  this.sent=null;this.deaf=false;this.miss=0;this.tries=0;this.set('on');}
 data(r,src){this.last=performance.now();if(r.power!==undefined)this.power=Math.max(0,r.power);if(r.cadence!==undefined){this.cadence=r.cadence;this.hasCad=true;}if(r.speed!==undefined)this.wheel=r.speed;if(r.hr)this.emit('hr',r.hr);this.packets=(this.packets||0)+1;}
 reply(v){if(v.getUint8(0)===0x80&&this.pend&&v.getUint8(1)===this.pend.op){this.pend.res(v.getUint8(2)===1);this.pend=null;}}
 // one write at a time, each waits for the trainer to answer
 cmd(b,soft){const run=async()=>{if(!this.cp)return false;const p=new Promise(res=>{this.pend={op:b[0],res};});try{await(this.cp.writeValueWithResponse?this.cp.writeValueWithResponse(b):this.cp.writeValue(b));}catch(e){this.pend=null;if(soft)return false;throw e;}return Promise.race([p,wait(1800).then(()=>false)]);};const r=this.queue.then(run,run);this.queue=r.catch(()=>{});return r;}
 // call often: only sends on change and at most every 700 ms, newest value wins
 control(want){if(this.state!=='on'||!this.canControl||this.busy)return;const now=performance.now(),p=this.sent;if(p&&now-p.t<(want.quick?250:700))return;
  if(p&&p.mode===want.mode&&(want.mode==='erg'?Math.abs(p.w-want.w)<1:Math.abs(p.grade-want.grade)<.0008&&Math.abs(p.crr-want.crr)<.0004&&Math.abs(p.cw-want.cw)<.03)&&now-p.t<12000)return;
  this.busy=true;const b=want.mode==='erg'?enc.power(want.w):enc.sim(want);this.cmd(b).then(ok=>{if(ok){this.sent={...want,t:performance.now()};this.miss=0;this.acks=(this.acks||0)+1;if(this.deaf){this.deaf=false;this.emit('ack');}this.emit('sent',want);}else{this.sent={...want,t:performance.now()-400,grade:9,w:-1};if(++this.miss>=4){this.miss=0;if(!this.deaf){this.deaf=true;this.emit('ack');}return this.cmd(enc.request(),true);}}}).catch(()=>{}).finally(()=>this.busy=false);}
 fresh(){return this.state==='on'&&performance.now()-this.last<3500;}
 async lost(){this.power=0;this.cadence=0;this.canControl=false;this.busy=false;if(this.pend){this.pend.res(false);this.pend=null;}if(this.bye){this.set('off');return;}this.set('lost','Trainer dropped out. Reconnecting.');
  for(let i=0;i<12&&!this.bye;i++){await wait(Math.min(8000,900*1.5**i));if(this.bye)return;try{await this.open();return;}catch(e){if(this.bye){this.set('off');return;}this.set('lost','Trainer dropped out. Reconnecting.');}}this.set('off','Could not get the trainer back. Pedal to wake it, then connect again.');}
 async disconnect(){this.bye=true;if(this.canControl)try{await this.cmd(enc.sim({grade:0}),true);}catch{}try{this.dev?.gatt.disconnect();}catch{}this.set('off');}
}
export class HeartRate extends Emitter{constructor(){super();this.bpm=0;this.state='off';}
 async connect(){const d=await navigator.bluetooth.requestDevice({filters:[{services:[S.hr]}]});this.dev=d;d.addEventListener('gattserverdisconnected',()=>{this.bpm=0;this.state='off';this.emit('state');if(!this.bye)setTimeout(()=>this.open().catch(()=>{}),2500);});await this.open();}
 async open(){const g=await this.dev.gatt.connect(),s=await g.getPrimaryService(S.hr),c=await s.getCharacteristic(C.hrm);c.addEventListener('characteristicvaluechanged',e=>{this.bpm=parseHR(e.target.value);this.last=performance.now();});await c.startNotifications();this.state='on';this.emit('state');}
}
// Keyboard rider, for trying the game without a trainer
const clampF=c=>c>118?Math.max(.15,1-(c-118)/24):c<42?Math.max(.45,.45+c/76):1; // spinning out, or grinding
export class Demo{constructor(){this.target=165;this.power=0;this.cadence=0;this.t=0;this.on=true;}
 update(dt,grade){this.t+=dt;const f=this.gc?clampF(this.gc):1;const w=this.on?Math.max(0,this.target*f*(1+.05*Math.sin(this.t*.9)+.03*Math.sin(this.t*2.3))):0;this.power+=(w-this.power)*Math.min(1,dt*2);const c=w>0?(this.gc||88-Math.max(0,grade)*210)+2*Math.sin(this.t*.4):0;this.cadence+=(c-this.cadence)*Math.min(1,dt*1.8);}}
