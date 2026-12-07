// render/chart.js — draws the current star system chart onto the canvas.
import {TYPE_COLORS,GATE_Y} from '../core/config.js';
import {starfieldFor} from './stars.js';
import {drawPlanetDisc} from './chart-planets.js';
import {drawShip,drawSelection,drawRoute} from './chart-ship.js';
import {SITE_TYPES,siteValue} from '../data/sites.js';
import {travelCost} from '../sim/travel.js';
import {planetById} from '../sim/starmap.js';
export function drawChart(ctx,state,map,ui,t=0){const W=848,H=688;const sys=map.systems.find(s=>s.id===state.systemId)||map.systems[0];const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,sys?sys.skyA:'#081226');g.addColorStop(1,sys?sys.skyB:'#030612');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.drawImage(starfieldFor(state.systemId),0,0);
 ctx.fillStyle='#eaf3ff';ctx.font='bold 20px system-ui';ctx.textAlign='left';ctx.fillText(sys?sys.name:'',20,32);ctx.font='12px system-ui';ctx.fillStyle='#9fb6d8';ctx.fillText(sys?sys.blurb:'',20,50);
 const cur=planetById(map,state.planetId);const focusId=ui.hoverId||ui.selectedId;const focus=focusId?planetById(map,focusId):null;
 // orbit rings around home
 const home=map.planets.find(p=>p.id==='home');if(home&&home.system===state.systemId){ctx.strokeStyle='rgba(140,180,255,.18)';for(const r of [60,110,170]){ctx.beginPath();ctx.arc(home.x,home.y,r,0,7);ctx.stroke();}}
 if(cur&&focus&&focus.id!==cur.id&&focus.system===state.systemId)drawRoute(ctx,cur,focus,travelCost(state,map,focus));
 for(const p of map.planets){if(p.system!==state.systemId)continue;if(p.id==='home'){ctx.fillStyle='#ffd75e';ctx.fillRect(p.x-12,p.y-12,24,24);ctx.strokeStyle='#fff2b0';ctx.strokeRect(p.x-12,p.y-12,24,24);ctx.fillStyle='#111';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('⌂',p.x,p.y+5);}
  else{const depleted=(map.sitesByPlanet[p.id]||[]).length&& (map.sitesByPlanet[p.id]||[]).every(s=>state.depleted[s.id]);ctx.globalAlpha=depleted?0.45:1;drawPlanetDisc(ctx,p);ctx.globalAlpha=1;}
  ctx.fillStyle='#eaf3ff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(p.name,p.x,p.y+32);ctx.fillStyle=TYPE_COLORS[p.type]||'#9fb6d8';ctx.font='10px system-ui';ctx.fillText(p.id==='home'?'STATION':(p.type||'').toUpperCase(),p.x,p.y+45);
  if(state.scanned[p.id]){const total=(map.sitesByPlanet[p.id]||[]).length;const left=(map.sitesByPlanet[p.id]||[]).filter(s=>!state.depleted[s.id]).length;ctx.fillStyle='#7dffcb';ctx.font='11px system-ui';ctx.fillText('◆ '+left+'/'+total,p.x,p.y-22);}
  if(!state.scanned[p.id]&&state.upgrades.scanner>=2&&p.id!=='home'){const ds=map.sitesByPlanet[p.id]||[];if(ds.length){const mx=Math.max(...ds.map(s=>siteValue(s)));ctx.fillStyle='#8fd8ff';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText('◆'+ds.length+' · best '+mx,p.x,p.y+58);}}
  if(ui.selectedId===p.id)drawSelection(ctx,p);if(cur&&cur.id===p.id)drawShip(ctx,p,t);}
 // scan sweep ring (fx)
 if(state.fxScan){const fp=planetById(map,state.fxScan.planet);const age=Date.now()-state.fxScan.t;if(fp&&fp.system===state.systemId&&age>=0&&age<900){ctx.strokeStyle='rgba(125,255,203,'+(0.8*(1-age/900)).toFixed(3)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(fp.x,fp.y,(age/900)*90,0,7);ctx.stroke();ctx.lineWidth=1;}}
 // gate chips
 map.systems.forEach((s,i)=>{const x=20+i*270,y=GATE_Y;ctx.fillStyle=s.id===state.systemId?'#274b7a':'#12233d';ctx.fillRect(x,y,250,36);ctx.strokeStyle='#3d6aa8';ctx.strokeRect(x,y,250,36);ctx.fillStyle='#dbe7ff';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(s.name+(s.id===state.systemId?'':' — GATE 15'),x+125,y+22);});}
