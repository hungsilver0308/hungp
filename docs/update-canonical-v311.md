# v311 — Cloudflare canonical update URL

Production root cause: Cloudflare Pages redirects `/index.html?…` to `/?…`. The old updater rejected every response with `response.redirected`, including this successful same-origin HTTP 200 response. Normal Internet connectivity did not help.

Use the canonical game root for validation and navigation. Permit same-origin redirects, retain final-origin validation and exact manifest/HTML version matching, and distinguish HTTP server errors from network errors. Preserve synchronous save flushing, busy-state cleanup and retry behavior.

`test-update-canonical-v311-browser.cjs` tests a cached older client against unmocked production version.json, HTML and navigation. It verifies canonical requests, retained character progress and a hidden/reset update button. `test-update-state-v311-browser.cjs` covers restoration, network errors, version mismatch and cancelled navigation. Earlier simulated HTML responses masked Cloudflare's redirect; retain both types of coverage.
