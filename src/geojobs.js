// The slow models: frames, wheels, cranks, people and heads. Each is worked out from plain numbers and nothing else, so a
// background worker can do it (src/geoworker.js) while the game keeps drawing.
import * as BKit from './bikekit.js';import {bodyGeo} from './body.js';import {head} from './head.js';
export const JOBS={frame:BKit.frame,wheel:BKit.wheel,crank:BKit.crank,pedal:BKit.pedal,body:bodyGeo,head};
