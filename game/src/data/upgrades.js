// upgrades.js — Purchasable ship upgrades for STARWARD ATLAS.
// Each levels array lists the purchasable steps beyond the base fit:
// tank/hold raise a capacity (cap), scanner improves survey reach,
// engine multiplies travel fuel cost (mult, lower is better).
export const UPGRADES = {
  tank: { label: 'Fuel Tank', levels: [{ cost: 60, cap: 90 }, { cost: 140, cap: 130 }] },
  hold: { label: 'Cargo Hold', levels: [{ cost: 50, cap: 70 }, { cost: 120, cap: 110 }] },
  scanner: { label: 'Scanner', levels: [{ cost: 70 }, { cost: 160 }] },
  engine: { label: 'Ion Engine', levels: [{ cost: 80, mult: 0.85 }, { cost: 180, mult: 0.7 }] },
};
