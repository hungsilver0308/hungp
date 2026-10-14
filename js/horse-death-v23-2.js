/* Wire the source PC mounted-death sheets into the existing JX renderer. */
(function () {
  'use strict';

  const ASSET_INDEX = './js/horse-death-assets.json';
  const READY_KEY = '__vliHorseDeathV232';
  if (window[READY_KEY]) return;

  let data = null;
  let merged = false;
  let wrapped = false;
  let attempts = 0;
  const preloadedKinds = new Set();

  function horseKind(runtime) {
    const ai = runtime && Array.isArray(runtime.aiPlayers)
      ? runtime.aiPlayers.find((entry) => entry && entry.jx === runtime.jx && entry.mounted)
      : null;
    const aiHorse = ai && ai.avatar && ai.avatar.eq && ai.avatar.eq.horse;
    if (aiHorse && Number(aiHorse.d) === 10) return Number(aiHorse.k);

    const playerHorse = window.S && window.S.eq && window.S.eq.horse;
    return playerHorse && Number(playerHorse.d) === 10 ? Number(playerHorse.k) : -1;
  }

  function mergeSheets() {
    const jxl = window.JXLOOK;
    if (!data || !jxl || !jxl.sheets || !jxl.tabs) return false;

    for (const entry of Object.values(data.rows)) {
      for (const [layer, sheet] of Object.entries(entry.layers)) {
        jxl.sheets[`m/${sheet.ref}`] = sheet.meta;
        for (const sex of ['m', 'f']) {
          const tabs = jxl.tabs[sex] || (jxl.tabs[sex] = {});
          const layerRows = tabs[layer] || (tabs[layer] = {});
          const states = layerRows[entry.row] || (layerRows[entry.row] = {});
          states[data.action] = sex === 'm' ? sheet.ref : `m:${sheet.ref}`;
        }
      }
    }

    merged = true;
    return true;
  }

  function preloadDeath(kind) {
    const entry = data && data.rows[kind];
    if (!entry || preloadedKinds.has(kind)) return;
    preloadedKinds.add(kind);
    for (const sheet of Object.values(entry.layers)) {
      const image = new Image();
      image.src = `${location.origin}/${sheet.path}`;
    }
  }

  function installRendererHook() {
    const runtime = window.R;
    const drawJxHero = window.drawJxHero;
    if (!runtime || typeof drawJxHero !== 'function' || !window.JXLOOK) return false;
    if (drawJxHero.__vliHorseDeathHook) {
      wrapped = true;
      return true;
    }

    function drawWithSourceDeath(...args) {
      const action = args[0];
      const current = window.R;
      const jx = current && current.jx;
      if (!jx || !jx.ride || !jx.rows) {
        return drawJxHero.apply(this, args);
      }

      const kind = horseKind(current);
      const entry = data && data.rows[kind];
      const sourceRow = entry && entry.row;
      if (!sourceRow) return drawJxHero.apply(this, args);
      preloadDeath(kind);
      if (action !== 'die') return drawJxHero.apply(this, args);

      const previousRow = jx.rows.horse;
      const previousDeathAction = jx.asc && jx.asc.die;
      jx.rows.horse = sourceRow;
      if (jx.asc) jx.asc.die = data.action;
      // Draw the native three horse layers here; let the normal death fallback
      // draw the rider over them for both the player and AI renderer.
      // drawJxHero's final parameter is horseOnly (12th argument).
      args[11] = true;
      try {
        drawJxHero.apply(this, args);
        return 0;
      } finally {
        jx.rows.horse = previousRow;
        if (jx.asc) {
          if (previousDeathAction === undefined) delete jx.asc.die;
          else jx.asc.die = previousDeathAction;
        }
      }
    }

    Object.defineProperty(drawWithSourceDeath, '__vliHorseDeathHook', { value: true });
    window.drawJxHero = drawWithSourceDeath;
    wrapped = true;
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
        installRendererHook();
        if ((merged && wrapped) || attempts > 240) window.clearInterval(timer);
      }, 100);
    })
    .catch((error) => console.error('[VLI horse death V23.2] Could not load sprite index:', error));

  window[READY_KEY] = {
    version: '23.2.0',
    status() {
      return {
        version: '23.2.0',
        merged,
        rendererHooked: wrapped,
        horseKinds: data ? Object.keys(data.rows).length : 0,
        mountedDeathSheets: data ? Object.keys(data.rows).length * 3 : 0,
        action: data && data.action,
        unsupportedKind: 33
      };
    }
  };
})();
