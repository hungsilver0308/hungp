# v323: minimum level for automatic training-map transitions

Automatic stage progression now checks the destination map's `lo` level when the next stage crosses a map boundary. Below that level, the hero repeats the current final stage; wave resets, rewards and healing continue. The blocked transition does not raise `maxStage`, and Vượt Ải intent remains enabled. On reaching the required level, the next completed stage can advance normally.

Progression within one map, manual map selection, farm-to-push health conditions, death fallback and special-mode completion remain unchanged. Beyond the final map, the existing endless-stage behavior remains available. No save migration or per-frame work is introduced.

Build: `node tools/build-training-map-level-v323.cjs` after the v322 bundle build.
Validation: `node tools/verify-training-map-level-v323.cjs` and `node tools/test-training-map-level-v323-browser.cjs` (`--live` for production).
