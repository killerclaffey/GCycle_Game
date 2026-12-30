// The first-ride faults: a pretend KICKR and pretend newer Zwift Play, driven only by button packets
import {chromium} from 'playwright-core';import fs from 'node:fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad=1;};
const p=await b.newPage({viewport:{width:1280,height:760}});p.on('pageerror',e=>{console.log(e.stack.slice(0,600));bad=1;});
const src=fs.readFileSync('test/ble.mjs','utf8');const init=src.slice(src.indexOf('addInitScript(()=>{')+19,src.indexOf('configurable:true});});')+20);
await p.addInitScript(init.replace(/^\{?/,''));
await p.goto(`file://${process.cwd()}/dist/Cycletropolis.html?q=low`);await p.waitForFunction('window.RS',null,{timeout:60000});
await p.evaluate(()=>{RS.hold(true);window.pd={d:{name:'Zwift Play'},held:{},on:true};RS.pads.pads.push(pd);const vi=n=>{const o=[];do{o.push((n&127)|(n>127?128:0));n=Math.floor(n/128);}while(n);return o;};const M=(...B)=>new Uint8Array([0x23,8,...vi(B.reduce((v,b)=>v-2**b,0xffffffff))]);window.K={L:0,U:1,R:2,D:3,A:4,B:5,Y:6,Z:7,sl:8,sr:12,pw:11};window.tap=async(...k)=>{for(const q of k){await RS.pads.data(pd,M(K[q]));await RS.pads.data(pd,M());}const a=document.activeElement;return a.tagName+' '+(a.textContent||a.value||'').trim().slice(0,40)+' '+(a.dataset.a||'');};});
const ev=(f,a)=>p.evaluate(f,a),tap=(...k)=>ev(k=>tap(...k),k),W=ms=>p.waitForTimeout(ms);
await tap('D');ok('arrow lands on a button',/BUTTON/.test(await tap('R')),await tap('R'));
ok('ring shows',await ev(()=>getComputedStyle(document.activeElement).outlineStyle==='solid'));
const part=process.argv[2];if(part!=='ride'){
// reach every control in each tab by stepping
for(const t of['ride','bike','rider','cafe','log','set']){await ev(t=>{document.querySelector(`[data-t=${t}]`).focus();},t);await tap('A');const r=await ev(async()=>{const L=[...document.querySelectorAll('#menu button:not([disabled]),#menu input,#menu select')].filter(e=>e.offsetParent),seen=new Set([L.indexOf(document.activeElement)]),q=[document.activeElement];while(q.length){const e=q.pop();for(const k of'LURD'){if(/L|R/.test(k)&&(e.tagName==='SELECT'||/range|number/.test(e.type)))continue;e.focus();await tap(k);const n=document.activeElement;if(!seen.has(L.indexOf(n))){seen.add(L.indexOf(n));q.push(n);}}}return[seen.size,L.length,L.filter((e,i)=>!seen.has(i)).map(e=>e.outerHTML.slice(0,80)).slice(0,4)];});ok(`${t}: arrows reach every control`,r[0]>=r[1]-1,r.join(' '));}
// drivetrain
await ev(()=>document.querySelector('[data-t=bike]').focus());await tap('A');await ev(()=>document.querySelector('[data-v=gears]').focus());await tap('A');ok('focus stays after a press',/Gears/.test(await ev(()=>document.activeElement.textContent)));
await ev(()=>document.querySelector('[data-dn="1"]').focus());await tap('A');ok('1x picked',await ev(()=>RS.gears.every(g=>g.ring===RS.gears[0].ring)),await ev(()=>RS.gears.length));await p.screenshot({path:'shots/gear1.png'});
await ev(()=>document.querySelector('[data-dn="2"]').focus());await tap('A');await ev(()=>document.querySelector('[data-dt=r2]').focus());await tap('R');await ev(()=>RS.frame(performance.now()));await p.screenshot({path:'shots/gear2.png'});ok('2x picked, chainrings change from the pad',await ev(()=>new Set(RS.gears.map(g=>g.ring)).size===2),await ev(()=>JSON.stringify(RS.S.dt)));
}if(part==='nav'){await b.close();process.exit(bad);}
// ride on
await ev(()=>{RS.S.ctl='virt';RS.S.ftp=200;window.run=setInterval(()=>RS.tickOnly(.1),100);document.querySelector('[data-t=ride]').click();});await ev(()=>document.querySelector('[data-do=conn]').click());await W(800);
await ev(()=>{RS.startRide();RS.pickAt('x',RS.path.legs[0],50);KICKR.power=150;});await W(9000);
const load=async()=>ev(()=>KICKR.grade),gn=()=>ev(()=>RS.gears.indexOf(RS.gear));const flat=await ev(()=>+(RS.me.p.grade*100).toFixed(1));
let g0=await gn(),a=await load();await tap('sr');await W(600);let c=await load();ok('right side button: harder within 0.6 s',await gn()===g0+1&&c>a+.6,`grade ${flat}% gear ${g0} load ${a} to ${c}`);
await W(7000);let s1=await load();ok('stays harder',s1>a+.3,s1);await tap('sr','sr');await W(7000);const s3=await load();ok('three up is clearly harder',s3>a+1.5,s3);await tap('sl','sl','sl','sl','sl');await W(600);const s4=await load();ok('five down is much easier',s4<s3-2.5,s4);
await ev(()=>RS.frame(performance.now()));await p.screenshot({path:'shots/ride-gear.png'});console.log(await ev(()=>document.querySelector('#pw .gr2 b').textContent));
// buttons on the ride screen
await ev(()=>{const e=RS.M.EDGES.reduce((a,b)=>b.len>a.len?b:a);RS.pickAt('x',[e.id,1],e.len*.3);RS.frame(performance.now());});await W(700);await tap('U');ok('up opens the button row',await ev(()=>document.querySelector('#ctl').classList.contains('on')));const seen=new Set();for(let i=0;i<11;i++)seen.add((await tap('R')).split(' ').pop());ok('row walks',seen.size>=5,[...seen].join());await ev(()=>RS.frame(performance.now()));await p.screenshot({path:'shots/bar.png'});
await tap('B');ok('B leaves the row',await ev(()=>!document.querySelector('#ctl').classList.contains('on')&&!document.querySelector('.modal')));
await tap('pw');await ev(()=>document.querySelector('[data-a=opts]').focus());await tap('A');ok('options from the row',await p.isVisible('#menu.over'));await tap('B');ok('B closes options',!await p.isVisible('#menu.over'));
await tap('B');ok('B opens ways out',await p.isVisible('.modal'));await tap('D','B');ok('B closes it',!await p.isVisible('.modal'));
await tap('pw');await ev(()=>document.querySelector('[data-a=end]').focus());await tap('A');ok('end ride asks',await p.isVisible('.modal'));await tap('L');await ev(()=>document.querySelector('[data-e]').focus());await tap('A');await W(400);ok('ride ends from the pad',await ev(()=>!RS.ride));
// keyboard
await ev(()=>document.querySelectorAll('.modal').forEach(m=>m.remove()));await p.keyboard.press('ArrowDown');const k1=await ev(()=>document.activeElement.outerHTML.slice(0,60));await p.keyboard.press('ArrowDown');const k2=await ev(()=>document.activeElement.outerHTML.slice(0,60));ok('keyboard arrows move',k1!==k2);
await b.close();process.exit(bad);
