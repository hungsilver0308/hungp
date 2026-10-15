/* Thien Ha Vo Cau: three parallel staffs, one outward pass and one return. */
(function () {
  'use strict';
  if (window.VLI_THIEN_HA_VO_CAU) return;
  const ID = 359, SPACING = 30, OVERSHOOT = 96, COUNT = 3;
  let installed = false, casts = 0;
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
    const speed = Math.max(1, Number(effect()?.spd) || 432);
    return Array.from({ length: COUNT }, (_, index) => {
      const lane = (index - 1) * SPACING;
      const start = { x: x - uy * lane, y: y + ux * lane };
      const hit = { x: tx - uy * lane, y: ty + ux * lane };
      const exit = { x: hit.x + ux * OVERSHOOT, y: hit.y + uy * OVERSHOOT };
      const incoming = Math.max(.08, distance / speed), outgoing = OVERSHOOT / speed;
      return { start, hit, exit, incoming, outgoing, finalHit: incoming + 2 * outgoing };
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
      // Preserve the cast ring and unrelated events; replace this cast's staffs.
      const emitted = runtime.fx.slice(start).filter(event => event.k !== 'mis');
      runtime.fx.splice(start, runtime.fx.length - start, ...emitted);
      for (const route of routes) {
        const leg = (a, b, life, hit) => ({ k: 'mis', s: fx.fly, hit,
          x1: a.x, y1: a.y, x2: b.x, y2: b.y, t: 0, life,
          dir: direction(b.x - a.x, b.y - a.y), __thienHaReturn: true });
        const staff = leg(route.start, route.hit, route.incoming);
        staff.__thienHaLegs = [leg(route.hit, route.exit, route.outgoing),
          leg(route.exit, route.hit, route.outgoing, fx.hit)];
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
      for (const route of routes) for (const target of targets) {
        for (const delay of [route.incoming, route.finalHit]) window.queueSkillHit({ attack, target, P: offense }, delay);
      }
      window.skillFx(from, primary, skill);
    };
    installed = true;
    return true;
  }
  window.VLI_THIEN_HA_VO_CAU = { plan, status: () => ({ version: '196', installed, staffs: COUNT,
    spacing: SPACING, overshoot: OVERSHOOT, passes: 2, casts }) };
  if (!install()) {
    let attempts = 0;
    const timer = window.setInterval(() => { if (install() || ++attempts > 120) window.clearInterval(timer); }, 250);
  }
})();
