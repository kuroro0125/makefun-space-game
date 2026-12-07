// records.js — Captain's Records overlay: full log + lifetime stats.
import { MISSIONS } from '../data/missions.js';
import { PLANET_SITES } from '../data/sites.js';
import { escapeHtml } from '../ui/hud.js';

export function renderRecords(root, state, api) {
  const map = api.map || { systems: [], planets: [] };
  const visited = state.visited || {};
  // The home station is not a "visited planet": counts and denominators
  // cover only the 21 non-home planets.
  const visitedCount = Object.keys(visited).filter((k) => visited[k] && k !== 'home').length;
  const totalPlanets = (map.planets || []).filter((p) => p.id !== 'home' && !p.isHome).length || 21;
  const missionsDone = (state.missionsDone || []).length;
  // Total sites from the live map; fallback is the computed campaign total
  // from PLANET_SITES (46), never a hand-written literal.
  const totalSites = Object.values(map.sitesByPlanet || {}).reduce((a, l) => a + (l ? l.length : 0), 0)
    || Object.values(PLANET_SITES).reduce((a, l) => a + l.length, 0);
  const completion = totalSites > 0 ? Math.round(((state.discoveries || 0) / totalSites) * 100) : 0;
  const perSystem = (map.systems || []).map((sys) => {
    const inSys = (map.planets || []).filter((p) => (p.system || p.systemId) === sys.id && p.id !== 'home' && !p.isHome);
    const seen = inSys.filter((p) => visited[p.id]).length;
    return `<div class="rec-sys"><span>${escapeHtml(sys.name)}</span><b class="num">${seen}/${inSys.length}</b></div>`;
  }).join('');
  const logHtml = (state.log || []).map((e) => `<div class="log-entry log-${escapeHtml(e.kind || 'discovery')}"><span class="log-n num">#${e.n}</span><span class="log-text">${escapeHtml(e.text)}</span></div>`).join('');
  root.innerHTML = `
    <div class="screen screen-records">
      <h2>CAPTAIN'S RECORDS</h2>
      <div class="rec-grid">
        <div class="rec-stat"><label>DISCOVERIES</label><b class="num">${state.discoveries || 0}</b></div>
        <div class="rec-stat"><label>CREDITS EARNED</label><b class="num">${(state.stats && state.stats.earned) || 0}</b></div>
        <div class="rec-stat"><label>JUMPS</label><b class="num">${(state.stats && state.stats.jumps) || 0}</b></div>
        <div class="rec-stat"><label>MISSIONS DONE</label><b class="num">${missionsDone}/${MISSIONS.length}</b></div>
        <div class="rec-stat"><label>PLANETS VISITED</label><b class="num">${visitedCount}/${totalPlanets}</b></div>
        <div class="rec-stat"><label>GALAXY COMPLETION</label><b class="num">${completion}%</b></div>
      </div>
      <h3>SYSTEMS</h3><div class="rec-systems">${perSystem}</div>
      <h3>CAPTAIN'S LOG — FULL RECORD</h3>
      <div class="rec-log">${logHtml || '<p class="rec-empty">No log entries yet.</p>'}</div>
      <button type="button" class="btn btn-primary" data-close>CLOSE</button>
    </div>`;
  root.querySelector('[data-close]')?.addEventListener('click', () => api.showScreen(null));
  const scroller = root.querySelector('.rec-log');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
}
export default { renderRecords };
