// sim/missions.js — sequential mission completion checks against live state.
import {MISSIONS} from '../data/missions.js';
import {addLog} from '../core/state.js';
function goalMet(state,map,g){const visitedPlanets=Object.keys(state.visited).filter(id=>id!=='home').length;switch(g.kind){
 case 'harvest':return state.stats.harvested>=g.count;
 case 'discoveries':return state.discoveries>=g.count;
 case 'earned':return state.stats.earned>=g.count;
 case 'visitSystems':return new Set(Object.keys(state.visited).map(id=>{const p=map.planets.find(x=>x.id===id);return p?p.system:null;}).filter(Boolean)).size>=g.count;
 case 'visitPlanets':return visitedPlanets>=g.count;
 case 'upgrade':return Object.values(state.upgrades).reduce((a,b)=>a+b,0)>=g.count;
 case 'siteType':{let c=0;for(const pid of Object.keys(map.sitesByPlanet))for(const s of map.sitesByPlanet[pid])if(s.type===g.siteType&&state.depleted[s.id])c++;return c>=g.count;}
 case 'visitAll':return visitedPlanets>=map.planets.filter(p=>p.id!=='home').length;
 default:return false;}}
export function checkMissions(state,map){const done=[];while(state.missionIndex<MISSIONS.length){const m=MISSIONS[state.missionIndex];if(!goalMet(state,map,m.goal))break;state.credits+=m.reward;if(state.stats)state.stats.earned+=m.reward;state.missionsDone.push(m.id);state.missionIndex++;addLog(state,'Mission complete: '+m.title+' (+'+m.reward+' cr)','mission');done.push(m);if(m.goal.kind==='visitAll')state.over=true;}if(state.missionIndex>=MISSIONS.length&&MISSIONS.length)state.over=true;return done;}
