# Fullscreen/travel performance update

Baseline: `game.hungp-v205.js`; updated runtime: `game.hungp-v207.js`.

- Camera visibility now uses actor/effect positions without the old 120–512 unit margins. Static explosions outside the camera are discarded; flying and returning projectiles retain their trajectories and combat ownership.
- Normal-map enemies outside the camera skip pathfinding and attacks. Active poison, bleeding, regeneration and status expiry still tick. Competitive/special modes retain their normal enemy simulation.
- NPC AI outside the camera sleeps and does not load its layered JX appearance until needed. Waking initializes the appearance before calculating movement-cycle duration. Visible NPC skill atlases are decoded before the first cast (with the original 1.5-second fallback for unavailable images).
- Offscreen loot is not drawn or image-loaded; it remains available to gameplay. Corpses still expire even when not drawn.
- Old decoded image entries are evicted with a 128/256 MiB target and 512-entry target. The current map and recently used images are protected, so active working sets can exceed the target. Image URLs/data files and player saves are not deleted.
- Status-filter raster cache is capped at 32 MiB and admission history at 2,048 keys. It reuses unscaled physical-pixel rasters. Only the drawing position can snap by at most half a physical pixel; simulation/collision coordinates, atlas resolution and animation frames are unchanged. Startup pixel comparisons gate the feature; errors fall back to native rendering.
- Autosave skips repeated parsing/checksumming only when the existing raw save exactly matches the last successfully written value. Unknown/corrupted values still use the original validation and backup rules. Save format is unchanged.

Validation scripts cover camera edges, sleep/wake, ongoing poison, retained return paths, 2,400 travel steps without accumulating offscreen static FX, loot/corpse behavior, forced cache eviction with the current map pinned, saved-data recovery, real status-filter pixel parity at DPR 2, 960 collision comparisons, 91 attacks and 168,944 skill frames plus 788 attached-effect frames.

`viewport-performance-v227.json` records a headless Edge test at 1920×1080 CSS pixels, DPR 2, with 80 moving monsters, 20 NPCs and up to 370 effects. It includes requestAnimationFrame intervals as well as JavaScript timing; command-submission CPU time alone does not measure GPU stalls. This controlled test is not a device-independent FPS guarantee.
