// planets.js — Home station and the 21 charted planets of STARWARD ATLAS.
// Coordinates are chart units; within each system every pair of bodies
// (including HOME in aurora) sits at least 130 units apart for readability.
export const HOME = {
  id: 'home',
  system: 'aurora',
  name: 'AURORA STATION',
  type: 'station',
  x: 110,
  y: 590,
  desc: 'Home port: sell ore, refuel, and fit upgrades beneath the aurora.',
};

export const PLANETS = [
  // — Aurora Reach (7) —
  { id: 'vesper-prime', system: 'aurora', name: 'VESPER PRIME', type: 'verdant', x: 110, y: 120, desc: 'Meadow continents under a slow violet dusk that never quite ends.' },
  { id: 'threnos-shoal', system: 'aurora', name: 'THRENOS SHOAL', type: 'ocean', x: 300, y: 80, desc: 'A shallow world-sea glittering with reef lights and patient tides.' },
  { id: 'osiris-veil', system: 'aurora', name: 'OSIRIS VEIL', type: 'gas', x: 520, y: 110, desc: 'Banded amber clouds churn above depths no probe has survived.' },
  { id: 'kestrel-rock', system: 'aurora', name: 'KESTREL ROCK', type: 'rocky', x: 730, y: 90, desc: 'A craggy outpost world of iron cliffs and screaming high winds.' },
  { id: 'halcyon-fields', system: 'aurora', name: 'HALCYON FIELDS', type: 'verdant', x: 200, y: 320, desc: 'Warm grasslands where seed-drifters bloom in luminous waves.' },
  { id: 'miren-frost', system: 'aurora', name: 'MIREN FROST', type: 'ice', x: 450, y: 330, desc: 'A quiet ice cap world, its frozen lakes humming faintly at night.' },
  { id: 'talow-deep', system: 'aurora', name: 'TALOW DEEP', type: 'ocean', x: 680, y: 340, desc: 'Dark trench oceans hide warm vents and drifting glass forests.' },

  // — The Veiled Expanse (7) —
  { id: 'sable-mist', system: 'veil', name: 'SABLE MIST', type: 'ice', x: 90, y: 100, desc: 'Fog-locked tundra where the horizon dissolves into white silence.' },
  { id: 'orison-belt', system: 'veil', name: 'ORISON BELT', type: 'rocky', x: 280, y: 180, desc: 'Shattered stone plains ringed by the bones of an older world.' },
  { id: 'velune-cry', system: 'veil', name: 'VELUNE CRY', type: 'ice', x: 500, y: 90, desc: 'Glaciers sing under pressure, a low chorus heard through the hull.' },
  { id: 'duskhaven', system: 'veil', name: 'DUSKHAVEN', type: 'gas', x: 720, y: 170, desc: 'A mauve giant whose storms spell patterns no one can yet read.' },
  { id: 'pale-garden', system: 'veil', name: 'PALE GARDEN', type: 'verdant', x: 160, y: 380, desc: 'Ghost-pale forests grow toward a sun they can barely see.' },
  { id: 'threnody-ice', system: 'veil', name: 'THRENODY ICE', type: 'ice', x: 420, y: 360, desc: 'Buried oceans shift beneath kilometres of cracked blue ice.' },
  { id: 'umbral-sea', system: 'veil', name: 'UMBRAL SEA', type: 'ocean', x: 660, y: 450, desc: 'A black, lightless sea lit only by what lives far below it.' },

  // — Ember Drift (7) —
  { id: 'cinderfall', system: 'ember', name: 'CINDERFALL', type: 'lava', x: 100, y: 140, desc: 'Ash rains forever on rivers of fresh, bright magma.' },
  { id: 'ashen-crown', system: 'ember', name: 'ASHEN CROWN', type: 'rocky', x: 320, y: 90, desc: 'A ring of scorched peaks crowns plains of fused black glass.' },
  { id: 'pyrrhos-flare', system: 'ember', name: 'PYRRHOS FLARE', type: 'lava', x: 560, y: 130, desc: 'Fissures vent fire in rhythm with the dying star above.' },
  { id: 'emberis-giant', system: 'ember', name: 'EMBERIS GIANT', type: 'gas', x: 740, y: 280, desc: 'A smouldering giant, its cloud tops glowing like banked coals.' },
  { id: 'slagmere', system: 'ember', name: 'SLAGMERE', type: 'rocky', x: 180, y: 360, desc: 'Cooling slag fields hide rich seams beneath a brittle crust.' },
  { id: 'vulkar-heart', system: 'ember', name: 'VULKAR HEART', type: 'lava', x: 430, y: 340, desc: 'The beating volcanic heart of the Drift, loud and dangerous.' },
  { id: 'last-ember', system: 'ember', name: 'LAST EMBER', type: 'rocky', x: 620, y: 540, desc: 'The farthest charted rock, cold at the edges, strange at its core.' },
];
