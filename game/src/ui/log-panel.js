// log-panel.js — the Captain's Log for STARWARD ATLAS.
// Numbered entries, latest last, auto-scrolls to the bottom. Kind-colored
// left border: discovery / mission / economy / system. Legible at thumbnail
// size: >=13px, high contrast — this log is a headline feature.
import { escapeHtml } from './hud.js';

export function renderLogPanel(root, state) {
  if (!root) return;
  const log = state.log || [];
  // Sim log kinds are normalized to the styled CSS kinds at render time.
  const KIND_MAP = { trade: 'economy', harvest: 'discovery', arrive: 'discovery', upgrade: 'system' };
  const entries = log.map((e) => {
    const kind = KIND_MAP[e.kind] || (['discovery', 'mission', 'economy', 'system', 'info'].includes(e.kind) ? e.kind : 'discovery');
    return `<div class="log-entry log-${kind}"><span class="log-n num">#${e.n}</span><span class="log-text">${escapeHtml(e.text)}</span></div>`;
  }).join('');
  root.innerHTML = `
    <div class="panel-head">CAPTAIN'S LOG <span class="log-count num">${log.length}</span></div>
    <div class="log-scroll">${entries || '<div class="log-empty">No entries yet. Scan a planet and harvest a site to begin the log.</div>'}</div>`;
  const scroller = root.querySelector('.log-scroll');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
}
export default { renderLogPanel };
