# Complete native skill visuals and hits — v298

Final user preference: 50% of original range is the initiation/approach distance only. Once launched, the full native primary and secondary animations run to completion without clipping or endpoint/lifetime shortening. Native hits beyond the initiation distance deal normal damage; no cast-origin distance rejection remains in Tc, Ec or queued-hit resolution.

The previous range-envelope module was removed. The remaining lightweight visual adapter restores original radius/ray width for native FX emission without changing the half-range attack descriptor or damage values. Secondary hit selection uses full native ray/splash geometry so targets along complete secondary visuals remain eligible beyond initiation range. Native projectile/contact rules and attack-release timing remain responsible for applying hits.

Auto retains the old near/medium/far search and priority rules, independent of camera-based manual selection. Auto approaches to the currently selected skill's half-range initiation distance without overshoot, preserving rotation until casting. Manual skill commands still select the nearest target in the exact camera and approach before casting.

Tests verify half-range descriptors with unchanged damage totals/DPS, complete visual radius, unchanged projectile endpoint/lifetime, hits outside initiation range, secondary-ray eligibility beyond initiation distance, no residual damage-envelope guard, Auto scan/approach/rotation, and manual approach/cancellation. All prior regression suites remain enabled.
