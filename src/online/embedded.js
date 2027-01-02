import {FRAMES,WHEELS} from '../garage.js';
// Embedded rides use a per-frame store. Only the six progress fields enter the save. FIT exports require a separate user action.
export function embedded({progress,origin}){
 const data=new Map();
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 if(progress){
  const {xp,spareChange,bikes,wheels,bike}=progress;
  const ids=(a,table)=>Array.isArray(a)&&a.length<=Object.keys(table).length&&a.every(id=>typeof id==='string'&&Object.hasOwn(table,id));
  if(progress.version!==1||![xp,spareChange].every(n=>Number.isFinite(n)&&n>=0&&n<=1e8)||
    !ids(bikes,FRAMES)||!ids(wheels,WHEELS)||(bike!==null&&!bikes.includes(bike)))throw Error('Invalid game progress');
  storage.setItem('cyclissimo.purse',JSON.stringify({xp,spareChange,bikes,wheels}));
  if(bike)storage.setItem('cyclissimo.settings',JSON.stringify({bike}));
 }
 let timer,previous='';
 function save(){
  clearTimeout(timer);timer=null;
  const {xp,spareChange,bikes,wheels}=JSON.parse(storage.getItem('cyclissimo.purse'));
  const selected=JSON.parse(storage.getItem('cyclissimo.settings'))?.bike;
  const state={version:1,xp,spareChange,bikes,wheels,bike:bikes.includes(selected)?selected:bikes[0]??null};
  const value=JSON.stringify(state);
  if(previous!==value){parent.postMessage({type:'cyclissimo-progress',progress:state},origin);previous=value;}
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
 return {storage,offerRide,saver:{touch(k){if(!timer&&(k==='purse'||k==='settings'))timer=setTimeout(save,1000);},
  save,flush:save,html:()=>'<p class="hint">Bikely saves XP, Spare Change, bikes, wheels and your selected bike. Other settings last for this session.</p>'}};
}
