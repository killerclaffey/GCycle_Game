// Cloud County as the game sees it
import * as C from './cloud.js';import {NET} from './cloudnet.js';import {makeMap} from './submap.js';import {addWorld} from './map.js';
import {ROUTES} from './cloudroutes.js';
// climbs, sprints and power challenges, in the same shape as the valley's list in segs.js
const SEGL=[
 {id:'c-canary',name:'Canary Road',kind:'kom',sig:'world',region:'thin',legs:'t6+ t7+',a:80,b:80,note:'The long one. Out of Gasp, past the last mine and on up after the trees give in. The canary is ahead of you.'},
 {id:'c-gravity',name:'Gravity Avenue',kind:'kom',sig:'grit',region:'grit',legs:'g10+',a:24,b:30,note:'One steady line up the valley wall from the bricks to the top of the dam.'},
 {id:'c-payday',name:'Payday Sprint',kind:'sprint',region:'grit',legs:'g3+ g4+',a:20,b:24,both:1,note:'Four hundred meters of brick with everyone watching from the diner.'},
 {id:'c-straight',name:'Straight Face Road',kind:'tt',sig:'basin',region:'basin',legs:'w2+ w3+ w4+',a:40,b:60,both:1,note:'Four and a half kilometers without one bend. Try not to smile.'},
 {id:'c-section',name:'Section Eight Sprint',kind:'sprint',region:'basin',legs:'w37+',a:560,b:560,both:1,note:'From one mailbox to the next, between two cornfields.'},
 {id:'c-herd',name:'Old Herd Road',kind:'kom',region:'basin',legs:'w23-',a:420,b:40,note:'The only hill for miles, and the cows walked it first.'},
 {id:'c-rattle',name:'Rattlebones',kind:'kom',sig:'wash',region:'wash',legs:'n2+ n3+',a:60,b:240,both:1,note:'Roller after roller after roller. Count your fillings at the end.'},
 {id:'c-tumble',name:'Tumbleweed Dash',kind:'sprint',region:'wash',legs:'w14x+',a:380,b:300,both:1,note:'Down one washboard and halfway up the next. The tumbleweeds are faster than they look.'},
 {id:'c-whistle',name:'Steam Whistle Sprint',kind:'sprint',sig:'steam',region:'steam',legs:'s4+',a:420,b:300,both:1,note:'Fast chip seal along the lake. The whistle blows for nobody in particular.'},
 {id:'c-hangten',name:'Hang Ten Percent',kind:'kom',sig:'otter',region:'otter',legs:'o9+',a:40,b:60,note:'A short ridge that never drops below rude.'},
 {id:'c-whisker',name:'Wet Whisker Ridge',kind:'kom',region:'otter',legs:'o4+',a:60,b:700,note:'A seasonal road over the golden hills. The season was last year.'},
 {id:'c-pickaxe',name:'Pickaxe Road',kind:'kom',region:'thin',legs:'t15+',a:80,b:80,note:'The miners built it by hand. You can feel every hand.'},
 {id:'c-five',name:'Five-Minute Threshing',kind:'power',dur:300,region:'basin',legs:'w8+',a:160,both:1,note:'Best watts for five minutes, straight down the Correction Line.'},
 {id:'c-one',name:'One-Minute Wonder',kind:'power',dur:60,region:'steam',legs:'s14+',a:200,both:1,note:'One minute on Rolling Boil Road. Then you may simmer.'},
 {id:'c-twenty',name:'Twenty-Minute Pot Roast',kind:'power',dur:1200,region:'steam',legs:'s6+',a:300,both:1,note:'Low and slow round the lake, except not slow.'}];
export const CLOUD=makeMap(C,NET,{start:['g3',1],deftown:'Grand Cassette',tag:'Big sky, big dam and a wind with opinions',center:[-630,364],segs:SEGL,homes:{Ua:'the Heights',Ub:'the Heights',Uc:'the Heights',Ud:'the Heights',Gn:'Grand Cassette',Gs:'Grand Cassette',Ge:'Grand Cassette',Gw:'Grand Cassette'},
 pal:{basin:[216,205,120],wash:[212,184,108],steam:[148,190,108],otter:[226,184,98],thin:[164,166,142],grit:[214,190,154]},routes:ROUTES,flat:13,ease:78,label:{grit:{x:-690,z:300},steam:{x:-600,z:-3700},thin:{x:-5000,z:-2300},otter:{x:-2900,z:3900},basin:{x:3300,z:1900},wash:{x:3700,z:-2100}},
 towns:{
  grit:{region:'grit',r:330,pop:'5,120, plus the dam',slogan:'We built the dam and forgot to leave',walls:['#b5533f','#c9886a','#e2c9a0','#8f4436'],roofs:['#4a4f57','#6b3f36','#5a4a42'],awn:['#c8452f','#2f6f8a','#e0a63a'],
   legs:[['g1',1,16,190],['g2',1,20,200],['g3',1,16,176],['g4',1,20,160],['g5',1,20,200],['g6',1,16,164],['g7',1,20,186],['g8',1,18,176],['u2',1,18,186],['u3',1,14,152],['u4',1,18,184],['u5',1,16,166]]},
  rattle:{region:'basin',pop:'212, all of them loose',slogan:'If it isn\u2019t rattling, it fell off',walls:['#fff3d6','#c2473c','#8fbad6','#e2c07a'],roofs:['#6a7378','#8f4a3a','#4b6f7c'],awn:['#c2473c','#3f7fb5','#e0a63a']},
  cattle:{region:'basin',pop:'88 people, 6,200 cows',slogan:'Cross slowly. The cows are judging',walls:['#c2473c','#fff3d6','#a9764c','#e2c07a'],roofs:['#6a7378','#5a4a42','#8f4a3a'],awn:['#e0a63a','#c2473c','#5d8a4a']},
  soft:{region:'steam',cabins:1,pop:'340, slightly pruned',slogan:'Come for the ride, stay for the soak',walls:['#a9764c','#e9d9bd','#6f9a8c','#c9886a'],roofs:['#3f5f5a','#6b3f36','#4a5a6a'],awn:['#2f8a8a','#e8604c','#f4b740']},
  otterly:{region:'otter',pop:'905 and a raft of otters',slogan:'Hold hands. The lake is chilly',walls:['#f3ead8','#e2b184','#9fd3dc','#f7c9b0'],roofs:['#b8583c','#8f5f4a','#5f7f8c'],awn:['#d98b2e','#2f8fa8','#7a2f5a']},
  gasp:{region:'thin',cabins:1,pop:'47, out of breath',slogan:'Elevation: too much',walls:['#8a6a52','#a9764c','#b5a08a','#6f7f8f'],roofs:['#7a5a48','#4a5560','#8f4a3a'],awn:['#6f7fc9','#e0a63a','#c8553d']},
 }});
addWorld('cloud',CLOUD);
