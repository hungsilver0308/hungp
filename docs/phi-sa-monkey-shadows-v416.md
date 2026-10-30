# Phi Sa and monkey shadow audit — v416

Phi Sa (703, enemy083) in Mạc Cao Quật (340) inherited a fixed zero shadow offset. The old attack-strip measurement included the hanging whip, below the character's feet. Inspect all eight standing/running/attack/hurt directions in the original HQ sprites. Use the side-facing standing foot reference: opaque pixel bottom 74, anchor y 86, authored display scale 53/88. The ground offset is (74 + 1 - 86) * 53/88 = -6.625 display units. Keep that offset fixed in every pose/direction; normal, class and map artwork scaling still applies once. No sprite or whip pixels are removed.

Monkey audit, all eight directions of standing/running/attack/hurt original artwork:

| Template | Appearance | Native silhouette shadow |
| --- | --- | --- |
| Tàng Vực hầu (35) | ani053 | No |
| Khỉ xám (36) | ani054 | No |
| Hắc Diệp Hầu (37) | ani055 | No |
| Kim Tơ Hầu (38) | ani056 | Yes |

Kim Tơ Hầu's grey projected body/tail silhouette is embedded in the sprite. Add ani056 to the native-shadow set, suppressing the extra ellipse in normal, survival and companion renderers. Other monkey templates retain their fallback shadow. No new textures or runtime pixel scanning are introduced. The native-shadow list now has 14 appearances representing 17 templates.

Validation: 50,064 animal and 10,560 humanoid checks. Actual browser renderers cover 5,888 humanoid/native cases, including Phi Sa's fixed offset and Kim Tơ Hầu's missing duplicate ellipse. Expanded sprites for all five appearances were visually reviewed; additional ground-animal checks remain unchanged.