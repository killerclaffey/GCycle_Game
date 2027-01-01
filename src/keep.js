// Chrome sometimes hands a page opened as a file an empty localStorage for that one visit, and drops what is written to it
// (seen in 159, about 1 load in 10, never at a web address). The saved game is still there and a reload finds it. IndexedDB
// does not have the problem, so it remembers whether there should be a saved game. The game waits for its answer, at most 3 seconds.
window.keep=new Promise(ok=>{setTimeout(ok,3000);if(location.protocol!=='file:'||!window.indexedDB)return ok();const has=()=>{try{return ['cyclissimo.settings','rainshadow.settings'].some(k=>localStorage.getItem(k)!==null);}catch{return true;}},was=has();
 const q=indexedDB.open('cyclissimo.keep',1);q.onerror=()=>ok();q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>{const s=()=>q.result.transaction('k','readwrite').objectStore('k');
  if(was){s().put(0,'saved');return ok();}
  const g=s().get('saved');g.onsuccess=()=>{const n=g.result;if(n===undefined){const t=setInterval(()=>{if(has()){clearInterval(t);s().put(0,'saved');}},1000);return ok();}if(n>=12){s().put(0,'saved');return ok();}const w=s().put(n+1,'saved');w.transaction.oncomplete=()=>location.reload();};};});

// Only a dedicated embedded game requests progress. Never send an existing browser save to a parent.
if(parent!==window&&location.pathname==='/cyclissimo/'&&new URLSearchParams(location.search).get('bikely')==='1'){
 window.keep=new Promise(resolve=>{
  const origin=new URL(document.referrer).origin;
  function init(e){
   if(e.source!==parent||e.origin!==origin||e.data?.type!=='cyclissimo-load')return;
   removeEventListener('message',init);
   window.rideSession={progress:e.data.progress,origin};
   resolve();
  }
  addEventListener('message',init);
  parent.postMessage({type:'cyclissimo-ready'},origin);
 });
}
