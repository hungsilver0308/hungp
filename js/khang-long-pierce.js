/* Kháng Long Hữu Hối: 18 Phi Long atlas dragons pierce through the enemy line. */
(function () {
  'use strict';
  if (window.VLI_KHANG_LONG_PIERCE) return;

  const VERSION = '24.21.0-khang-long-pierce-18';
  const SKILL_ID = 128;
  const DRAGON_COUNT = 18;
  const LANE_SPACING = 8;
  const BEAM_HALF_WIDTH = ((DRAGON_COUNT - 1) * LANE_SPACING) / 2;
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

  function geometry(primary, enemies, skill) {
    const hero = window.H;
    const sx = Number(hero && hero.x);
    const sy = Number(hero && hero.y) - 20;
    const tx = Number(primary && primary.x);
    const ty = Number(primary && primary.y) - 14;
    if (![sx, sy, tx, ty].every(Number.isFinite)) return null;

    const dx = tx - sx, dy = ty - sy;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return null;
    const ux = dx / distance, uy = dy / distance;
    const px = -uy, py = ux;
    const range = Math.min(MAX_RANGE, Math.max(220, Number(skill && skill.rad) || 448, distance + 160));
    const line = [];

    for (const enemy of enemies) {
      if (!enemy || enemy.dead || !(enemy.hp > 0) || enemy.isPlayer) continue;
      const ex = Number(enemy.x), ey = Number(enemy.y) - 14;
      if (!Number.isFinite(ex) || !Number.isFinite(ey)) continue;
      const rx = ex - sx, ry = ey - sy;
      const along = rx * ux + ry * uy;
      const across = Math.abs(rx * px + ry * py);
      const radius = Number(enemy.r) || 18;
      if (along >= 0 && along <= range && across <= BEAM_HALF_WIDTH + radius) {
        line.push({ enemy, along });
      }
    }

    // Include the selected target even if edge rounding puts it just outside a lane.
    if (!line.some((item) => item.enemy === primary) && primary.hp > 0 && !primary.dead) {
      const rx = tx - sx, ry = ty - sy;
      const along = rx * ux + ry * uy;
      if (along >= 0 && along <= range) line.push({ enemy: primary, along });
    }
    line.sort((a, b) => a.along - b.along);

    const farthest = Math.max(distance, ...line.map((item) => item.along + (Number(item.enemy.r) || 18)));
    const endDistance = Math.min(range, farthest + 34);
    return { sx, sy, ux, uy, px, py, distance, endDistance, line };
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
    const speed = Math.max(180, Number(skill && skill.spd) || 520);
    const life = Math.max(.08, Math.min(.9, shape.endDistance / speed));

    for (let index = 0; index < DRAGON_COUNT; index++) {
      const lane = (index - (DRAGON_COUNT - 1) / 2) * LANE_SPACING;
      const offsetX = shape.px * lane;
      const offsetY = shape.py * lane;
      const x1 = shape.sx + offsetX;
      const y1 = shape.sy + offsetY;
      const x2 = shape.sx + shape.ux * shape.endDistance + offsetX;
      const y2 = shape.sy + shape.uy * shape.endDistance + offsetY;
      runtime.fx.push({
        ...template,
        k: 'mis', s: dragon,
        x1, y1, x2, y2, t: 0, life,
        dir: dir(x2 - x1, y2 - y1),
        hit: undefined,
        __khangLongPierce: true
      });
    }
    casts += 1;
    return result;
  }

  function strikeLine(skill, targets, primary) {
    const runtime = window.R;
    const allEnemies = runtime && Array.isArray(runtime.enemies) ? runtime.enemies : [];
    const shape = geometry(primary, allEnemies, skill);
    if (!shape || !shape.line.length) return originalStrikeTargets.apply(this, arguments);

    // One normal attack's total damage per enemy touched by the beam.
    // The 18 dragons are visual lanes, so overlapping lanes do not multiply damage.
    const attack = window.snapshotCombatAttack(skill);
    attack.strikes = 1;
    const offense = window.snapshotCombatOffense();
    for (const item of shape.line) {
      const delay = Math.max(.02, Math.min(.9, item.along / Math.max(180, Number(skill.spd) || 520)));
      window.queueSkillHit({ attack, target: item.enemy, P: offense }, delay);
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
      'snapshotCombatOffense', 'queueSkillHit'];
    if (required.some((name) => typeof window[name] !== 'function') ||
        typeof window.img !== 'function') return false;

    atlas = window.img(DRAGON.f);
    originalSkillFx = window.skillFx;
    originalStrikeTargets = window.strikeTargets;

    window.skillFx = function (from, target, skill) {
      if (Number(skill && skill.id) !== SKILL_ID) return originalSkillFx.apply(this, arguments);
      return emitDragons.apply(this, arguments);
    };

    window.strikeTargets = function (skill, targets, primary = targets && targets[0]) {
      if (Number(skill && skill.id) !== SKILL_ID || !primary) return originalStrikeTargets.apply(this, arguments);
      return strikeLine.apply(this, arguments);
    };

    installed = true;
    return true;
  }

  const api = window.VLI_KHANG_LONG_PIERCE = {
    version: VERSION,
    status: () => ({
      version: VERSION, installed, skillId: SKILL_ID, dragons: DRAGON_COUNT,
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