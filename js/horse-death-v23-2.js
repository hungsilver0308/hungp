/* Add the source mounted-death sheets to the JX tables used by the renderer. */
(function () {
  'use strict';

  const ASSET_INDEX = './js/horse-death-assets.json';
  const READY_KEY = '__vliHorseDeathV234';
  if (window[READY_KEY]) return;

  let data = null;
  let merged = false;
  let attempts = 0;
  let missingRows = [];

  function mergeSheets() {
    const jxl = window.JXLOOK;
    if (!data || !jxl || !jxl.sheets || !jxl.tabs) return false;

    missingRows = [];
    for (const [kind, entry] of Object.entries(data.rows)) {
      let rowReady = true;
      for (const [layer, sheet] of Object.entries(entry.layers)) {
        const key = `m/${sheet.ref}`;
        const tabs = jxl.tabs.m || (jxl.tabs.m = {});
        const layerRows = tabs[layer] || (tabs[layer] = {});
        const states = layerRows[entry.row] || (layerRows[entry.row] = {});

        jxl.sheets[key] = sheet.meta;
        states[data.action] = sheet.ref;

        const femaleTabs = jxl.tabs.f || (jxl.tabs.f = {});
        const femaleRows = femaleTabs[layer] || (femaleTabs[layer] = {});
        const femaleStates = femaleRows[entry.row] || (femaleRows[entry.row] = {});
        femaleStates[data.action] = `m:${sheet.ref}`;

        if (!sheet.path || !Array.isArray(sheet.meta) || sheet.meta[4] < 1 || sheet.meta[5] !== 8) {
          rowReady = false;
        }
      }
      if (!rowReady) missingRows.push(Number(kind));
    }

    merged = true;
    return true;
  }

  fetch(ASSET_INDEX)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((manifest) => {
      data = manifest;
      const timer = window.setInterval(() => {
        attempts += 1;
        mergeSheets();
        if (merged || attempts > 240) window.clearInterval(timer);
      }, 100);
    })
    .catch((error) => console.error('[VLI horse death] Could not load sprite index:', error));

  window[READY_KEY] = {
    version: '23.4.0',
    status() {
      const entries = data ? Object.values(data.rows) : [];
      return {
        version: '23.4.0',
        merged,
        horseKinds: entries.length,
        mountedDeathSheets: entries.reduce((count, entry) => count + Object.keys(entry.layers).length, 0),
        action: data && data.action,
        missingRows: [...missingRows],
        renderer: 'drawJxHero mounted death branch in game.hungp-v152.js'
      };
    }
  };
})();
