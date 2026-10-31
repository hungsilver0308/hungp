# Auto range, monster return and shadow cost

Auto previously extended nominal skill range by the target radius. Melee's 10-pixel approach margin also depended on a prior approach order, so a first acquisition could cast further away than a later approach. Auto now shares one centre-distance threshold for first acquisition, movement, stalled-path recovery and casting: nominal range minus the existing 100-pixel ranged or 10-pixel melee margin. Existing home-leash cap, scan range, obstacle detours, rotation, manual attack range and damage/evasion calculations are retained. No damage or visual reach is expanded or clipped.

Video review: the attached 11.95-second clip shows Dai Luc Kim Cang Chuong casts without visible HP progress until the character repositions. Browser regression with the real level-20 skill (180-pixel radius) now waits beyond 170 pixels, approaches to 170 and deals damage in 28 tested distance/direction cases. These tests control evasion and keep the target stationary; targets may still move away after a skill is released.

Returning monsters now update facing from their actual path movement, including detours, and face home while temporarily blocked. Their 240-pixel detection/leash rules, arrival threshold, healing and reacquisition remain unchanged.

## Shadow-only benchmark

Measured in headless Edge on this machine, with desktop, mobile viewport/high pixel density, and mobile plus 4x CPU throttling. All native atlas draws were confirmed ready before timing. This isolates the CPU time spent issuing canvas shadow draws and RAF intervals; it is not a whole-game FPS benchmark or physical-phone/GPU/RAM certification. Two runs of 90 frames per mode/count/profile; raw observations are in shadow-benchmark-v432.json.

For 100 visible shadows, median native drawing was 0.5-0.6 ms on desktop versus 0.1-0.2 ms for ellipses; mobile emulation 0.3-0.4 versus 0.1 ms; 4x CPU throttling 1.5-1.8 versus 0.6-0.7 ms. At 30 shadows, the throttled median was 0.7-1.1 ms versus 0.4 ms. GPU and real-device performance may differ.

Six tested models (including the large elephant) use eight atlases: 726,488 downloaded bytes and 16,588,800 decoded RGBA bytes (~15.8 MiB). All 48 atlases total 3,555,658 compressed bytes and 81,817,600 decoded bytes (~78 MiB) if every animal were loaded simultaneously. Runtime loads demanded pages only and the existing decoded-image sweep removes unused assets even without RAM pressure. Thus RAM/first decode cost matters more on weak phones than the measured steady-state drawing cost; these figures do not justify claiming negligible cost on every device.

Validation: shared auto movement/cast and obstruction tests; eight-direction return and detour tests for normal/elite/boss; 28 real-skill approach/damage cases; 33,144 native-shadow frame/scale checks; unchanged collision receipts, poison and evasion formulas.
