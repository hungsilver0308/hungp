# v348 — Maximum monster level penalty reduced to 25 points

The v347 accuracy compensation is retained with the user's revised raw penalty cap:

raw penalty = min(25, max(0, monster level - attacker level) * 0.5)
refund = raw penalty * 0.5 * accuracy / (accuracy + 30 + 9 * monster level)

The cap is reached at a 50-level difference. Accuracy can refund up to half of the raw penalty (up to 12.5 percentage points at the cap). Excess monster evasion remains a separate multiplier. Same-level rules, PvP, damage and the v346 ranged guarantee are unchanged.

Example: level-200 Tangmen, total dexterity 1030, accuracy 4092, against standard-evasion monsters: +10 levels 96.70%; +30 levels 89.96%; +50 levels 83.03%; +100 levels 82.50%; +300 levels 80.93%.

Validation: updated verify-accuracy-v347.cjs checks the 49/50/51 boundary, maximum raw penalty 25, refund bound, monotonic accuracy, extra evasion/ignore and legacy PvP. test-accuracy-v348-browser.cjs checks 36,000 real hits on desktop/mobile across three dexterity allocations and six level gaps.
