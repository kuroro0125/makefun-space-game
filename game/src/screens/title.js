// title.js — STARWARD ATLAS title overlay. The live chart keeps animating
// behind it (overlay is translucent; this module never touches the canvas).
import { loadSave, hasProgress } from '../meta/save.js';
import { dailyLabel, currentStreak } from '../meta/daily.js';
import { sfx, isMuted, toggleMuted } from '../audio/sfx.js';

export function renderTitle(root, state, api) {
  const save = loadSave();
  const canContinue = hasProgress(save);
  const records = (save && save.records) || (state && state.records) || {};
  const streak = currentStreak(records);
  const muted = state && state.muted !== undefined ? !!state.muted : isMuted();
  root.innerHTML = `
    <div class="screen screen-title">
      <div class="title-mark">STARWARD</div>
      <div class="title-mark title-mark-2">ATLAS</div>
      <p class="title-tag">Chart the reach. Harvest the unknown. Bring it home.</p>
      <div class="title-buttons">
        ${canContinue ? '<button type="button" data-mode="continue" class="btn btn-big btn-primary">CONTINUE</button>' : ''}
        <button type="button" data-mode="campaign" class="btn btn-big">CAMPAIGN</button>
        <button type="button" data-mode="free" class="btn btn-big">FREE EXPLORE</button>
        <button type="button" data-mode="daily" class="btn btn-big">${dailyLabel()}${streak ? ` · STREAK ${streak}` : ''}</button>
        <div class="title-row">
          <button type="button" data-nav="records" class="btn">RECORDS</button>
          <button type="button" data-nav="howto" class="btn">HOW TO PLAY</button>
          <button type="button" data-sound class="btn">SOUND: ${muted ? 'OFF' : 'ON'}</button>
        </div>
      </div>
      <p class="title-foot">3 star systems · 21 planets · 44+ sites · 14 missions · 4 upgrade lines</p>
    </div>`;
  root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    sfx.blip();
    const mode = b.dataset.mode;
    if (mode === 'continue') { api.showScreen(null); if (api.resume) api.resume(); return; }
    api.newGame(mode);
    api.showScreen(null);
  }));
  root.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => { sfx.blip(); api.showScreen(b.dataset.nav); }));
  root.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => {
    // api.toggleMute (main.js) flips state.muted, applies it to sfx and
    // persists via the normal save path. Fall back to the raw sfx toggle.
    const nowMuted = api.toggleMute ? api.toggleMute() : toggleMuted();
    if (!nowMuted) sfx.blip();
    api.showScreen('title'); // re-render so the label reflects the new state
  }));
}
export default { renderTitle };
