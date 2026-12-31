// Autosave: when a ride ends the whole save goes to one file in a folder the rider picked, with a wheel turning in the corner.
// Progress is always in the browser as well. The file is what survives a cleared browser or a new computer.
import {collect,parse,apply,about,ahead} from './save.js';
export const FILE='Cycletropolis save.json';const UNDO='cycletropolis.before-load';
const WHEEL=`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" stroke-width="5"/><g stroke="currentColor" stroke-width="1.800">${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return`<path d="M24 24L${(24+18*Math.cos(a)).toFixed(1)} ${(24+18*Math.sin(a)).toFixed(1)}"/>`;}).join('')}</g><circle cx="24" cy="24" r="4" fill="currentColor"/><path d="M24 4a20 20 0 0117.300 10" fill="none" stroke="#ff6f59" stroke-width="5"/></svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),wait=ms=>new Promise(r=>setTimeout(r,ms));
// the picked folder is remembered in IndexedDB, the one place a folder can be kept
const db=(mode,f)=>new Promise((res,rej)=>{const q=indexedDB.open('cycletropolis',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>rej(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('kv',mode),r=f(t.objectStore('kv'));t.oncomplete=()=>{d.close();res(r.result);};t.onerror=t.onabort=()=>{d.close();rej(t.error);};};});

export class Autosave{
 // o: {changed(), confirm(title,html,yes,no) -> Promise<boolean>}
 constructor(o){this.o=o;this.dir=null;this.ok=false;this.last=null;this.err='';this.can='showDirectoryPicker'in window;this.busy=Promise.resolve();
  this.ready=db('readonly',s=>s.get('dir')).then(async d=>{if(d){this.dir=d;this.ok=await d.queryPermission({mode:'readwrite'})==='granted';this.o.changed();}}).catch(()=>{});}
 // Chrome forgets the permission when the game closes, unless the rider chose "Allow on every visit". Asking needs a recent click
 async allowed(ask){if(!this.dir)return this.ok=false;const m={mode:'readwrite'};let p=await this.dir.queryPermission(m);if(p!=='granted'&&ask)try{p=await this.dir.requestPermission(m);}catch{}return this.ok=p==='granted';}
 // a ride ended. Rides that end close together wait their turn
 rideEnded(){return this.busy=this.busy.then(()=>this.run());}
 async run(){this.spin('Saving');const t=performance.now();let msg='Saved';try{await this.ready;this.err='';if(!this.dir)msg='Saved in this browser';else if(await this.allowed(true))await this.write();else{this.err='Chrome needs your OK to use the save folder again.';msg='Saved in this browser only';}}
  catch(e){this.err=e.name==='NotFoundError'?'The save folder is gone. Pick it again.':`The save file could not be written (${e.message}).`;msg='Saved in this browser only';}
  await wait(Math.max(0,1500-(performance.now()-t)));this.spin(msg,true);this.o.changed();}
 async read(){let h;try{h=await this.dir.getFileHandle(FILE);}catch(e){if(e.name==='NotFoundError')return null;throw e;}return(await h.getFile()).text();}
 async put(name,text){const h=await this.dir.getFileHandle(name,{create:true}),w=await h.createWritable();try{await w.write(text);}catch(e){await w.abort().catch(()=>{});throw e;}await w.close();}
 // The file may hold progress this browser never had: another computer sharing the folder, or an emptied browser. Keep a copy then
 async write(){const mine=collect(localStorage),old=await this.read();if(old){let keep;try{keep=ahead(parse(old),mine);}catch{keep=true;}if(keep)await this.put(`Cycletropolis save, kept ${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.json`,old);}
  await this.put(FILE,JSON.stringify(mine));this.last=mine.at;}
 async choose(){let d;try{d=await showDirectoryPicker({id:'cycletropolis',mode:'readwrite',startIn:'documents'});}catch(e){if(e.name==='AbortError')return;this.err=e.message;this.o.changed();return;}
  this.dir=d;this.ok=true;this.err='';await db('readwrite',s=>s.put(d,'dir')).catch(()=>{});
  try{const t=await this.read();if(t){let s=null;try{s=parse(t);}catch{}if(s&&ahead(s,collect(localStorage))&&await this.load(s,'There is already a save in this folder','Keep what I have here'))return;}await this.write();}catch(e){this.err=`The save file could not be written (${e.message}).`;}this.o.changed();}
 async again(){if(await this.allowed(true))try{await this.write();this.err='';}catch(e){this.err=e.message;}this.o.changed();}
 // read a save from any file, show what is in it, and replace this browser's progress with it
 open(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{if(f.size>8e6)throw Error('That file is not a Cycletropolis save.');await this.load(parse(await f.text()),'Load this save?');}catch(e){this.err=e.message;this.o.changed();}};i.click();}
 async load(s,title,no='Cancel'){const now=collect(localStorage),L=(n,q)=>{const a=about(q);return`<p><b>${n}:</b> level ${a.level}, ${a.coins.toLocaleString('en-US')} Spare Change, ${a.rides} ${a.rides===1?'ride':'rides'}, ${a.prs} PRs${a.last?`, last ride ${new Date(a.last).toLocaleDateString()}`:''}</p>`;};
  if(!await this.o.confirm(title,`${L('The save',s)}${L('This browser',now)}<p>Loading replaces what is in this browser. You can undo it under Options, Save file.</p>`,'Load the save',no))return false;
  localStorage.setItem(UNDO,JSON.stringify(now));apply(localStorage,s);location.reload();return true;}
 undo(){const t=localStorage.getItem(UNDO);if(!t)return;apply(localStorage,parse(t));localStorage.removeItem(UNDO);location.reload();}
 copy(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(collect(localStorage))],{type:'application/json'}));a.download=FILE;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
 spin(t,done){let e=document.querySelector('#saving');if(!e){e=document.createElement('div');e.id='saving';e.setAttribute('role','status');document.body.append(e);}e.innerHTML=WHEEL+`<span>${t}</span>`;e.className=done?'on done':'on';clearTimeout(this.off);if(done)this.off=setTimeout(()=>e.classList.remove('on'),2200);}
 // the Save file page in Options
 html(){const undo=localStorage.getItem(UNDO)?'<button class="btn q sm" data-sv="undo">Undo the last load</button>':'',at=this.last?`Last saved at ${new Date(this.last).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}.`:'Saves each time you end a ride.';
  return`<div class="dev ${this.ok?'on':''}"><i class="dot"></i><div><b>${this.dir?esc(this.dir.name):'Save location'}</b><span>${!this.can?'This browser cannot save to a folder by itself. Use Google Chrome on a computer, or download a copy.':!this.dir?'Pick a folder and the game saves your progress there after every ride.':this.ok?`${esc(FILE)}. ${at}`:'Chrome will ask for your OK when your next ride ends. Choose Allow on every visit to stop it asking.'}</span></div>${this.can?`${this.dir&&!this.ok?'<button class="btn q sm" data-sv="again">Allow</button>':''}<button class="btn q sm" data-sv="choose">${this.dir?'Change':'Choose folder'}</button>`:'<button class="btn q sm" data-sv="copy">Download a copy</button>'}</div>${this.err?`<div class="err">${esc(this.err)}</div>`:''}
  <div class="sec"><label>Load a save</label><p class="hint">Bring your progress to a new computer or browser. Pick the file named ${esc(FILE)}.</p><div class="row"><button class="btn q sm" data-sv="open">Load a save file</button>${undo}</div></div><p class="hint">The save holds your level, Spare Change, bikes, parts, wear, PRs, best power, stamps, kits, settings and your last 60 rides. A folder that syncs, such as Google Drive or iCloud Drive, gives you a backup too.</p>`;}
 click(k){this[{choose:'choose',again:'again',open:'open',undo:'undo',copy:'copy'}[k]]?.();}
}
