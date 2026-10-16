# Tán Hoa Tiêu return flight — v252

- Skill 341 keeps the original five-ray outgoing fan, speed, range and damage.
- At maximum range each ray homes to its caster's current position at the same speed.
- A separate shared return hit set permits one additional full-damage hit per monster per cast; overlapping return rays do not multiply it.
- Return collision uses swept segments and the existing spatial grid, including quiet/off-camera simulation. Animation time advances independently of homing position. Return rays expire at the caster or after five seconds.
- Other fan skills and player-versus-player targeting retain existing behavior.

Validation: `node tools/test-fan-return-v252-browser.cjs` (use `--live` for production). Covers four fan skills, full damage, collision effects, moving targets, intrinsic strikes, AI attribution, quiet/budget mode, no-render simulation, return to a moving caster and cleanup.
