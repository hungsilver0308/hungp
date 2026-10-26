# v307 — preserve progress on page refresh

Root cause: v306 called `mA()` before initializing the play-time buff WeakMap. Startup save normalization called the hoisted sync function while that WeakMap was still in its temporal dead zone. The loader caught the exception and substituted a new character. The previous browser test explicitly called `load()` after startup, which masked this defect.

Initialize the complete play-time buff helper before `mA()`. Save loading now tries the valid primary and then backup independently, preserves a failed primary as `_recovery` when restoring a backup, and locks writes if neither copy can be read. The failed data is retained instead of being overwritten by a new character.

Validation: `node tools/test-save-refresh-v307-browser.cjs` (supports `--live`) uses actual page reloads without a manual loader call. Covers all three slots, level/currency/items, changes flushed on pagehide, buff persistence, backup recovery, corrupt-copy protection, plus v306 XP/buff/label regressions.

Build: `node tools/build-save-refresh-v307.cjs` from the repository root.
