// core/state.js — game state creation, derived caps, discovery log, location lookup.
import {BALANCE} from '../data/balance.js';
import {UPGRADES} from '../data/upgrades.js';
export function createState(mode='campaign',seed=0){return{mode,seed,credits:BALANCE.startCredits,fuel:BALANCE.startFuel,ore:0,systemId:'aurora',planetId:'home',scanned:{},depleted:{},visited:{home:true},log:[],discoveries:0,missionIndex:0,missionsDone:[],upgrades:{tank:0,scanner:0,hold:0,engine:0},stats:{earned:0,harvested:0,jumps:0},over:false};}
export function fuelCap(s){const n=Math.max(0,Math.min(s.upgrades.tank,UPGRADES.tank.levels.length));return n===0?60:UPGRADES.tank.levels[n-1].cap;}
export function oreCap(s){const n=Math.max(0,Math.min(s.upgrades.hold,UPGRADES.hold.levels.length));return n===0?40:UPGRADES.hold.levels[n-1].cap;}
export function engineMult(s){const n=Math.max(0,Math.min(s.upgrades.engine,UPGRADES.engine.levels.length));return n===0?1:UPGRADES.engine.levels[n-1].mult;}
export function addLog(state,text,kind='info'){const e={n:state.log.length+1,text,kind};state.log.push(e);if(state.log.length>200)state.log.splice(0,state.log.length-200);state.log.forEach((x,i)=>x.n=i+1);return e;}
export function currentPlanet(state,map){return map.planets.find(p=>p.id===state.planetId)||null;}
