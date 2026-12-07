// sim/starmap.js — builds campaign and procedural star maps in a common shape.
import {SYSTEMS} from '../data/systems.js';
import {PLANETS,HOME} from '../data/planets.js';
import {PLANET_SITES,SITE_TYPES,withRolledValue} from '../data/sites.js';
import {PLANET_NAMES,SITE_NAMES} from '../data/names.js';
import {mulberry32} from '../core/rng.js';
const DESC_FRAGMENTS={rocky:['Dust, stone and old impacts.','Cliffs under a thin, cold sky.','Nothing grows here but lichen and stubbornness.'],ice:['Rime-locked and silent.','Auroras over black ice.','The wind never stops here.'],gas:['Endless bands of amber storm.','No surface — only falling weather.','The depths sing below the clouds.'],lava:['Fresh magma redraws the map daily.','Ash falls here like black snow.','The ground glows after dark.'],verdant:['Green valleys under slow rain.','Something photosynthetic owns this world.','Meadows roll to every horizon.'],ocean:['One sea, no shores worth naming.','Reef lights blink in the deep.','The tide is the only clock here.']};
// Rolled site values live on each site object as `value` (with `baseValue`
// as the type fallback). They are rolled at map build from a DEDICATED
// value RNG, separate from the layout RNG, so procedural planet positions,
// names and site types are byte-identical to before — only values are new.
// The campaign map has no run seed of its own (main.js builds it seedless),
// so it uses a fixed campaign value seed: every campaign run is identical
// and deterministic.
export const CAMPAIGN_VALUE_SEED=987123541;
export function buildCampaignMap(seed){const valueRng=mulberry32(((seed>>>0)||CAMPAIGN_VALUE_SEED));const planets=[{...HOME},...PLANETS.map(p=>({...p}))];const sites={};for(const p of planets)sites[p.id]=(PLANET_SITES[p.id]||[]).map(s=>withRolledValue(s,valueRng));return{systems:SYSTEMS.map(s=>({...s})),planets,sitesByPlanet:sites};}
export function genProceduralMap(seed){const rng=mulberry32((seed>>>0)||12345);const valueRng=mulberry32((((seed>>>0)||12345)^0x9E3779B9)>>>0);const systems=SYSTEMS.map(s=>({...s}));const names=[...PLANET_NAMES];const types=Object.keys({rocky:1,ice:1,gas:1,lava:1,verdant:1,ocean:1});const planets=[{...HOME}];const sites={home:[]};
 for(let i=0;i<12;i++){const sys=systems[i%3];let x=0,y=0,ok=false,tries=0;while(!ok&&tries++<200){x=60+rng()*730;y=70+rng()*550;ok=planets.filter(p=>p.system===sys.id).every(p=>Math.hypot(p.x-x,p.y-y)>=130);}
  const name=names.splice(Math.floor(rng()*names.length),1)[0]||('World '+(i+1));const type=types[Math.floor(rng()*types.length)];const p={id:'proc'+i,system:sys.id,name,type,x:Math.round(x),y:Math.round(y),desc:((DESC_FRAGMENTS[type]||['Uncharted.'])[Math.floor(rng()*3)%(DESC_FRAGMENTS[type]||['Uncharted.']).length])+' Uncharted.'};planets.push(p);
  const n=1+Math.floor(rng()*3);sites[p.id]=[];const st=Object.keys(SITE_TYPES);for(let j=0;j<n;j++){const t=st[Math.floor(rng()*st.length)];const pool=SITE_NAMES[t]||['Site'];sites[p.id].push(withRolledValue({id:p.id+'-s'+j,type:t,name:pool[Math.floor(rng()*pool.length)]||'Site',rarity:rng()<0.15?'rare':'common'},valueRng));}}
 // guarantee at least one rare+ site
 const all=Object.values(sites).flat();if(!all.some(s=>s.rarity!=='common')&&all.length)all[0].rarity='rare';
 return{systems,planets,sitesByPlanet:sites};}
export function planetById(map,id){return map.planets.find(p=>p.id===id)||null;}
export function planetPos(map,id){const p=planetById(map,id);return p?{x:p.x,y:p.y}:null;}
