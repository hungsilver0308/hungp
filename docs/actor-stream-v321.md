# v321: actor animation streaming

Mounted poses used to stop readiness checks at the first missing layer. This serialized first-use loading across rider/mount parts and repeatedly held a cached composite while the character moved. A direction strip could also start drawing after one frame had arrived, then stall on a later frame. The old hero warm-up drew speculative actions in four directions; AI outside the padded render camera had no visual configuration to prefetch. Native mounted movement duration still used the older 85 ms clock instead of the source 18 fps clock.

Changes:
- Queue every layer of a pose together and wait for complete directional animations. Native death retains its existing per-frame readiness clock.
- Give demand loads priority over prefetch, retain two atlas loads and the existing 1/2 ms copy slices, protect currently rendered strips briefly and reserve memory for current poses. Desktop/mobile strip limits stay 64/24 MiB, atlas page limits 8/6. Eviction also releases stale fallback references.
- Warm the player's current direction first, then upcoming run/attack states. Prepare up to six desktop or three mobile AI in a 544-unit camera margin, before the 160-unit render margin. Do not warm distant AI or all directions/actions. Map transitions refresh this selection; foot animation readiness loads and decodes every required part again if evicted.
- AI movement waits for its run pose; hero/AI attacks wait for their own attack pose before mana, cooldown and hit release. Background/offline simulation bypasses visual gating. Native mounted movement duration uses 18 fps and interval metadata; legacy timing stays unchanged.
- Keep the v320 cape compositor and v319 skill damage/artwork.

Validation:
`node tools/verify-actor-stream-v321.cjs` checks full-strip readiness, priority ordering, network concurrency, mobile LRU budget, 18 fps movement, movement/attack gating, the camera lead-in ring and map refresh.
`node tools/test-actor-stream-v321-browser.cjs` (also `--mobile` and `--live`) adds 200 ms delay per mounted atlas in local tests, verifies ten pose layers requested on the first draw, all ten rider and horse run frames through the real player/AI renderer, no post-readiness stalls or repeat downloads, and cold on-foot stand/run/attack decode and frame advancement.
The v320 browser test is updated to isolate body/cape readiness under the complete-pose barrier and checks all 42 cape styles/68,544 poses plus original chest pixels. Existing v319 combat checks pass.

Build: `node tools/build-actor-stream-v321.cjs`. The riding data line, source sprite pixels and frame counts are unchanged; `js/riding-runtime-v321.extension.js` contains the readable cache/queue implementation, separate from the large data line.
