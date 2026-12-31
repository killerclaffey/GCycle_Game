// Every kind of road surface in the three worlds, in one place.
// a, b, t: rolling resistance is that share of the way from the bike's figure on surface a to its figure on b. kind: what wear and dirt count it as.
// rough: how loud the grit is. shake: how much the camera moves. dust: how readily it blows up behind a wheel.
const S=(a,b,t,kind,rough,shake,dust)=>({a,b,t,kind,rough,shake,dust});
export const SURFACE={
 road:S('road','road',0,undefined,0,.0022,0),gravel:S('gravel','gravel',0,'gravel',1,.011,1),trail:S('trail','trail',0,'trail',.8,.017,1),cobble:S('cobble','cobble',0,'cobble',.6,.016,0),
 // Cloud County, fastest to slowest
 chip:S('road','gravel',.1,undefined,.22,.0034,0),brick:S('road','cobble',.4,'cobble',.2,.0065,0),dam:S('road','road',0,undefined,0,.0022,0),
 champagne:S('road','gravel',.55,'gravel',.7,.0065,.7),hardpack:S('road','gravel',.8,'gravel',.8,.009,1),seasonal:S('gravel','trail',.5,'gravel',1,.014,1.3),
 // Trailville
 paved:S('road','road',0,undefined,0,.0022,0),two:S('gravel','gravel',0,'gravel',.8,.011,.7),wide:S('gravel','trail',.7,'trail',.8,.014,.7),narrow:S('trail','trail',0,'trail',.8,.017,.6)};
export const surfOf=s=>SURFACE[s]||SURFACE.road;
export const loose=s=>surfOf(s).dust>0;
