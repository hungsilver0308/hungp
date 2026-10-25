# AI resources and shared mounted death v276

## Combat ownership

The previous offense snapshot discarded caster identity. Queued AI hits therefore healed the player's j.life/j.mana through the global resource helpers, sometimes clamping them to the temporary AI maximum during a cast. Offense snapshots now retain their AI owner through scheduling, special projectiles and secondary hits. Life/mana steal restores the living source AI only, capped to its own maxima. Player hits retain player recovery. Explicit source attribution also covers the AI fallback hit path; hits from dead AI cannot revive it or heal the player.

AI incoming damage previously called the player's mana-shield helper. It now spends only the AI's own mana and applies the remaining damage to AI HP.

## Mounted death

Player and AI share one native mounted-death renderer and simulation clock. Death freezes position, facing, equipment configuration and source mount. The native rider/mount metadata determines one full duration. Duplicate renders at the same simulation time cannot advance it twice, and the final frame is held rather than looping. Frame readiness is strict: unrelated cached run/attack frames cannot be substituted into death. If a requested part is not ready, keep the last complete composite and pause visual progression until it is available. AI corpses stop movement/attack and remain for the same three-second period as the player.

The obsolete horse-death-v23-2.js include is removed: its asynchronous table merge could overwrite the native riding death rows and sheet metadata after startup. Existing native artwork checksums are unchanged. tools/import-riding-v276.cjs obtains the SHA-pinned original runtime and applies the strict ready-frame function before serving js/riding-v276.js locally.

## Regression checks

node tools/verify-ai-v276.cjs covers actual queued resolution after caster context has been restored, explicit fallback sources, AI resource isolation, caps, dead casters, player leech, AI mana shield, death movement lock/lifetime, separate player/AI visual clocks, fixed facing/position, loading pause, duplicate render prevention, native duration/final hold and legacy-hook exclusion. Existing complete mounted resource/attack-release checks still pass. Browser preview verified mounted male/female corpse poses without console errors.

Final entry point: assets/game.hungp-v277.js. AI on-foot corpses also prioritize the same equipment-aware paper-doll death renderer as the player; mounted corpses use the shared owner-aware native renderer. Regression fixtures exercise both dispatch paths.
