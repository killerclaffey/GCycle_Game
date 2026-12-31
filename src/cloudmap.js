// Cloud County as the game sees it
import * as C from './cloud.js';import {NET} from './cloudnet.js';import {makeMap} from './submap.js';import {addWorld} from './map.js';
let ROUTES=[];
export const CLOUD=makeMap(C,NET,{start:['g3',1],deftown:'Grand Cassette',routes:ROUTES,flat:13,ease:78,label:{grit:{x:-690,z:300},steam:{x:-600,z:-3700},thin:{x:-5000,z:-2300},otter:{x:-2900,z:3900},basin:{x:3300,z:1900},wash:{x:3700,z:-2100}},
 towns:{
  grit:{region:'grit',r:330,pop:'5,120, plus the dam',slogan:'We built the dam and forgot to leave',walls:['#b5533f','#c9886a','#e2c9a0','#8f4436'],roofs:['#4a4f57','#6b3f36','#5a4a42'],awn:['#c8452f','#2f6f8a','#e0a63a'],reach:190},
  rattle:{region:'basin',pop:'212, all of them loose',slogan:'If it isn\u2019t rattling, it fell off',walls:['#fff3d6','#c2473c','#8fbad6','#e2c07a'],roofs:['#6a7378','#8f4a3a','#4b6f7c'],awn:['#c2473c','#3f7fb5','#e0a63a']},
  cattle:{region:'basin',pop:'88 people, 6,200 cows',slogan:'Cross slowly. The cows are judging',walls:['#c2473c','#fff3d6','#a9764c','#e2c07a'],roofs:['#6a7378','#5a4a42','#8f4a3a'],awn:['#e0a63a','#c2473c','#5d8a4a']},
  soft:{region:'steam',cabins:1,pop:'340, slightly pruned',slogan:'Come for the ride, stay for the soak',walls:['#a9764c','#e9d9bd','#6f9a8c','#c9886a'],roofs:['#3f5f5a','#6b3f36','#4a5a6a'],awn:['#2f8a8a','#e8604c','#f4b740']},
  otterly:{region:'otter',pop:'905 and a raft of otters',slogan:'Hold hands. The lake is chilly',walls:['#f3ead8','#e2b184','#9fd3dc','#f7c9b0'],roofs:['#b8583c','#8f5f4a','#5f7f8c'],awn:['#d98b2e','#2f8fa8','#7a2f5a']},
  gasp:{region:'thin',cabins:1,pop:'47, out of breath',slogan:'Elevation: too much',walls:['#8a6a52','#a9764c','#b5a08a','#6f7f8f'],roofs:['#7a5a48','#4a5560','#8f4a3a'],awn:['#6f7fc9','#e0a63a','#c8553d']},
 }});
addWorld('cloud',CLOUD);
