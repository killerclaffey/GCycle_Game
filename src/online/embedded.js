import {FRAMES,WHEELS,wheelPrice,DEFW,STOCK,PAINTS} from '../garage.js';
import {DEF} from '../rider.js';
import {PREFIX,NOT_SAVED} from '../save.js';

// The browser keeps hardware and private history in the host's opaque rider partition.
// Only the allowlisted game fields below cross the frame boundary. No ride file or scene.
const localKeys=[...NOT_SAVED,'rides','serial','padmap'];
const deviceFields=['quality','roll','hrT','ergW'];
const prefs=['name','kg','ftp','hrM','units','feel','assist','real','physics','gearing','own',
 'time','world','rbar','panels','drizzle','wind','events','wearOn','fx','hub','zwBuzz','zwButtons','pwr','cadSource','autoLink'];
const appearance=['skin','hair','jersey','accent','shorts','helmet','bike','socks','eyes','trim2','style','pattern','build','quirk','fc'];
const records=['done','stamps','eggs','rode-cloud','kits','trio','trickn','tricks','prs','pbs','medals','races','training'];
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]));
const safeText=s=>s.replace(/[<>\p{Cc}\p{Cf}]/gu,'');
const pairs=(o,fn)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,fn(v)]));
function equipment(s,purse,wear){
 const owned=o=>pick(o||{},purse.bikes);
 const fit=pairs(owned(s.fit),items=>pairs(items,item=>{
  const part=pick(item,['k','c','b','t']);
  if(part.t)part.t=safeText(part.t);
  return part;
 }));
 return {parts:purse.parts||[],fit,wear:owned(wear),pt:owned(s.pt),mine:s.mine||{},wh:s.wh||{}};
}
function preferences(s){
 const fields=pick(s,prefs);
 if(fields.name)fields.name=safeText(fields.name);
 if(s.look)fields.look=pick(s.look,appearance);
 return fields;
}
export function embedded({progress,origin,deviceKey,defaults}){
 const data=new Map();
 const scoped=typeof deviceKey==='string'&&/^[a-f0-9-]{36}$/.test(deviceKey);
 const partition=PREFIX+'device.'+deviceKey+'.';
 const volume=n=>Number.isFinite(n)&&n>=0&&n<=1;
 const read=k=>JSON.parse(data.get(PREFIX+k)??'null');
 const seed=(k,v)=>data.set(PREFIX+k,JSON.stringify(v));
 let localFailed=false;
 const warn=()=>{
  if(!localFailed)parent.postMessage({type:'cyclissimo-storage-error'},origin);
  localFailed=true;
 };
 if(scoped){
  for(const k of [...localKeys,'settings']){
   try{
    const v=JSON.parse(window.localStorage.getItem(partition+k));
    if(v!==null)seed(k,k==='settings'?pick(v,deviceFields):v);
   }catch{warn();}
  }
 }
 const storage={
  getItem:k=>data.get(k)??null,
  setItem(k,v){
   data.set(k,v);
   const name=k.slice(PREFIX.length);
   if(!scoped||!(name==='settings'||localKeys.includes(name)))return;
   try{
    const value=name==='settings'?JSON.stringify(pick(JSON.parse(v),deviceFields)):v;
    window.localStorage.setItem(partition+name,value);
   }catch{warn();}
  },
  removeItem(k){
   data.delete(k);
   if(scoped)try{window.localStorage.removeItem(partition+k.slice(PREFIX.length));}catch{warn();}
  }
 };
 const settings=read('settings')||{};
 if(Number.isInteger(defaults?.hrM)&&defaults.hrM>=120&&defaults.hrM<=230)settings.hrM=defaults.hrM;
 if(Number.isFinite(defaults?.ftp)&&defaults.ftp>=50&&defaults.ftp<=600)settings.ftp=defaults.ftp;
 if(progress){
  const {xp,spareChange,bikes,wheels,bike,menuMusic,garage,preferences:fields}=progress;
  const ids=(a,table)=>Array.isArray(a)&&a.length<=Object.keys(table).length&&a.every(id=>typeof id==='string'&&Object.hasOwn(table,id));
  if(progress.version!==1||(menuMusic!==undefined&&!volume(menuMusic))||![xp,spareChange].every(n=>Number.isFinite(n)&&n>=0&&n<=1e8)||
    !ids(bikes,FRAMES)||!ids(wheels,WHEELS)||(bike!==null&&!bikes.includes(bike)))throw Error('Invalid game progress');
  seed('purse',{xp,spareChange,bikes,wheels,parts:garage?.parts||[]});
  if(bike)settings.bike=bike;
  if(volume(menuMusic))settings.music=menuMusic;
  if(scoped){
   if(fields){
    Object.assign(settings,pick(fields,prefs));
    if(fields.look)settings.look={...DEF,...pick(fields.look,appearance)};
   }
   if(garage){
    Object.assign(settings,pick(garage,['mine','pt','fit']));
    settings.ptv=PAINTS;
    seed('wear',garage.wear||{});
   }
   settings.wh={};
   for(const type of Object.keys(DEFW)){
    settings.wh[type]=[garage?.wh?.[type],DEFW[type],...wheels,STOCK[type]].find(id=>
     WHEELS[id]?.t===type&&(!wheelPrice(id)||wheels.includes(id)));
   }
   for(const [k,v] of Object.entries(pick(progress.records||{},records)))seed(k,v);
  }
 }
 seed('settings',settings);
 let previous='',scheduled=false;
 function save(){
  scheduled=false;
  const purse=read('purse');
  if(!purse)return;
  const {xp,spareChange,bikes,wheels}=purse,s=read('settings')||{};
  const state={version:1,xp,spareChange,bikes,wheels,bike:bikes.includes(s.bike)?s.bike:bikes[0]??null};
  if(volume(s.music))state.menuMusic=s.music;
  if(scoped){
   state.garage=equipment(s,purse,read('wear'));
   state.preferences=preferences(s);
   state.records={};
   for(const k of records){
    const v=read(k);
    if(v!==null)state.records[k]=v;
   }
   for(const w of state.records.training?.own||[])w.name=safeText(w.name);
  }
  const value=JSON.stringify(state);
  if(previous!==value){parent.postMessage({type:'cyclissimo-progress',progress:state},origin);previous=value;}
 }
 // Coalesce the synchronous writes of a purchase before sending the balance and fit.
 function touch(k){
  if(k!=='settings'&&k!=='purse'&&k!=='wear'&&!records.includes(k))return;
  if(!scoped&&k==='settings'){save();return;}
  if(!scheduled){scheduled=true;queueMicrotask(()=>{if(scheduled)save();});}
 }
 function restart(){
  save();
  if(scoped&&!localFailed)parent.postMessage({type:'cyclissimo-restart'},origin);
  else warn();
 }
 function offerRide(makeFile){
  const button=document.createElement('button');
  button.className='btn q';
  button.textContent='Review in Bikely';
  button.onclick=()=>{
   const file=makeFile().slice().buffer;
   parent.postMessage({type:'cyclissimo-fit',file},origin,[file]);
  };
  return button;
 }
 return {storage,offerRide,restart,saver:{touch,save,flush:save,html:()=>scoped?
  '<p class="hint">Bikely saves your rider, bike setup, purchases, training and records. Graphics, equipment profiles, device connections, gamepad layout and ride summaries stay in this browser. Review a ride to add it to Bikely activities.</p>':
  '<p class="hint">Limited save support. Reopen the game from Bikely to save all settings.</p>'}};
}
