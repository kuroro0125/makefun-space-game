# STARWARD ATLAS

**Scope:** 3 star systems · 21 planets · 44+ harvest sites · 14 missions · 4 upgrade lines × 2 steps each · 3 modes (Campaign / Free Explore / Daily Sector) · a numbered Captain's Log with a full Captain's Records screen · localStorage save.

[![badge](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![badge](https://make.fun/badge/best-space-exploration-game-20261204-1200/kuroro0125/makefun-space-game/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![badge](https://make.fun/badge/best-space-exploration-game-20261204-1200/kuroro0125/makefun-space-game/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

STARWARD ATLAS is a star-chart exploration game for desktop Chrome (1280×800, fully offline, no build step). You fly a survey ship between named planets across three star systems. Travel burns fuel by distance. At each world you scan to reveal its harvest sites, harvest every site exactly once for ore — each harvest is written into the Captain's Log as a numbered discovery — and haul the ore home to Aurora Station, the only place to sell, refuel, and buy upgrades. Clear all 14 missions to complete the atlas.

## How to play

1. **Travel** — click a planet on the chart; longer jumps burn more fuel.
2. **Scan** — press SCAN in the ship panel to reveal the planet's sites (a level-1+ scanner shows each site's value; before that it reads `???`). A level-2 scanner deep-scans: site counts and the best site value are shown right on the chart.
3. **Harvest** — each site yields ore once, then it is DEPLETED. Every site's yield is rolled from its type range (ore veins 8–14, anomalies 26–40, and so on; Free Explore and Daily Sector re-roll on their seeded maps), so the scanner earns its keep: until you scan, a site's true yield is unknown. Watch the hold capacity. RARE and LEGENDARY sites also pay a relic bonus on harvest: +15 cr for rare, +50 cr for legendary. Harvests can also trigger **survey events** — a rich vein (bonus ore), a lost cargo clamp (ore lost), a buried cache (+20 cr), or a signal echo that scans a distant world for free — each written into the Captain's Log.
4. **Come home** — sell ore and refuel only at Aurora Station; buy upgrades there too. Stranded with no fuel home? The ship panel's DISTRESS TOW calls the Guild: you are towed home for up to 25 cr, but your cargo is jettisoned.
5. **Missions & modes** — Campaign chains 14 missions; Free Explore is untimed and unassigned; Daily Sector is a seeded sector for today's date with a day streak on the title screen.

## Controls

- Mouse: click planets to travel, buttons for SCAN / HARVEST / SELL / REFUEL / UPGRADES. Keyboard works too while no overlay is open (arrow keys + Enter to travel, S to scan); the title screen has a SOUND: ON/OFF toggle.
- VIEW toggle switches the chart between CHART and SURFACE views.
- Progress saves automatically to localStorage (`starward-atlas-save-v1`); CONTINUE appears on the title screen when a save has progress.

## Architecture (module map)

```
game/
  index.html            stage: HUD bar, chart canvas, side panels, overlays
  style.css             dark space theme, 1280x800 layout
  src/
    main.js             boot: builds state + api, mounts UI, starts render loop
    core/state.js       state factory + derived caps (fuelCap / oreCap)
    data/               SYSTEMS, PLANETS, HOME, SITE_TYPES, PLANET_SITES,
                        MISSIONS, UPGRADES, BALANCE
    sim/                travel / scan / harvest / economy rules
    render/             chart + surface canvas rendering
    ui/                 mount.js, hud.js, mission-panel.js, log-panel.js,
                        ship-panel.js, toast.js
    screens/            screens.js router + title / howto / records /
                        upgrades / results overlays
    meta/               save.js (localStorage), daily.js (seed + streak),
                        shots.js (screenshot scenes via real api calls)
    audio/sfx.js        tiny WebAudio synth (no audio files), mute persisted
main.ts                 make.fun hand-in: copies game/ + screenshots/ to
                        MAKEFUN_OUTPUT_DIR and writes dossier.json via
                        vendor/makefun-game.ts buildDossier
serve.ts                local static server for game/ on :8080
shots.json              the four screenshot scenes (title/chart/surface/records)
```

## Running locally

Serve `game/` statically (e.g. `bun serve.ts`, or any static file server) and open it in desktop Chrome. For the make.fun hand-in, run `node main.ts` with `MAKEFUN_OUTPUT_DIR` set (default `/output`).
