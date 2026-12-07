// render/chart-planets.js — per-type planet disc rendering helpers.
import {TYPE_COLORS,TYPE_DARK,RARITY_COLORS} from '../core/config.js';
import {hashStr,mulberry32} from '../core/rng.js';
export function drawPlanetDisc(ctx,p,r){if(r==null)r=15+(hashStr(p.id)%7);const col=TYPE_COLORS[p.type]||'#aaa',dark=TYPE_DARK[p.type]||'#555';const g=ctx.createRadialGradient(p.x-r*0.4,p.y-r*0.4,r*0.2,p.x,p.y,r);g.addColorStop(0,'#ffffff');g.addColorStop(0.25,col);g.addColorStop(1,dark);ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill();
 if(p.type==='gas'){ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.clip();ctx.fillStyle='rgba(255,255,255,.25)';for(let i=-2;i<3;i++)ctx.fillRect(p.x-r,p.y+i*6-2,r*2,3);ctx.restore();}
 if(p.type==='rocky'){ctx.fillStyle='rgba(0,0,0,.25)';[[ -5,-3,4],[6,5,3],[2,-8,2]].forEach(([dx,dy,cr])=>{ctx.beginPath();ctx.arc(p.x+dx,p.y+dy,cr,0,7);ctx.fill();});}
 if(p.type==='lava'){ctx.strokeStyle='#ffd23d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-r+4,p.y);ctx.lineTo(p.x,p.y+4);ctx.lineTo(p.x+r-4,p.y-3);ctx.stroke();}
 if(p.type==='gas'||p.type==='ice'){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(p.x,p.y,r+5,r*0.35,-0.4,0,7);ctx.stroke();}
 if(p.type==='ice'){const crng=mulberry32(hashStr(p.id+'cracks'));ctx.strokeStyle='rgba(240,250,255,.75)';ctx.lineWidth=1;const n=2+Math.floor(crng()*2);for(let i=0;i<n;i++){const a=crng()*6.283;const sx=p.x+Math.cos(a)*r*0.45,sy=p.y+Math.sin(a)*r*0.45;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+(crng()-0.5)*r*0.9,sy+(crng()-0.5)*r*0.9);ctx.stroke();}}
 if(p.type==='verdant'){ctx.fillStyle='rgba(20,90,30,.5)';ctx.beginPath();ctx.arc(p.x-4,p.y-2,6,0,7);ctx.arc(p.x+6,p.y+5,5,0,7);ctx.fill();}}
export {RARITY_COLORS};
