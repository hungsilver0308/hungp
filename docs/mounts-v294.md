# Two playable mounts — v294

Lam Lân Thần Lộc (lltl, kind 33, native row 31) and Lư Muội Muội (lmm, kind 34, native row 32) are now claimable in Thần Mã Các. Their complete native animation resources were already part of riding-v276.js and the 178 atlas pages. No additional full sprite atlases or eager animation downloads were introduced. The two 128px transparent item icons were composed from the verified original standing frames on atlas page 65.

Lam Lân Thần Lộc: level 100, tier 4, first claim 500 Phúc Duyên plus 500,000 base silver (existing economy multiplier applies). Its unique effects are +8% all resistances, +12% max life, +10% max mana.

Lư Muội Muội: level 80, tier 3, first claim 320 Phúc Duyên plus 250,000 base silver. Unique effects: +8% max life, +5% all resistances, +20 luck.

Both use existing ownership checks, protected equipment, collection registration, reclaiming without additional Phúc Duyên, horse training and save serialization. Added catalog positions 330–349 are unique and preserve all previous entries. The collection now lists 18 mounts, while the existing 16-mount luck bonus remains at 16 to preserve earned bonuses and match the displayed rule. Exact native appearance is selected for both male and female riders; name and kind fallback mappings were updated as well.

Validation: claim level/currency/duplicate/reclaim behavior, serialized item recognition, rendered catalog entries, existing collection threshold, exact native row selection for both sexes, every mounted action and all eight directions, plus the full prior regression workflow. Icons were visually inspected.
