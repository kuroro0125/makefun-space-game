// sim/travel.js — travel costs and movement between planets / systems.
import {BALANCE} from '../data/balance.js';
import {engineMult,addLog,currentPlanet} from '../core/state.js';
import {planetById} from './starmap.js';
import {ARRIVE_LINES} from '../data/flavor.js';
export function travelCost(state,map,target){const cur=currentPlanet(state,map);if(!cur||!target)return Infinity;if(target.id===cur.id)return 0;if(target.system!==cur.system)return BALANCE.gateCost;const d=Math.hypot(target.x-cur.x,target.y-cur.y);return Math.max(BALANCE.minHop,Math.ceil(Math.ceil(d/BALANCE.fuelPerUnit)*engineMult(state)));}
export function tryTravel(state,map,targetId){const target=planetById(map,targetId);if(!target)return{ok:false,reason:'unknown'};if(target.id===state.planetId)return{ok:true,cost:0};const cost=travelCost(state,map,target);if(state.fuel<cost)return{ok:false,reason:'fuel',cost};state.fuel-=cost;state.planetId=target.id;state.systemId=target.system;state.stats.jumps++;const first=!state.visited[target.id];state.visited[target.id]=true;if(first&&ARRIVE_LINES&&ARRIVE_LINES.length)addLog(state,ARRIVE_LINES[state.stats.jumps%ARRIVE_LINES.length].replace('{planet}',target.name),'arrive');return{ok:true,cost};}
