// checks a ride file with Garmin's own FIT SDK. node test/fit.mjs [file.fit]
import {createRequire} from 'node:module';import fs from 'node:fs';import {fit} from '../src/fit.js';const {Decoder,Stream}=await import(createRequire('/tmp/fit/').resolve('@garmin/fitsdk'));
const rows=[];let d=0;for(let i=0;i<1900;i++){const v=8+Math.sin(i/90);d+=v;rows.push([i,Math.round(200+40*Math.sin(i/30)),88,i<30?0:140+(i%9),+d.toFixed(1),+(12+30*Math.sin(i/300)-20).toFixed(1),+v.toFixed(2)]);}
const b=process.argv[2]?new Uint8Array(fs.readFileSync(process.argv[2])):fit({start:new Date('2026-12-30T21:00:00Z'),t:1900.4,dist:d,e:380000,rows,np:212},{});
const D=new Decoder(Stream.fromByteArray([...b]));console.log('isFIT',D.isFIT(),'integrity',D.checkIntegrity());const {messages:m,errors}=D.read();console.log('errors',errors.length,errors[0]?.message||'');for(const k in m)console.log(k,m[k].length);console.log(m.fileIdMesgs[0],m.recordMesgs[0],m.recordMesgs.at(-1));const q=m.sessionMesgs[0];console.log(q,m.activityMesgs[0],m.deviceInfoMesgs[0]);
if(errors.length||!D.checkIntegrity())process.exit(1);
