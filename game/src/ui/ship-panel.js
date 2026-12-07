// ship-panel.js — location, view toggle, scan, sites, and home services.
// Uses only api.map (systems / planets incl. HOME / sitesByPlanet) + state.
// Planet shape: { id, system, name, type }; site shape: { id, type, name }
// with the ore value carried by SITE_TYPES[type].value. The current view
// lives in api.ui.view (ENGINE-owned), falling back to state.view.
import { escapeHtml } from './hud.js';
import { sfx } from '../audio/sfx.js';
import { SITE_TYPES } from '../data/sites.js';
import { BALANCE } from '../data/balance.js';
import { fuelCap } from '../core/state.js';
import { refuelQuote } from '../sim/economy.js';

// Two-step tow guard: the first TOW click only arms the button; the tow
// itself runs on a second click. Every render disarms (renderShipPanel
// resets this), so any other action — which re-renders the panel — cancels
// the armed state.
let towArmed = false;

export function isHome(state, map) {
  const home = (map.planets || []).find((p) => p.isHome || p.id === 'home');
  return home ? state.planetId === home.id : false;
}
export function currentPlanet(state, map) {
  return (map.planets || []).find((p) => p.id === state.planetId) || null;
}

export function renderShipPanel(root, state, api) {
  if (!root) return;
  towArmed = false; // any (re)render resets the tow confirmation
  const map = api.map || { systems: [], planets: [], sitesByPlanet: {} };
  const planet = currentPlanet(state, map);
  const system = (map.systems || []).find((s) => s.id === state.systemId);
  const home = isHome(state, map);
  const view = (api.ui && api.ui.view) || state.view || 'chart';
  const name = planet ? planet.name : 'DEEP SPACE';
  const kind = planet ? (planet.type || planet.kind || planet.biome || '') : '';
  let html = `<div class="panel-head">SHIP</div>`;
  html += `<div class="ship-loc">AT: <b>${escapeHtml(String(name).toUpperCase())}</b>${kind ? ` <span class="ship-kind">(${escapeHtml(kind)})</span>` : ''}<br><span class="ship-sys">System: ${escapeHtml(system ? system.name : state.systemId || '—')}</span>${planet && planet.desc ? `<br><span class="ship-desc">${escapeHtml(planet.desc)}</span>` : ''}</div>`;
  html += `<div class="ship-row"><button type="button" data-act="view" class="btn btn-small">VIEW: ${view === 'surface' ? 'SURFACE' : 'CHART'} ⇄</button>`;
  if (planet && !home) {
    if (state.scanned && state.scanned[planet.id]) html += `<span class="tag tag-ok">SCANNED</span>`;
    else html += `<button type="button" data-act="scan" class="btn btn-small btn-primary">SCAN</button>`;
  }
  html += `</div>`;

  if (home) {
    const ore = Math.floor(state.ore || 0);
    const yieldCr = ore * (BALANCE.sellRate || 0);
    // Label, charge and outcome share refuelQuote() with sim/economy.js:
    // the label states the whole units and whole-credit charge that WILL
    // happen given current credits (partial when a full tank is unaffordable).
    const quote = refuelQuote(state);
    const refuelLabel = quote.missing <= 0
      ? `REFUEL TO FULL — <span class="num">0</span> CR`
      : quote.full
        ? `REFUEL TO FULL — <span class="num">${quote.charge}</span> CR`
        : `REFUEL +<span class="num">${quote.units}</span> — <span class="num">${quote.charge}</span> CR`;
    html += `<div class="ship-home">
      <button type="button" data-act="sell" class="btn btn-block" ${ore <= 0 ? 'disabled' : ''}>SELL ORE (${ore}) → <span class="num">${yieldCr}</span> CR</button>
      <button type="button" data-act="refuel" class="btn btn-block" ${quote.missing <= 0 ? 'disabled' : ''}>${refuelLabel}</button>
      <button type="button" data-act="upgrades" class="btn btn-block btn-primary">UPGRADES</button>
    </div>`;
  } else if (planet && state.scanned && state.scanned[planet.id]) {
    const sites = (map.sitesByPlanet && map.sitesByPlanet[planet.id]) || [];
    const scannerLv = (state.upgrades && state.upgrades.scanner) || 0;
    if (!sites.length) html += `<p class="ship-hint">No harvest sites on this world.</p>`;
    html += `<div class="site-list">` + sites.map((site) => {
      const gone = state.depleted && state.depleted[site.id];
      const typeDef = SITE_TYPES[site.type] || {};
      const rawValue = site.value ?? site.ore ?? typeDef.value ?? '—';
      const value = scannerLv >= 1 ? `${rawValue} ore` : '???';
      const typeLabel = site.typeLabel || typeDef.label || site.type || 'site';
      const rarityChip = site.rarity === 'legendary' ? '<span class="tag tag-legendary">LEGENDARY</span>' : site.rarity === 'rare' ? '<span class="tag tag-rare">RARE</span>' : '';
      return `<div class="site-row">
        <div class="site-main"><b>${escapeHtml(site.name || site.id)}</b><span class="site-type">${escapeHtml(typeLabel)} · <span class="num">${value}</span></span></div>
        ${rarityChip}
        ${gone ? '<span class="tag tag-depleted">DEPLETED</span>' : `<button type="button" data-act="harvest" data-site="${escapeHtml(site.id)}" class="btn btn-small">HARVEST</button>`}
      </div>`;
    }).join('') + `</div>`;
  } else if (planet) {
    html += `<p class="ship-hint">Unscanned world. SCAN to reveal its sites.</p>`;
  }
  if (!home) {
    html += `<p class="ship-hint">Return to AURORA STATION to sell &amp; refuel.</p>`;
    html += `<button type="button" data-act="tow" class="btn btn-block">DISTRESS TOW — JETTISON CARGO</button><p class="ship-hint">Stranded? The Guild tows you home for up to 25 cr; cargo is lost.</p>`;
  }
  root.innerHTML = html;

  root.querySelector('[data-act="view"]')?.addEventListener('click', () => { towArmed = false; sfx.blip(); api.toggleView(); });
  root.querySelector('[data-act="scan"]')?.addEventListener('click', () => { towArmed = false; const r = api.scan(); if (r && r.ok) sfx.scan(); });
  root.querySelector('[data-act="sell"]')?.addEventListener('click', () => { towArmed = false; const r = api.sell(); if (r && r.ok) sfx.sell(); });
  root.querySelector('[data-act="refuel"]')?.addEventListener('click', () => { towArmed = false; const r = api.refuel(); if (r && r.ok) sfx.blip(); });
  root.querySelector('[data-act="upgrades"]')?.addEventListener('click', () => { towArmed = false; sfx.blip(); api.showScreen('upgrades'); });
  root.querySelector('[data-act="tow"]')?.addEventListener('click', (ev) => {
    if (!towArmed) {
      // First click only arms: relabel in place (no re-render, which would
      // disarm) and wait for an explicit confirming second click.
      towArmed = true;
      const btn = ev.currentTarget;
      btn.textContent = 'CONFIRM TOW — CARGO WILL BE LOST';
      btn.classList.add('btn-danger', 'tow-armed');
      btn.setAttribute('aria-pressed', 'true');
      return;
    }
    towArmed = false;
    if (api.tow) api.tow();
  });
  root.querySelectorAll('[data-act="harvest"]').forEach((btn) => btn.addEventListener('click', () => { towArmed = false; const r = api.harvest(btn.dataset.site); if (r && r.ok) sfx.harvest(); }));
}
export default { renderShipPanel, isHome, currentPlanet };
