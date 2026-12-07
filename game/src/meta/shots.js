// shots.js — engineered screenshot states for STARWARD ATLAS.
// The four scenes form ONE escalating story from a single campaign arc:
// title (first outing) -> chart (missions 1-2 cleared, working the Veil) ->
// surface (an Ember world with a rare/legendary site) -> records (a deeper
// run, >=8 discoveries, >=3 missions). Each scene is produced by driving
// the REAL api (travelTo / scan / harvest / sell / refuel / jumpSystem /
// toggleView / showScreen) on a fresh campaign, so every number on screen
// — fuel, ore, credits, log numbering — is one the sim itself produced.
// No log entries are fabricated and no state fields are hand-set, except
// the documented view flag via api.toggleView() and the chart selection
// via the ui object passed in ctx.
// If a scripted leg runs low on fuel, the sequence routes home and runs a
// legal sell + refuel loop before continuing (see goHomeRefuel).

// Settle delay at the end of every shot: transient toasts live ~2.6s
// (ui/toast.js) plus a 0.25s fade, so waiting 3.2s after the final action
// lets any pending toast finish fading before the shot is done.
const SETTLE_MS = 3200;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function planetById(api, id) { return (api.map.planets || []).find((p) => p.id === id); }
function homeId(api) {
  const home = (api.map.planets || []).find((p) => p.isHome || p.id === 'home');
  return home ? home.id : null;
}
function sitesHere(api, state) {
  return (api.map.sitesByPlanet && api.map.sitesByPlanet[state.planetId]) || [];
}
function firstOpenSite(api, state) {
  return sitesHere(api, state).find((s) => !(state.depleted && state.depleted[s.id]));
}
// Legal refuel loop: go home, sell whatever ore is aboard, refuel.
function goHomeRefuel(api, state) {
  const home = homeId(api);
  if (!home) return;
  if (state.planetId !== home) api.travelTo(home);
  if ((state.ore || 0) > 0) api.sell();
  api.refuel();
}
// Harvest up to `want` open sites on the current planet, scanning first.
// Stops as soon as a harvest attempt changes nothing (hold full / site
// refused), so the loop can never spin on a site the sim refuses.
function harvestHere(api, state, want) {
  if (!(state.scanned && state.scanned[state.planetId])) api.scan();
  let done = 0;
  while (done < want) {
    const site = firstOpenSite(api, state);
    if (!site) break;
    const beforeHarvested = (state.stats && state.stats.harvested) || 0;
    const beforeDepleted = Object.keys(state.depleted || {}).length;
    api.harvest(site.id);
    const afterHarvested = (state.stats && state.stats.harvested) || 0;
    const afterDepleted = Object.keys(state.depleted || {}).length;
    if (afterHarvested === beforeHarvested && afterDepleted === beforeDepleted) break;
    done++;
  }
  return done;
}
// Harvest the first open site on the current planet matching `pred`
// (e.g. a ruin site for mission 3), scanning first. Same no-spin guard.
function harvestWhere(api, state, pred) {
  if (!(state.scanned && state.scanned[state.planetId])) api.scan();
  const site = sitesHere(api, state).find((s) => pred(s) && !(state.depleted && state.depleted[s.id]));
  if (!site) return 0;
  const before = (state.stats && state.stats.harvested) || 0;
  api.harvest(site.id);
  return ((state.stats && state.stats.harvested) || 0) > before ? 1 : 0;
}
// Find a reachable planet (other than home) that still has open sites.
function planetSystem(p) { return p.system || p.systemId; }
function findWorkPlanet(api, state, systemId) {
  const planets = (api.map.planets || []).filter((p) => !p.isHome && p.id !== 'home');
  const ordered = systemId ? planets.filter((p) => planetSystem(p) === systemId).concat(planets.filter((p) => planetSystem(p) !== systemId)) : planets;
  for (const p of ordered) {
    const sites = (api.map.sitesByPlanet && api.map.sitesByPlanet[p.id]) || [];
    if (sites.some((s) => !(state.depleted && state.depleted[s.id]))) return p;
  }
  return ordered[0] || null;
}
function travelWork(api, state, systemId) {
  const target = findWorkPlanet(api, state, systemId);
  if (!target) return null;
  const targetSys = planetSystem(target);
  if (targetSys && state.systemId !== targetSys && api.jumpSystem) api.jumpSystem(targetSys);
  if (state.planetId !== target.id) {
    api.travelTo(target.id);
    if (state.planetId !== target.id) { goHomeRefuel(api, state); api.travelTo(target.id); }
  }
  return target;
}
// Travel to one specific planet, refuelling at home first if a direct
// legal attempt does not arrive. Returns true when we are standing there.
function travelToId(api, state, id) {
  if (state.planetId === id) return true;
  api.travelTo(id);
  if (state.planetId !== id) { goHomeRefuel(api, state); api.travelTo(id); }
  return state.planetId === id;
}
// Repeated legal harvest -> home sell/refuel rounds until `done(s)` holds
// or the round budget runs out. Used to reach real mission milestones.
function runRounds(api, state, done, maxRounds) {
  for (let round = 0; round < maxRounds && !done(state); round++) {
    const t = travelWork(api, state, null);
    if (!t) break;
    harvestHere(api, state, 2);
    goHomeRefuel(api, state);
  }
}

