# Thiên Vương attack timing — v393

The v392 deferred cast queue ran separately from the existing release wrapper. Legacy skills could acquire two wind-ups, while advanced piercing skills bypassed the wrapper. Their successful casts also did not update the actor clock, so a fast attack could reset before its striking pose.

Thiên Vương now uses the existing simulation clock and the integer attack frame at 60% of the current animation. The delay accounts for the actual foot/mounted body frame count and the actor's playback speed. Legacy and advanced piercing effects receive that delay exactly once, including AI casts. Projectile travel and the original internal volley intervals remain part of their contact timing. The separate deferred cast queue was removed.

A successful Thiên Vương cast updates the pose clock through the cast serial, including advanced casts that skip legacy damage scheduling. After-images snapshot the current skill's playback speed before the hero wrapper returns.

Validation: `verify-tianwang-sync-v393.cjs` exercises the real clock/release/renderer at 15/30/60/120 render FPS, foot/mounted/AI release, all three advanced native graphs, and the fallback path. The Edge browser test covers 128 configurations of 16 attack skills: two attack rates, two sexes and foot/mounted branches. It checks effects and damage cannot precede release; skill 40 retains its dedicated dash handler. Existing timing, manual cast, actor streaming and loading regressions also pass. Browser fixtures bypass asset readiness to isolate timing, so these are runtime timing checks rather than a pixel comparison to the original client.
