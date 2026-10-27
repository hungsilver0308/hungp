# v325: mobile map/bootstrap resource priorities

On a 1.5 Mbps connection with 150 ms latency and 4× CPU slowdown, v324 downloaded multi-megabyte legacy JX-look wardrobe atlases even though the on-foot renderer uses JDOLL sheets. AI atlas preparation, monster prewarming, two eagerly initialized dragon atlases and map music competed with the player's required animation sheets. The first map JPEG is 3,309,228 bytes; its background remained blank after 30 seconds in the diagnostic run. Auto could not commit a cast while required actor sheets were pending.

Changes are mobile-only:
- Skip legacy on-foot look preloading when valid JDOLL metadata exists; avoid falling through into a second wardrobe loader while JDOLL loads. Keep the native actor readiness barriers and every animation frame.
- Prioritize hero images before assigning their URLs. Prepare the current and attack poses first; defer speculative directions/actions and monster prewarming during bootstrap.
- Defer AI rendering/prewarming/simulation until the hero is ready. Readiness stays open for that character/map so equipment, direction or action changes cannot hide AI again. Existing mounted frame and memory-budget checks still apply.
- Provide a small, matching preview for each of the 38 static background maps. At most two previews are retained. Start the original full-resolution background after the hero's essential sheets load, and automatically draw it when decoded. Preview failures never block Auto or the original background. Unknown/dynamic maps load their originals directly. No original images, render scale or combat values change.
- Defer music until hero and original map are ready; defer the two bootstrap dragon atlases until hero readiness. Stale background/audio requests do not start for a different active map.

Build: run `tools/build-map-previews-v325.cjs` with bundled Sharp only when regenerating previews, then `node tools/build-mobile-loading-v325.cjs` after v324. Preview source dimensions, byte sizes and checksums are recorded in `docs/map-previews-v325.json`.

Validation: `node tools/verify-mobile-loading-v325.cjs`, `node tools/test-mobile-loading-v325-browser.cjs` (`--live` for production), existing actor/joystick/manual-cast/map-level checks and the mobile actor browser test. The cold mobile test uses real native faction startup and real Auto, a fresh context, throttled image downloads/CPU, actual monster damage, eventual full-resolution background/AI recovery and saved-game reload. It does not force the actor readiness API to succeed.

v326 follow-up: on the production host, setting equal high priority on both the preview and all hero sheets could still delay the preview. Start the matching preview before assigning hero sheet URLs. Hold only those hero requests until preview completion/failure, with an independent 1.5-second maximum; release this queue without depending on hero readiness. The browser test now fetches previews directly from production even in local-bundle mode, so all image requests share Chrome's real throttled network scheduler. Build this follow-up with `node tools/build-mobile-loading-v326.cjs`.
