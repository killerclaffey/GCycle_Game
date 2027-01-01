import {worlds} from '../map.js';
import {GroupRide} from './group.js';
import {cleanLook,cleanName} from './protocol.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function live(c){
 const fields={nickname:'Rider',code:''};
 let socket,room,active=false,error='',timer,request;
 const origin=window.rideSession.origin;
 addEventListener('message',e=>{
  if(e.source!==parent||e.origin!==origin||!request||e.data?.type!=='cyclissimo-ticket'||e.data.request!==request.id)return;
  const {create,code}=request;
  request=null;
  if(!e.data.ticket)return reset('Sign in to Bikely to start a ride.');
  openRoom(create,code,e.data.ticket);
 });
 const backend={now:Date.now,channel:()=>({
  send:p=>{if(socket?.readyState===1&&socket.bufferedAmount<8192)socket.send(JSON.stringify(p));},
  close:()=>{}
 })};
 const G=new GroupRide(c.group,backend,null);
 function reset(msg=''){
  clearTimeout(timer);
  const old=socket;
  socket=null;request=null;room=null;error=msg;active=false;G.leave();old?.close();c.refresh();
 }
 function connect(create){
  if(socket||request)return;
  const code=fields.code.trim().toUpperCase();
  if(!create&&!/^[A-F0-9]{10}$/.test(code))return reset('Enter the ten characters of the ride code.');
  request={id:crypto.randomUUID(),create,code};
  parent.postMessage({type:'cyclissimo-ticket',request:request.id},origin);
  error='';c.refresh();
  timer=setTimeout(()=>reset('Connection timed out.'),16000);
 }
 function openRoom(create,code,ticket){
  let ws;
  try{ws=new WebSocket('wss://'+location.host+'/cyclissimo/live');}
  catch{return reset('Connection unavailable.');}
  clearTimeout(timer);
  socket=ws;error='';c.refresh();
  timer=setTimeout(()=>reset('Connection timed out.'),12000);
  ws.onopen=()=>{
   if(socket!==ws)return;
   const {world,route}=c.here();
   ws.send(JSON.stringify({...(create?{type:'create',world,route}:{type:'join',code}),
    ticket,name:cleanName(fields.nickname),look:cleanLook(c.start().look)}));
  };
  ws.onclose=e=>{
   if(socket!==ws)return;
   if(active)c.group.toast('Group disconnected. Your ride continues solo.');
   reset(e.reason||'Disconnected. Check the server and try again.');
  };
  ws.onmessage=e=>{
   if(socket!==ws||typeof e.data!=='string'||e.data.length>32768)return;
   let p;
   try{p=JSON.parse(e.data);}catch{return;}
   if(p?.type==='room'){
    if(!Array.isArray(p.members)||p.members.length>12||!p.members.every(m=>typeof m?.id==='string')||
      !p.members.some(m=>m.id===p.you)||typeof p.id!=='string'||typeof p.world!=='string'||typeof p.route!=='string')return;
    clearTimeout(timer);
    if(!worlds().some(w=>w.k===p.world&&w.ROUTES.some(r=>r.id===p.route)))return reset('This course is unavailable.');
    room={...p,name:'Group '+p.id};
    G.id=p.you;
    G.members=new Map(p.members.map(m=>[m.id,m]));
    for(const id of G.R.keys())if(!G.members.has(id))G.drop(id);
    c.refresh();
   }else if(active&&G.members.has(p?.from))G.hear(p.from,p.data);
  };
 }
 const input=(key,label,n)=>`<label class="fld">${label}<input data-of="${key}" maxlength="${n}" value="${esc(fields[key])}"></label>`;
 const button=(key,label)=>`<button class="btn sm" data-on="${key}">${label}</button>`;
 return {G,
  html(){
   const h=c.here();
   return `<div class="sec"><h3>Group ride</h3>${error?`<p class="err">${esc(error)}</p>`:''}`+
    (room?`<div class="svf"><small>Share this ride code</small><b>${esc(room.id)}</b><span>${esc(c.find(room))}</span>
     <span>${room.members.map(m=>esc(cleanName(m.name))).join(', ')}</span></div>
     <div class="row">${button('ride','Ride')}${button('leave','Leave group')}</div>`:
     socket||request?'Connecting… '+button('leave','Cancel'):
     `<p class="hint">Anyone with the code can join. Share your nickname, appearance, road position, speed, watts and cadence with up to 11 other riders.</p>
      ${input('nickname','Nickname',18)}
      <p class="hint">Create a ride on ${esc(h.name)}. Pick a different course under Routes.</p>
      ${button('make','Create group ride')}
      <div class="row">${input('code','Ride code',10)}${button('join','Join')}</div>`)+'</div>';
  },
  input(e){const k=e.dataset?.of;if(!Object.hasOwn(fields,k))return false;fields[k]=e.value;return true;},
  async click(k){
   if(k==='leave')reset();
   if(k==='make'||k==='join')connect(k==='make');
   if(k==='ride'&&room&&!active){
    const g=room;
    await G.join(g);
    if(room?.id!==g.id)return G.leave();
    active=c.ride(g,g.members.findIndex(m=>m.id===G.id))!==false;
    if(!active)G.leave();
   }
  },
  tick(dt){if(active)G.tick(dt);},
  rideOver(){if(active){G.rideOver();active=false;G.leave();}}
 };
}
