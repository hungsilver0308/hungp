/* Thien Ha Vo Cau: three parallel launches converge on one target, then return. */
(function () {
  'use strict';
  if (window.VLI_THIEN_HA_VO_CAU) return;
  const ID = 359, SPACING = 30, OVERSHOOT = 96, COUNT = 3, SPEED_FACTOR = .8, PARALLEL_DISTANCE = 60;
  let installed = false, casts = 0;
  const CAST_FRAME_MS = 56, CAST_ATLAS = 'fx/pc-hq-v194/3CAE8F47_c5.webp';
  function effect() {
    const fx = window.JFX;
    return fx && fx.m[(fx.f[ID] || {}).c || fx.s[ID]];
  }
  function direction(dx, dy) {
    return (Math.round(Math.atan2(-dx, dy) / (Math.PI / 8)) % 16 + 16) % 16;
  }
  function plan(from, target) {
    const x = Number(from.x), y = Number(from.y) - 20;
    const tx = Number(target.x), ty = Number(target.y) - 14;
    if (![x, y, tx, ty].every(Number.isFinite)) return [];
    const dx = tx - x, dy = ty - y, distance = Math.hypot(dx, dy);
    const ux = distance > .001 ? dx / distance : 1, uy = distance > .001 ? dy / distance : 0;
    const speed = Math.max(1, Number(effect()?.spd) || 432) * SPEED_FACTOR;
    const parallelDistance = Math.min(PARALLEL_DISTANCE, distance * .25);
    return Array.from({ length: COUNT }, (_, index) => {
      const lane = (index - 1) * SPACING;
      const start = { x: x - uy * lane, y: y + ux * lane };
      const launch = { x: start.x + ux * parallelDistance, y: start.y + uy * parallelDistance };
      const hit = { x: tx, y: ty };
      const approachDistance = Math.hypot(hit.x - launch.x, hit.y - launch.y);
      const vx = approachDistance > .001 ? (hit.x - launch.x) / approachDistance : ux;
      const vy = approachDistance > .001 ? (hit.y - launch.y) / approachDistance : uy;
      const exit = { x: hit.x + vx * OVERSHOOT, y: hit.y + vy * OVERSHOOT };
      const launchTime = parallelDistance / speed, approachTime = approachDistance > .001 ? approachDistance / speed : .08;
      const incoming = launchTime + approachTime, outgoing = OVERSHOOT / speed;
      return { start, launch, hit, exit, launchTime, approachTime, incoming, outgoing,
        speed, finalHit: incoming + 2 * outgoing };
    });
  }
  function install() {
    if (installed) return true;
    const required = ['skillFx', 'stepFx', 'strikeTargets', 'queueSkillHit', 'snapshotCombatAttack', 'snapshotCombatOffense'];
    if (required.some(key => typeof window[key] !== 'function') || !effect()?.fly) return false;
    const originalFx = window.skillFx, originalStep = window.stepFx, originalStrike = window.strikeTargets;
    window.skillFx = function (from, target, skill) {
      if (Number(skill?.id) !== ID) return originalFx.apply(this, arguments);
      const routes = plan(from, target), fx = effect(), runtime = window.R;
      if (!routes.length || !runtime || !Array.isArray(runtime.fx)) return originalFx.apply(this, arguments);
      const start = runtime.fx.length;
      const result = originalFx.apply(this, arguments);
      if (runtime.quiet) return result;
      // c5's inherited 2778 ms frame delay freezes this five-frame cast.
      // Use its verified 2x atlas and play one complete cycle from launch time.
      const castSprite = window.JFX.c?.[window.JFX.f?.[ID]?.pre];
      for (const event of runtime.fx.slice(start)) {
        if (event.k !== 'boom' || event.s !== castSprite) continue;
        event.s = { ...castSprite, f: CAST_ATLAS, n: 5, d: 1, cols: 5,
          w: 118, h: 112, ax: 62, ay: 82, ms: CAST_FRAME_MS, renderScale: .5 };
        event.t = 0;
        event.life = event.s.n * CAST_FRAME_MS / 1000;
        event.sp = 1;
        event.loop = false;
        event.__thienHaCast = true;
      }
      // Preserve the cast ring and unrelated events; replace this cast's staffs.
      const emitted = runtime.fx.slice(start).filter(event => event.k !== 'mis');
      runtime.fx.splice(start, runtime.fx.length - start, ...emitted);
      for (const route of routes) {
        const leg = (a, b, life, hit) => ({ k: 'mis', s: fx.fly, hit,
          x1: a.x, y1: a.y, x2: b.x, y2: b.y, t: 0, life,
          dir: direction(b.x - a.x, b.y - a.y), __thienHaReturn: true });
        const legs = [
          ...(route.launchTime > 0 ? [leg(route.start, route.launch, route.launchTime)] : []),
          leg(route.launch, route.hit, route.approachTime),
          leg(route.hit, route.exit, route.outgoing),
          leg(route.exit, route.hit, route.outgoing, fx.hit)
        ];
        const staff = legs.shift();
        staff.__thienHaLegs = legs;
        runtime.fx.push(staff);
        if (fx.hit) runtime.fx.push({ k: 'boom', s: fx.hit, x: route.hit.x, y: route.hit.y,
          t: -route.incoming, life: Math.min(3.2, fx.hit.n * fx.hit.ms / 1000), dir: 0 });
      }
      casts++;
      return result;
    };
    window.stepFx = function (event, dt) {
      if (!event.__thienHaReturn || event.k !== 'mis') return originalStep.apply(this, arguments);
      event.t += dt;
      while (event.t >= event.life && event.__thienHaLegs.length) {
        const remainder = event.t - event.life;
        Object.assign(event, event.__thienHaLegs.shift(), { t: remainder });
      }
      return originalStep(event, 0);
    };
    window.strikeTargets = function (skill, targets, primary = targets[0]) {
      if (Number(skill?.id) !== ID || !primary) return originalStrike.apply(this, arguments);
      const from = { x: window.H.x, y: window.H.y }, routes = plan(from, primary);
      if (!routes.length) return originalStrike.apply(this, arguments);
      const attack = window.snapshotCombatAttack(skill);
      // Preserve the original total damage on pass one; repeat it on return.
      attack.parts = Object.fromEntries(Object.entries(attack.parts || {}).map(([key, value]) => [key, value / COUNT]));
      attack.strikes = 1;
      const offense = window.snapshotCombatOffense();
      for (const route of routes) {
        for (const delay of [route.incoming, route.finalHit]) window.queueSkillHit({ attack, target: primary, P: offense }, delay);
      }
      window.skillFx(from, primary, skill);
    };
    installed = true;
    return true;
  }
  window.VLI_THIEN_HA_VO_CAU = { plan, status: () => ({ version: '199', installed, staffs: COUNT,
    spacing: SPACING, speedFactor: SPEED_FACTOR, parallelDistance: PARALLEL_DISTANCE,
    convergesOnPrimary: true, overshoot: OVERSHOOT, passes: 2, casts }) };
  if (!install()) {
    let attempts = 0;
    const timer = window.setInterval(() => { if (install() || ++attempts > 120) window.clearInterval(timer); }, 250);
  }
})();
