# Panel and weather update (2026-10-25)

The feature bar only marks a tab active while its panel is visible. Compact mode, same-tab toggles, mobile landscape close/shade actions, programmatic tab selection and reopening use the shared visibility function. aria-pressed matches the visual state.

## Reference

Rain/snow/night are ported directly from [jxhungp.pages.dev world88 renderer](https://jxhungp.pages.dev/assets/game.hungp-v231-world88.js?v=20261025-world88). Downloaded SHA-256: aff6f9d955ab17f1a7100f95d492c006187e503e40e65db3d68a6f9578626f95.

The precipitation artwork, motion, wind, alpha, cached night veil, lightning timing and mobile detection preserve the source renderer. Rain/snow/night are procedural canvas graphics. Cloud images, cloud masks and cloud rendering are excluded at the user's request.

js/weather-maps-v271.js contains the indoor/rain/snow fields of 152 climate profiles from [the reference scene data](https://jxhungp.pages.dev/js/scene-world74-data.js?v=20261025-world88). Existing scene IDs select the corresponding climate. No map geometry is changed.

## Behavior

Each outdoor map starts with 10–30 seconds of clear weather. Events last 40–100 seconds with four-second fades and a 30–90-second clear gap. Each map retains its schedule within the session. Snow-only/mixed climate rules and indoor exclusions match the source. Special instances use their existing presentation.

PC has three precipitation layers. Mobile has two with fewer particles and a lower update rate. Battery saver suppresses precipitation/lightning. Weather is drawn after scene labels and before the joystick/HUD.

Dark mode uses the original blue-black cached veil with a soft light circle around the hero. Storm mode combines rain with 55% of the night veil and white-blue flashes during 0–120 ms and 260–330 ms of each 9000 ms cycle. Dark alone has no lightning. The reference has no separate thunder soundtrack.

Visual checks: ?weather=rain, snow, dark, storm or clear. Climate constraints still apply. window.__jxWeatherForce(null) restores automatic weather and resets transient scheduling. Character saves and combat simulation are unaffected.

## Validation and deployment

Run node tools/verify-presentation-v271.cjs from the repository root. It checks desktop/compact/mobile panel states, reopening/rotation, weather scheduling, map persistence, climate/indoor rules, cached night rendering, mobile/saver behavior, both lightning pulses and exclusion of cloud rendering.

Browser checks exercised all five feature buttons and the rain/snow/night modes. Entry point: assets/game.hungp-v271.js. The existing main-branch Pages workflow deploys to project hungp with --branch=main.
