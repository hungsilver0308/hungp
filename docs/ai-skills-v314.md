# AI attack diversity v314

AI previously selected the highest unlocked attack and filtered alternatives to within 20 requirement levels. Tier 150 therefore excluded all legacy attacks (whose highest unlock requirement is 80).

AI now chooses an unlocked attack tier uniformly, then a skill within that tier, once per spawn. The chosen attack receives the build's main skill allocation and is retained throughout that AI's lifetime. Pool reuse already creates a fresh identity and now also chooses a fresh skill. Passive/buff skills are excluded; level requirements and existing DPS scaling are preserved. Population and spawn throttling remain unchanged; no per-frame rerolls or bulk image preloading are added.

Validation: seeded 20,000-selection regression checks tier fairness despite 24 tier-150 alternatives, level gates, empty-attack fallback, allocation, DPS normalization and player-state restoration. Browser checks exercise actual faction data/builds/attack calculation 1,000 times for each of 10 factions, including low-level gates and restoration of the player's save state.
