# Long Chiến Vu Dã v315

Reuse the native HTZ cast and directional dragon sprites used by Thời Thặng Lục Long (1073), via the existing advanced skill renderer and bounded resident image pool. Draw the cast at the monster ground point and retain the rising, mirrored head motion. Remove the old separate recolored image cache and Phi Long collision overlay. No new asset files or runtime remote source dependencies are introduced.

The stage-two trigger, chance, damage and Phi Long Tại Thiên parent projectile stream are unchanged. Load the two images on parent cast/proc; if cold, wait up to two seconds before aging the visual, then play its full duration. Unrelated effects pass through the original renderer and update functions.

Validation: deterministic regression for sprite identity, four parent dragons, position, mirroring, cold-image wait, cleanup and fallback behavior; real browser checks at desktop and 390px mobile widths, loading both existing production images, preserving all nine parent FX events, creating two proc events, drawing and completing both.
