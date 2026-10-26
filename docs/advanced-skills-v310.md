# Skills 120 / 150 — v310

Source: https://volam.vinarpg.com/, public bundle Cbgg7BMG.20261026-v1.js, inspected 2026-10-26. Retain original skill names, values, sprite metadata and embedded attribution. No runtime hotlinking is used.

Adds ten level-120 passives and twenty-four level-150 attacks to their factions' Võ công list. They use this game's existing character-level and skill-point learning system (120: max 20; 150: max 25). Existing books, inventory, skill points and learned skills are preserved; no automatic learning/spending occurs.

119 local files include 34 icons and 85 sprite atlases, covering precast, primary/secondary flight and impact layers. 8 wide atlases were losslessly wrapped into grids <=4096 px; every visible source pixel was checked. Includes the packed custom Băng Tước, Thủy Anh, Tam Giới and Càn Khôn sprites. The source declares no separate sprite sheets for the ten 120 passives; implement their stats, triggers, ghost/hide character rendering, shield and control states instead of assigning unrelated graphics.

Advanced FX use the same bounded 64/128 MiB residency pool as monsters, at most two simultaneous image loads. Only a selected attack's graph is prepared before mana/animation release. AFK/quiet casts do not load graphics. Effects retain authored frame times, independent secondary layers, proper cell anchors/blending and bounded per-cast recursion/effect counts. Damage uses the existing combat queue; no periodic FX-overlap damage model is introduced.

Validation:
- 34 skills learned/upgraded across ten factions; all 24 attacks produce effects and damage (including poison).
- Ten passive mechanics, all 85 sprites / 1,905 direction-frame cells rendered with valid bounds.
- New skills appear in Võ công and survive a normal F5 reload.
- Memory stayed within the configured shared budget; idle/expired events are removed.

Import: `node tools/import-advanced-skills-v310.cjs`; repack: `node tools/pack-advanced-skills-v310.cjs`; build: `node tools/build-advanced-skills-v310.cjs`. Run both `test-advanced-skills-v310-browser.cjs` and `test-advanced-passives-frames-v310-browser.cjs` (support `--live`).
