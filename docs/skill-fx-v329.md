# v329: Kunlun and Gaibang FX adjustments

- Thiên Lôi Chấn Nhạc (1081): 1.5× event animation clock, including its precast, primary effect, second-stage 1109 and ending sprites. Child events inherit the clock rate. Source sheets, frame counts and frame durations remain intact; the faster clock presents their complete sequences in less real time.
- Thời Thặng Lục Long (1073): four native dragon-head rays evenly spaced from −45° to +45° around the target direction. Existing auxiliary layers/trails remain present. The native single shared atlas is reused.
- Bổng Huýnh Lược Địa (1074): six parallel staffs at the existing 30-world-unit lane spacing. Existing travel/homing behavior remains in place.
- Long Chiến Vu Dã (357 proc): halve both the target-ground cast effect and rising dragon head by reducing the draw argument from 1.4 to 0.7. Preserve target anchors, flip, travel height, timing, labels, shared native art and the parent's four dragons. The shared 1073 atlas is never resized or mutated.

Counts/spread are local visual rules. Do not mutate the combat FX metadata used by `Wr`/the v319 balance calculation. Native skill coefficients, costs, cooldowns, ranges, target selection and hit scheduling stay unchanged. The 240-active-effect cap, static coalescing, decode sharing, paged sources and PC/mobile resource priorities remain active.

Build: `node tools/build-skill-fx-v329.cjs`. The readable renderer source is `js/advanced-renderer-v329.extension.js`; the Long Chiến script is based on the current deployed v319 HTZ renderer, preserving later fixes instead of reintroducing the older local PC palette implementation.

Validation: `node tools/verify-skill-fx-v329.cjs` checks the actual emitter geometry, inherited clocks, all 21+60 Kunlun frames, cleanup and draw scales. `node tools/test-skill-fx-v329-browser.cjs` runs real single-press casts and damage, then renders contact-sheet previews; use `--live` for production. Existing v319 damage-balance and v315 Long Chiến identity/labels/anchor tests pass with the new renderer.
