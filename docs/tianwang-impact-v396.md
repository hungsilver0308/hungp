# Original attached projectile impacts — v396

Remove the extra tier-10 contact burst introduced by v395 for Thừa Long Quyết (324) and Truy Phong Quyết (325). Both skills keep their original ending layers (`van/vanb` from missiles 140/141). Their original burst now inherits the collided monster's attachment through the existing ending renderer. It retains its original position offset of y − 14 and follows the monster while playing.

No additional burst is emitted and no tier-10 asset is explicitly injected into these skill graphs. Original sprite layers, frames, projectile movement, damage and contact timing are preserved.

The existing impact regression now checks exact original ending layers, one ending per colliding projectile, attachment and offsets after movement, misses/dodges, other-skill control, and no extra damage. The v396 Edge browser test covers 16 configurations with actual rendered pixels, both sexes, foot/mounted actions and rates 1/5. The additional v395 marker is absent from the shipped bundle.
