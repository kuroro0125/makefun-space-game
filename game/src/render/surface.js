// render/surface.js — surface survey view for the current planet.
import {TYPE_COLORS} from '../core/config.js';
import {SITE_TYPES,siteValue} from '../data/sites.js';
import {mulberry32,hashStr} from '../core/rng.js';
import {starfieldFor} from './stars.js';
import {terrainPoints,farTerrainPoints,rockPositions,sitePositions} from './surface-terrain.js';

// Chip behind a site flag label: a filled rounded rect sized to the text,
// clamped inside the canvas, so labels stay readable over any terrain.
function drawLabelChip(ctx,text,cx,baselineY,fillStyle){
  ctx.font='12px system-ui';
  const tw=ctx.measureText(text).width;
  const w=Math.ceil(tw)+14,h=17;
  const x=Math.max(2,Math.min(848-w-2,Math.round(cx-w/2)));
  const y=Math.round(baselineY-12);
  ctx.fillStyle='rgba(4,8,18,.82)';
  ctx.beginPath();
  if(typeof ctx.roundRect==='function')ctx.roundRect(x,y,w,h,4);else ctx.rect(x,y,w,h);
  ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=fillStyle;ctx.textAlign='center';
  ctx.fillText(text,x+w/2,baselineY);
}

export function drawSurface(ctx,state,map){
  const W=848,H=688;
  const p=map.planets.find(x=>x.id===state.planetId);
  if(!p){ctx.fillStyle='#081226';ctx.fillRect(0,0,W,H);return;}
  const col=TYPE_COLORS[p.type]||'#334';
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,col);g.addColorStop(1,'#050914');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.drawImage(starfieldFor(p.system),0,0);

  // — Sky: one large low sun/moon disc (seeded per planet) —
  const srng=mulberry32(hashStr(p.id+'sun'));
  const sunX=Math.round(W*(0.64+srng()*0.2)),sunY=Math.round(104+srng()*70),sunR=Math.round(44+srng()*18);
  const SUN_COL={lava:'#ffb37f',ice:'#eaf7ff',gas:'#ffe9a8',ocean:'#bfeaff',verdant:'#fff3c4',rocky:'#ffd9a0'};
  const sunCol=SUN_COL[p.type]||'#ffe9a8';
  ctx.globalAlpha=0.16;ctx.fillStyle=sunCol;
  ctx.beginPath();ctx.arc(sunX,sunY,sunR*1.7,0,7);ctx.fill();
  ctx.globalAlpha=0.92;
  ctx.beginPath();ctx.arc(sunX,sunY,sunR,0,7);ctx.fill();
  ctx.globalAlpha=0.25;ctx.fillStyle='#050914';
  ctx.beginPath();ctx.arc(sunX-sunR*0.28,sunY-sunR*0.18,sunR*0.16,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(sunX+sunR*0.34,sunY+sunR*0.3,sunR*0.11,0,7);ctx.fill();
  ctx.globalAlpha=1;

  // — Sky: 2–3 horizontal atmospheric bands (seeded offsets) —
  const brng=mulberry32(hashStr(p.id+'bands'));
  ctx.fillStyle='#ffffff';
  for(let i=0;i<3;i++){
    const by=150+i*64+brng()*22,bh=13+brng()*15;
    ctx.globalAlpha=0.045+brng()*0.035;
    ctx.fillRect(0,Math.round(by),W,Math.round(bh));
  }
  ctx.globalAlpha=1;

  const pts=terrainPoints(p.id);
  const yAt=x=>{for(let k=1;k<pts.length;k++){if(pts[k].x>=x){const a=pts[k-1],b=pts[k];return a.y+(b.y-a.y)*((x-a.x)/Math.max(1,b.x-a.x));}}return pts[pts.length-1].y;};

  // — Far ridge silhouette (depth layer behind the near terrain) —
  const far=farTerrainPoints(p.id);
  ctx.fillStyle='rgba(8,14,30,.48)';
  ctx.beginPath();ctx.moveTo(0,H);
  far.forEach(pt=>ctx.lineTo(pt.x,pt.y));
  ctx.lineTo(W,H);ctx.closePath();ctx.fill();

  // — Near terrain —
  ctx.fillStyle='rgba(0,0,0,.55)';
  ctx.beginPath();ctx.moveTo(0,H);
  pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));
  ctx.lineTo(W,H);ctx.closePath();ctx.fill();

  // — Scattered rocks / props along the ground (seeded per planet) —
  const rocks=rockPositions(p.id,16);
  for(const r of rocks){
    const ry=yAt(r.x)+3,rw=r.s*1.7,rh=r.s*(0.7+r.flat*0.5);
    ctx.fillStyle='rgba(16,22,40,.9)';
    ctx.beginPath();
    ctx.moveTo(r.x-rw,ry);
    ctx.lineTo(r.x-rw*0.45,ry-rh);
    ctx.lineTo(r.x+rw*0.3,ry-rh*0.8);
    ctx.lineTo(r.x+rw,ry);
    ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.14)';
    ctx.beginPath();
    ctx.moveTo(r.x-rw*0.45,ry-rh);
    ctx.lineTo(r.x+rw*0.3,ry-rh*0.8);
    ctx.lineTo(r.x+rw*0.05,ry-rh*0.25);
    ctx.closePath();ctx.fill();
  }

  // per-type ground detail scatter
  const DETAIL={ice:'#eaf7ff',lava:'#ff9a3d',verdant:'#57e07a',rocky:'#a8a8a8',ocean:'#5fe8d8',gas:'#c9a6ff'};
  const drng=mulberry32(hashStr(p.id+'detail'));
  const dcol=DETAIL[p.type]||'#cccccc';
  ctx.fillStyle=dcol;ctx.strokeStyle=dcol;
  for(let i=0;i<42;i++){
    const dx=drng()*W,dy=yAt(dx)+4+drng()*36,s=1+drng()*2;
    if(p.type==='verdant'){ctx.lineWidth=1;ctx.beginPath();for(const o of[-2,0,2]){ctx.moveTo(dx+o,dy);ctx.lineTo(dx+o*1.6,dy-4-drng()*3);}ctx.stroke();}
    else if(p.type==='ice'){ctx.fillRect(dx,dy,2,2);ctx.fillRect(dx-1,dy+1,4,1);}
    else if(p.type==='gas'){ctx.globalAlpha=0.5;ctx.lineWidth=1;ctx.beginPath();ctx.arc(dx,dy,3+drng()*3,0.3,2.6);ctx.stroke();ctx.globalAlpha=1;}
    else if(p.type==='rocky'){ctx.beginPath();ctx.ellipse(dx,dy,2.5+s,1.5+s*0.5,0,0,7);ctx.fill();}
    else{ctx.beginPath();ctx.arc(dx,dy,1+s*0.6,0,7);ctx.fill();}
  }

  // landed ship / lander marker at ~30% width
  const lx=Math.round(W*0.3),ly=yAt(lx);
  ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(lx-16,ly-34);ctx.lineTo(lx+16,ly-34);ctx.lineTo(lx+10,ly-16);ctx.lineTo(lx-10,ly-16);
  ctx.closePath();ctx.fillStyle='#e8f1ff';ctx.fill();ctx.strokeStyle='#0a1626';ctx.stroke();
  ctx.beginPath();ctx.moveTo(lx-10,ly-16);ctx.lineTo(lx-18,ly);ctx.moveTo(lx+10,ly-16);ctx.lineTo(lx+18,ly);ctx.stroke();
  ctx.fillStyle=(Math.floor(Date.now()/500)%2)?'#ffd75e':'#ff9a3d';
  ctx.beginPath();ctx.arc(lx,ly-40,3,0,7);ctx.fill();ctx.lineWidth=1;

  ctx.fillStyle='#fff';ctx.font='bold 20px system-ui';ctx.textAlign='left';
  ctx.fillText('SURFACE SURVEY — '+p.name,20,36);
  ctx.font='13px system-ui';
  ctx.fillText(state.scanned[p.id]?'Sites marked below. Harvest from the ship panel.':'Press S or SCAN to reveal sites.',20,58);

  // site flags, with a dark chip behind each label
  const sites=state.scanned[p.id]?(map.sitesByPlanet[p.id]||[]):[];
  const pos=sitePositions(p.id,sites.length);
  sites.forEach((s,i)=>{
    const pt=pos[i];const dep=state.depleted[s.id];
    ctx.fillStyle=dep?'#777':'#ffd75e';
    ctx.fillRect(pt.x-2,pt.y-26,4,26);
    ctx.beginPath();ctx.moveTo(pt.x+2,pt.y-26);ctx.lineTo(pt.x+20,pt.y-19);ctx.lineTo(pt.x+2,pt.y-12);ctx.fill();
    const val=state.upgrades.scanner>=1?(' ('+siteValue(s)+')'):'';
    drawLabelChip(ctx,s.name+val,pt.x,pt.y+16,dep?'#999':'#fff');
  });
}
