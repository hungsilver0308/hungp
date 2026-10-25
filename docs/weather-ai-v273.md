# AI population and weather v273

AI population is 10% of the map monster population, rounded to the nearest whole NPC (100 monsters => 10 AI). Normal fields use respawn slots plus non-slot monsters so killing respawning monsters does not make NPCs disappear/reappear. Other combat scenes use their living monster population; towns with no monsters have no AI. Excess living NPCs are removed when the target decreases; existing corpse rendering remains unchanged. Failed placement no longer destructures null.

Weather event selection: indoor 75% clear / 25% dark; outdoor 50% clear / 35% precipitation / 15% dark. Climate still selects rain or snow; storms belong to the rain category, with the existing 25% chance within rain-only precipitation. Dry outdoor climates fall back to clear for the precipitation category. All timing, fades, indoor precipitation restrictions, night coverage and no-cloud preference remain unchanged. These probabilities apply to event selection, not percentage of total play time, because clear gaps remain between events.

Entry point: assets/game.hungp-v273.js and js/weather-v273.js. No gameplay/save migration.
