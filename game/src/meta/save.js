// save.js — localStorage persistence for STARWARD ATLAS.
// Key: 'starward-atlas-save-v1'. Tolerates corrupt JSON (returns null).
export const SAVE_KEY = 'starward-atlas-save-v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch { return null; }
}

export function storeSave(state) {
  try {
    const data = {
      version: 1,
      mode: state.mode, seed: state.seed,
      credits: state.credits, fuel: state.fuel, ore: state.ore,
      systemId: state.systemId, planetId: state.planetId,
      scanned: state.scanned || {}, depleted: state.depleted || {},
      visited: state.visited || {}, log: state.log || [],
      discoveries: state.discoveries || 0,
      missionIndex: state.missionIndex || 0,
      missionsDone: state.missionsDone || [],
      upgrades: state.upgrades || { tank: 0, scanner: 0, hold: 0, engine: 0 },
      stats: state.stats || { earned: 0, harvested: 0, jumps: 0 },
      over: !!state.over,
      muted: !!state.muted,
      records: state.records || null,
    };
    // Preserve / merge records bookkeeping when present on a prior save.
    const prior = loadSave();
    const priorRecords = prior && prior.records ? prior.records : {};
    data.records = {
      bestCredits: Math.max(priorRecords.bestCredits || 0, data.stats.earned || 0),
      totalDiscoveries: Math.max(priorRecords.totalDiscoveries || 0, data.discoveries || 0),
      dailyStreak: priorRecords.dailyStreak || 0,
      lastDaily: priorRecords.lastDaily || null,
      ...(data.records || {}),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch { return false; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* guarded */ }
}

export function hasProgress(save) {
  if (!save) return false;
  // Real progress only. The log is NOT evidence: it is auto-seeded at boot
  // and on every new game ("Atlas online." / "New voyage started"), so a
  // zero-progress save would otherwise always offer CONTINUE.
  const visitedBeyondHome = Object.keys(save.visited || {}).some((id) => id !== 'home' && save.visited[id]);
  return (save.discoveries || 0) > 0 || (save.missionsDone || []).length > 0
    || (save.stats && save.stats.jumps > 0) || (save.stats && save.stats.earned > 0)
    || visitedBeyondHome;
}
export default { loadSave, storeSave, clearSave, hasProgress, SAVE_KEY };
