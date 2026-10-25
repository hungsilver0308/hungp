# v288: AI rendering, death presentation, and field revival

- Male and female NPCs on foot prioritize the player's paper-doll renderer, using their own sex/equipment and the exact player display scale. Native mounted rendering stays shared with the player. Random NPC size variation is removed.
- Death assets are warmed through the existing bounded background queue while NPCs are alive. Mounted corpses can hold the last complete mounted pose while death frames load, instead of briefly falling back to a foot sprite.
- NPC corpses remain until their complete death animation is presented, then hold the final pose for 1.5 seconds of wall time. Native rider/horse atlas loading pauses are respected. On-foot timing waits for the required paper-doll sheets, including both sexes.
- Remove the duplicate insertion of newly dead NPCs. Corpse expiry and out-of-area culling no longer override an unfinished death animation.
- Ordinary field deaths preserve all enemies during the player's death interval. On revival, ordinary enemies reset. Living bosses and gold bosses keep their object identities, HP, and positions; the current stage/wave is retained while they survive. Boss waves reuse a retained boss instead of creating a duplicate.
- Without a surviving boss, the previous stage-retreat rule runs on revival rather than at death. Activity-specific defeat/exit rules remain unchanged. Combat is paused during the field death interval.
- Regression checks: `node tools/verify-v288.cjs`, plus the existing v285/v286, mounted, AI, and navigation suites.
