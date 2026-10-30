# Fixed humanoid shadows and native silhouettes — v414

Humanoid fallback shadows formerly measured the active animation sheet and direction. The feet position could move between standing, running, attacking and hurt poses. For 88 humanoid templates (67 appearances), use a single authored offset from the attack sheet, direction 6, for every action and direction. Phi Sa (enemy083, template 703) keeps the attack reference at the actor's ground position. Store the offset offline so texture loading cannot change the shadow position. Existing ellipse sizes and class multipliers are preserved. Companions use the same offset.

Native silhouette shadows take precedence. Visual review of original standing/attack artwork identified 13 appearances with an embedded shadow: ani058, ani063, ani040, enemy125, enemy141, enemy157, boss015, boss005, boss002, boss006, enemy205, boss018 and boss011 (16 templates). The shared helper consumes their shadow pass without drawing an ellipse. The v412 sprite clipping wrapper is removed, preserving the original silhouette pixels. Applies to normal monsters, survival animals and companions.

The atlas audit reviewed 111 available appearances out of 114. The production HQ atlas paths for boss001, boss014 and enemy059 return 404; these retain a fixed fallback shadow, rather than assuming native artwork exists. Original image assets are unchanged.

Validation: deterministic coverage checks every humanoid action/direction/scale, plus existing animal profiles and monster-size baselines. Browser tests exercise 5,824 humanoid/native cases through actual monster and companion renderers, with Phi Sa fixed at y=350 in the fixture, and 1,120 animal configurations. Native shadow pixels remain visible and their ellipse pass emits no draw.
