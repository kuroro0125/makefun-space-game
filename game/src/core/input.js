// core/input.js — canvas click hit-testing (planets, home, system gate chips) and hover cursor.
// getMap/getState are getter functions (supplied by main.js) so hit-testing
// always resolves against the CURRENT map/state objects. main.js reassigns
// its state/map bindings on every newGame(); capturing the boot objects here
// would leave clicks filtering by a stale systemId (or the wrong map entirely).
import {GATE_Y} from './config.js';
export function attachInput(canvas,getMap,getState,ui,onEvent){
 const pos=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*(canvas.width/r.width),y:(e.clientY-r.top)*(canvas.height/r.height)};};
 function hit(p){const map=getMap(),state=getState();if(!map||!state)return null;for(const pl of map.planets){if(pl.system!==state.systemId)continue;const d=Math.hypot(pl.x-p.x,pl.y-p.y);if(d<26)return{kind:'planet',id:pl.id};}const sys=map.systems;for(let i=0;i<sys.length;i++){const x=20+i*270,y=GATE_Y;if(p.x>=x&&p.x<=x+250&&p.y>=y&&p.y<=y+36)return{kind:'system',id:sys[i].id};}return null;}
 canvas.addEventListener('mousemove',e=>{const h=hit(pos(e));ui.hoverId=h&&h.kind==='planet'?h.id:null;canvas.style.cursor=h?'pointer':'default';onEvent({type:'hover',hit:h});});
 canvas.addEventListener('click',e=>{const h=hit(pos(e));if(h)onEvent({type:'click',hit:h});});
 return{hit};}
