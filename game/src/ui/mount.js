// mount.js — builds the four STARWARD ATLAS panels once; update(state)
// re-renders their contents. ENGINE main.js calls mountUI(roots, state, api).
// roots = { hud, mission, log, ship, screen, toast } (elements or null).
import { renderHUD } from './hud.js';
import { renderMissionPanel } from './mission-panel.js';
import { renderLogPanel } from './log-panel.js';
import { renderShipPanel } from './ship-panel.js';
import { mountToast } from './toast.js';

export function mountUI(roots, state, api) {
  const r = roots || {};
  const hudRoot = r.hud || r.hudRoot || document.getElementById('hud-root');
  const missionRoot = r.mission || r.missionRoot || document.getElementById('mission-root');
  const logRoot = r.log || r.logRoot || document.getElementById('log-root');
  const shipRoot = r.ship || r.shipRoot || document.getElementById('ship-root');
  const toastRoot = r.toast || r.toastRoot || document.getElementById('toast-root');
  if (hudRoot) hudRoot.classList.add('hud');
  if (missionRoot) missionRoot.classList.add('panel', 'mission-panel');
  if (logRoot) logRoot.classList.add('panel', 'log-panel');
  if (shipRoot) shipRoot.classList.add('panel', 'ship-panel');
  const toast = mountToast(toastRoot);
  // Expose the toast on api so ENGINE can surface sim messages without
  // importing UI internals (harmless if ENGINE already provides one).
  if (api && !api.toast) { try { api.toast = toast; } catch { /* read-only api */ } }

  function update(nextState) {
    const s = nextState || api.state || state;
    renderHUD(hudRoot, s, api);
    renderMissionPanel(missionRoot, s, api, api.map);
    renderLogPanel(logRoot, s);
    renderShipPanel(shipRoot, s, api);
  }
  update(state);
  return { update };
}
export default mountUI;
