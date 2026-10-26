# Long Chiến Vu Dã labels and layering v317

Defer the proc name until its first actual dragon-head sprite draw, sharing one label group across targets of a cast and providing the native name if the first successful chance roll receives no label. This prevents the text expiring during projectile travel. If damage numbers fill the existing bounded text list, replace one number with the skill name without increasing the text budget.

Queue the head at its normal world FX draw point, then flush it after all ordinary FX and existing AI overlays, before floating text/HUD. The ground cast keeps its original background layer; stepping/lifetimes are unchanged, and the queue is cleared after each frame.

Validation: actual stage-two and full arena draw loop on desktop and mobile; name emitted once on the same frame as the first visible head, head drawn after a later-appended ordinary FX, four parent dragons preserved and all proc events cleaned. The previous release fails the draw-order check. Unit regressions cover multi-target label deduplication, delayed start, cold image wait, full text budget, native image identity and fallback behavior.
