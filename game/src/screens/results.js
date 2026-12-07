// results.js — ATLAS COMPLETE ending overlay (shown when state.over).
import { escapeHtml } from '../ui/hud.js';
import { sfx } from '../audio/sfx.js';
import { MISSIONS } from '../data/missions.js';
import { PLANET_SITES } from '../data/sites.js';

export function renderResults(root, state, api) {
  const log = state.log || [];
  // Denominators come from the data / live map, never literals: missions
  // from MISSIONS, sites from the current map (falling back to the charted
  // campaign sites in PLANET_SITES when no map is at hand).
  const totalMissions = MISSIONS.length;
  const mapSites = api && api.map && api.map.sitesByPlanet
    ? Object.values(api.map.sitesByPlanet).reduce((a, l) => a + (l ? l.length : 0), 0)
    : 0;
  const totalSites = mapSites || Object.values(PLANET_SITES).reduce((a, l) => a + l.length, 0);
  const summary = log.slice(-8).map((e) => `<div class="log-entry log-${escapeHtml(e.kind || 'discovery')}"><span class="log-n num">#${e.n}</span><span class="log-text">${escapeHtml(e.text)}</span></div>`).join('');
  root.innerHTML = `
    <div class="screen screen-results">
      <h2 class="results-title">VICTORY — ATLAS COMPLETE</h2>
      <p class="results-sub">Missions <b class="num">${(state.missionsDone || []).length}/${totalMissions}</b> · Sites harvested <b class="num">${(state.stats && state.stats.harvested) || 0}/${totalSites}</b> · Discoveries <b class="num">${state.discoveries || 0}</b> — the voyage is won.</p>
      <div class="rec-grid">
        <div class="rec-stat"><label>DISCOVERIES</label><b class="num">${state.discoveries || 0}</b></div>
        <div class="rec-stat"><label>CREDITS EARNED</label><b class="num">${(state.stats && state.stats.earned) || 0}</b></div>
        <div class="rec-stat"><label>SITES HARVESTED</label><b class="num">${(state.stats && state.stats.harvested) || 0}</b></div>
        <div class="rec-stat"><label>JUMPS</label><b class="num">${(state.stats && state.stats.jumps) || 0}</b></div>
      </div>
      <h3>CAPTAIN'S LOG — FINAL ENTRIES</h3>
      <div class="rec-log">${summary || '<p class="rec-empty">No log entries.</p>'}</div>
      <div class="title-row">
        <button type="button" class="btn btn-primary" data-act="again">PLAY AGAIN — NEW VOYAGE</button>
        <button type="button" class="btn" data-act="free">FREE EXPLORE</button>
        <button type="button" class="btn" data-act="title">TITLE</button>
      </div>
    </div>`;
  try { sfx.fanfare(); } catch { /* guarded */ }
  root.querySelector('[data-act="again"]')?.addEventListener('click', () => { api.newGame('campaign'); api.showScreen(null); });
  root.querySelector('[data-act="free"]')?.addEventListener('click', () => { api.newGame('free'); api.showScreen(null); });
  root.querySelector('[data-act="title"]')?.addEventListener('click', () => api.showScreen('title'));
}
export default { renderResults };
