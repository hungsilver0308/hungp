# v302 weather probabilities

Outdoor maps choose clear/rain/snow/dark with equal 25% probabilities. Indoor cave/maze profiles and enclosed instances choose clear/dark with equal 50% probabilities, never precipitation. Existing indoor classifications are preserved; all outdoor maps may now have either rain or snow regardless of their previous climate flags.

Choose weather immediately at first entry, preserve map schedules on revisit, and use the same existing 40–100 second duration distribution for every state. Remove forced clear startup and extra clear gaps, which previously biased clear frequency. Fade and mobile rendering budgets are unchanged.

Validated all 152 map classifications, exact selector boundaries/proportions, initial selection, schedule persistence, transition without forced clear gap and indoor precipitation rejection.
