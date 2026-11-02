# Release v444

Base: f1451dbceccb7cf596796fdbfa5f150f7f0fcdb2 (v443).

Hàng Long Bất Vũ adds the original Kim Cang Phục Ma hit sprite (skill 10, fx/frame-fix-v195/m63_hit.webp) at a confirmed target contact. Its original area/cast artwork and damage receipt stay in place. The additional sprite follows the victim and never queues damage. Basic attacks use the same sprite only after a successful monster hit, including the killing hit; misses, player targets and quiet simulation add no sprite.

Long Chiến Vu Dã already had an independent event damage roll in v443. Preserve its exact packet, timing, parts and budget allocation; mark its existing floating HP-loss number separately from Phi Long's outbound/return contacts. Likewise mark the existing Thời Thặng Lục Long fireball, dragon and auxiliary impact numbers in separate screen lanes. Selected component numbers show actual remaining HP lost on overkill. Core damage/crit/defense/leech/RNG and the entire v443 cast-balance module are unchanged. Skill-book damage statistics for these attacks are unchanged.

Bars, panels, dialogs and button surfaces use black/neutral gray at corresponding lightness levels. Keep semantic HP/MP/EXP colors, equipment/skill accents and layout. The PWA theme color is black as well.

Vô Hình Độc's description was checked against play.htz.vn's current skill 69/203 tables via its own cc1f57c9f5.js and 82628397aa.js readers. The original describes a poison aura and also configures a movement slow; the current game's existing aura implements poison ticks. Display the implemented poison effect, its current per-pulse value, 4-second interval and 130-unit effective range, without adding a slow or changing level requirements or aura damage. This removes the misleading empty-properties message from its information dialog. Source export is recorded in vo-hinh-doc-v444-reference.json.

Verification: 600 targeted casts at both 15 and 60 FPS (25 ranks, eight directions, three skills), plus basic hit/miss/quiet/killing-hit cases; 600 matching v443 baseline casts show zero total-damage delta. Real-size piercing checks cover 1,200 targets. Two complete audits cover 5,750 casts across 115 attacks and 25 ranks, using magic and physical builds. Desktop, phone and landscape checks cover all panel tabs, poison HP text and the actual Vô Hình Độc information dialog. Deterministic checks validate one-roll impacts, proc packet identity, overkill text and unchanged legacy damage sections/CSS layout.

Rebuild using tools/build-release-v444.cjs after editing the renderer or text fragment. The palette is authored in the main CSS and black-ui-v444.css. Test reports and exact artifact hashes are in release-v444.json.
