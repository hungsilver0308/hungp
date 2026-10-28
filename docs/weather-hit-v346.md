# v346 — Alternating clear weather and ranged physical monster accuracy

Every map now alternates a random weather interval with a mandatory clear interval. A clear result remains in the random pool and is still followed by a full mandatory clear interval. Each interval keeps the existing 40–100 second duration. Indoor, snow-only and ordinary outdoor selection pools and per-map schedules remain unchanged. Forced/test weather retains its existing restrictions and behavior.

At monster damage resolution, a ranged physical skill owned by a faction other than Tangmen bypasses the attack-rating/evasion roll. Physical classification, damage coefficients, criticals, animation choice and other stats remain intact. Melee skills, all Tangmen skills, ordinary basic attacks, unknown/unowned skills and PvP retain the existing accuracy rule. Classification uses the actual skill's faction and melee flag rather than the player's current weapon or target distance. Faction lookup is cached.

Validation:
- verify-weather-v302.cjs: existing map classifications and random probabilities, updated clear interval transition.
- verify-weather-hit-v346.cjs: 1,520 intervals across 152 maps; random clear, no early transition, independent schedules; actual damage resolver with near-impossible accuracy and full faction/melee/Tangmen/PvP exclusions; no damage or physical-stat mutation.
- test-weather-hit-v346-browser.cjs: PC/mobile real data audit of 92 physical skills (35 eligible ranged skills, 57 preserved); actual hit resolution with forced zero accuracy; rain → clear → dark → clear → random clear → clear → rain.
- Existing AI, hit-rate, tier-150 terminal FX and three-beat lightning regressions pass.