// ---- records-arc driver (records shot only) ----
// The old records arc stranded itself: the direct Aurora haul to Kestrel
// Rock costs 32 fuel each way (a 64 round trip on a 60 tank), so the
// return leg failed and sell/refuel were then called off-station, leaving
// an error toast pending over a dead run (fuel 3, hold 39/40). This
// driver instead runs a sustainable loop with explicit home cycles and a
// fuel-reserve rule, so the ship can always get home legally.
// Base caps for a no-upgrade ship; this arc buys no upgrades, so the caps
// the sim derives stay at these values for the whole run.
const REC_FUEL_CAP = 60;
const REC_ORE_CAP = 40;
// Travel cost between two charted planets, mirroring sim/travel.js with
// engine multiplier 1 (no engine upgrade is ever bought on this arc): a
// flat gate cost across systems, otherwise distance-based with a minimum
// hop. Used ONLY to pre-check that a leg plus the trip home stays
// affordable; every move itself goes through api.travelTo and arrival is
// verified against state afterwards.
function recCostBetween(a, b) {
  if (!a || !b) return Infinity;
  if (a.id === b.id) return 0;
  if (planetSystem(a) !== planetSystem(b)) return 15;
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(4, Math.ceil(d / 25));
}
function recPlanet(api, id) { return (api.map.planets || []).find((p) => p.id === id) || null; }
function recHomeCost(api, fromId) {
  const home = homeId(api);
  return home ? recCostBetween(recPlanet(api, fromId), recPlanet(api, home)) : Infinity;
}
// Legal home cycle: travel home directly when that leg is affordable;
// when it is not, route via a gate hop (two flat-15 cross-system legs
// can undercut a long in-system haul — e.g. Kestrel Rock home). Only if
// both routes fail does the legal distress tow (api.tow always lands
// the ship at home) fire. Sell/refuel are called ONLY once the ship is
// verifiably home, and only when they can succeed (ore aboard / tank not
// full), so a home cycle never ends on a refused action.
function recGoHome(api, state) {
  const home = homeId(api);
  if (!home) return false;
  if (state.planetId !== home) {
    if ((state.fuel || 0) >= recHomeCost(api, state.planetId)) api.travelTo(home);
    if (state.planetId !== home && (state.fuel || 0) >= 30) {
      const curSys = planetSystem(recPlanet(api, state.planetId) || {});
      const hop = (api.map.planets || []).find((p) => p.id !== home && !p.isHome && planetSystem(p) !== curSys);
      if (hop) {
        api.travelTo(hop.id);
        if (state.planetId !== home && (state.fuel || 0) >= recHomeCost(api, state.planetId)) api.travelTo(home);
      }
    }
    if (state.planetId !== home && api.tow) api.tow();
  }
  if (state.planetId !== home) return false;
  if ((state.ore || 0) > 0) api.sell();
  if ((state.fuel || 0) < REC_FUEL_CAP) api.refuel();
  return true;
}
// The current mission's target type when one is obvious from the campaign
// order: mission index 2 is 'Old Stones' (harvest an Ancient Ruin). The
// other early missions are count-based, so any open site serves them.
function recPrefType(state) { return state.missionIndex === 2 ? 'ruin' : null; }
// Harvest open sites on the current planet, scanning first, preferring
// sites of the mission's target type. A harvest is only attempted when
// it cannot be refused for hold space: site values are learned from the
// ore delta of each successful harvest (typeValues), a known type must
// fit the remaining hold, and an unknown type is only attempted on an
// empty hold (the largest site value equals the base hold cap, so it
// always fits). A site that does not fit right now is marked blocked
// until the hold is emptied at home, so the loop never spins on a site
// and never fires a refused harvest. Stops early once the hold is near
// full (the caller's home-cycle trigger).
function recHarvest(api, state, blocked, typeValues) {
  if (state.planetId === homeId(api)) return 0;
  if (!(state.scanned && state.scanned[state.planetId])) api.scan();
  const pref = recPrefType(state);
  const open = sitesHere(api, state)
    .filter((s) => !(state.depleted && state.depleted[s.id]) && !blocked.has(s.id))
    .sort((a, b) => (b.type === pref ? 1 : 0) - (a.type === pref ? 1 : 0));
  let gained = 0;
  for (const site of open) {
    if ((state.ore || 0) > REC_ORE_CAP - 10) break;
    const known = typeValues[site.type];
    if (known !== undefined && (state.ore || 0) + known > REC_ORE_CAP) { blocked.add(site.id); continue; }
    if (known === undefined && (state.ore || 0) > 0) { blocked.add(site.id); continue; }
    const beforeD = state.discoveries || 0;
    const beforeOre = state.ore || 0;
    api.harvest(site.id);
    if ((state.discoveries || 0) > beforeD) { gained++; typeValues[site.type] = (state.ore || 0) - beforeOre; }
    else if ((state.ore || 0) === beforeOre) blocked.add(site.id);
  }
  return gained;
}
// Cheapest sustainable next work planet: among planets with an open,
// unblocked site (preferring one that holds a site of the mission's
// target type), pick the lowest (cost to reach + cost back home). A
// planet is only eligible when current fuel covers reaching it AND
// flying home again — the invariant that keeps every later home cycle
// legal. Returns null when no such leg exists on current fuel.
function recPickTarget(api, state, blocked) {
  const home = homeId(api);
  const cur = recPlanet(api, state.planetId);
  const pref = recPrefType(state);
  let best = null;
  for (const p of api.map.planets || []) {
    if (!p || p.id === home || p.isHome) continue;
    const open = ((api.map.sitesByPlanet && api.map.sitesByPlanet[p.id]) || [])
      .filter((s) => !(state.depleted && state.depleted[s.id]) && !blocked.has(s.id));
    if (!open.length) continue;
    const total = recCostBetween(cur, p) + recHomeCost(api, p.id);
    if ((state.fuel || 0) < total) continue;
    const score = total - (pref && open.some((s) => s.type === pref) ? 1000 : 0);
    if (!best || score < best.score) best = { planet: p, score };
  }
  return best ? best.planet : null;
}

