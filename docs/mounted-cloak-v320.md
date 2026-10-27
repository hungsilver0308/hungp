# v320: original chest artwork remains visible under capes

Native riding-world33 sheets contain eight complete source directions. The compositor used the older JXL direction multiplier when reading render-order tables, and the v308 workaround repeated the body before the cape. At front diagonals the cape's dark inner surface still covered the original chest pattern. Some action/frame-specific sort lines also put the cape over the chest.

The native compositor now selects the source direction from sheet metadata. Non-rear cape poses place the cape before the existing body layer; rear directions 3–5 keep the cape above weapons and preserve the head. Each body sprite is painted once. The original torso artwork was present and is reused, so no replacement image, synthesized patch or additional texture residency is needed. The shared player/AI renderer handles the change; mount seating and all sprite frames/timers are preserved. Legacy on-foot direction mapping is retained.

Reference inspected on 2026-10-27: https://play.htz.vn/ opens to a login screen, so live in-world comparison was unavailable without an account. Its public NpcRes module (`js/m/12a397be7a.js`, `draw`/`getSort`/`Bt`) confirms selecting render order using the SPR direction/frame and compositing individual body/cape parts. No reference artwork or account data was imported.

Validation:
- `node tools/verify-mounted-cloak-v320.cjs` checks source direction selection, front/rear order, one body, death/walking bypass and seat offsets. Included in deployment checks.
- `node tools/test-mounted-cloak-v320-browser.cjs` covers all 42 male/female cape styles, 68,544 mounted poses across three mounts and all source frames in six actions. Real sprite tests compare 41,470 opaque chest pixels through the actual compositor against the original body across all three cape designs, both sexes, front diagonals and first/middle/last frames. `--baseline` reproduces the old duplicate-body failure; `--live` checks production.
- Existing advanced-skill and ranged combat checks retain their passing behavior.

Build: `node tools/build-mounted-cloak-v320.cjs`.

Integration base: GitHub cc044a9a8cab57aa1beaa02cfaaafbd40d0d089e / v319, with base bundle Git blob 9a5a25f502309cc7b6306ee06a7e196f1515f4b9 verified against the production bytes. Published using the v319 tree plus only the cape patch files, preserving all intervening skill/AI/cleanup changes.
