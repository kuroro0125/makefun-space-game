// upgrades.js — station shop overlay (home only): 4 upgrade lines.
import { UPGRADES } from '../data/upgrades.js';
import { escapeHtml } from '../ui/hud.js';
import { sfx } from '../audio/sfx.js';

const EFFECT = {
  tank: (lvl) => `Fuel capacity ${lvl && lvl.cap ? lvl.cap : ''}`.trim(),
  scanner: (lvl, lvlNum) => (lvlNum >= 2 ? 'Deep scan: site counts + best value shown on the chart' : 'Reveals site values'),
  hold: (lvl) => `Ore hold ${lvl && lvl.cap ? lvl.cap : ''}`.trim(),
  engine: () => 'Burns less fuel per jump',
};

export function renderUpgrades(root, state, api) {
  const lines = Object.entries(UPGRADES).map(([key, line]) => {
    const level = (state.upgrades && state.upgrades[key]) || 0;
    const levels = line.levels || [];
    const maxed = level >= levels.length;
    const next = maxed ? null : levels[level];
    const cur = level > 0 ? levels[level - 1] : null;
    const pips = levels.map((_, i) => `<span class="pip${i < level ? ' pip-on' : ''}"></span>`).join('');
    const effectFn = EFFECT[key] || (() => '');
    const effect = effectFn(next || cur, maxed ? level : level + 1);
    const afford = next && state.credits >= next.cost;
    return `<div class="upg-row">
      <div class="upg-main"><b>${escapeHtml(line.label || key)}</b><span class="upg-pips">${pips}</span>
      <span class="upg-effect">${escapeHtml(effect)}${next && next.cap ? ` · next cap ${next.cap}` : ''}</span></div>
      ${maxed ? '<span class="tag tag-ok">MAX</span>' : `<button type="button" class="btn" data-buy="${escapeHtml(key)}" ${afford ? '' : 'disabled'}>BUY — <span class="num">${next.cost}</span> CR</button>`}
    </div>`;
  }).join('');
  root.innerHTML = `
    <div class="screen screen-upgrades">
      <h2>AURORA STATION — UPGRADES</h2>
      <p class="upg-credits">CREDITS <b class="num">${Math.floor(state.credits || 0)}</b></p>
      <div class="upg-list">${lines}</div>
      <button type="button" class="btn btn-primary" data-close>CLOSE</button>
    </div>`;
  root.querySelector('[data-close]')?.addEventListener('click', () => api.showScreen(null));
  root.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
    const r = api.buyUpgrade(b.dataset.buy);
    if (r && r.ok) sfx.sell();
    renderUpgrades(root, api.state || state, api);
  }));
}
export default { renderUpgrades };
