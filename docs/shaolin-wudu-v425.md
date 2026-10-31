Thiếu Lâm / Ngũ Độc — v425

- Thiếu Lâm: the routed native graph uses AnimFile4 for several original collision images. Promote those layers to on-contact art for moving missiles (including the original Buddhist symbol of Vô Tướng Trảm); use the native short Shaolin impact when a missile has no authored collision image. Existing per-level graph, start events, speed, release timing and damage remain unchanged.
- Vô Tướng Trảm: the two parallel lanes are 24 px apart in every direction. Both retain their sequential release and per-rank speed/lifetime; each collision stays attached to the monster. This is a visual lane adjustment, not an extra damage hit.
- Hoành Tảo Lục Hợp, Hàng Long Bất Vũ, Hoành Tảo Thiên Quân and Vi Đà Hiến Xử: their main art is centered on the caster. Successful damage now also displays the native contact image on each struck monster. Misses do not create an impact.
- Ngũ Độc curse/buff casting enters the old cast path directly. Replace that path's small legacy grid with an eight-frame lossless grid decoded from the existing original F05A48DE SPR, retaining all pixels, alpha, frame offsets and native anchors. The routed attack cast already uses these native frames and is retained.
- Vô Hình Độc: its 30-frame packed atlas was read as a horizontal strip by the standalone aura function. Route it through the native packed state renderer, preserving scale, opacity and foot position.
- Poison status bar clamps its duration ratio to 1. Maximum width is 44 px, no greater than the minimum monster HP bar width (44 px).
- New art is hosted locally with the game. No third-party image requests are introduced. Collision effects use the existing 240-event budget and cached metadata.

Validation: desktop and mobile browser casts for 11 offensive Shaolin skills at ranks 1, 10, 16, 20 and 25; eight directions of Vô Tướng Trảm; original collision sprite selection; effects complete and expire; eight Wudu cast frame crops; 30 distinct Vô Hình Độc frames; source SHA-256 and poison duration boundary checks. See tools/test-shaolin-wudu-v425-browser.cjs and tools/verify-shaolin-wudu-v425.cjs.
