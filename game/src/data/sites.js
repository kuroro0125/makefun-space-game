// sites.js — Harvestable site types and the sites charted on each planet.
// A site is harvested once for ore. Each site rolls its OWN value at map
// build time from its type range (see SITE_VALUE_RANGES), driven by the
// run's seeded RNG, so two sites of the same type no longer pay identically
// and the scanner has something real to reveal. SITE_TYPES.value is kept
// only as the baseValue fallback for a site whose roll is missing.
// Site types are matched to planet type: ice worlds favour ice/bio, gas
// giants gas, and so on.
export const SITE_TYPES = {
  ore: { value: 10, baseValue: 10, label: 'Ore Vein', color: '#e8b34b' },
  ice: { value: 6, baseValue: 6, label: 'Ice Deposit', color: '#aee6ff' },
  gas: { value: 8, baseValue: 8, label: 'Gas Pocket', color: '#c9a6ff' },
  bio: { value: 14, baseValue: 14, label: 'Bio Bloom', color: '#7fe6a8' },
  ruin: { value: 25, baseValue: 25, label: 'Ancient Ruin', color: '#ffb37f' },
  anomaly: { value: 40, baseValue: 40, label: 'Anomaly', color: '#ff7fd4' },
};

// Inclusive [min, max] rolled-value range per site type. The anomaly max
// is 40, equal to the base cargo hold, so any single site always fits.
export const SITE_VALUE_RANGES = {
  ore: [8, 14],
  ice: [4, 9],
  gas: [6, 11],
  bio: [11, 18],
  ruin: [20, 32],
  anomaly: [26, 40],
};

// Roll one site's value from its type range using the supplied RNG
// (a mulberry32-style function returning [0,1)). Unknown types fall back
// to the type's base value.
export function rollSiteValue(rng, type) {
  const range = SITE_VALUE_RANGES[type];
  const base = (SITE_TYPES[type] || {}).baseValue || 0;
  if (!range || typeof rng !== 'function') return base;
  const [min, max] = range;
  return min + Math.floor(rng() * (max - min + 1));
}

// Return a copy of a site carrying its rolled `value` plus the type
// `baseValue` fallback, so consumers never have to re-derive either.
export function withRolledValue(site, rng) {
  const base = (SITE_TYPES[site.type] || {}).baseValue || 0;
  return { ...site, baseValue: base, value: rollSiteValue(rng, site.type) };
}

// The effective value of a site: its rolled value when present, otherwise
// the type baseValue / SITE_TYPES fallback. Never throws on a bare site.
export function siteValue(site) {
  if (!site) return 0;
  if (typeof site.value === 'number') return site.value;
  if (typeof site.baseValue === 'number') return site.baseValue;
  return (SITE_TYPES[site.type] || {}).value || 0;
}

