# v289 field persistence and bounded NPC diversity

Normal fields no longer accumulate the wave timeout counter. The timeout handler can terminate timed activities but cannot rebuild a field wave or retreat a normal field stage. Monsters still use the existing camera-area park/unpark rules, death/respawn rules and kill-based wave/stage progression. Player revival still rebuilds ordinary monsters and keeps living bosses/gold bosses.

NPC birth and pooled-object reuse both create a fresh identity: faction, name, avatar equipment, mounted choice, skill build and combat state. Reuse retains the allocation only, clearing old object properties and mounted pose/death caches. Factions are chosen randomly among the least represented living factions; a short recent-faction list reduces repetition.

Names are generated lazily from surname/middle/given-name parts. Each map retains at most 25 male and 25 female names (50 total), then cycles through names that are not currently in use. The map-name cache is bounded at 160 maps.

Appearance selection uses cached catalogs with at most eight distinct rows per equipment slot/faction/sex, mixing faction-set and standard appearances that support the relevant sex and weapon types. Horse catalogs contain at most six types per sex. Each birth only picks cached entries; it does not copy the player's outfit or scan the complete gear database again.

Existing AI desired-count formulas, population tolerance, one-actor-per-update refill, gender restrictions, level cap, rendering scale, collision and camera rules remain unchanged.

Validation: `node tools/verify-v289.cjs`, plus all prior deployment checks. Tests cover persistent idle field enemies, timed-activity handlers, unchanged kill progression, bounded names/appearance caches, faction diversity, and fresh pooled identities.
