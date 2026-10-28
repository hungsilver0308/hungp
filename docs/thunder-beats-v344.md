# v344 — Thiên Lôi Chấn Nhạc: three animation-driven damage beats

Skill 1081 now queues exactly three ordinary hits per target and emits one visual sequence per target. The current damage parts, critical chance, stun, skill balance and mana/cooldown are preserved. Each hit uses the full existing per-hit damage; it is not split into thirds.

Checkpoints come from the original atlas metadata at the retained 2x playback rate:
- root 1081 frame 1: golden circle appears;
- child 1109 frame 16: first downward lightning strike;
- child 1109 frame 46: final downward lightning strike.

Times relative to visual release are 0.02778, 1.02778 and 1.86111 seconds. The existing release wrapper adds the actor's wind-up to both damage and graphics. Pending release time now advances in simulation seconds before applying the 2x animation rate, preventing graphics from starting early. A nanosecond tolerance at the stage boundary prevents floating-point drift from delaying stage two by one frame.

The existing hit queue handles targets dying and map transitions. Visual culling or quiet/offline mode does not remove hits. No extra animated sprite instances are introduced.

Validation: verify-thunder-beats-v344.cjs, test-thunder-beats-v344-browser.cjs (desktop and mobile, real queued hits, HP loss and sampled frames), existing v330/v333/v342/v343 effect/combat regressions.
