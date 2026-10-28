# v347 — Monster level penalty and accuracy compensation

Raw level penalty is min(50, max(0, monster level - attacker level) * 0.5) percentage points. Accuracy refunds a diminishing fraction of that penalty, with a maximum refund of half:

refund = raw penalty * 0.5 * accuracy / (accuracy + 30 + 9 * monster level)

The level-based hit ceiling is 100 - raw penalty + refund. Existing excess-evasion and ignore-defense math is then applied unchanged. Same/lower-level baseline monsters remain 100% hit; extra evasion can still lower the final chance. The 50-point cap applies specifically to the level penalty.

This applies to monster attacks still using accuracy, including Tangmen and physical melee. The v346 guarantee for eligible non-Tangmen ranged skills is preserved. PvP retains the old level penalty and has no accuracy refund. Physical classification, damage, attributes and animation timing are unchanged. Runtime hit calculation returns a number without allocating a details object; the optional VLI_ACCURACY.details API provides a breakdown for diagnostics.

Example: level-200 Tangmen with 995 allocated dexterity, total dexterity 1030 and accuracy 4092, against standard-evasion monsters:
- +10 levels: 96.70% hit
- +30 levels: 89.96% hit
- +100 levels: 65.00% hit

Validation: verify-accuracy-v347.cjs covers penalty boundaries and cap, monotonic accuracy refund and half-penalty limit, same/lower levels, excess evasion, ignore defense and legacy PvP. test-accuracy-v347-browser.cjs tests 30,000 actual hits across desktop/mobile, three dexterity allocations and five level gaps using the real monster/damage pipeline. Existing weather, accuracy exclusions, AI, equipment, tier-150 damage/effects tests remain enabled.
