// missions.js — The 14-mission campaign of STARWARD ATLAS, in order.
// Goals are checked against lifetime (cumulative) stats: harvest = sites
// harvested, discoveries = sites logged, earned = credits from selling,
// visitSystems / visitPlanets = distinct systems / planets visited,
// upgrade = total upgrade levels owned, siteType = harvests of one type,
// visitAll = every charted planet visited.
export const MISSIONS = [
  { id: 'm1', title: 'First Cut', brief: 'Harvest 1 site anywhere on the chart.', goal: { kind: 'harvest', count: 1 }, reward: 20 },
  { id: 'm2', title: 'Eyes Open', brief: 'Log 3 discoveries in your survey record.', goal: { kind: 'discoveries', count: 3 }, reward: 30 },
  { id: 'm3', title: 'Old Stones', brief: 'Harvest 1 Ancient Ruin site.', goal: { kind: 'siteType', count: 1, siteType: 'ruin' }, reward: 45 },
  { id: 'm4', title: 'Through the Gate', brief: 'Visit a planet in 2 distinct star systems.', goal: { kind: 'visitSystems', count: 2 }, reward: 60 },
  { id: 'm5', title: 'Working Survey', brief: 'Harvest 6 sites in total.', goal: { kind: 'harvest', count: 6 }, reward: 75 },
  { id: 'm6', title: 'Better Ship', brief: 'Own 1 upgrade level in total.', goal: { kind: 'upgrade', count: 1 }, reward: 90 },
  { id: 'm7', title: 'Paying Freight', brief: 'Earn 150 credits in total from selling ore.', goal: { kind: 'earned', count: 150 }, reward: 110 },
  { id: 'm8', title: 'Touch the Strange', brief: 'Harvest 1 Anomaly site.', goal: { kind: 'siteType', count: 1, siteType: 'anomaly' }, reward: 130 },
  { id: 'm9', title: 'Wide Chart', brief: 'Visit 12 distinct planets.', goal: { kind: 'visitPlanets', count: 12 }, reward: 150 },
  { id: 'm10', title: 'Deep Record', brief: 'Log 14 discoveries in your survey record.', goal: { kind: 'discoveries', count: 14 }, reward: 175 },
  { id: 'm11', title: 'Ruinhunter', brief: 'Harvest 3 Ancient Ruin sites in total.', goal: { kind: 'siteType', count: 3, siteType: 'ruin' }, reward: 200 },
  { id: 'm12', title: 'Refit Complete', brief: 'Own 4 upgrade levels in total.', goal: { kind: 'upgrade', count: 4 }, reward: 225 },
  { id: 'm13', title: 'Atlas Fortune', brief: 'Earn 600 credits in total from selling ore.', goal: { kind: 'earned', count: 600 }, reward: 260 },
  { id: 'm14', title: 'The Whole Atlas', brief: 'Visit all 21 planets on the chart.', goal: { kind: 'visitAll', count: 21 }, reward: 300 },
];
