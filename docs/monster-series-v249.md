# Monster elemental icons v249

Use the five 18x18 PNG icons from https://volam.vinarpg.com/ui/monster-series/series0.png through series4.png (Kim, Moc, Thuy, Hoa, Tho). Draw at 14x14 with a 5px gap to the left of each enemy name, centering the combined icon/name group as in the reference renderer. Remove bracketed elemental words from enemyName; preserve level and optional status text.

Add iconSeries metadata to the shared label queue without changing callers that omit it. Update both main-scene and server-combat enemy label calls. Keep the existing text measurement cache, name colors, HP bars and player/AI labels. No per-enemy image allocation: icons use the shared image cache.

Browser validation covers 30 combinations of three monster classes, five elements and level visibility, checking image draw paths and 14px dimensions, retained status text, removed elemental words and unchanged player labels.
