import {GroupRide} from './group.js';
import {cleanLook,cleanName} from './protocol.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function live(c){
 const hosted=location.pathname==='/cyclissimo/';
 const fields={server:hosted?location.origin:'',nickname:'Rider',code:''};
 let socket,room,active=false,error='',timer;
 const backend={now:Date.now,channel:()=>({
  send:p=>{if(socket?.readyState===1&&socket.bufferedAmount<8192)socket.send(JSON.stringify(p));},
  close:()=>{}
 })};
 const G=new GroupRide(c.group,backend,null);
 function reset(msg=''){
  clearTimeout(timer);
  const old=socket;
  socket=null;room=null;error=msg;active=false;G.leave();old?.close();c.refresh();
 }
 function connect(create){
  if(socket)return;
  const code=fields.code.trim().toUpperCase();
  if(!create&&!/^[A-F0-9]{10}$/.test(code))return reset('Enter the ten characters of the ride code.');
  let ws;
  try{
   const u=new URL('/cyclissimo/live',fields.server);
   if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();
   u.protocol=u.protocol==='https:'?'wss:':'ws:';
   ws=new WebSocket(u);
  }catch{return reset('Enter the server address including https:// or http://.');}
  socket=ws;error='';c.refresh();
  timer=setTimeout(()=>reset('Connection timed out.'),12000);
  ws.onopen=()=>{
   if(socket!==ws)return;
   const {world,route}=c.here();
   ws.send(JSON.stringify({...(create?{type:'create',world,route}:{type:'join',code}),
    name:cleanName(fields.nickname),look:cleanLook(c.start().look)}));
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
     socket?'Connecting… '+button('leave','Cancel'):
     `<p class="hint">Anyone with the code can join. Share your nickname, appearance, road position, speed, watts and cadence with up to 11 other riders.</p>
      ${hosted?'':input('server','Ride server address',200)}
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
