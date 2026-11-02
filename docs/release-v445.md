# Release v445

Base: ee478ad9c7c94b83b0d37bf4379cd88fa92584b8 (v444).

The live v444 regression probe reproduced the level-1 bug: only fireball node 1101 owned a contact and its floating number was 46 units to the side of the victim. Root dragon node 1073 returned without a physics record when low-rank data had no collide event. Ranks 1–10 produced 320 missing-head cases across eight directions and four in-lane real-size targets.

Always register the primary dragon's confirmed contact, even before its higher-rank collide event unlocks. The three decorative head rays retain their existing shared logical head contact; the fireball retains its independent receipt and piercing lane. Low-rank casts now allocate their unchanged total budget between two main contacts instead of one. Higher-rank allocation stays at three contacts (head group, fireball and authored impact child). Restoring just the first ten contact-table values exactly recovers the v444 balance-module hash; all calibration formulas and other skill allocations are unchanged.

Thời Thặng HP numbers now stay at the monster's horizontal centre, with vertical offsets of 0 / -24 / -48 for the head, fireball and child impact. Other skills retain their prior number layout. No attack is added per animation frame or per decorative head.

A separate stylesheet restores orange selected tabs, enabled skill/auto switches, segmented controls, difficulty choices, checkboxes, pet selections and ranking/event tabs. Base black panels, bars and HP/MP/EXP colors retain their exact v444 source hashes. No layout dimensions change.

Tests: 200 casts and 1,200 real-size targets at each of 15 and 60 FPS cover all ranks 1–25, eight directions, near/middle/far/edge contacts and excluded targets. Every low-rank in-lane target receives one head and one fireball hit; both number X coordinates equal the victim's X, their Y coordinates are separated, and full-cast totals match the unchanged budget. In the neutral level-1 fixture, the previous 234.5179819 fireball-only damage is now 117.258991 head + 117.258991 fireball. Two all-skill audits cover 5,750 casts and 225 tier/rank budgets each with no failures. Desktop, phone and landscape UI tests verify orange active controls and unchanged black surfaces. Archived exact-release hash checks are scoped to their own releases; current behavior and normalized v444 balance invariants remain tested.

Build with tools/build-release-v445.cjs; deterministic verification is tools/verify-release-v445.cjs. Exact tested hashes and summaries are in release-v445.json.
