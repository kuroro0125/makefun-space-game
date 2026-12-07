// src/main.js — bootstrap: state, map, api wiring, loop, screens and self-test hook.
import {loadSave,storeSave} from './meta/save.js';
import {applyShot} from './meta/shots.js';
import {mountUI} from './ui/mount.js';
import {showScreen as renderScreen} from './screens/screens.js';
import {createState,addLog} from './core/state.js';
import {startLoop} from './core/loop.js';
import {attachInput} from './core/input.js';
import {attachKeyboard} from './core/keyboard.js';
import {buildCampaignMap,genProceduralMap,planetById} from './sim/starmap.js';
import {tryTravel,travelCost} from './sim/travel.js';
import {scanCurrent} from './sim/scan.js';
import {harvestSite} from './sim/harvest.js';
import {sellOre,refuel,buyUpgrade,towHome} from './sim/economy.js';
import {checkMissions} from './sim/missions.js';
import {sfx,setMuted} from './audio/sfx.js';
import {streakOnPlay} from './meta/daily.js';
import {drawChart} from './render/chart.js';
import {drawSurface} from './render/surface.js';

const params=new URLSearchParams(location.search);
const shot=params.get('shot'); const seedParam=params.get('seed');
const canvas=document.getElementById('chart'); const ctx=canvas.getContext('2d');
export const ui={view:'chart',selectedId:null,hoverId:null};
let state,map,uiHandle=null;
let endedShown=false; // edge-trigger: results screen fires once per campaign run
let currentScreen=null; // name of the open overlay screen, or null — keyboard gating reads this

// Failure feedback loop: every api action that the sim refuses surfaces a
// toast (via api.toast, installed by mountUI in ui/mount.js) + an error blip.
const REASON_TEXT={fuel:'INSUFFICIENT FUEL',hold:'CARGO HOLD FULL — SELL AT THE STATION',credits:'NOT ENOUGH CREDITS',depleted:'SITE ALREADY HARVESTED',unscanned:'SCAN THE PLANET FIRST',home:'NOTHING TO DO AT THE STATION','not-home':'ONLY AT AURORA STATION',max:'ALREADY MAX LEVEL',empty:'NO ORE TO SELL',full:'FUEL TANK ALREADY FULL',unknown:'CANNOT DO THAT'};
function toast(msg,kind){try{if(api.toast&&api.toast.show)api.toast.show(msg,kind);}catch(e){}}
function notifyFail(r){if(r&&r.ok===false){toast(REASON_TEXT[r.reason]||REASON_TEXT.unknown,'error');try{sfx.error();}catch(e){}}return r;}

function buildFor(mode,seed){ const keepMuted=state?!!state.muted:false; if(mode==='campaign'){state=createState('campaign',0);map=buildCampaignMap();} else {state=createState(mode,seed);map=genProceduralMap(seed);} state.muted=keepMuted; setMuted(keepMuted); }
function todaySeed(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();}
function init(){
 const saved=(!shot&&!seedParam)?loadSave():null;
 if(saved&&saved.planetId){ // META save stores flat state fields
   buildFor(saved.mode||'campaign',saved.seed||0);
   Object.assign(state,{credits:saved.credits,fuel:saved.fuel,ore:saved.ore,systemId:saved.systemId,planetId:saved.planetId,scanned:saved.scanned||{},depleted:saved.depleted||{},visited:saved.visited||{home:true},log:saved.log||[],discoveries:saved.discoveries||0,missionIndex:saved.missionIndex||0,missionsDone:saved.missionsDone||[],upgrades:saved.upgrades||state.upgrades,stats:saved.stats||state.stats,over:!!saved.over,muted:!!saved.muted});
   if(saved.records)state.records=saved.records;
 }
 else if(seedParam!==null){buildFor('free',parseInt(seedParam,10)||0);}
 else buildFor('campaign',0);
 if(!state.log||!state.log.length)addLog(state,'Atlas online. Chart your course, Captain.','info');
 state.muted=!!state.muted; setMuted(state.muted); // honor the persisted mute flag from boot
}
function persist(){try{storeSave(state);}catch(e){}}
function after(){
 let done=[];
 if(state.mode==='campaign')done=checkMissions(state,map)||[]; // missions (and the ending) are campaign-only
 persist();refresh();
 if(done.length){try{sfx.fanfare();}catch(e){}toast('MISSION COMPLETE — '+done[done.length-1].title,'info');}
 if(state.mode==='campaign'&&state.over&&!endedShown){endedShown=true;showScreen('results');}
}
function refresh(){if(uiHandle)uiHandle.update();}
function showScreen(name){currentScreen=name||null;renderScreen(name,state,api);}

