# Elemental sprite recoloring v248

Reference: https://volam.vinarpg.com/ (public game.maLKQlPD.js status filter cy). Replace current brightness/drop-shadow filters with the same sepia/saturation/hue filters used by the reference: cold 155deg at 2.2 saturation; fire -35deg at 2.4; poison 65deg at 2.2. Preserve status detection and cold > fire > poison precedence. Existing hero/enemy drawStatusTint paths use these filters; AI body rendering also respects the enemy status color setting, leaving shadows and labels outside the filter.

Update the bounded 32 MiB raster cache to recognize the new filters and validate all three colors in its startup parity check. Browser pixel tests compare native filter rendering with repeated cached rendering, including transparent sprite holes, and confirm no halo, filter restoration, cold aliases, poisonT, expiry and mixed-state precedence. Cache stays enabled with hits for every element.
