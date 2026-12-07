// sim/harvest.js — one-shot site harvesting into the cargo hold, with one
// log entry, plus a seeded survey-event roll after each successful harvest.
//
// Site values: each site carries a value rolled at map build (see
// data/sites.js SITE_VALUE_RANGES and sim/starmap.js); harvest pays that
// rolled value via siteValue(), which falls back to the type baseValue.
//
// Flavour: the log template is drawn ONLY from the harvested site's own
// type pool in LOG_LINES, cycled by a per-type harvest counter — never by
// the global discoveries counter and never across pools.
import {siteValue} from '../data/sites.js';
import {LOG_LINES, SURVEY_EVENT_LINES} from '../data/flavor.js';
import {SURVEY} from '../data/balance.js';
import {oreCap, addLog} from '../core/state.js';
import {mulberry32, hashStr} from '../core/rng.js';

// Deterministic per-harvest RNG: derived from the run seed, the harvest
// counter and the site id, so a run replays identically without needing
// any extra mutable RNG state on the (save-shaped) game state.
function harvestRng(state, siteId) {
  return mulberry32(hashStr(String(state.seed || 0) + '|' + state.discoveries + '|' + siteId + '|survey'));
}

function pickWeighted(rng, weights) {
  const entries = Object.entries(weights || {});
  const total = entries.reduce((a, [, w]) => a + w, 0);
  if (!total) return 'quiet';
  let roll = rng() * total;
  for (const [kind, w] of entries) { roll -= w; if (roll < 0) return kind; }
  return entries[entries.length - 1][0];
}

function eventLine(kind, site, planet, subs) {
  const byKind = (SURVEY_EVENT_LINES && SURVEY_EVENT_LINES[kind]) || {};
  let tmpl = byKind[site.type] || byKind.any || '';
  for (const [k, v] of Object.entries(subs)) tmpl = tmpl.replaceAll('{' + k + '}', String(v));
  return tmpl;
}

// Roll and apply a survey event. Returns {kind, text} or null. All effects
// are clamped so ore/credits can never go negative, and any event whose
// effect cannot apply degrades to the flavour-only 'quiet' event.
function rollSurveyEvent(state, map, site, planet, value, rng) {
  if (rng() >= SURVEY.eventChance) return null;
  let kind = pickWeighted(rng, SURVEY.weights);
  let text = null;

  if (kind === 'rich-vein') {
    const wanted = Math.max(1, Math.round(value * SURVEY.richVeinFraction));
    const added = Math.min(wanted, Math.max(0, oreCap(state) - state.ore));
    if (added > 0) {
      state.ore += added;
      text = eventLine(kind, site, planet, {planet, added});
    } else kind = 'quiet'; // hold already full: flavour only
  } else if (kind === 'cave-in') {
    const removed = Math.min(SURVEY.caveInMaxOre, Math.max(0, state.ore));
    if (removed > 0) {
      state.ore -= removed;
      text = eventLine(kind, site, planet, {planet, removed});
    } else kind = 'quiet'; // hold empty: flavour only
  } else if (kind === 'cache') {
    state.credits += SURVEY.cacheCredits;
    state.stats.earned += SURVEY.cacheCredits;
    text = eventLine(kind, site, planet, {planet, credits: SURVEY.cacheCredits});
  } else if (kind === 'echo') {
    const unscanned = map.planets.filter(p => p.id !== 'home' && !state.scanned[p.id]);
    if (unscanned.length) {
      const target = unscanned[Math.floor(rng() * unscanned.length)];
      state.scanned[target.id] = true;
      text = eventLine(kind, site, planet, {planet, target: target.name});
    } else kind = 'quiet'; // nothing left to scan: flavour only
  }
  if (kind === 'quiet' || !text) {
    kind = 'quiet';
    text = eventLine('quiet', site, planet, {planet});
  }
  if (!text) return null;
  addLog(state, text, 'event');
  return {kind, text};
}

export function harvestSite(state, map, siteId) {
  if (state.planetId === 'home') return {ok: false, reason: 'home'};
  if (!state.scanned[state.planetId]) return {ok: false, reason: 'unscanned'};
  const sites = map.sitesByPlanet[state.planetId] || [];
  const site = sites.find(s => s.id === siteId);
  if (!site) return {ok: false, reason: 'unknown'};
  if (state.depleted[siteId]) return {ok: false, reason: 'depleted'};
  const value = siteValue(site);
  if (state.ore + value > oreCap(state)) return {ok: false, reason: 'hold'};
  const firstHere = !sites.some(s => s.id !== siteId && state.depleted[s.id]);
  // Per-type cycle index: how many sites of THIS type were already
  // harvested anywhere on the map before this one.
  let typeIndex = 0;
  for (const list of Object.values(map.sitesByPlanet)) {
    for (const s of list) if (s.type === site.type && s.id !== siteId && state.depleted[s.id]) typeIndex++;
  }
  state.ore += value;
  state.depleted[siteId] = true;
  state.discoveries++;
  state.stats.harvested++;
  const bonus = site.rarity === 'rare' ? 15 : site.rarity === 'legendary' ? 50 : 0;
  if (bonus > 0) { state.credits += bonus; state.stats.earned += bonus; }
  const planet = (map.planets.find(p => p.id === state.planetId) || {}).name || '';
  const templates = (LOG_LINES && LOG_LINES[site.type]) || ['Harvested {value} ore at {planet}.'];
  let tmpl;
  if (firstHere || templates.length < 2) tmpl = templates[0];
  else { const pool = templates.slice(1); tmpl = pool[typeIndex % pool.length]; }
  let text = tmpl.replaceAll('{planet}', planet).replaceAll('{value}', String(value));
  if (bonus > 0) text += ' Relic bonus +' + bonus + ' cr.';
  addLog(state, text, 'harvest');
  const event = rollSurveyEvent(state, map, site, planet, value, harvestRng(state, siteId));
  return {ok: true, value, bonus, site, event};
}
