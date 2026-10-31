# Outdoor navigation audit v422

Scope: 29 outdoor scenes, including Biện Kinh. Mạc Cao Quật (340) is included because its actual deployed scene is open desert, despite its name. The 16 indoor/unused legacy grids are preserved byte-for-byte by JSON-record SHA-256 checks. Indoor maps retain their previous decoder and movement behavior.

The audit inspected all 10,659 scene instances, their alpha silhouettes, and the background of every outdoor map. Tree/vegetation classification was assisted by alpha profiles, then the proposed solid silhouettes and all map overlays were visually reviewed. Root positions are derived from the lowest opaque stem pixels, not the scene's depth-sorting coordinate: the two can differ significantly for conifers and broad-canopy trees. Only the bottom 8px of the opaque stem, with a 3px raster margin, enters the root collision mask. Trunks, canopies, grass and sprite shadows do not create additional blockers. Clipped canopy pieces without a root are excluded.

Rock and fallen-timber masks follow opaque silhouettes, with a 3px grid margin. Small native baked-in detail is retained only for isolated components <=512 cells, under 384px in each direction, outside all scene-object bounds. Snow-rock clusters absent from the atlas have individual traced ellipses. Lake interiors and their narrow stone shores are blocked; river water follows the background color mask while the wooden bridge remains clear. Large exposed cliff faces have individually reviewed polygons or variable-width traces. Existing town architecture and the Hoành Sơn compound collision are preserved, with known tree-foot regions refined. Missing-image patches are distinguished by flat background color rather than treating dark foliage as solid.

These are image-aligned approximations on the existing 8px grid. Traced cliffs, snow rocks and shore margins are not authoritative 3D height data. Geometry is precomputed offline and checked into `tools/maps-v422/geometry.json`; source background, object JSON and atlas hashes bind each record to the artwork that was inspected. `build-outdoor-v422.cjs` rebuilds only the outdoor RLE records and does not run in the game.

The outdoor decoder retains substantial valid floor components (>=64 cells), rather than deleting every region except the largest. This is necessary to avoid locking an entire forest/valley because it is separated by real terrain. Component IDs remain distinct; existing auto-target and A* checks reject unreachable targets before searching. Tiny enclosed pockets are excluded. Monster placement rules remain 400px buckets, two positions per bucket, maximum 100, with the existing spatial spread and streaming behavior. No population or combat changes are introduced.

Swept movement and safe path-turn advancement now apply to all audited outdoor maps, preventing fast actors from jumping a thin root and preventing a route follower from cutting a blocked corner. Search budgets, actor image loading and rendered art remain unchanged. No image rasterization, asset downloads or geometry construction are added to gameplay.

Validation: 3,227 root probes; 7,637 passable trunk/canopy probes; 2,592 solid-instance probes; over 900,000 blocked-cell checks; 2,084 rejected high-speed root crossings; 87 A* detours with 1,305 checked segments; 29,000 valid spawn points across ten seeds per map, always 100; 81 cross-ridge route pairs on Điểm Thương Sơn; wooden-bridge and four desert-stair checks. Desktop and mobile browser tests each cover all 29 maps, 87 actual detours (2,579 movement steps), 232 trunk crossings and 2,800 actual field slots in the 28 combat maps. Biện Kinh remains a town. All page-error checks passed.

The v420/v421 single-map geometry tests are superseded in CI by the broader v422 suite, because root locations and component retention intentionally changed. The general all-map audit now validates nonnegative component IDs outdoors while retaining its original component-zero assertion indoors.

Rebuild: `node tools/build-outdoor-v422.cjs`.
Verify: `node tools/verify-outdoor-v422.cjs`.
Browser QA from the repository root: `node tools/test-outdoor-v422-browser.cjs` (or `--live`).

The v423 follow-up includes both Biện Kinh atlas pages. The verifier requires the audited atlas-page count to match the scene metadata and verifies every page hash. The runtime and data schema keep their v422 identifiers.

The v424 follow-up explicitly blocks the Biện Kinh river, including pale water-texture holes, while retaining native architectural collision. River-center probes are required alongside bridge and stair probes.
