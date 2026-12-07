// flavor.js — Captain's-log flavour text for STARWARD ATLAS.
// Templates use {planet} and {value} (harvest logs), {planet} (arrivals),
// and {title} / {reward} (mission completion).
export const LOG_LINES = {
  ore: [
    'First cut: {planet} — bright ore in the seam, +{value} ore.',
    'Survey note, {planet}: the drills sang today. +{value} ore secured.',
    "Captain's log, {planet} — ore vein richer than the chart promised, +{value} ore.",
  ],
  ice: [
    'First landing: {planet} — clean ice under a silent sky, +{value} ore.',
    "Captain's log, {planet}: ice cores came up clear and cold, +{value} ore.",
    'Survey note, {planet} — the ice shelf gave willingly. +{value} ore.',
  ],
  gas: [
    'First scoop: {planet} — a dense gas pocket, drawn off safely. +{value} ore.',
    "Captain's log, {planet}: the collectors hummed full by dusk, +{value} ore.",
    'Survey note, {planet} — pocket tapped, tanks sealed, +{value} ore.',
  ],
  bio: [
    'First landing: {planet} — the bloom opened as we approached, +{value} ore.',
    "Captain's log, {planet}: living light, harvested gently. +{value} ore.",
    'Survey note, {planet} — the bloom regrows behind us. +{value} ore taken, no more.',
  ],
  ruin: [
    'First landing: {planet} — something was built here, long ago. +{value} ore.',
    "Captain's log, {planet}: we walked old halls and took only loose salvage, +{value} ore.",
    'Survey note, {planet} — the ruin kept its secrets; we kept +{value} ore.',
  ],
  anomaly: [
    'First contact: {planet} — it should not exist, and yet: +{value} ore.',
    "Captain's log, {planet}: instruments disagree about what we harvested. +{value} ore.",
    'Survey note, {planet} — the anomaly let us go. +{value} ore, and a story.',
  ],
};

export const ARRIVE_LINES = [
  'Arrived at {planet}. The chart gains a line in a steady hand.',
  'Orbit achieved over {planet}. First footfall logged.',
  '{planet} fills the viewport — new ground, new weather, new luck.',
  'Touchdown at {planet}. The crew breathes out, all at once.',
  'We have come to {planet}, farther from home than yesterday.',
  'First arrival: {planet}. The atlas grows by one world.',
];

export const MISSION_DONE_LINE = 'Mission complete: {title} — +{reward} cr';

// Survey-event log lines (sim/harvest.js). Lines that carry site imagery
// are keyed by the HARVESTED SITE's type — never by planet type and never
// cycled across pools — so an ice site can never produce a bio line.
// Placeholders: {planet} {added} {removed} {credits} {target}.
// Kinds without site imagery (cargo/cache/echo incidents) are type-neutral
// and live under 'any'.
export const SURVEY_EVENT_LINES = {
  'rich-vein': {
    ore: 'Survey event, {planet}: the seam pinched into a rich vein — +{added} bonus ore.',
    ice: 'Survey event, {planet}: a clear, dense layer under the shelf — +{added} bonus ore.',
    gas: 'Survey event, {planet}: the pocket hid a denser stratum — +{added} bonus ore drawn off.',
    bio: 'Survey event, {planet}: a second flush of growth behind the first — +{added} bonus ore.',
    ruin: 'Survey event, {planet}: a sealed side chamber of loose salvage — +{added} bonus ore.',
    anomaly: 'Survey event, {planet}: the anomaly echoed our harvest back at us — +{added} bonus ore.',
    any: 'Survey event, {planet}: richer ground than the chart promised — +{added} bonus ore.',
  },
  'cave-in': {
    any: 'Survey event, {planet}: a cargo clamp failed in the hold — {removed} ore spilled and lost.',
  },
  cache: {
    any: 'Survey event, {planet}: an old survey cache, still sealed — +{credits} cr recovered.',
  },
  echo: {
    any: 'Survey event, {planet}: a stray return ping finished a scan of {target} for us.',
  },
  quiet: {
    ore: 'Survey note, {planet}: quiet ground, honest work. Nothing else stirred.',
    ice: 'Survey note, {planet}: only wind over the ice. Nothing else stirred.',
    gas: 'Survey note, {planet}: the bands rolled on, indifferent. Nothing else stirred.',
    bio: 'Survey note, {planet}: the quiet after the harvest, green and still. Nothing else stirred.',
    ruin: 'Survey note, {planet}: dust settling back into old silence. Nothing else stirred.',
    anomaly: 'Survey note, {planet}: the instruments settled, eventually. Nothing else stirred.',
    any: 'Survey note, {planet}: a quiet site, cleanly worked. Nothing else stirred.',
  },
};
