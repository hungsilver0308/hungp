/* Phi Long Tai Thien: slower flight, pierce through, then one final return. */
(function () {
  'use strict';
  if (window.VLI_PHI_LONG_RETURN) return;
  const SPEED_FACTOR = .65, EXIT_DISTANCE = 96;
  const NATIVE_FLY = { f: 'fx/phi-long/A31B9F04_native.webp', n: 5, d: 16,
    w: 297, h: 164, ax: 150, ay: 117, ms: 50, renderScale: 187 / 297 };
  let installed = false;
  let nativeImage = null;
  let casts = 0, capRecoveries = 0;
  function sprite(skill) {
    const fx = window.JFX;
    const base = fx && fx.m[(fx.f[skill.id] || {}).c || fx.s[skill.id]];
    return base && nativeImage && nativeImage.complete && nativeImage.naturalWidth === NATIVE_FLY.w * NATIVE_FLY.n
      && nativeImage.naturalHeight === NATIVE_FLY.h * NATIVE_FLY.d ? { ...base, fly: NATIVE_FLY } : base;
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
      const lane = (index - (count - 1) / 2) * 30;
      const forward = Math.min(50, distance * .75);
      const start = { x: x + ux * forward - uy * lane, y: y + uy * forward + ux * lane };
      const hit = { x: tx, y: ty };
      // Keep the post-dive exit and return phases unchanged.
      const legacyLane = skill.form === 0 ? (index - (count - 1) / 2) * 20 : 0;
      const exit = { x: tx + ux * EXIT_DISTANCE - uy * legacyLane, y: ty + uy * EXIT_DISTANCE + ux * legacyLane };
      const remaining = Math.hypot(hit.x - start.x, hit.y - start.y);
      const parallelDistance = remaining * .5;
      const parallelEnd = { x: start.x + ux * parallelDistance, y: start.y + uy * parallelDistance };
      const parallelLife = Math.max(.04, parallelDistance / speed);
      const diveDistance = Math.hypot(hit.x - parallelEnd.x, hit.y - parallelEnd.y);
      const curveStart = parallelEnd, curveEnd = hit;
      const curveControl1 = { x: curveStart.x + ux * diveDistance * .45, y: curveStart.y + uy * diveDistance * .45 };
      const curveControl2 = { x: curveEnd.x - ux * diveDistance * .18, y: curveEnd.y - uy * diveDistance * .18 };
      const diveLegs = [];
      let previous = curveStart, diveLife = 0;
      for (let step = 1; step <= 8; step++) {
        const t = step / 8, mt = 1 - t;
        const point = {
          x: mt*mt*mt*curveStart.x + 3*mt*mt*t*curveControl1.x + 3*mt*t*t*curveControl2.x + t*t*t*curveEnd.x,
          y: mt*mt*mt*curveStart.y + 3*mt*mt*t*curveControl1.y + 3*mt*t*t*curveControl2.y + t*t*t*curveEnd.y
        };
        const life = Math.max(.015, Math.hypot(point.x - previous.x, point.y - previous.y) / speed);
        diveLegs.push({ start: previous, end: point, life });
        diveLife += life;
        previous = point;
      }
      const incoming = parallelLife + diveLife;
      const outgoing = Math.hypot(exit.x - tx, exit.y - ty) / speed;
      return { start, parallelEnd, hit, exit, parallelLife, diveLife, incoming, outgoing, finalHit: incoming + outgoing * 2 };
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
    // Native skillFx skips missiles above FX_MAX (90), while combat still
    // queues damage. Build the mandatory dragons even when that budget is full.
    if (!native.length) capRecoveries += 1;
    casts += 1;
    routes.forEach((route, index) => {
      const source = native.length ? native[index % native.length] : {};
      const leg = (a, b, delay, life, final) => ({ ...source,
        k: 'mis', s: fx.fly,
        x1: a.x, y1: a.y, x2: b.x, y2: b.y, t: -delay, life,
        dir: dir(b.x - a.x, b.y - a.y), hit: final ? fx.hit : undefined,
        __phiLongReturn: true, __longChienBackground: true });
      const dragon = leg(route.start, route.parallelEnd, 0, route.parallelLife, false);
      // Keep the formation flying parallel before the four dragons dive at the target.
      dragon.__phiLongLegs = [...route.diveLegs.map(part => leg(part.start, part.end, 0, part.life, false)),
        leg(route.hit, route.exit, 0, route.outgoing, false),
        leg(route.exit, route.hit, 0, route.outgoing, true)];
      runtime.fx.push(dragon);
      if (fx.hit) runtime.fx.push({ k: 'boom', s: fx.hit, x: route.hit.x, y: route.hit.y,
        t: -route.incoming, life: Math.min(3.2, fx.hit.n * fx.hit.ms / 1000), dir: 0, __longChienBackground: true });
    });
    return result;
  }
  function install() {
    if (installed) return true;
    const required = ['skillFx', 'stepFx', 'strikeTargets', 'queueSkillHit', 'snapshotCombatAttack', 'snapshotCombatOffense', 'skillMissileTravel'];
    if (required.some(name => typeof window[name] !== 'function')) return false;
    const nativeFx = window.skillFx, nativeStrike = window.strikeTargets;
    const nativeTravel = window.skillMissileTravel;
    const nativeStep = window.stepFx;
    // Use the renderer's own image cache so the first cast need not start
    // fetching its atlas. Keep the original sprite while the PC atlas loads.
    if (typeof window.img === 'function') {
      nativeImage = window.img(NATIVE_FLY.f);
      const fx = sprite({ id: 357 });
      if (fx && fx.fly) window.img(fx.fly.f);
      if (fx && fx.hit) window.img(fx.hit.f);
    }
    window.stepFx = function (event, dt) {
      if (!event.__phiLongReturn || event.k !== 'mis') return nativeStep.apply(this, arguments);
      event.t += dt;
      while (event.t >= event.life && event.__phiLongLegs.length) {
        const remaining = event.t - event.life;
        const next = event.__phiLongLegs.shift();
        Object.assign(event, next, { t: remaining });
      }
      // Preserve excess frame time across both turns, then let the native
      // renderer finish with the final impact animation.
      return nativeStep(event, 0);
    };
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
      // Each dragon and its return use the full skill damage.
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
  window.VLI_PHI_LONG_RETURN = { version: '24.20.0', plan,
    status: () => ({ installed, speedFactor: SPEED_FACTOR, exitDistance: EXIT_DISTANCE, passes: 2,
      casts, capRecoveries, nativeReady: !!(nativeImage && nativeImage.complete && nativeImage.naturalWidth === 1485 && nativeImage.naturalHeight === 2624),
      dragonAtlas: sprite({ id: 357 })?.fly?.f }) };
  if (!install()) {
    let tries = 0;
    const timer = window.setInterval(() => { if (install() || ++tries > 120) window.clearInterval(timer); }, 250);
  }
})();
