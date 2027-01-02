import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('dist/GrandCyclissimo.html','utf8');
assert.ok(html.includes("connect-src 'none'"));
for(const marker of ['WebSocket','cyclissimo-ready','cyclissimo-progress','cyclissimo-fit','Review in Bikely','cyclissimo-ticket','/cyclissimo/live','Create group ride','PRACT2']){
 assert.ok(!html.includes(marker),'Private or test functionality in public build: '+marker);
}
console.log('Public build has no live client, account bridge or group prototype.');
