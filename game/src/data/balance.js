// balance.js — Core economy and travel tuning for STARWARD ATLAS.
// Pure declarative data: no DOM, no logic.
export const BALANCE = { fuelPerUnit: 25, minHop: 4, gateCost: 15, sellRate: 3, refuelRate: 0.5, startCredits: 20, startFuel: 60 };

// Survey events (sim/harvest.js): after a successful harvest, a seeded
// roll may trigger a small event. Weights are relative within the event
// roll; 'quiet' (flavour only) is deliberately the most likely outcome.
export const SURVEY = {
  eventChance: 0.30,
  richVeinFraction: 0.5,
  caveInMaxOre: 5,
  cacheCredits: 20,
  weights: { quiet: 40, 'rich-vein': 20, cache: 15, echo: 15, 'cave-in': 10 },
};
