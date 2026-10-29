/* Phi Long Tai Thien: slower flight, pierce through, then one final return. */
(function () {
  'use strict';
  if (window.VLI_PHI_LONG_RETURN) return;
  const SPEED_BOOST = 1.25, SPEED_FACTOR = .65 * SPEED_BOOST, THOI_THANG_SPEED = 540, EXIT_DISTANCE = 96;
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
    // v358: 10% slower than v356.
    const speed = Math.min(THOI_THANG_SPEED, (fx.spd || 520) * SPEED_FACTOR) * .9;
    return Array.from({ length: count }, (_, index) => {
      const lane = skill.form === 0 ? (index - (count - 1) / 2) * 30 : 0;
      const forward = Math.min(50, distance * .75);
      const start = { x: x + ux * forward - uy * lane, y: y + uy * forward + ux * lane };
      const hit = { x: tx, y: ty };
      const pathLength = Math.max(0, distance - forward);
      const segments = [];
      let previous = start;
      // Fly in parallel for the first half, keep formation while closing in,
      // then make all dragons converge during the same final 20% of flight.
      // v353: every segment moves at the same speed (lives follow segment lengths), so the closing turn no longer
      // rushes at up to ~2.5x the flight speed; the dragons never outrun Thời Thặng Lục Long (540 px/s).
      const points = [];
      for (let step = 1; step <= 10; step++) {
        const progress = step / 10;
        const turn = Math.max(0, Math.min(1, (progress - .8) / .2));
        const easedTurn = turn * turn * (3 - 2 * turn);
        const point = step === 10 ? hit : {
          x: start.x + ux * pathLength * progress + uy * lane * easedTurn,
          y: start.y + uy * pathLength * progress - ux * lane * easedTurn
        };
        points.push(point);
      }
      for (const point of points) {
        segments.push({ from: previous, to: point, life: Math.hypot(point.x - previous.x, point.y - previous.y) / speed });
        previous = point;
      }
      const travelled = segments.reduce((sum, segment) => sum + segment.life, 0);
      const incoming = Math.max(.08 / SPEED_BOOST, travelled);
      if (travelled > 0) for (const segment of segments) segment.life *= incoming / travelled;
      else for (const segment of segments) segment.life = incoming / 10;
      const exit = { x: tx + ux * EXIT_DISTANCE - uy * lane, y: ty + uy * EXIT_DISTANCE + ux * lane };
      const outgoing = Math.hypot(exit.x - tx, exit.y - ty) / speed;
      return { start, hit, exit, segments, incoming, outgoing, finalHit: incoming + outgoing * 2 };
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
        __phiLongReturn: true });
      const travelLegs = route.segments.map(segment => leg(segment.from, segment.to, 0, segment.life, false));
      const dragon = travelLegs.shift();
      // Keep each dragon alive through the parallel lane and eased turn, then retain the original two passes.
      dragon.__phiLongLegs = [...travelLegs, leg(route.hit, route.exit, 0, route.outgoing, false),
        leg(route.exit, route.hit, 0, route.outgoing, true)];
      dragon.__follow353 = { target, x: Number(target.x), y: Number(target.y) };
      runtime.fx.push(dragon);
      if (fx.hit) runtime.fx.push({ k: 'boom', s: fx.hit, x: route.hit.x, y: route.hit.y,
        t: -route.incoming, life: Math.min(3.2, fx.hit.n * fx.hit.ms / 1000), dir: 0 });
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
      // v353: the route follows the monster it converges on, so the strike and its impact land on its body.
      const followed = event.__follow353;
      if (followed && followed.target && !followed.target.dead) {
        const dx = followed.target.x - followed.x, dy = followed.target.y - followed.y;
        if (dx || dy) {
          event.x2 += dx; event.y2 += dy;
          for (const next of event.__phiLongLegs) { next.x1 += dx; next.y1 += dy; next.x2 += dx; next.y2 += dy; }
          followed.x = followed.target.x; followed.y = followed.target.y;
        }
      }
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
      return Number(id) === 357 ? Math.max(.08 / SPEED_BOOST, Math.hypot(dx, dy) / ((speed || 520) * SPEED_FACTOR))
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
  window.VLI_PHI_LONG_RETURN = { version: '338', plan,
    status: () => ({ installed, speedFactor: SPEED_FACTOR, exitDistance: EXIT_DISTANCE, passes: 2,
      casts, capRecoveries, nativeReady: !!(nativeImage && nativeImage.complete && nativeImage.naturalWidth === 1485 && nativeImage.naturalHeight === 2624),
      dragonAtlas: sprite({ id: 357 })?.fly?.f }) };
  if (!install()) {
    let tries = 0;
    const timer = window.setInterval(() => { if (install() || ++tries > 120) window.clearInterval(timer); }, 250);
  }
})();
