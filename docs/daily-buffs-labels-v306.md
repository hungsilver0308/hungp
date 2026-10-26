# v306

Based on main 4cf7a92 / v305. Doubles kill XP for monster levels 1–10. Actor labels use the actor's own standing head metadata, including mounted JX head offsets, with an 18-unit gap.

The first entry each Vietnam calendar day grants 60 minutes of Tiên Thảo Lộ (+100% XP). Tiên Thảo Lộ items also grant +100% XP. Tiên Thảo Lộ and Quế Hoa Tửu store remaining play time, pause while hidden/closed, and resume on reload. Existing effects migrate using the last save timestamp. Descriptions are updated.

Build: `node tools/build-playtime-buffs-v306.cjs` from the repository root.

Validation: `node tools/test-daily-buffs-labels-v306-browser.cjs` (supports `--live`). Covers reward boundaries/classes, daily deduplication and Vietnam midnight, stacking, expiry, legacy migration, hidden-page pause, moving/mounted AI labels and actual save/reload persistence.
