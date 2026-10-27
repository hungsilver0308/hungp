# v328: PC and mobile image priorities

Apply the v325–v327 bootstrap priorities to PC as well: prepare the player's actual actor sheets, display the matching map preview, then load the original full-resolution map and speculative artwork/audio. Avoid simultaneously fetching the unused legacy on-foot wardrobe. The bootstrap gate stays open for a character/map after readiness; action/equipment changes do not hide AI again. Existing actor/FX readiness barriers, source frames, world/render sizes, damage and cache budgets are preserved.

The image queue now adapts per device: mobile keeps four slots with one reserved for critical images; PC gets six slots with two reserved. Use eight PC slots only with at least eight logical processors, 8 GiB reported device memory and a connection reporting at least 5 Mbps (or no connection API). PC preview preference holds hero requests for no more than 500 ms; mobile retains its 1.5-second bound. Preview errors and unknown maps still fall back to original backgrounds without blocking gameplay.

The pre-change Full HD baseline under 3 Mbps/100 ms latency and 4× CPU slowdown had no background or committed cast after 15 seconds. Validate with `node tools/test-priority-loading-v328-browser.cjs` and `--mobile`; add `--live` for production. Tests check real native startup/Auto damage, adaptive concurrency, original map/AI recovery, map transitions and saved reload. Mounted actor tests verify all ten rider/horse frames and existing strip/page memory bounds.

Build after v327: `node tools/build-priority-loading-v328.cjs`. Shared bootstrap source: `js/priority-loading-v328.extension.js`; independent image queue: `js/image-queue-v328.js`. Existing mobile modules remain as historical build inputs.
