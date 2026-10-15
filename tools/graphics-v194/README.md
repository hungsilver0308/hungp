# Native graphics import, v194

The audit scanned 15,122 graphics in the supplied offline folder (15,542 files total). The content comparison is recorded in source-comparison.json. Only matching monster and ten-faction skill assets were eligible for replacement; UI designs and unrelated artwork are outside this change.

161 effect atlases were rebuilt from matching original PC SPR pixels, using the existing animation's frame order, direction grid and visible bounds. The original pixels have approximately 1.6 times the detail density of their H5 counterparts; output atlases use a 2x grid and lossless WebP. The runtime divides display scale by the same factor, preserving world size and anchors. It loads them on demand and retains the existing atlas until the replacement has decoded successfully.

The 594 animation sheets supplied under img/a include 579 byte-identical sheets and 15 sheets with different frame layouts. None supplied superior compatible monster graphics, so existing monster animations were preserved. Of the PC effect candidates, 29 have newer/higher-resolution web layouts, 14 do not improve resolution, two failed complete frame matching, and the shared Long Chien impact is protected.

Long Chien Vu Da's script, native/fit artwork, cast ring and shared m166_hit impact are byte-for-byte protected by summary.json and test-graphics-quality.cjs. Phi Long Tai Thien's primary native atlas was already sourced from the same SPR and remains unchanged; the eligible H5 fallback is upgraded. No combat, projectile route, cooldown, damage or save logic changes.

Rebuild from this directory with the bundled Python runtime and Pillow/NumPy:

    python build-native-hq.py "D:/path/to/offline/source"

The builder reads the checked-in metadata/audit inputs and writes the high-density atlases plus native-hq-manifest.json and native-hq-audit.json. js/graphics-quality.extension.js embeds the reviewed manifest; the production game module includes that extension. Run node tools/test-graphics-quality.cjs from any directory to check file hashes, source rectangles, world bounds, state anchors, fallback and ten-faction coverage. Other game regression tests resolve the active module from index.html.
