# Cửu Cung Phi Tinh — v253

Skill 342 emits nine darts: the original five trajectories plus four inserted midway between adjacent trajectories. Original fan boundaries, speed, range, sprite and damage are preserved. Added darts advance using the simulation clock, including when no rendering occurs.

Like Tán Hoa Tiêu, darts return from maximum range to the current caster position. A separate shared return hit set permits one additional full-damage hit per monster, with collision FX and AI attribution preserved.

Validation: `node tools/test-fan-return-v253-browser.cjs` (also supports `--live`). Checks nine-ray geometry and clocks in 16 directions; four fan skill regressions; both return skills with player, moving caster, AI and quiet modes; full damage, collision FX and projectile cleanup.
