// screens.js — overlay router for STARWARD ATLAS.
// showScreen(name, state, api): name in title|howto|records|upgrades|results,
// or null to close. ENGINE's main.js calls this; api.showScreen delegates here.
import { renderTitle } from './title.js';
import { renderHowto } from './howto.js';
import { renderRecords } from './records.js';
import { renderUpgrades } from './upgrades.js';
import { renderResults } from './results.js';

const RENDERERS = {
  title: renderTitle, howto: renderHowto, records: renderRecords,
  upgrades: renderUpgrades, results: renderResults,
};

export function screenRoot() {
  return document.getElementById('screen-root');
}

export function showScreen(name, state, api) {
  const root = screenRoot();
  if (!root) return;
  if (!name) {
    root.innerHTML = '';
    root.classList.remove('screen-open', 'open');
    root.style.display = 'none';
    return;
  }
  const render = RENDERERS[name];
  if (!render) return;
  root.style.display = 'flex';
  root.classList.add('screen-open', 'open');
  render(root, state || (api && api.state) || {}, api);
}
export default showScreen;
