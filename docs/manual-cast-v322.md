# v322: persistent manual cast intent

The manual approach handler cleared its order before calling heroAttack. New tier-150 and actor-asset readiness checks could then return a short retry delay without casting, leaving the hero beside a monster with no order left. The same loss affected other skills when cooldown/mana/animation was not ready. Slot presses while Auto was active could merely select a main skill instead of creating a manual cast request, and dead/out-of-camera targets or stalled paths also discarded requests.

A slot press now records one manual intent regardless of Auto. It acquires the nearest living monster whose center is in the exact camera, starts character/FX preparation immediately while approaching, and keeps retrying until the native attack commits. A native cast serial after successful resource checks distinguishes a real cast from a retry delay; no repeated click is required. One success consumes the request once. Repeated clicks on the same pending skill preserve its approach; a different skill press replaces the intent.

If the target dies/leaves the camera, or navigation is blocked, reacquire another nearest visible target. If none is eligible, retain the intent and retry rather than discard it. Failed paths have a short retry window. Manual approach stops just inside range and does not inherit Auto's leash clamp; skill range, damage, cost and cooldown values are unchanged. Automatic loot cannot steal the approach. The native Auto path behavior is retained.

Explicit mouse/keyboard/joystick/gamepad movement cancels the waiting intent. After such cancellation Auto cannot immediately replay that cast while movement is held; its usual behavior resumes after movement stops. Scene/death transitions invalidate old-scene orders as before. Control/Auto toggles alone do not discard pending intent.

Validation:
- `node tools/verify-manual-cast-v322.cjs`: nearest target/exact camera, delayed readiness, cooldown, no-target wait, retargeting, blocked-path retry, repeated press, one successful cast and movement cancellation.
- `node tools/test-manual-cast-v322-browser.cjs --all --quiet`: actual slot pointer handler, all 115 available attacks across 10 factions (including all 24 tier-150 attacks), forced preparation delays, real approach/hit processing, one cast/damage per press, real keyboard cancellation with Auto enabled and mana-restoration retry. Use `--live` to check production; without `--all`, check the 24 tier-150 attacks.
- Existing v319 damage balance, v320 cape ordering and v321 actor streaming checks pass.

Build: `node tools/build-manual-cast-v322.cjs`.
