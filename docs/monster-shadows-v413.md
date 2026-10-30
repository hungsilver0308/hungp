# Fixed animal shadows — v413

Each animal appearance now has one fixed ellipse, centred at actor.x and translated with the actor. Its width covers the standing/running torso envelope across all directions. Quadrupeds place the centre below their standing feet. Flyers retain explicit clearance below the body and wings. Direction, animation time, action and HQ image readiness no longer change the footprint. Dimensions are derived once at initialization from existing measured profiles.

Companions and survival animals use the same renderer. Existing sprite size rules and class multipliers are unchanged. Original embedded-shadow clipping remains independent of ellipse geometry to avoid duplicate shadows in Sai and white-pig artwork.

Existing v412 builder and test filenames remain the integration entry points. Deterministic and browser checks now require fixed geometry across all tested poses and directions, companion parity, flying clearance, masking and preservation of monster size rules.
