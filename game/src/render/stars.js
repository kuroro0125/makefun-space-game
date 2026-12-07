// render/stars.js — deterministic per-system background starfield on an offscreen canvas.
import {mulberry32,hashStr} from '../core/rng.js';
const cache={};
export function starfieldFor(systemId,w=848,h=688){if(cache[systemId])return cache[systemId];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const rng=mulberry32(hashStr(systemId));for(let i=0;i<220;i++){x.globalAlpha=0.25+rng()*0.75;x.fillStyle=rng()<0.12?'#ffe9a8':'#cfe2ff';const r=rng()<0.05?2:1;x.fillRect(rng()*w,rng()*h,r,r);}x.globalAlpha=1;cache[systemId]=c;return c;}
