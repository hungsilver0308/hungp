# v309 — clear update-button state after navigation

Replace the old updater with explicit busy/navigation/page lifecycle cleanup. The previous success path did not clear disabled/text/aria-busy state if navigation was cancelled or the document survived/restored. The new updater resets the button on completion, error, pagehide and every pageshow, including browser-restored attributes.

Update navigation now uses the verified index URL with a unique cache-busting timestamp. Both temporary URL parameters are removed after loading. A surviving old document resumes after a cancelled/blocked navigation, allowing retry. The button remains hidden unless version.json advertises a newer version. Character saves are flushed before leaving.

Validation: `node tools/test-update-state-v309-browser.cjs` (supports `--live`). Starts with a normally loaded saved character; serves a synthetic newer release; verifies actual navigation, hidden/reset button and retained progress. Also covers both kinds of pageshow, failed network, mismatched deployment and cancellation of a real navigation through beforeunload.

Build: `node tools/build-update-state-v309.cjs` from the repository root.
