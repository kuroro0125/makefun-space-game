// sim/economy.js — selling ore, refuelling and buying upgrades (home station only).
import {BALANCE} from '../data/balance.js';
import {UPGRADES} from '../data/upgrades.js';
import {fuelCap,addLog} from '../core/state.js';
export function sellOre(state){if(state.planetId!=='home')return{ok:false,reason:'not-home'};if(state.ore<=0)return{ok:false,reason:'empty'};const gain=state.ore*BALANCE.sellRate;state.credits+=gain;state.stats.earned+=gain;addLog(state,'Sold '+state.ore+' ore for '+gain+' credits.','trade');state.ore=0;return{ok:true,gain};}
// Refuel quote: fuel is bought in WHOLE units at BALANCE.refuelRate cr/unit
// and charged ceil(units * rate), so the charge is always a whole number of
// credits and credits stay integers. `units` is what current credits can
// actually buy (capped by the missing fuel); the ship panel label and
// refuel() both read this one quote so they can never disagree.
export function refuelQuote(state){const missing=Math.max(0,Math.floor(fuelCap(state)-(state.fuel||0)));const rate=BALANCE.refuelRate||0;const affordable=rate>0?Math.floor((state.credits||0)/rate):missing;const units=Math.max(0,Math.min(missing,affordable));const charge=Math.ceil(units*rate);return{units,charge,missing,full:units>=missing};}
export function refuel(state){if(state.planetId!=='home')return{ok:false,reason:'not-home'};const q=refuelQuote(state);if(q.missing<=0)return{ok:false,reason:'full'};if(q.units<=0)return{ok:false,reason:'credits'};state.fuel=(state.fuel||0)+q.units;state.credits-=q.charge;return{ok:true,amount:q.units,charge:q.charge};}
export function buyUpgrade(state,line){if(state.planetId!=='home')return{ok:false,reason:'not-home'};const def=UPGRADES[line];if(!def)return{ok:false,reason:'unknown'};const lvl=state.upgrades[line];if(lvl>=def.levels.length)return{ok:false,reason:'max'};const cost=def.levels[lvl].cost;if(state.credits<cost)return{ok:false,reason:'credits'};state.credits-=cost;state.upgrades[line]++;addLog(state,'Upgrade installed: '+def.label+' Lv.'+state.upgrades[line]+'.','upgrade');return{ok:true,cost};}
export function towHome(state){if(state.planetId==='home')return{ok:false,reason:'home'};const fee=Math.min(state.credits,25);state.credits-=fee;state.ore=0;state.planetId='home';state.systemId='aurora';addLog(state,'Distress tow: the Guild hauls you home — cargo jettisoned, tow fee '+fee+' cr.','system');return{ok:true,fee};}
