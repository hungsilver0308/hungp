/* Phi Long Tai Thien: slower flight, pierce through, then one final return. */
(function () {
  'use strict';
  if (window.VLI_PHI_LONG_RETURN) return;
  const SPEED_FACTOR = .65, EXIT_DISTANCE = 96;
  let installed = false;
  function sprite(skill) {
    const fx = window.JFX;
    return fx && fx.m[(fx.f[skill.id] || {}).c || fx.s[skill.id]];
  }
  function dir(dx, dy) {
    return (Math.round(Math.atan2(-dx, dy) / (Math.PI / 8)) % 16 + 16) % 16;
  }
  function plan(from, target, skill) {
    const fx = sprite(skill);
    if (!fx || !fx.fly) return [];
    const x = Number(from.x), y = Number(from.y) - 20;
    const tx = Number(target.x), ty = Number(target.y) - 14;
    const dx = tx - x, dy = ty - y, distance = Math.hypot(dx, dy);
    const ux = distance > .001 ? dx / distance : 1;
    const uy = distance > .001 ? dy / distance : 0;
    const count = Math.max(1, Math.min(8, Number(skill.nMis) || 4));
    const speed = (fx.spd || 520) * SPEED_FACTOR;
    return Array.from({ length: count }, (_, index) => {
      const lane = skill.form === 0 ? (index - (count - 1) / 2) * 32 : 0;
      const start = { x: x - uy * lane, y: y + ux * lane };
      const hit = { x: tx, y: ty };
      const exit = { x: tx + ux * EXIT_DISTANCE - uy * lane, y: ty + uy * EXIT_DISTANCE + ux * lane };
      const incoming = Math.max(.08, Math.hypot(tx - start.x, ty - start.y) / speed);
      const outgoing = Math.hypot(exit.x - tx, exit.y - ty) / speed;
      return { start, hit, exit, incoming, outgoing, finalHit: incoming + outgoing * 2 };
    });
  }
  function emit(from, target, skill, nativeFx, receiver, args) {
    const runtime = window.R, startIndex = runtime.fx.length;
    const result = nativeFx.apply(receiver, args);
    const routes = plan(from, target, skill), fx = sprite(skill);
    if (!routes.length || runtime.quiet) return result;
    // Keep the native cast ring; replace only this cast's projectile events.
    const native = runtime.fx.slice(startIndex).filter(event => event.k === 'mis');
    runtime.fx.splice(startIndex, runtime.fx.length - startIndex,
      ...runtime.fx.slice(startIndex).filter(event => event.k !== 'mis'));
    if (!native.length) return result;
    routes.forEach((route, index) => {
      const source = native[index % native.length];
      const leg = (a, b, delay, life, final) => ({ ...source,
        x1: a.x, y1: a.y, x2: b.x, y2: b.y, t: -delay, life,
        dir: dir(b.x - a.x, b.y - a.y), hit: final ? fx.hit : undefined,
        __phiLongReturn: true });
      runtime.fx.push(leg(route.start, route.hit, 0, route.incoming, false),
        leg(route.hit, route.exit, route.incoming, route.outgoing, false),
        leg(route.exit, route.hit, route.incoming + route.outgoing, route.outgoing, true));
      if (fx.hit) runtime.fx.push({ k: 'boom', s: fx.hit, x: route.hit.x, y: route.hit.y,
        t: -route.incoming, life: Math.min(3.2, fx.hit.n * fx.hit.ms / 1000), dir: 0 });
    });
    return result;
  }
  function install() {
    if (installed) return true;
    const required = ['skillFx', 'strikeTargets', 'queueSkillHit', 'snapshotCombatAttack', 'snapshotCombatOffense', 'skillMissileTravel'];
    if (required.some(name => typeof window[name] !== 'function')) return false;
    const nativeFx = window.skillFx, nativeStrike = window.strikeTargets;
    const nativeTravel = window.skillMissileTravel;
    window.skillMissileTravel = function (id, dx, dy, speed) {
      return Number(id) === 357 ? Math.max(.08, Math.hypot(dx, dy) / ((speed || 520) * SPEED_FACTOR))
        : nativeTravel.apply(this, arguments);
    };
    window.skillFx = function (from, target, skill) {
      if (Number(skill && skill.id) !== 357 || !sprite(skill)?.fly) return nativeFx.apply(this, arguments);
      return emit(from, target, skill, nativeFx, this, arguments);
    };
    window.strikeTargets = function (skill, targets, primary = targets[0]) {
      if (Number(skill && skill.id) !== 357 || !primary || !sprite(skill)?.fly) return nativeStrike.apply(this, arguments);
      const from = { x: window.H.x, y: window.H.y };
      const routes = plan(from, primary, skill);
      const attack = window.snapshotCombatAttack(skill);
      // Split the original cast damage across its dragons. Each return deals
      // the same per-dragon damage, through the normal combat queue/resolver.
      attack.parts = Object.fromEntries(Object.entries(attack.parts).map(([key, value]) => [key, value / routes.length]));
      attack.strikes = 1;
      const offense = window.snapshotCombatOffense();
      for (const route of routes) for (const target of targets) {
        for (const delay of [route.incoming, route.finalHit]) {
          window.queueSkillHit({ attack, target, P: offense }, delay);
        }
      }
      window.skillFx(from, primary, skill);
    };
    installed = true;
    return true;
  }
  window.VLI_PHI_LONG_RETURN = { version: '24.19.0', plan,
    status: () => ({ installed, speedFactor: SPEED_FACTOR, exitDistance: EXIT_DISTANCE, passes: 2 }) };
  if (!install()) {
    let tries = 0;
    const timer = window.setInterval(() => { if (install() || ++tries > 120) window.clearInterval(timer); }, 250);
  }
})();
