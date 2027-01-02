// This build requires the Bikely shell. The relay sets frame-ancestors to its exact origin.
if(parent===window||!document.referrer||new URL(document.referrer).origin===location.origin){
 window.keep=new Promise(()=>{});
 addEventListener('DOMContentLoaded',()=>{document.body.textContent='Open Indoor ride in Bikely to play.';});
}else{
 window.keep=new Promise(resolve=>{
  const origin=new URL(document.referrer).origin;
  function applyTheme(value){
   if(value==='dark'||value==='light')document.documentElement.dataset.atlas=value;
  }
  addEventListener('message',e=>{
   if(e.source===parent&&e.origin===origin&&e.data?.type==='cyclissimo-theme')applyTheme(e.data.theme);
  });
  const timeout=setTimeout(()=>{
   document.body.textContent='Could not start the ride. Reopen Ride Indoors in Bikely.';
  },20000);
  function init(e){
   if(e.source!==parent||e.origin!==origin||e.data?.type!=='cyclissimo-load')return;
   clearTimeout(timeout);removeEventListener('message',init);
   applyTheme(e.data.theme);
   window.rideSession={progress:e.data.progress,origin,deviceKey:e.data.deviceKey,defaults:e.data.defaults};
   resolve();
  }
  addEventListener('message',init);
  parent.postMessage({type:'cyclissimo-ready'},origin);
 });
}
