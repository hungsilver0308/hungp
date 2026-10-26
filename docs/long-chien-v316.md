# Long Chiến Vu Dã renderer fix v316

The v315 extension emitted custom event kinds. The real arena renderer only dispatches mis/boom/orbit/drop events to stepFx/drawFx; unknown kinds enter the generic fading-ring path instead. Consequently the dragon head never rendered, and the ground cast was aged a second time and could expire during its projectile delay. Calling drawFx directly in the previous test did not exercise this dispatch.

Use the existing boom and mis event kinds with the required projectile coordinates, retaining the custom marker for the native 1073 sprite renderer. This allows the actual arena pipeline to advance, draw and expire both effects correctly, with full ground-cast duration and a complete rising head after the normal stage-two delay.

Regression: actual skillEventStage2 and full arena draw loop reproduce v315 with zero head draws, then pass v316 with 54 cast draws and 32 head draws on desktop and mobile, preserving four parent dragons and cleaning all proc events. Unit checks now require supported event kinds/coordinates and cover negative start delays. Artwork, trigger chance and damage are unchanged.
