/* VLI: reuse the Cai Bang 150 Thoi Thang Luc Long PC FX for proc skill 357. */
(function () {
  'use strict';
  if (window.VLI_LONG_CHIEN_FX) return;

  const VERSION = '24.8.0-long-chien';
  const QUALITY_KEY = 'vli_cb150_pc_v247_quality';
  const SPR = {
    cast_1073: {
      native: { f: 'vli-pc-cai-bang-150-v247/assets/cast_1073_native.webp', n: 26, d: 1, w: 150, h: 160, ax: 75, ay: 99, ms: 35, renderScale: .8 },
      fit: { f: 'vli-pc-cai-bang-150-v247/assets/cast_1073_fit.webp', n: 26, d: 1, w: 105, h: 112, ax: 52.5, ay: 69.3, ms: 35, renderScale: .8 }
    },
    fly_335: {
      native: { f: 'vli-pc-cai-bang-150-v247/assets/fly_335_native.webp', n: 1, d: 16, w: 200, h: 200, ax: 100, ay: 108, ms: 55, renderScale: .8 },
      fit: { f: 'vli-pc-cai-bang-150-v247/assets/fly_335_fit.webp', n: 1, d: 16, w: 140, h: 140, ax: 70, ay: 75.6, ms: 55, renderScale: .8 }
    },
    hit_344: {
      native: { f: 'vli-pc-cai-bang-150-v247/assets/hit_344_native.webp', n: 6, d: 1, w: 120, h: 130, ax: 56, ay: 96, ms: 100, renderScale: .8 },
      fit: { f: 'vli-pc-cai-bang-150-v247/assets/hit_344_fit.webp', n: 6, d: 1, w: 84, h: 91, ax: 39.2, ay: 67.2, ms: 100, renderScale: .8 }
    }
  };
  let quality = 'fit';
  let enabled = true;
  let original = null;
  let installed = false;
  let attempts = 0;
  let castsLongChien = 0;
  let replacements = 0;
  let errors = 0;
  const cache = { fit: {}, native: {} };

  try {
    if (localStorage.getItem(QUALITY_KEY) === 'native') quality = 'native';
  } catch (_) {}

  function preload(mode) {
    for (const [role, variants] of Object.entries(SPR)) {
      if (cache[mode][role]) continue;
      const image = new Image();
      const entry = { image, ready: false };
      cache[mode][role] = entry;
      image.onload = () => { entry.ready = image.naturalWidth > 0 && image.naturalHeight > 0; };
      image.onerror = () => { entry.ready = false; };
      image.src = variants[mode].f;
    }
  }

  function ready() {
    return Object.keys(SPR).every((role) => cache[quality][role] && cache[quality][role].ready);
  }

  function spec(role) { return SPR[role][quality]; }
  function direction(dx, dy) {
    return (Math.round(Math.atan2(-dx, dy) / (Math.PI / 8)) % 16 + 16) % 16;
  }
  function duration(sprite) { return Math.min(1.2, sprite.ms * sprite.n / 1000); }

  function boom(events, sprite, x, y, delay) {
    events.push({ k: 'boom', s: sprite, x, y, t: -(delay || 0), life: duration(sprite), dir: 0, __longChienFx: true });
  }

  function missile(events, sprite, hit, x, y, tx, ty, delay, speed) {
    events.push({
      k: 'mis', s: sprite, hit, x1: x, y1: y, x2: tx, y2: ty, t: -delay,
      life: Math.max(.21, Math.min(.8, Math.hypot(tx - x, ty - y) / speed)),
      dir: direction(tx - x, ty - y), __longChienFx: true
    });
  }

  function longChien(from, to) {
    const events = [];
    const cast = spec('cast_1073');
    const fly = spec('fly_335');
    const fire = spec('hit_344');
    const x = Number(from.x), y = Number(from.y) - 20;
    const tx = Number(to.x), ty = Number(to.y) - 14;
    const dx = tx - x, dy = ty - y;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length, uy = dy / length, px = -uy, py = ux;
    boom(events, cast, x, y + 14, 0);
    missile(events, fly, fire, x, y, tx, ty, .08, 360);
    // Match the extra flame columns used by Thoi Thang Luc Long's PC effect.
    for (let i = 0; i < 3; i++) {
      const along = i === 0 ? 0 : i === 1 ? -27 : 27;
      const across = i === 0 ? 0 : i === 1 ? -26 : 26;
      boom(events, fire, tx + ux * along + px * across, ty + uy * along + py * across, .25 + i * .11);
    }
    return events;
  }

  function install() {
    if (installed) return true;
    if (typeof window.skillFx !== 'function' || typeof window.stepFx !== 'function') return false;
    original = window.skillFx;
    window.skillFx = function (from, to, skill) {
      if (!enabled || Number(skill && skill.id) !== 357 || !ready() ||
          !Number.isFinite(Number(from && from.x)) || !Number.isFinite(Number(from && from.y)) ||
          !Number.isFinite(Number(to && to.x)) || !Number.isFinite(Number(to && to.y))) {
        return original.apply(this, arguments);
      }
      const runtime = window.R;
      const events = runtime && Array.isArray(runtime.fx) && !runtime.quiet ? runtime.fx : null;
      if (!events) return original.apply(this, arguments);
      const start = events.length;
      const result = original.apply(this, arguments);
      try {
        if (events !== runtime.fx) return result;
        const replacement = longChien(from, to);
        // Replace whatever the base skill emitted. If its FX queue was throttled
        // or the target is on a dark (but valid) map tile, still enqueue the
        // skill's own visuals instead of silently dropping the cast.
        events.splice(start, events.length - start, ...replacement);
        castsLongChien += 1;
        replacements += 1;
      } catch (error) {
        errors += 1;
        console.warn('[VLI Long Chien FX] Replacement failed:', error);
      }
      return result;
    };
    installed = true;
    console.info('[VLI Long Chien FX] Thoi Thang Luc Long PC effects wired to Long Chien Vu Da (357).');
    return true;
  }

  preload(quality);
  const api = window.VLI_LONG_CHIEN_FX = {
    version: VERSION,
    status() {
      return {
        version: VERSION, installed, enabled, quality,
        assetsReady: Object.values(cache[quality]).filter((entry) => entry.ready).length,
        assetsTotal: Object.keys(SPR).length, castsLongChien, replacements, errors,
        mappedSkill: { h5: 357, name: 'Long Chien Vu Da', visualSource: 'H5 768 / PC 1073 Thoi Thang Luc Long' }
      };
    },
    setEnabled(value) { enabled = !!value; return enabled; },
    setQuality(value) {
      if (value !== 'fit' && value !== 'native') return false;
      quality = value;
      preload(value);
      try { localStorage.setItem(QUALITY_KEY, value); } catch (_) {}
      return quality;
    },
    verifyImages() {
      return Promise.all(Object.entries(SPR).map(([role, variants]) => new Promise((resolve) => {
        const image = new Image();
        const item = variants[quality];
        image.onload = () => resolve({ role, ok: image.naturalWidth === item.w * item.n && image.naturalHeight === item.h * item.d, width: image.naturalWidth, height: image.naturalHeight });
        image.onerror = () => resolve({ role, ok: false });
        image.src = item.f;
      })));
    }
  };

  if (!install()) {
    const timer = window.setInterval(() => {
      if (install() || ++attempts > 120) window.clearInterval(timer);
    }, 250);
  }
})();
