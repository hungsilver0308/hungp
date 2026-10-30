# Thiên Vương 1x–9x contact timing — v394

v393 aligned the release wrapper but left native child WaitTime and invisible missile travel after it. Ten melee graphs therefore displayed their first impact about 0.30–0.40 s after the swing frame. The previous browser check asserted that effects were not early, without an upper bound on lateness.

For skills 29, 30, 34, 31, 35, 37, 32, 41, 322 and 323, the first visible contact is now the origin of the melee effect timeline. Subsequent native ManyAttack beats follow the same intervals as the core damage queue. Static impact playback follows the attack pose speed, and these invisible flights no longer delay damage after contact. The actual flights of 324 and 325 retain their travel time. Skill damage values and strike counts are unchanged.

Frame-by-frame inspection of sword, spear and hammer artwork for both sexes established that foot hammers strike on frame 4/6 and the mounted action on frame 8/12. Lower-tier release timing uses those frames; the sword/spear foot action keeps its existing strike frame. The mounted browser fixture now selects the association for the equipped weapon.

Đoạn Hồn Thích already schedules its impact and damage at rush arrival. Marking that contact lets the release wrapper skip the extra stationary wind-up, including the secondary stage.

Validation:
- 90 deterministic native graph configurations: levels 1/10/20 and rates 1/5/13, first contact, repeated strike intervals, playback speed, projectile and other-faction controls.
- 96 Edge browser configurations: 12 skills, both sexes, foot/mounted actions and two attack rates. Real FX assets are warmed and actual canvas alpha pixels are checked immediately before and after the swing frame. Observed first pixels were within 2.1 ms in the 240 Hz sampling fixture.
- Four real-time rush tests cover both sexes and foot/mounted actions. First impact pixels appeared within 10 ms of arrival in the local run.
- Existing v393 timing, simulation-clock, v386 combat and manual-cast checks pass; CI runs the new deterministic regression as well.
