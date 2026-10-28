/* Kháng Long Hữu Hối: 18 Phi Long atlas dragons pierce through in a forward fan. */
(function () {
  'use strict';
  if (window.VLI_KHANG_LONG_PIERCE) return;

  const VERSION = '339-free-flight-sixty-five-percent';
  const SKILL_ID = 128;
  const DRAGON_COUNT = 18;
  const FAN_DEGREES = 160;
  const SPAWN_FORWARD = 50;
  const SPEED_MULTIPLIER = .5;
  const RAY_HALF_WIDTH = 28;
  const MAX_RANGE = 650;
  const DRAGON = {
    f: 'fx/phi-long/A31B9F04_native.webp',
    n: 5, d: 16, w: 297, h: 164,
    ax: 150, ay: 117, ms: 50, renderScale: 187 / 297
  };

  let installed = false;
  let casts = 0;
  let enemiesHit = 0;
  let atlas = null;
  let atlasRequests = 0;
  let originalSkillFx = null;
  let originalStrikeTargets = null;

  function getAtlas() {
    if (!atlas && typeof window.img === 'function') {
      atlas = window.img(DRAGON.f);
      atlasRequests += 1;
    }
    return atlas && atlas.complete && atlas.naturalWidth === DRAGON.w * DRAGON.n &&
      atlas.naturalHeight === DRAGON.h * DRAGON.d ? DRAGON : null;
  }

  function dir(dx, dy) {
    return (Math.round(Math.atan2(-dx, dy) / (Math.PI / 8)) % 16 + 16) % 16;
  }

  function originalMissileSpeed(skill) {
    const fx = window.JFX;
    const meta = fx && fx.m && fx.m[(fx.f[skill.id] || {}).c || fx.s[skill.id]];
    return Math.max(1, Number(meta && meta.spd) || 520);
  }

  function slowedFlightTime(dx, dy, skill) {
    const speed = originalMissileSpeed(skill);
    const nativeTime = typeof window.skillMissileTravel === 'function'
      ? Number(window.skillMissileTravel(SKILL_ID, dx, dy, speed))
      : Math.hypot(dx, dy) / speed;
    const fallback = Math.hypot(dx, dy) / speed;
    return Math.max(.02, (nativeTime > 0 ? nativeTime : fallback) / SPEED_MULTIPLIER);
  }

  function geometry(primary, enemies, skill) {
    const hero = window.H;
    const hx = Number(hero && hero.x);
    const hy = Number(hero && hero.y) - 20;
    const tx = Number(primary && primary.x);
    const ty = Number(primary && primary.y) - 14;
    if (![hx, hy, tx, ty].every(Number.isFinite)) return null;

    // Aim toward the selected target and move the spawn point forward.
    const facingAngle = Math.atan2(ty - hy, tx - hx);
    const forward = Math.min(SPAWN_FORWARD, Math.hypot(tx-hx,ty-hy)*.75);
    const sx = hx + Math.cos(facingAngle) * forward;
    const sy = hy + Math.sin(facingAngle) * forward;
    const dx = tx - sx, dy = ty - sy;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return null;
    const centerAngle = Math.atan2(dy, dx);
    const requestedScale = Number(skill && skill.rangeScale296);
    const flightScale = requestedScale > 0 && requestedScale < 1 ? requestedScale : 1;
    const originalRadius = Number(skill && skill.rad) / (skill && skill.__fullVisual298 ? 1 : flightScale);
    const originalRange = Math.min(MAX_RANGE, Math.max(220, originalRadius || 448, distance + 160));
    const range = originalRange * flightScale;
    const hits = new Map();
    const rays = [];

    for (let index = 0; index < DRAGON_COUNT; index++) {
      const ratio = DRAGON_COUNT === 1 ? .5 : index / (DRAGON_COUNT - 1);
      const angle = centerAngle - FAN_DEGREES * Math.PI / 360 + ratio * FAN_DEGREES * Math.PI / 180;
      const ux = Math.cos(angle), uy = Math.sin(angle);
      const px = -uy, py = ux;
      rays.push({ ux, uy, angle });
      for (const enemy of enemies) {
        if (!enemy || enemy.dead || !(enemy.hp > 0) || enemy.isPlayer) continue;
        const ex = Number(enemy.x), ey = Number(enemy.y) - 14;
        if (!Number.isFinite(ex) || !Number.isFinite(ey)) continue;
        const rx = ex - sx, ry = ey - sy;
        const along = rx * ux + ry * uy;
        const across = Math.abs(rx * px + ry * py);
        const radius = Number(enemy.r) || 18;
        if (along < 0 || along > range || across > RAY_HALF_WIDTH + radius) continue;
        const previous = hits.get(enemy);
        if (!previous || along < previous.along) hits.set(enemy, { enemy, along, angle });
      }
    }

    // Guarantee the selected target is included despite small collision-boundary rounding.
    if (!hits.has(primary) && primary.hp > 0 && !primary.dead) {
      const along = distance;
      if (along <= range) hits.set(primary, { enemy: primary, along, angle: centerAngle });
    }
    const line = [...hits.values()].sort((a, b) => a.along - b.along);
    return { sx, sy, centerAngle, distance, range, originalRange, flightScale, rays, line };
  }
  function emitDragons(from, target, skill) {
    const dragon = getAtlas();
    const runtime = window.R;
    if (!dragon || !runtime || !Array.isArray(runtime.fx)) return originalSkillFx.apply(this, arguments);

    const startIndex = runtime.fx.length;
    const result = originalSkillFx.apply(this, arguments);
    if (runtime.quiet) return result;

    const added = runtime.fx.slice(startIndex);
    const template = added.find((event) => event.k === 'mis') || {};
    runtime.fx.splice(startIndex, runtime.fx.length - startIndex,
      ...added.filter((event) => event.k !== 'mis'));

    const shape = geometry(target, runtime.enemies || [], skill);
    if (!shape) return result;
    for (const ray of shape.rays) {
      const x2 = shape.sx + ray.ux * shape.range;
      const y2 = shape.sy + ray.uy * shape.range;
      const life = Math.min(1.2, slowedFlightTime(ray.ux * shape.originalRange, ray.uy * shape.originalRange, skill)) * shape.flightScale;
      runtime.fx.push({
        ...template,
        k: 'mis', s: dragon,
        x1: shape.sx, y1: shape.sy, x2, y2, t: 0, life,
        dir: dir(x2 - shape.sx, y2 - shape.sy),
        hit: undefined,
        __khangLongPierce: true
      });
    }
    casts += 1;
    return result;
  }
  function strikeFan(skill, targets, primary) {
    const runtime = window.R;
    const allEnemies = runtime && Array.isArray(runtime.enemies) ? runtime.enemies : [];
    const shape = geometry(primary, allEnemies, skill);
    if (!shape) return originalStrikeTargets.apply(this, arguments);

    // Each enemy touched by at least one ray takes one normal hit; ray overlaps do not multiply damage.
    const attack = window.snapshotCombatAttack(skill);
    attack.strikes = 1;
    const offense = window.snapshotCombatOffense();
    for (const item of shape.line) {
      const flight = Math.min(1.2, slowedFlightTime(Math.cos(item.angle) * shape.originalRange, Math.sin(item.angle) * shape.originalRange, skill)) * shape.flightScale;
      const delay = flight * Math.max(0, Math.min(1, item.along / shape.range));
      window.queueSkillHit({ attack, target: item.enemy, P: offense, __khangLongImpact: true }, delay);
    }
    enemiesHit += shape.line.length;
    window.skillFx(window.H, primary, skill);
    if (typeof window.skillEventStage2 === 'function') {
      window.skillEventStage2(attack, primary, allEnemies);
    }
    return undefined;
  }

  function install() {
    if (installed) return true;
    const required = ['skillFx', 'strikeTargets', 'snapshotCombatAttack',
      'snapshotCombatOffense', 'queueSkillHit', 'resolveSkillHit'];
    if (required.some((name) => typeof window[name] !== 'function') ||
        typeof window.img !== 'function') return false;

    atlas = window.img(DRAGON.f);
    const impactSprite=window.JFX.m[(window.JFX.f[SKILL_ID]||{}).c||window.JFX.s[SKILL_ID]]?.hit;
    if(impactSprite)window.img(impactSprite.f);
    const nativeResolve=window.resolveSkillHit;
    window.resolveSkillHit=function(hit){
      const target=hit&&hit.target,runtime=window.R;
      const impact=hit&&hit.__khangLongImpact&&target&&!target.dead&&target.hp>0&&runtime?.enemies?.includes(target);
      const result=nativeResolve.apply(this,arguments);
      if(impact&&!runtime.quiet){
        const sprite=window.JFX.m[(window.JFX.f[SKILL_ID]||{}).c||window.JFX.s[SKILL_ID]]?.hit;
        if(sprite)runtime.fx.push({k:'boom',s:sprite,x:target.x,y:target.y-14,t:0,life:sprite.n*sprite.ms/1000,dir:0,__khangLongImpactFx:true});
      }
      return result;
    };
    originalSkillFx = window.skillFx;
    originalStrikeTargets = window.strikeTargets;

    window.skillFx = function (from, target, skill) {
      if (Number(skill && skill.id) !== SKILL_ID) return originalSkillFx.apply(this, arguments);
      return emitDragons.apply(this, arguments);
    };

    window.strikeTargets = function (skill, targets, primary = targets && targets[0]) {
      if (Number(skill && skill.id) !== SKILL_ID || !primary) return originalStrikeTargets.apply(this, arguments);
      return strikeFan.apply(this, arguments);
    };

    installed = true;
    return true;
  }

  const api = window.VLI_KHANG_LONG_PIERCE = {
    version: VERSION,
    // v352: damage clock of a cast (the original wall artwork is drawn on it).
    timing(primary, skill) {
      const shape = geometry(primary, [], skill);
      if (!shape) return null;
      const flight = Math.min(1.2, slowedFlightTime(Math.cos(shape.centerAngle) * shape.originalRange, Math.sin(shape.centerAngle) * shape.originalRange, skill)) * shape.flightScale;
      return { sx: shape.sx, sy: shape.sy, range: shape.range, flight, speed: shape.range / flight };
    },
    status: () => ({
      version: VERSION, installed, skillId: SKILL_ID, dragons: DRAGON_COUNT, fanDegrees: FAN_DEGREES, spawnForward: SPAWN_FORWARD,
      atlasReady: !!getAtlas(), atlas: DRAGON.f,
      casts, enemiesHit
    })
  };

  if (!install()) {
    let tries = 0;
    const timer = window.setInterval(() => {
      if (install() || ++tries > 120) window.clearInterval(timer);
    }, 250);
  }
})();