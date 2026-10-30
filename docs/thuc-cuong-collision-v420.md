# Thục Cương Sơn: collision geometry v420

The old map contained hollow obstacle outlines and disconnected forest regions. The v419 corridor repair joined regions but could open rock/cliff interiors. This release replaces only map 92's 8px collision cells using the actual scene objects, not additional corridor carving.

The 216 scene instances in `img/occlusion-v278/92.json` were matched to their atlas masks. The checked-in geometry contains 23 solid rock silhouettes and 104 tree roots. Tree canopies, grass and gaps between trunks remain passable. Four exposed central/western cliff faces were traced against the 3584px background. Alpha masks are rasterized offline; no image processing or extra geometry calculation runs during gameplay. Other maps, backgrounds and monster counts are unchanged.

`tools/build-thuc-cuong-v420.cjs` deterministically rebuilds the grid from `tools/maps-v420/geometry.json`. Tree root coordinates use scene tuple index 7 (ground Y), not the rendering plane fields. Rocks use opaque silhouettes, with a small grid safety margin. Cliff polygons are conservative around exposed faces; they are manually traced rather than authoritative height data.

Map 92 movement also checks the swept segment before accepting the full move or an axis slide. This prevents fast movement crossing a thin obstacle with an otherwise valid destination. The legacy recovery path still allows an actor starting in a newly blocked cell to leave it. Other maps retain their existing movement behavior. `movement-patch.json` records the exact source replacement.

Validation: 179,985 cells in the main walkable component; all 20,711 blocked geometry/border cells remain blocked after decoding; 23 rocks, 104 roots, 4 cliff masks; 114 high-speed obstacle crossing attempts rejected; 8 forest/road waypoints connected; 3,000 valid spawn positions across 30 seeds, always 100 per map. Real browser tests on desktop and mobile each traverse four forest routes (1,121 movement steps), check roots and high-speed crossings, and create the actual 100-slot field in all four quadrants, without page errors.
