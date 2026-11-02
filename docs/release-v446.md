# Release v446

Base: 6cff5b33c588e309a6923b103436201b637dba82 (v445).

Use Thien Ha Vo Cau's existing monster-centred HP-text anchor for Thoi Thang Luc Long, Phi Long Tai Thien and Long Chien Vu Da. Main numbers receive no displacement. Auxiliary numbers start only 8 units vertically away; if they would fully conceal another live number, choose another nearby slot (maximum 16 units from the native anchor). All remain on the monster's X coordinate. Slight overlap is allowed, matching the requested native presentation instead of wide display lanes.

The Thoi Thang fire-ring child (node 1072, unlocked at rank 11) already owns the third independent damage receipt. Name its floating number fire-ring explicitly, below the native anchor, keeping its existing timing and damage. Do not add a fourth roll. Lower ranks keep two contacts, upper ranks keep three; the entire cast-balance module is byte-identical to v445. Restoring just the new ring component name also recovers the exact v445 renderer hash, proving no physics or damage change.

Restore the exact base stylesheet from v399, commit e91ccbf36fc1f839ffee0c9e11fe5d5cfdefd6eb. The reference copy is stored under tools/ui-v399-reference. Remove the v444 black palette and v445 orange-state overrides from the entry point. Only panel-black-v446.css is applied, containing background declarations for main bars/panels/dialogs. Original button fills, selected colours, borders, text colours, fonts, dimensions and semantic HP/MP/EXP colours are preserved. Later game functionality remains available.

Validation: 600 Thien Ha / Phi Long / Thoi Thang casts at each of 15 and 60 FPS compare main-number positions with the native reference and bound auxiliary placement. Another 200 casts / 1,200 real-size targets at each FPS verify the low-rank pair and exactly three upper-rank HP hits, including one fire-ring number. Two 115-skill / 25-rank audits cover 5,750 casts with unchanged total budgets. UI tests compare reference and black-background variants on desktop, phone and landscape, checking original control colours and layout. VM tests also apply the actual 32-unit/second text drift and reject total concealment without creating extra damage calls.

Build with tools/build-release-v446.cjs. Deterministic checks: tools/verify-release-v446.cjs. Reports and exact product hashes: release-v446.json.
