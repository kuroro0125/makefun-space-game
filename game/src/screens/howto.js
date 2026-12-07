// howto.js — how-to-play overlay for STARWARD ATLAS.
export function renderHowto(root, state, api) {
  root.innerHTML = `
    <div class="screen screen-howto">
      <h2>HOW TO PLAY</h2>
      <ol class="howto-steps">
        <li><b>Travel costs fuel.</b> Click a planet on the chart to fly there — longer jumps burn more fuel, and an upgraded engine burns less.</li>
        <li><b>Scan.</b> At a planet, press SCAN to reveal its harvest sites. A better scanner shows each site's value before you commit.</li>
        <li><b>Harvest once.</b> Every site can be harvested exactly once for ore, and every harvest is written into the Captain's Log as a numbered discovery.</li>
        <li><b>Return home to sell &amp; refuel.</b> Aurora Station is the only place to sell ore, refuel, and buy upgrades — plan your route so you can always get home.</li>
        <li><b>Upgrades &amp; missions.</b> Spend credits on tank, scanner, hold and engine upgrades, and clear all 14 missions to complete the atlas.</li>
      </ol>
      <h3>CONTROLS</h3>
      <ul class="howto-controls">
        <li>Click a planet — travel there (fuel by distance)</li>
        <li>SCAN / HARVEST buttons — in the ship panel</li>
        <li>VIEW toggle — switch CHART / SURFACE</li>
        <li>System jump — use the chart's system links at the map edge</li>
        <li>Mouse only · desktop Chrome · progress saves automatically</li>
      </ul>
      <button type="button" class="btn btn-primary" data-close>CLOSE</button>
    </div>`;
  root.querySelector('[data-close]')?.addEventListener('click', () => api.showScreen(null));
}
export default { renderHowto };
