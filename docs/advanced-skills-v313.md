# Advanced skill artwork v313

Selected play.htz.vn after comparing downloadable native SPR resources with jxweb.online. Both yielded 66 FX files for these graphs. Among 65 shared resource IDs, 38 have equal maximum native frame dimensions and 27 have larger frame dimensions in play.htz.vn; inspected examples preserve finer visible detail. This is a native-art comparison, not a claim of uniformly HD assets. See tools/skills-v310/source-comparison-v313.json.

66 decoded SPR atlases are stored as lossless WebP under fx/htz-v313/, approximately 12.4 MB in total. They cover 75 sprite references and 1,850 frame/direction cells. All game image URLs are relative and served by hungp.pages.dev; origin URLs and raw SPR checksums remain in the offline resource manifest for provenance only.

Visual configuration is taken from the source's public Skills.txt and Missles.txt: child/start/fly/collision/vanish graph, missile forms/counts, movement kind, speed/lifetime, frame timers, directions, anchors and screen blending. Native SPR frames are packed without resizing. The 24 learned tier-150 attacks and ten tier-120 passives retain saved IDs, stats and progression. Native tier-120 precast sprites are used where present.

The unavailable Thiên Nhẫn precast path mag_tr_09_偷天换日.spr is also missing from jxweb.online's public packages. As requested, Giang Hải Nộ Lan retains the existing local shared Thiên Nhẫn casting sprite B.c[5]; no unrelated/new third-party image is substituted. This is an explicit fallback, not a fully available source file.

Advanced sprite drawing removes the inherited 1.4x enlargement (scale factor 5/7) and honors authored scales. The shared renderer applies this to launch, flying, secondary and impact images, preserving crops/anchors, full playback and collision paths. Tier-90 drawing is unchanged.

Validation: all 24 attacks across ten factions emit effects, resolve damage, clean up and persist through reload; all ten passives work; all 1,850 sprite cells draw with valid crops and scale/anchors; shared image memory remains within its configured budget. Build patches the current module selected by index.html rather than an old base bundle.
