# v286 companion attack movement

Basic melee reach is doubled from target radius + 14 px to twice that value; the existing 1 px hit tolerance remains. Explicit ranged companions retain their previous reach. Skill splash/chain radii are unchanged.

Companion animation time now advances in simulation instead of rendering. During the entire native attack duration, movement, turning, target selection and further attacks wait. Once the animation completes, collision-aware pursuit and camera return behavior resume. Cooldowns still tick during the attack.

Run `node tools/verify-v286.cjs` for melee/ranged reach, attack movement/direction lock, resume timing, long animation/cooldown overlap and renderer clock regressions.
