// Add a short, collision-aware lunge to successful attacks in the production bundle.
if (!window.__attackLungeHookInstalled) {
  const original = window.heroAttack;
  if (typeof original === "function") {
    window.__attackLungeHookInstalled = true;
    window.heroAttack = function (...args) {
      const hero = window.H, state = window.R;
      const beforeMana = state && state.mana;
      const beforeAct = hero && hero.act, beforeActT = hero && hero.actT;
      const target = state && (state.manualTarget || (typeof window.nearest === "function" && typeof window.alive === "function" ? window.nearest(window.alive()) : null));
      const wait = original.apply(this, args);
      // The source version handles its own lunge. Here we adapt the current compiled bundle.
      if (window.__nativeAttackLunge || !hero || !state || !target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return wait;
      const cast = state.mana < beforeMana || (hero.act === "at" && hero.actT === 0 && (beforeAct !== "at" || beforeActT > 0));
      if (!cast) return wait;
      const dx = target.x - hero.x, dy = target.y - hero.y, distance = Math.hypot(dx, dy);
      if (distance < 1) return wait;
      const step = Math.min(28, Math.max(0, distance - (target.r || 0) - 16));
      if (step > 0 && typeof window.obsMove === "function") {
        window.obsMove(hero, hero.x + dx / distance * step, hero.y + dy / distance * step);
      }
      return wait;
    };
  }
}
