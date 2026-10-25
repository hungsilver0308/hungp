# Fast map movement investigation — v291

The native monster pursuit field tn() used to synchronously traverse up to 240 grid steps each time its target moved into another 32 px cell. This work grows frequent while the player runs quickly. On a synthetic 448 x 448 open grid, the extracted v290 routine took a median 6.62 ms and p95 13.26 ms per changed target (40 calls). These are isolated routine timings, not whole-game FPS or a device-wide diagnosis.

v291 builds the same field in slices with a 1.5 ms time target, checking time every 256 nodes and an additional 32768-node ceiling. Slices run no more often than every 8 ms, and continue from the simulation hook. Consumers use the immutable last completed field; the initial field can take several ticks. Grid changes invalidate pending work and prevent using another map's field. The published field matches the old eight-neighbour BFS and no-corner-cutting rule exactly, including its 240-step limit. The movement-call microbenchmark after this change measured about 1.17 ms median and 1.57 ms p95; it includes starting new fields and advancing work.

The background Pf() draws the current loaded map image; it does not fetch tiles as the camera moves. Monsters and NPCs do activate around the moving camera. NPC identity and sprite loading can still contribute to first-encounter work; the patch does not claim to eliminate every device's stutter.

The decoded-image sweep in v290 protected NPC/player poses but omitted inactive actions of current-map monsters. v291 treats all already-loaded action textures for current-map slot types and active enemies as useful, including their HQ cache keys. It does not load missing textures to pin them. Images from retired maps/types remain subject to unconditional idle cleanup, even without memory pressure. Monster counts, damage, collision, artwork resolution and spawn rules are unchanged.

Validation: exact BFS array parity on a wall-and-gap grid, immutable fields, map invalidation, current-map image retention and retired-image cleanup, plus all prior regression suites in the deployment workflow. Runtime counters are available from VLI_NAV_SLICES.status().
