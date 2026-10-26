# v308 — mounted cloaks, special mount seating and update notification

Mounted cloak outfits get an original body-sprite lining before the cape. Rear-facing poses paint the cape over weapons and preserve the head above it; front poses, outfits without capes and mounted death poses retain native ordering. No new textures are loaded.

Riders on native mount rows 31 (Lam Lân Thần Lộc, scale 0.8) and 32 (Lư Muội Muội, scale 0.75) are lowered using the same ground-relative scaling convention already used by the mount compositor. All rider layers move together; head labels follow the same adjustment.

The existing update notification now has version.json supplied on every deployment, with no-store caching. The button beside Auto settings remains hidden unless the advertised version is newer. It verifies the new index version and synchronously saves before navigating. Network errors retain gameplay and progress.

Validation: visually compared eight-direction real sprite composites for three mounts. Browser coverage includes 768 male/female mounted pose render paths, 120 cloak/seat cases, new-version-only button visibility and save-before-update, plus all three F5 save slots, recovery, XP and buff regressions.

Run `node tools/test-mounted-cloak-seat-v308-browser.cjs` or add `--live`. Build with `node tools/build-mounted-cloak-seat-v308.cjs` from the repository root.
