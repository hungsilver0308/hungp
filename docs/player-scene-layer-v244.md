# Player scene layer v244

Draw live AI before the existing complete hero branch (shadow, underlays, mounted animation, rider, overlays and nameplate). Remove the former late AI body pass. Keep dead AI, FX stepping, AI cast overlay pass, viewport culling and monster sorting intact. The hero and each AI are rendered once per scene.

Validation: module syntax check and browser scene call-order checks at AI Y positions above, equal to and below the player, with mounted flag on/off; exactly one hero animation update per draw.
