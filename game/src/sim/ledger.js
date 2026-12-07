// sim/ledger.js — tiny resource snapshot / number formatting helper for HUD and tests.
export function snapshotResources(state){return{fuel:state.fuel,ore:state.ore,credits:state.credits};}
export function fmt(n){return Number.isInteger(n)?String(n):n.toFixed(1);}
