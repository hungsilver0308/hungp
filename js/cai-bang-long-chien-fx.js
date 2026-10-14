/* VLI: keep Phi Long Tai Thien's four dragons and add Long Chien FX on proc. */
(function () {
  'use strict';
  if (window.VLI_LONG_CHIEN_FX) return;

  const VERSION = '24.20.0-long-chien-reference-gold';
  const QUALITY_KEY = 'vli_cb150_pc_v247_quality';
  const SPR = {
    cast_1073: {
      native: { f: 'vli-pc-cai-bang-150-v247/assets/cast_1073_native.webp', n: 26, d: 1, w: 150, h: 160, ax: 75, ay: 99, ms: 35, renderScale: 1 },
      fit: { f: 'vli-pc-cai-bang-150-v247/assets/cast_1073_fit.webp', n: 26, d: 1, w: 105, h: 112, ax: 52.5, ay: 69.3, ms: 35, renderScale: 1 }
    },
    fly_335: {
      native: { f: 'vli-pc-cai-bang-150-v247/assets/fly_335_native.webp', n: 1, d: 16, w: 200, h: 200, ax: 82.5, ay: 88, ms: 55, renderScale: .9 },
      fit: { f: 'vli-pc-cai-bang-150-v247/assets/fly_335_fit.webp', n: 1, d: 16, w: 140, h: 140, ax: 58, ay: 62, ms: 55, renderScale: .9 }
    }
  };
  let quality = 'fit';
  let enabled = true;
  let originalSkillFx = null;
  let originalSkillEventFx = null;
  let installed = false;
  let attempts = 0;
  let phiLongCasts = 0;
  let procEffects = 0;
  let errors = 0;
  let lastPhiLongCast = null;
  const cache = { fit: {}, native: {} };
  const GOLD_PALETTE = [
    [0.00, 91, 35, 15], [0.24, 151, 60, 15], [0.50, 220, 112, 24],
    [0.76, 255, 184, 53], [1.00, 255, 239, 172]
  ];

  try {
    if (localStorage.getItem(QUALITY_KEY) === 'native') quality = 'native';
  } catch (_) {}

  function preload(mode) {
    for (const [role, variants] of Object.entries(SPR)) {
      if (cache[mode][role]) continue;
      const image = new Image();
      const entry = { image, ready: false };
      cache[mode][role] = entry;
      image.onload = () => {
        entry.ready = image.naturalWidth > 0 && image.naturalHeight > 0;
        if (entry.ready) entry.gold = makeGoldSprite(image);
      };
      image.onerror = () => { entry.ready = false; };
      image.src = variants[mode].f;
    }
  }

  function makeGoldSprite(source) {
    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth; canvas.height = source.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const p = frame.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const lum = (0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]) / 255;
      let k = 1;
      while (k < GOLD_PALETTE.length - 1 && lum > GOLD_PALETTE[k][0]) k++;
      const a = GOLD_PALETTE[k - 1], b = GOLD_PALETTE[k], t = Math.max(0, Math.min(1, (lum - a[0]) / (b[0] - a[0])));
      p[i] = Math.round(a[1] + (b[1] - a[1]) * t);
      p[i + 1] = Math.round(a[2] + (b[2] - a[2]) * t);
      p[i + 2] = Math.round(a[3] + (b[3] - a[3]) * t);
    }
    ctx.putImageData(frame, 0, 0);
    const result = new Image();
    result.src = canvas.toDataURL('image/png');
    return result;
  }

  function installGoldPalette() {
    if (window.__VLI_LONG_CHIEN_GOLD_LOOKUP || typeof window.img !== 'function') return;
    const originalImg = window.img;
    window.img = function (path) {
      const name = String(path || '').replace(/^\.\//, '').split('?')[0];
      for (const mode of ['fit', 'native']) for (const role of Object.keys(SPR)) {
        if (SPR[role][mode].f !== name) continue;
        const gold = cache[mode][role] && cache[mode][role].gold;
        if (gold && gold.complete && gold.naturalWidth) return gold;
      }
      return originalImg.apply(this, arguments);
    };
    window.__VLI_LONG_CHIEN_GOLD_LOOKUP = true;
  }

  function ready() {
    return Object.keys(SPR).every((role) => cache[quality][role] && cache[quality][role].ready);
  }

  function spec(role) { return SPR[role][quality]; }
  function direction(dx, dy) {
    return (Math.round(Math.atan2(-dx, dy) / (Math.PI / 8)) % 16 + 16) % 16;
  }
  function duration(sprite) { return Math.min(1.2, sprite.ms * sprite.n / 1000); }

  function boom(events, sprite, x, y, delay, background = false) {
    events.push({ k: 'boom', s: sprite, x, y, t: -(delay || 0), life: duration(sprite), dir: 0, __longChienFx: true, ...(background ? { __longChienBackground: true } : {}) });
  }

  function missile(events, sprite, x, y, tx, ty, delay, speed, hit, flipX = true) {
    events.push({
      k: 'mis', s: sprite, x1: x, y1: y, x2: tx, y2: ty, t: -delay,
      life: Math.max(.21, Math.min(.8, Math.hypot(tx - x, ty - y) / speed)),
      dir: 12, rotation: -Math.PI / 2, flipX, hit, __longChienFx: true
    });
  }

  function longChien(from, to) {
    const events = [];
    // Frame 12's visible head is off-center within the atlas cell. Its
    // anchor uses the visible bounds center so rotation/flip cannot shift it.
    const fly = spec('fly_335');
    const fx = window.JFX;
    const phiLong = fx && fx.m[(fx.f[357] || {}).c || fx.s[357]];
    const hit = phiLong && phiLong.hit;
    const tx = Number(to.x), groundY = Number(to.y);
    // The light ring and full-size mirrored head share the target ground point.
    boom(events, spec('cast_1073'), tx, groundY, 0, true);
    if (hit) boom(events, hit, tx, groundY - 14, 0);
    const casterX = Number(from.x);
    const flipX = !Number.isFinite(casterX) || tx <= casterX;
    missile(events, fly, tx, groundY, tx, groundY - 160, 0, 300, undefined, flipX);

    return events;
  }

  function install() {
    if (installed) return true;
    if (typeof window.skillFx !== 'function' || typeof window.skillEventFx !== 'function') return false;
    installGoldPalette();
    originalSkillFx = window.skillFx;
    originalSkillEventFx = window.skillEventFx;

    // Skill 357 is Phi Long Tai Thien itself. Its native renderer emits the
    // four flying dragons, so preserve that event stream and only remember the
    // cast origin for a possible stage-two proc.
    window.skillFx = function (from, to, skill) {
      if (Number(skill && skill.id) === 357 &&
          Number.isFinite(Number(from && from.x)) && Number.isFinite(Number(from && from.y))) {
        lastPhiLongCast = { x: Number(from.x), y: Number(from.y), at: Date.now() };
        phiLongCasts += 1;
      }
      return originalSkillFx.apply(this, arguments);
    };

    // skillEventFx is called only after the stage-two support has passed its
    // chance check. Add Long Chien as an independent effect without replacing
    // or consuming Phi Long Tai Thien's four native dragon projectiles.
    window.skillEventFx = function (target, skill) {
      if (!enabled || Number(skill && skill.id) !== 357 || !ready()) return originalSkillEventFx.apply(this, arguments);
      const runtime = window.R;
      const events = runtime && Array.isArray(runtime.fx) && !runtime.quiet ? runtime.fx : null;
      const cast = arguments[3] || (lastPhiLongCast && Date.now() - lastPhiLongCast.at <= 2500 ? lastPhiLongCast : window.H);
      if (!events || !cast ||
          !Number.isFinite(Number(target && target.x)) || !Number.isFinite(Number(target && target.y))) return originalSkillEventFx.apply(this, arguments);
      if (arguments[2] && typeof window.addText === 'function') window.addText(target.x, target.y - (target.r || 0) - 26, arguments[2], '#ffd76a', 11);
      try {
        events.push(...longChien(cast, target));
        procEffects += 1;
      } catch (error) {
        errors += 1;
        console.warn('[VLI Long Chien FX] Proc effect failed:', error);
      }
    };
    installed = true;
    console.info('[VLI Long Chien FX] Phi Long Tai Thien dragons preserved; Long Chien Vu Da added on stage-two proc.');
    return true;
  }

  preload(quality);
  const api = window.VLI_LONG_CHIEN_FX = {
    version: VERSION,
    status() {
      return {
        version: VERSION, installed, enabled, quality,
        assetsReady: Object.values(cache[quality]).filter((entry) => entry.ready).length,
        assetsTotal: Object.keys(SPR).length, phiLongCasts, procEffects, errors,
        mappedSkill: {
          parent: { h5: 357, name: 'Phi Long Tai Thien', preservedNativeProjectiles: 4 },
          palette: 'Phi Long Tai Thien gold',
          proc: { name: 'Long Chien Vu Da', visualSource: 'H5 768 / PC 1073 Thoi Thang Luc Long', collisionSprite: 'Phi Long Tai Thien / m166_hit', headDirection: 'ground-to-sky', headScale: .9, headView: 'side-rotated-up', headRotation: -90, spriteDirection: 12, headFlipX: 'target-left-of-caster', castEffect: true, castOrigin: 'target-ground', headAnchor: 'visible-frame-center' }
        }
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
