// mission-panel.js — current mission panel for STARWARD ATLAS.
// Progress is computed from state per goal kind; siteType needs the map,
// which mount.js passes in through the closure argument.
import { MISSIONS } from '../data/missions.js';
import { escapeHtml } from './hud.js';

export function goalProgress(state, mission, map) {
  const goal = (mission && mission.goal) || {};
  const count = goal.count || 0;
  const stats = state.stats || {};
  let current = 0;
  switch (goal.kind) {
    case 'harvest': current = stats.harvested || 0; break;
    case 'discoveries': current = state.discoveries || 0; break;
    case 'earned': current = stats.earned || 0; break;
    case 'visitSystems': {
      const seen = new Set();
      const visited = state.visited || {};
      const planets = (map && map.planets) || [];
      for (const pid of Object.keys(visited)) {
        if (!visited[pid]) continue;
        const p = planets.find((x) => x.id === pid);
        const sysId = p && (p.system || p.systemId);
        if (sysId) seen.add(sysId);
      }
      if (state.systemId) seen.add(state.systemId);
      current = seen.size; break;
    }
    case 'visitPlanets': case 'visitAll': current = Object.keys(state.visited || {}).filter((k) => state.visited[k]).length; break;
    case 'upgrade': current = Object.values(state.upgrades || {}).reduce((a, b) => a + (b || 0), 0); break;
    case 'siteType': {
      const depleted = state.depleted || {};
      const sitesBy = (map && map.sitesByPlanet) || {};
      let n = 0;
      for (const list of Object.values(sitesBy)) {
        for (const site of list || []) if (site.type === goal.siteType && depleted[site.id]) n++;
      }
      current = n; break;
    }
    default: current = 0;
  }
  return { current: Math.min(current, count || current), target: count };
}

export function renderMissionPanel(root, state, api, map) {
  if (!root) return;
  const total = MISSIONS.length;
  const idx = state.missionIndex || 0;
  if (state.mode === 'free' || state.mode === 'daily') {
    root.innerHTML = `<div class="panel-head">MISSION</div><div class="mission-free">${state.mode === 'daily' ? 'DAILY SECTOR — no assigned mission. Chart today\'s sector at your own pace.' : 'FREE EXPLORE — no assigned mission. Chart the atlas at your own pace.'}</div>`;
    return;
  }
  if (idx >= total || state.over) {
    root.innerHTML = `<div class="panel-head">MISSION</div><div class="mission-done">ATLAS COMPLETE</div><p class="mission-brief">Every mission in the atlas is complete. The stars are yours.</p>`;
    return;
  }
  const m = MISSIONS[idx];
  if (!m) { root.innerHTML = `<div class="panel-head">MISSION</div><p>No mission.</p>`; return; }
  const { current, target } = goalProgress(state, m, map || (api && api.map));
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  root.innerHTML = `
    <div class="panel-head">MISSION ${idx + 1}/${total} — ${escapeHtml(m.title)}</div>
    <p class="mission-brief">${escapeHtml(m.brief || '')}</p>
    <div class="mission-progress"><div class="mission-fill" style="width:${pct}%"></div></div>
    <div class="mission-meta"><span class="num">${current} / ${target}</span><span>REWARD <b class="num">${m.reward || 0}</b> CR</span></div>`;
}
export default { renderMissionPanel, goalProgress };
