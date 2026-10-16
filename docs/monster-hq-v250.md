# Monster original-resolution atlases v250

Download public WebP atlases from https://volam.vinarpg.com/ into img/monsters-hq-v250/, hosted with the game. The source manifests list 141 monsters using 114 animation sets and 568 unique atlas files. 553 atlas files (50,455,082 bytes) are available and each has exactly the authored width * frame count and height * direction count. Source SHA-256, dimensions and byte counts are recorded in tools/manifests/monster-hq-v250-assets.json.

The source returns 404 for all 15 atlases of boss001 (Dao Thanh Chan Nhan), boss014 (Hoan Nhan Tuyet Y) and enemy059 (Ha Hoa Dao). Keep their existing renderer/fallback instead of substituting another monster or synthesizing detail. All other source atlases are bundled locally, with no runtime requests to the reference site.

The renderer crops original authored frame cells, rather than the former whole-sheet 60% resize. Preserve native rounded destination size, anchors and their validity checks, frame intervals, direction mapping, attack/hurt/death final-frame hold, loop timing and transparency. Apply high-quality canvas downsampling only to these draws and restore the previous quality afterward. Hero and unrelated animation IDs keep their native renderer.

Demand-load only when the monster draw position is in the padded camera region. At most two HQ images can be loading/decoding at once. Reserve the full known decoded RGBA cost before starting a load, bounded at 64 MiB on devices reporting <=4 GiB RAM and 128 MiB otherwise. LRU entries not used in the current scene or in the last two seconds can be evicted for new admissions. If the budget is busy, decoding is pending or a request fails, use the existing lower-resolution draw until HQ is available. Native retry handling is retained. Synchronize ownership with the existing global image cache so eviction does not leave strong image references behind; its separate 128/256 MiB budget and status raster cache remain enabled.

Validation:
- Decode and render all 553 original atlases: 30,808 frames/directions, no missing draws, invalid dimensions or source rectangles outside their atlas.
- Exhaustive destination/anchor checks preserve native rounded on-screen size and timing.
- Off-camera draw does not start HQ requests; busy admission stays at two pending images.
- Peak HQ reservations: 134,143,072 bytes under 128 MiB; low-memory run 64,000,224 bytes under 64 MiB. Forced eviction releases all reservations.
- Actual scene: 80 monsters over 120 draws with elemental tint cache active; 7,320 HQ sprite draws, ~27 MiB resident atlases. Local headless sample after warm-up: mean render 1.77 ms, p95 4 ms (not an FPS guarantee on other devices).
- Forced network failure uses the legacy sprite, then recovers HQ rendering after retry.

Build: node tools/build-monster-hq-v250.cjs
Browser audit: node tools/check-monster-hq-v250-browser.cjs [--live] [--low-memory]
Scene smoke: node tools/check-monster-hq-scene-v250-browser.cjs [--live]
Failure/retry: node tools/check-monster-hq-fallback-v250-browser.cjs [--live]
