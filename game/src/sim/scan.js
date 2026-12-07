// sim/scan.js — scanning the current planet reveals its sites.
import {planetById} from './starmap.js';
import {siteValue} from '../data/sites.js';
export function scanCurrent(state,map){if(state.planetId==='home')return{ok:false,reason:'home',sites:[]};const p=planetById(map,state.planetId);if(!p)return{ok:false,reason:'unknown',sites:[]};state.scanned[p.id]=true;state.fxScan={planet:state.planetId,t:Date.now()};const lv1=state.upgrades.scanner>=1;const sites=(map.sitesByPlanet[p.id]||[]).map(s=>{const rolled=siteValue(s);return{...s,value:rolled,knownValue:lv1,revealedValue:lv1?rolled:null};});return{ok:true,sites};}
