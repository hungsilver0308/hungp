# v285 gameplay and map-entry changes

- Player cap: 500, enforced by existing save/import normalization, XP gains, and the admin level action. Monster caps remain unchanged. NPC players and duel builds are capped at 500.
- Physical attacks against ordinary monsters of the same level have a 100% baseline hit chance, for melee and ranged attacks. The standard monster defense (8 + 3.2 * monster level) is the baseline; defense above it is extra evasion. Extra evasion, accuracy and ignore-defense use the same formula in combat. Higher-level monsters reduce the base by 2 percentage points per level, down to 40%. Power and the stats panel use the same hit function against a same-level reference monster.
- Spell damage, spell normalization and incoming enemy hit formulas are unchanged.
- Companions use the existing collision and A* movement routine. They return from a 28 px camera edge band, finish returning near the hero, seek and damage only targets within the actual rendered camera, and follow a walkable point approximately 50 px from the hero when idle. Narrow spaces may require a closer position.
- Map navigation component decoding uses four-neighbour connectivity, equivalent to eight-neighbour connectivity without corner cutting. The existing navigation cache is retained. Immutable spawn candidates are cached per navigation grid.
- Speculative sprite warm-up uses 3 ms work slices, at most two concurrent image decodes, and skips obsolete map jobs. NPC population is restored one actor per population update instead of a burst.
- No artwork or historic files were removed without a complete reference audit.

Run `node tools/verify-v285.cjs` for level, XP, AI, duel, hit/evasion, power, companion collision/camera/follow, and navigation regressions. Existing mounted, AI and navigation checks remain in CI.
