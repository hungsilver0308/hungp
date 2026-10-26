# Advanced skill rendering fix (v312)

The v310 importer created 24 active level-150 skill effects, but the scene draw loop only dispatched the four legacy sprite kinds. New adv310 events fell into the line/circle fallback, had their life decremented separately and never reached drawFx.

The scene now dispatches advanced events to the existing advanced draw/step handlers, excludes them from the legacy fallback and leaves expiry to their simulation-clock owner. No skill damage, artwork, sprite timing, residency limit or level-120 mechanics changed.

Validation: tools/test-advanced-render-v312-browser.cjs casts every level-150 attack across all ten factions, calls the real main draw function, checks actual sprite draws, damage, unmodified lifetime and final cleanup, and verifies learning/save/reload. --baseline uses v311's bundle and fails on skill 1055. All 10 level-120 mechanics and all 1,905 sprite cells also pass the existing browser test.