export async function applyShot(name, ctxOrState, maybeApi) {
  // ENGINE main.js calls applyShot(name, { state, map, api, ui }); the
  // contract form applyShot(name, state, api) is also accepted.
  let s = ctxOrState;
  let api = maybeApi;
  let uiObj = null;
  if (ctxOrState && ctxOrState.state && ctxOrState.api) { s = ctxOrState.state; api = ctxOrState.api; uiObj = ctxOrState.ui || null; }
  if (!api && s && s.api) api = s.api;
  if (!s || !api) return;
  if (!uiObj) uiObj = api.ui || null;
  if (!api.map && ctxOrState && ctxOrState.map) { try { api = { ...api, map: ctxOrState.map }; } catch { /* keep api */ } }
  // newGame() replaces the state object, so re-read it via api.state after
  // every newGame before driving further actions.
  const fresh = () => { s = api.state || s; return s; };
  switch (name) {
    case 'title': {
      // Story beat 1: a short REAL first run (travel, scan, harvest 2
      // sites — log >= 4 entries, ore aboard), THEN the title screen over
      // that mid-game chart.
      api.newGame('campaign'); fresh();
      const t = travelWork(api, s, 'aurora');
      if (t) harvestHere(api, s, 2);
      api.showScreen('title');
      await wait(SETTLE_MS);
      break;
    }
    case 'chart': {
      // Story beat 2: home sell/refuel loops until missions 1-2 are done
      // (harvest >=1, discoveries >=3), then gate-jump to the Veil, travel
      // to a planet, scan, and harvest exactly one site LAST so ore > 0 at
      // capture. Finally select another Veil planet so the route line and
      // cost chip are visible on the chart.
      api.newGame('campaign'); fresh();
      runRounds(api, s, (st) => (st.missionsDone || []).length >= 2, 6);
      if (api.jumpSystem) api.jumpSystem('veil');
      const veil = travelWork(api, s, 'veil');
      if (veil) {
        if (!(s.scanned && s.scanned[s.planetId])) api.scan();
        harvestHere(api, s, 1);
        const other = (api.map.planets || []).find((p) => planetSystem(p) === 'veil' && p.id !== s.planetId);
        if (other && uiObj) uiObj.selectedId = other.id;
      }
      api.showScreen(null);
      await wait(SETTLE_MS);
      break;
    }
    case 'surface': {
      // Story beat 3: warm up in Aurora (2 discoveries), refuel at home,
      // then cross to an Ember planet holding a rare or legendary site —
      // 'last-ember' holds the legendary 'The Waiting Signal' (fallback:
      // 'vulkar-heart', which holds a rare site) — scan it, harvest one
      // site so discoveries >= 3, and flip to the surface view.
      api.newGame('campaign'); fresh();
      const warm = travelWork(api, s, 'aurora');
      if (warm) harvestHere(api, s, 2);
      goHomeRefuel(api, s);
      let arrived = travelToId(api, s, 'last-ember');
      if (!arrived) arrived = travelToId(api, s, 'vulkar-heart');
      if (arrived) {
        if (!(s.scanned && s.scanned[s.planetId])) api.scan();
        if ((s.discoveries || 0) < 3) harvestHere(api, s, 1);
      }
      const view = (api.ui && api.ui.view) || s.view || 'chart';
      if (view !== 'surface') api.toggleView();
      api.showScreen(null);
      await wait(SETTLE_MS);
      break;
    }
    case 'records': {
      // Story beat 4: a deeper, SUSTAINABLE run — >= 8 discoveries and
      // >= 3 missions, built from legal home cycles (see the rec*
      // driver above). Beat 1 is Kestrel Rock's ruin (mission 3's
      // target; site-type goals read lifetime depletions, so it counts
      // once missions 1-2 clear). The direct Aurora haul there costs
      // 32 fuel each way — more than a tank round trip — so the route
      // hops a Veil gate instead: cross-system legs are a flat 15, and
      // home -> Veil -> Kestrel -> Veil -> home totals exactly 60.
      // After that, a reserve-checked loop works the cheapest reachable
      // planets (preferring the current mission's target type), banking
      // ore and fuel at home whenever fuel runs low or the hold fills.
      // The run ends with a clean home cycle — sell + refuel, both
      // guaranteed to succeed — before the records overlay opens, so no
      // error toast can be pending at capture.
      api.newGame('campaign'); fresh();
      const blocked = new Set();
      const typeValues = {};
      const met = (st) => (st.discoveries || 0) >= 8 && (st.missionsDone || []).length >= 3;
      const gate = (api.map.planets || []).find((p) => planetSystem(p) === 'veil');
      if (gate && s.planetId !== gate.id) api.travelTo(gate.id);
      if (gate && s.planetId === gate.id) api.travelTo('kestrel-rock');
      if (s.planetId === 'kestrel-rock') {
        const oreBefore = s.ore || 0;
        harvestWhere(api, s, (site) => site.type === 'ruin');
        if ((s.ore || 0) > oreBefore) typeValues.ruin = (s.ore || 0) - oreBefore;
        harvestHere(api, s, 1);
      }
      recGoHome(api, s);
      blocked.clear();
      // The loop is deterministic, so a repeated state signature means
      // a true no-progress cycle: bail out instead of spinning. The
      // hard guard caps total iterations regardless.
      const seen = new Set();
      let guard = 0;
      while (!met(s) && guard++ < 80) {
        const sig = [s.planetId, s.fuel || 0, s.ore || 0, s.discoveries || 0, Object.keys(s.depleted || {}).length].join('|');
        if (seen.has(sig)) break;
        seen.add(sig);
        if ((s.fuel || 0) < 15 || (s.ore || 0) > REC_ORE_CAP - 10) {
          recGoHome(api, s);
          blocked.clear();
        } else {
          const target = recPickTarget(api, s, blocked);
          if (!target) {
            if (!recGoHome(api, s)) break;
            blocked.clear();
          } else {
            if (s.planetId !== target.id) {
              api.travelTo(target.id);
              // A leg that still fails recovers via the home cycle
              // rather than ending the run mid-space.
              if (s.planetId !== target.id) { recGoHome(api, s); blocked.clear(); }
            }
            if (s.planetId === target.id) recHarvest(api, s, blocked, typeValues);
          }
        }
      }
      recGoHome(api, s);
      api.showScreen('records');
      await wait(SETTLE_MS);
      break;
    }
    default: break;
  }
}
export default applyShot;
