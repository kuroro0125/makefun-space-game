// hud.js — top bar render for STARWARD ATLAS.
import { fuelCap, oreCap } from '../core/state.js';

const MODE_LABEL = { campaign: 'CAMPAIGN', free: 'FREE EXPLORE', daily: 'DAILY SECTOR' };

export function renderHUD(root, state, api) {
  if (!root) return;
  const fCap = fuelCap(state);
  const oCap = oreCap(state);
  const fuel = Math.max(0, Math.floor(state.fuel || 0));
  const pct = fCap > 0 ? Math.max(0, Math.min(100, (fuel / fCap) * 100)) : 0;
  const systems = (api && api.map && api.map.systems) || [];
  const sys = systems.find((s) => s.id === state.systemId);
  const sysName = sys ? sys.name : (state.systemId || '—');
  const low = pct <= 25 ? ' hud-low' : '';
  root.innerHTML = `
    <div class="hud-brand">STARWARD <span>ATLAS</span></div>
    <div class="hud-stat hud-fuel">
      <label>FUEL</label>
      <div class="hud-bar"><div class="hud-fill${low}" style="width:${pct}%"></div></div>
      <b class="num">${fuel}/${fCap}</b>
    </div>
    <div class="hud-stat"><label>ORE</label><b class="num">${Math.floor(state.ore || 0)}/${oCap}</b></div>
    <div class="hud-stat"><label>CREDITS</label><b class="num">${Math.floor(state.credits || 0)}</b></div>
    <div class="hud-stat"><label>DISCOVERIES</label><b class="num">${state.discoveries || 0}</b></div>
    <div class="hud-stat hud-system"><label>SYSTEM</label><b>${escapeHtml(sysName)}</b></div>
    <div class="hud-mode">${MODE_LABEL[state.mode] || String(state.mode || '').toUpperCase()}</div>`;
}
export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export default { renderHUD, escapeHtml };
