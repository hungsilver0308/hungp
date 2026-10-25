# Weather v272

Night can occur on every map, including caves, towers, dungeons, duels and survival. Enclosed or unknown scenes suppress precipitation. Rain/snow retain the 152 reference outdoor climate profiles; no cloud images or cloud layer are enabled. Survival now draws weather before its HUD.

Automatic schedule per map: initial clear 10–30 seconds, event 40–100 seconds, four-second fades, then clear 30–90 seconds. Each event chooses 45% precipitation, 30% night, 25% clear. Where precipitation is unavailable that 45% becomes night (75% night, 25% clear indoors). Snow-only and mixed climate rules remain unchanged. Battery saver suppresses particles/lightning, keeping the veil. Clear events can extend the visible clear interval.

Use ?weather=dark/rain/snow/storm/clear for immediate preview; climate constraints apply, including indoor precipitation coercion to night. No character saves or combat logic change.

Validation: node tools/verify-weather-v272.cjs checks existing UI behavior, timing, climate rules, night in caves and unknown scenes, instance bridge, survival render hook, particles, lightning, cache, saver and exclusion of clouds.
