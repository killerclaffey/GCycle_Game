// The world you are riding in right now. Every other file reads the land, roads and towns from here, and the values change when you ride through a gateway.
// These are live bindings: read them as M.EDGES or as named imports, and never copy them into a const when a file loads.
import * as HUB from './hubmap.js';
import {clamp} from './util.js';
export let W='hub',NAME,TAG,HALF,CELL,N,REGIONS,SUPER,AREAS,TOWNS,HOODS,RK,NR,NODES,EDGES,DECO,ROADS,EMAP,CITY_E,ROUTES,START,DEFTOWN,HOMES,PAL,SEGL,CENTER;
export let townAt,city,regionWeights,regionAt,river,shore,rolls,level,baseHeight,buildRoads,buildHeights;
export {CORE,GRID,gridOf,toGrid,fromGrid,edgePoint,edgeGrade,edgeDir} from './hubmap.js';
// START: road and direction for free roam. HOMES: extra junctions that count as a place, by name. CENTER: the busy middle of the main town. PAL: map colours by region. SEGL: segments, null means the hub's list
const LOADED={hub:{...HUB,NAME:'Crankwater Valley',TAG:'River town, tulips and an old volcano',level:()=>0,START:['w6',-1],DEFTOWN:'downtown Crankwater',HOMES:{Fb:'Crankwater',Fm:'Crankwater',Se:'Crankwater'},SEGL:null,CENTER:[10,-30],
 PAL:{port:[226,218,202],moss:[92,152,72],kettle:[132,184,104],rim:[178,200,116],petal:[176,218,108],tide:[158,204,122],maybe:[150,184,140],lake:[150,206,130],isle:[222,212,150]}}};
export function useWorld(k){const m=LOADED[k];if(!Object.hasOwn(LOADED,k)||!m)throw Error('no world '+k);W=k;
 ({NAME,TAG,HALF,CELL,N,REGIONS,SUPER,AREAS,TOWNS,HOODS,RK,NR,NODES,EDGES,DECO,ROADS,EMAP,CITY_E,ROUTES,START,DEFTOWN,HOMES={},PAL,SEGL=null,CENTER=[0,0],townAt,city,regionWeights,regionAt,river,shore,rolls,level,baseHeight,buildRoads,buildHeights}=m);}
export const addWorld=(k,m)=>{LOADED[k]=m;},hasWorld=k=>Object.hasOwn(LOADED,k),worldName=k=>LOADED[k]?.NAME||k,worlds=()=>Object.entries(LOADED).map(([k,m])=>({k,...m}));
export function heightAt(H,x,z){const fx=clamp((x+HALF)/CELL,0,N-1.001),fz=clamp((z+HALF)/CELL,0,N-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*N+i;
 // match the mesh triangulation (diagonal from +x to +z)
 return u+v<1?H[k]+(H[k+1]-H[k])*u+(H[k+N]-H[k])*v:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-u)+(H[k+1]-H[k+N+1])*(1-v);}
useWorld('hub');