const api={get state(){return state;},get map(){return map;},ui,refresh,showScreen,
 resume(){showScreen(null);},
 newGame(mode='campaign',seed){let useSeed;if(mode==='daily')useSeed=todaySeed();else if(mode==='free'&&seed===undefined)useSeed=(Math.random()*2**31)|0;else useSeed=seed||0;buildFor(mode,useSeed);endedShown=false;if(mode==='daily'){const prior=loadSave();const base=state.records||(prior&&prior.records)||{};state.records={...base,...streakOnPlay(base)};}ui.view='chart';addLog(state,'New voyage started: '+mode+'.','info');after();showScreen(null);},
 travelTo(id){const beforeId=state.planetId;const r=tryTravel(state,map,id);if(r.ok){ui.selectedId=id;if(state.planetId!=='home')ui.view='chart';if(state.planetId!==beforeId){try{sfx.jump();}catch(e){}}}after();return notifyFail(r);},
 scan(){const r=scanCurrent(state,map);after();return notifyFail(r);},
 harvest(siteId){const r=harvestSite(state,map,siteId);after();return notifyFail(r);},
 sell(){const r=sellOre(state);after();return notifyFail(r);},
 refuel(){const r=refuel(state);after();return notifyFail(r);},
 buyUpgrade(line){const r=buyUpgrade(state,line);after();return notifyFail(r);},
 tow(){let r;try{r=towHome(state);}catch(e){r={ok:false,reason:'unknown'};}if(r===true)r={ok:true};after();if(r&&r.ok)toast('DISTRESS TOW — CARGO JETTISONED','info');else notifyFail(r||{ok:false,reason:'unknown'});return r;},
 jumpSystem(systemId){const dest=map.planets.find(p=>p.system===systemId);return dest?api.travelTo(dest.id):{ok:false,reason:'unknown'};},
 toggleMute(){state.muted=!state.muted;setMuted(state.muted);persist();refresh();return state.muted;},
 toggleView(){ui.view=ui.view==='chart'?'surface':'chart';refresh();},
 travelCost:id=>travelCost(state,map,planetById(map,id)),
};
window.__atlas={api,get state(){return state;},get map(){return map;},ui};

init();
uiHandle=mountUI({hud:document.getElementById('hud-root'),mission:document.getElementById('mission-root'),log:document.getElementById('log-root'),ship:document.getElementById('ship-root'),toast:document.getElementById('toast-root'),screen:document.getElementById('screen-root')},state,api);
attachInput(canvas,()=>map,()=>state,ui,ev=>{if(ev.type==='click'&&ev.hit){if(ev.hit.kind==='planet'){ui.selectedId=ev.hit.id;if(ev.hit.id===state.planetId&&state.planetId!=='home')ui.view='surface';else api.travelTo(ev.hit.id);}else if(ev.hit.kind==='system')api.jumpSystem(ev.hit.id);}refresh();});
attachKeyboard(api,ui,()=>map.planets.filter(p=>p.system===state.systemId),()=>currentScreen!==null);
startLoop((dt,t)=>{if(ui.view==='surface'&&state.planetId!=='home')drawSurface(ctx,state,map);else drawChart(ctx,state,map,ui,t);});
refresh();
if(shot){applyShot(shot,{state,map,api,ui});refresh();}
else showScreen('title');

function runSelfTest(){
 const results=[];const assert=(name,cond)=>results.push((cond?'PASS ':'FAIL ')+name);
 // fresh campaign state
 buildFor('campaign',0);
 const fuel0=state.fuel;const far=map.planets.find(p=>p.system==='aurora'&&p.id!=='home');
 // blocked jump: drain fuel then attempt
 state.fuel=0;const before=JSON.stringify({f:state.fuel,p:state.planetId});const r1=api.travelTo(far.id);assert('blocked jump leaves state untouched',state.fuel===0&&state.planetId==='home'&&r1.ok===false);
 state.fuel=fuel0;
 // sell only at home: travel out, try sell
 api.travelTo(far.id);state.ore=5;const credits0=state.credits;const rs=api.sell();assert('sell blocked away from home',rs.ok===false&&state.credits===credits0&&state.ore===5);
 // scan + double harvest
 api.scan();const sites=map.sitesByPlanet[far.id]||[];assert('scan reveals sites',sites.length>0);
 if(sites.length){const hv=()=>state.log.filter(e=>e.kind==='harvest').length;const hv0=hv();const h1=api.harvest(sites[0].id);const lenAfter1=state.log.length;const h2=api.harvest(sites[0].id);assert('harvest succeeds once',h1.ok===true);assert('double harvest logs nothing',h2.ok===false&&state.log.length===lenAfter1&&hv()===hv0+1);}
 // refuel only at home
 const rf=api.refuel();assert('refuel blocked away from home',rf.ok===false);
 const el=document.getElementById('selftest');if(el){el.hidden=false;el.textContent=results.join('\n');}
 document.title='SELFTEST '+results.filter(r=>r.startsWith('PASS')).length+'/'+results.length+' — '+results.join(' | ');
 return results;
}
if(params.get('selftest')==='1'){try{runSelfTest();}catch(e){document.title='SELFTEST ERROR '+e.message;}}
export {api};