export const PLANET_SITES = {
  // — Aurora Reach —
  'vesper-prime': [
    { id: 'vesper-prime-1', type: 'bio', name: 'Duskpetal Bloom', rarity: 'common' },
    { id: 'vesper-prime-2', type: 'ice', name: 'Morning Frost Shelf', rarity: 'common' },
  ],
  'threnos-shoal': [
    { id: 'threnos-shoal-1', type: 'bio', name: 'Reef Lantern Colony', rarity: 'common' },
    { id: 'threnos-shoal-2', type: 'gas', name: 'Shallow Vent Pocket', rarity: 'common' },
  ],
  'osiris-veil': [
    { id: 'osiris-veil-1', type: 'gas', name: 'Amber Band Pocket', rarity: 'common' },
    { id: 'osiris-veil-2', type: 'gas', name: 'Low Choir Current', rarity: 'common' },
  ],
  'kestrel-rock': [
    { id: 'kestrel-rock-1', type: 'ore', name: 'Ironcliff Seam', rarity: 'common' },
    { id: 'kestrel-rock-2', type: 'ruin', name: 'Wind-Carved Hollow', rarity: 'rare' },
  ],
  'halcyon-fields': [
    { id: 'halcyon-fields-1', type: 'bio', name: 'Seed-Drifter Meadow', rarity: 'common' },
    { id: 'halcyon-fields-2', type: 'ore', name: 'Riverbed Ore Wash', rarity: 'common' },
  ],
  'miren-frost': [
    { id: 'miren-frost-1', type: 'ice', name: 'Humming Lake Ice', rarity: 'common' },
    { id: 'miren-frost-2', type: 'bio', name: 'Under-Ice Bloom', rarity: 'common' },
  ],
  'talow-deep': [
    { id: 'talow-deep-1', type: 'bio', name: 'Glass Forest Vent', rarity: 'common' },
    { id: 'talow-deep-2', type: 'gas', name: 'Trench Bubble Field', rarity: 'common' },
    { id: 'talow-deep-3', type: 'ice', name: 'Coldfall Shelf', rarity: 'common' },
  ],

  // — The Veiled Expanse —
  'sable-mist': [
    { id: 'sable-mist-1', type: 'ice', name: 'Whiteout Deposit', rarity: 'common' },
    { id: 'sable-mist-2', type: 'bio', name: 'Mistroot Hollow', rarity: 'common' },
  ],
  'orison-belt': [
    { id: 'orison-belt-1', type: 'ore', name: 'Boneplain Seam', rarity: 'common' },
    { id: 'orison-belt-2', type: 'ruin', name: 'Fallen Arch Ruin', rarity: 'common' },
  ],
  'velune-cry': [
    { id: 'velune-cry-1', type: 'ice', name: 'Singing Glacier Face', rarity: 'common' },
    { id: 'velune-cry-2', type: 'ice', name: 'Chorus Crevasse', rarity: 'common' },
  ],
  'duskhaven': [
    { id: 'duskhaven-1', type: 'gas', name: 'Mauve Storm Pocket', rarity: 'common' },
    { id: 'duskhaven-2', type: 'anomaly', name: 'Pattern Storm Eye', rarity: 'rare' },
  ],
  'pale-garden': [
    { id: 'pale-garden-1', type: 'bio', name: 'Ghostwood Bloom', rarity: 'common' },
    { id: 'pale-garden-2', type: 'ice', name: 'Palefrost Seep', rarity: 'common' },
  ],
  'threnody-ice': [
    { id: 'threnody-ice-1', type: 'ice', name: 'Cracked Blue Shelf', rarity: 'common' },
    { id: 'threnody-ice-2', type: 'bio', name: 'Deep Ocean Bloom', rarity: 'rare' },
    { id: 'threnody-ice-3', type: 'gas', name: 'Sub-Ice Gas Lens', rarity: 'common' },
  ],
  'umbral-sea': [
    { id: 'umbral-sea-1', type: 'bio', name: 'Abyssal Light Bloom', rarity: 'common' },
    { id: 'umbral-sea-2', type: 'gas', name: 'Black Vent Pocket', rarity: 'common' },
  ],

  // — Ember Drift —
  'cinderfall': [
    { id: 'cinderfall-1', type: 'ore', name: 'Magma River Seam', rarity: 'common' },
    { id: 'cinderfall-2', type: 'anomaly', name: 'Ashfall Flicker', rarity: 'common' },
  ],
  'ashen-crown': [
    { id: 'ashen-crown-1', type: 'ore', name: 'Glassplain Seam', rarity: 'common' },
    { id: 'ashen-crown-2', type: 'ruin', name: 'Crown Peak Ruin', rarity: 'common' },
  ],
  'pyrrhos-flare': [
    { id: 'pyrrhos-flare-1', type: 'ore', name: 'Fissure Bright Seam', rarity: 'common' },
    { id: 'pyrrhos-flare-2', type: 'anomaly', name: 'Flare Rhythm Vent', rarity: 'common' },
  ],
  'emberis-giant': [
    { id: 'emberis-giant-1', type: 'gas', name: 'Coalglow Pocket', rarity: 'common' },
    { id: 'emberis-giant-2', type: 'gas', name: 'Smoulder Band Current', rarity: 'common' },
  ],
  'slagmere': [
    { id: 'slagmere-1', type: 'ore', name: 'Brittle Crust Seam', rarity: 'common' },
    { id: 'slagmere-2', type: 'ore', name: 'Deep Slag Lode', rarity: 'common' },
    { id: 'slagmere-3', type: 'ruin', name: 'Buried Kiln Ruin', rarity: 'common' },
  ],
  'vulkar-heart': [
    { id: 'vulkar-heart-1', type: 'ore', name: 'Heartstone Seam', rarity: 'common' },
    { id: 'vulkar-heart-2', type: 'anomaly', name: 'Pulse Caldera', rarity: 'rare' },
  ],
  'last-ember': [
    { id: 'last-ember-1', type: 'ruin', name: 'First Surveyor Ruin', rarity: 'rare' },
    { id: 'last-ember-2', type: 'ore', name: 'Cold Edge Seam', rarity: 'common' },
    { id: 'last-ember-3', type: 'anomaly', name: 'The Waiting Signal', rarity: 'legendary' },
  ],
};
