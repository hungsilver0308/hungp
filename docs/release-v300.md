# v300: Auto approach and target scan

Auto now advances 2px inside the selected skill's cast range instead of stopping precisely at its floating-point boundary. Unreachable-target blocks are removed only by the pending selected attack's reach (or main attack before selection), rather than any unrelated longer skill. Collision failures need three samples or 1.5s without progress before a 5s block, instead of a single failed step. Successful movement clears the failure count. Movement still uses terrain-aware navigation.

Target selection uses a single pass and squared distances, with a fast no-block path. Existing near/medium/far scan, boss/gold/quest priorities, manual mode and out-of-scan field fallback remain unchanged. No scan cache or added detection delay.

Validation: Khang Long approach infinitesimally outside its 224px range casts after moving; unrelated 500px skill cannot clear an unreachable selected-skill block. 3000 randomized 100-enemy selections match v299. Local synthetic median selection time with 100 enemies: 0.250ms before, 0.069ms after (72% lower); this does not measure device FPS. Existing projectile, mount, AI, companion, camera/death and navigation regression checks pass.
