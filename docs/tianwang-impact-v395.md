# Attached projectile impacts — v395

Thừa Long Quyết (324) and Truy Phong Quyết (325) now emit the exact contact sprite layers used by the tier-10 Thiên Vương missile (63) when their moving projectile collides with a monster. The contact effect uses the existing monster attachment mechanism, so it follows that monster while it plays. It is emitted once per projectile/monster contact, using the collision handler's hit set. Missed or dodged projectiles do not create contact effects. Original projectile travel, ending art, damage and strike counts are unchanged.

The tier-10 sprite is included in both skills' asset preparation. No new artwork is needed.

Validation: the native renderer regression checks exact sprite layers, attachment and movement, one effect per hit, misses/dodges, another-skill control, preloading and no added damage. Sixteen Edge browser configurations cover both skills, rates 1/5, both sexes and foot/mounted actions, including rendered contact pixels and attachment after moving the monster. Existing v393/v394 timing and combat regressions also pass.
