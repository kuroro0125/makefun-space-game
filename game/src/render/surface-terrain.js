// render/surface-terrain.js — seeded terrain silhouettes and site marker positions.
import {mulberry32,hashStr} from '../core/rng.js';
export function terrainPoints(planetId,w=848,base=560){const rng=mulberry32(hashStr(planetId));const pts=[];let y=base;for(let x=0;x<=w;x+=48){y+= (rng()-0.5)*46;y=Math.max(base-120,Math.min(base+40,y));pts.push({x,y});}return pts;}
// Far ridge: a second, smoother silhouette seated higher on the canvas
// (smaller y) and drawn behind the near terrain for depth. Seeded from a
// distinct key so it never mirrors the near ridge.
export function farTerrainPoints(planetId,w=848,base=478){const rng=mulberry32(hashStr(planetId+'far'));const pts=[];let y=base;for(let x=0;x<=w;x+=64){y+=(rng()-0.5)*30;y=Math.max(base-70,Math.min(base+26,y));pts.push({x,y});}return pts;}
// Scattered ground rocks/props, seeded per planet. Returns x positions and
// sizes only; the caller snaps each rock to the terrain height so the
// scatter always sits on the ground line.
export function rockPositions(planetId,count=16,w=848){const rng=mulberry32(hashStr(planetId+'rocks'));const out=[];for(let i=0;i<count;i++){out.push({x:Math.round(20+rng()*(w-40)),s:3+rng()*8,flat:rng()});}return out;}
export function sitePositions(planetId,count){const rng=mulberry32(hashStr(planetId+'sites'));const pts=terrainPoints(planetId);const out=[];const margin=70,span=848-margin*2;for(let i=0;i<count;i++){const fx=count===1?0.5:i/(count-1);const x=Math.max(24,Math.min(824,margin+fx*span+(rng()-0.5)*36));let y=pts[pts.length-1].y;for(let k=1;k<pts.length;k++){if(pts[k].x>=x){const a=pts[k-1],b=pts[k];y=a.y+(b.y-a.y)*((x-a.x)/Math.max(1,b.x-a.x));break;}}out.push({x:Math.round(x),y:Math.round(y)+6});}return out;}
