/* Add the source mounted-death sheets to the JX tables used by the renderer. */
(function () {
  'use strict';

  const ASSET_INDEX = './js/horse-death-assets.json';
  const READY_KEY = '__vliHorseDeathV235';
  if (window[READY_KEY]) return;

  let data = null;
  let merged = false;
  let attempts = 0;
  let missingRows = [];
  const headAnchors = new WeakMap();

  function groundAnchor(image, meta, direction, foot) {
    let cached = headAnchors.get(image);
    if (!cached) { cached = new Map(); headAnchors.set(image, cached); }
    const key = `${direction}:${meta.join(',')}`;
    if (cached.has(key)) return cached.get(key);
    let px = meta[0] / 2, py = meta[1] * .25;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = meta[0]; canvas.height = meta[1];
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, direction * meta[1], meta[0], meta[1], 0, 0, meta[0], meta[1]);
      const pixels = ctx.getImageData(0, 0, meta[0], meta[1]).data;
      const dx = -Math.sin(direction * Math.PI / 4), dy = Math.cos(direction * Math.PI / 4) * .5 - .8;
      let best = -Infinity, xSum = 0, ySum = 0, count = 0;
      for (let y = 0; y < meta[1]; y++) for (let x = 0; x < meta[0]; x++) {
        if (pixels[(y * meta[0] + x) * 4 + 3] < 64) continue;
        best = Math.max(best, x * dx + y * dy);
      }
      for (let y = 0; y < meta[1]; y++) for (let x = 0; x < meta[0]; x++) {
        if (pixels[(y * meta[0] + x) * 4 + 3] >= 64 && x * dx + y * dy >= best - 1.5) {
          xSum += x + .5; ySum += y + .5; count++;
        }
      }
      if (count) { px = xSum / count; py = ySum / count; }
    } catch (_) {}
    const anchor = { x: meta[2] - foot[0] + px, y: meta[3] - foot[1] + py };
    cached.set(key, anchor);
    return anchor;
  }

  function renderState(config) {
    if (!config || !config.rows) return null;
    const row = config.rows.horse;
    const tabs = window.JXLOOK && window.JXLOOK.tabs[config.sx] || {};
    const action = data && data.action || '骑马死亡';
    // The displayed layer row is the source of truth. Inventory icon IDs and
    // the PC manifest's kNN IDs belong to different sprite catalogs.
    const native = ['马前', '马中', '马后'].every(layer => {
      const ref = ((tabs[layer] || {})[row] || {})[action];
      const key = ref && (ref.startsWith('m:') ? 'm/' + ref.slice(2) : config.sx + '/' + ref);
      const meta = key && window.JXLOOK.sheets[key];
      return Array.isArray(meta) && meta[4] > 1 && meta[5] >= 8;
    });
    return { row, action: native ? action : config.asc.st, native };
  }

  function resolveRow(config) {
    const state = renderState(config);
    return state ? state.row : null;
  }

  function preloadFor(config) {
    const state = renderState(config);
    if (!state || typeof window.img !== 'function') return;
    const tabs = window.JXLOOK.tabs[config.sx] || {};
    for (const layer of ['马前', '马中', '马后']) {
      const ref = ((tabs[layer] || {})[state.row] || {})[state.action];
      if (!ref) continue;
      const key = ref.startsWith('m:') ? 'm/' + ref.slice(2) : config.sx + '/' + ref;
      window.img(key.startsWith('m/vli_pc_k') ? `${location.origin}/img/jx/${key}.png` : `https://volamidle.pages.dev/img/jx/${key}.webp`);
    }
  }

  function renderRow(config) {
    preloadFor(config);
    return resolveRow(config);
  }

  function mergeSheets() {
    const jxl = window.JXLOOK;
    if (!data || !jxl || !jxl.sheets || !jxl.tabs) return false;

    missingRows = [];
    const deathRows = {};
    for (const [kind, entry] of Object.entries(data.rows)) {
      deathRows[Number(kind)] = entry.row;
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

    window.VLI_HORSE_DEATH_ROWS = deathRows;
    merged = true;
    preloadFor(window.R && window.R.jx, window.S && window.S.eq && window.S.eq.horse);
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
    version: '23.11.0',
    resolveRow,
    groundAnchor,
    renderState,
    renderRow,
    preloadFor,
    status() {
      const entries = data ? Object.values(data.rows) : [];
      return {
        version: '23.11.0',
        merged,
        horseKinds: entries.length,
        mountedDeathSheets: entries.reduce((count, entry) => count + Object.keys(entry.layers).length, 0),
        action: data && data.action,
        sourceKinds: data ? Object.keys(data.rows).map(Number) : [],
        missingRows: [...missingRows],
        fallbackKind: null,
        fallback: 'static-death-heading-head-anchored-current-mount',
        renderer: 'mounted-death branch in game.hungp-v163.js'
      };
    }
  };
})();
