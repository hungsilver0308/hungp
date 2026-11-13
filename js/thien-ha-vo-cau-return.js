/* Thien Ha Vo Cau: three parallel launches converge on one target, then return. */
(function () {
  'use strict';
  if (window.VLI_THIEN_HA_VO_CAU) return;
  const SPEED_BOOST = 1.25;
  const ID = 359, SPACING = 30, OVERSHOOT = 96, COUNT = 3, SPEED_FACTOR = .8 * SPEED_BOOST, PARALLEL_RATIO = .5, LUNGE_START = .8;
  let installed = false, casts = 0;
  const CAST_FRAME_MS = 56, CAST_ATLAS = 'fx/pc-hq-v194/3CAE8F47_c5.webp';
  // v610: tip of the staff sprite (04E27976, anchor 106/89, x0.84) per direction, in world units.
  // The staff is drawn shifted by -HEAD[dir] so its tip, not the sprite anchor, follows the route and meets the target centre.
  const HEAD = [[-1.1,19.9],[-31.9,17.6],[-60.1,8.2],[-77.5,-5.7],[-82.7,-24.4],[-77.1,-39.9],[-58.8,-54.6],[-32.5,-63.6],[-2.3,-66.4],[30.2,-63.8],[57.5,-55.4],[76,-40.3],[81.3,-25.6],[75.2,-6.3],[57.1,8],[31.9,16.8]];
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
    return Array.from({ length: COUNT }, (_, index) => {
      // v612: lanes narrow when the target is close, so three staffs never cross sharply in front of the caster.
      const lane = (index - 1) * SPACING * Math.max(.25, Math.min(1, distance / 150));
      const start = { x: x - uy * lane, y: y + ux * lane };
      const hit = { x: tx, y: ty };
      const incoming = Math.max(.08 / SPEED_BOOST, distance / speed);
      const turnStart = Math.max(PARALLEL_RATIO, LUNGE_START);
      const segments = [];
      let previous = start;
      // Fly in parallel for at least half the route, keep formation while pursuing,
      // then converge together during the final approach.
      for (let step = 1; step <= 10; step++) {
        const progress = step / 10;
        const turn = Math.max(0, Math.min(1, (progress - turnStart) / (1 - turnStart)));
        const easedTurn = turn * turn * (3 - 2 * turn);
        const point = step === 10 ? hit : {
          x: start.x + ux * distance * progress + uy * lane * easedTurn,
          y: start.y + uy * distance * progress - ux * lane * easedTurn
        };
        segments.push({ from: previous, to: point, life: incoming / 10 });
        previous = point;
      }
      const launch = {
        x: start.x + ux * distance * .5,
        y: start.y + uy * distance * .5
      };
      // v612: pass through on the cast direction fanned by a fixed 15 degrees per side (independent of distance),
      // so a monster next to the caster no longer sends the staffs out in steep, scattered directions.
      const fan = Math.sign(index - 1) * Math.PI / 12, cf = Math.cos(fan), sn = Math.sin(fan);
      const vx = ux * cf + uy * sn, vy = uy * cf - ux * sn;
      const exit = { x: hit.x + vx * OVERSHOOT, y: hit.y + vy * OVERSHOOT };
      const outgoing = OVERSHOOT / speed;
      return { start, launch, hit, exit, segments, incoming, outgoing,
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
        const leg = (a, b, life, hit) => {
          const dir = direction(b.x - a.x, b.y - a.y), o = HEAD[dir] || [0, 0];
          // v612: logical route (collision) stays on the target; only the drawing is shifted by the tip offset (__ox/__oy).
          return { k: 'mis', s: fx.fly, hit, x1: a.x, y1: a.y, x2: b.x, y2: b.y, t: 0, life,
            dir, __ox: o[0], __oy: o[1], __thienHaReturn: true, __head610: true };
        };
        const legs = [
          ...route.segments.map(segment => leg(segment.from, segment.to, segment.life)),
          leg(route.hit, route.exit, route.outgoing),
          leg(route.exit, route.hit, route.outgoing)
        ];
        const staff = legs.shift();
        staff.__thienHaLegs = legs;
        staff.__follow353 = { target, x: Number(target.x), y: Number(target.y) };
        runtime.fx.push(staff);
        if (fx.hit) {
          runtime.fx.push({ k: 'boom', s: fx.hit, x: route.hit.x, y: route.hit.y,
            t: -route.incoming, life: Math.min(3.2, fx.hit.n * fx.hit.ms / 1000), dir: 0 });
          // The returning staff's impact stays on the target centre (it used to be drawn at the leg end).
          runtime.fx.push({ k: 'boom', s: fx.hit, x: route.hit.x, y: route.hit.y,
            t: -route.finalHit, life: Math.min(3.2, fx.hit.n * fx.hit.ms / 1000), dir: 0 });
        }
      }
      casts++;
      return result;
    };
    window.stepFx = function (event, dt) {
      if (!event.__thienHaReturn || event.k !== 'mis') return originalStep.apply(this, arguments);
      event.t += dt;
      // v353: the route follows the monster it converges on, so the strike and its impact land on its body.
      const followed = event.__follow353;
      if (followed && followed.target && !followed.target.dead) {
        const dx = followed.target.x - followed.x, dy = followed.target.y - followed.y;
        if (dx || dy) {
          event.x2 += dx; event.y2 += dy;
          for (const next of event.__thienHaLegs) { next.x1 += dx; next.y1 += dy; next.x2 += dx; next.y2 += dy; }
          followed.x = followed.target.x; followed.y = followed.target.y;
        }
      }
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
      // Each staff and its return use the full skill damage.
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
  window.VLI_THIEN_HA_VO_CAU = { plan, status: () => ({ version: '612', tipOnRoute: true, installed, staffs: COUNT,
    spacing: SPACING, speedFactor: SPEED_FACTOR, parallelRatio: PARALLEL_RATIO, lungeStart: LUNGE_START,
    convergesOnPrimary: true, overshoot: OVERSHOOT, passes: 2, casts }) };
  if (!install()) {
    let attempts = 0;
    const timer = window.setInterval(() => { if (install() || ++attempts > 120) window.clearInterval(timer); }, 250);
  }
})();
