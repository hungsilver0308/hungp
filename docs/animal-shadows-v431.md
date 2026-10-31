# Native animal shadows

47 animal models audited. 43 models use their own original NPC b.spr projections from play.htz.vn (214 downloaded sprites); ani040, ani056, ani058 and ani063 retain the native shadows already embedded in their artwork. Five standing resources were independently checked against jxweb.online and matched byte for byte.

The renderer follows the reference client's normal-NPC shadow filename rule, aligns with the sampled monster body bounds/anchors, and follows the current action, animation frame and eight directions. Kim Mieu (ani049) has no public walking shadow in either source and uses its own standing projection while walking. No monster borrows another species' shadow.

48 local WebP atlases add 3,555,658 bytes. Images are packed at the existing monster display density, loaded on demand through the existing image queue, with no pixel reads/decoding during gameplay. Original source URLs, hashes, state calibration and frame selection are in tools/animal-shadows-v431/source.json.

Validation: 11,048 native frames; 33,144 direction/frame/scale assertions; asset hashes and crop bounds; legacy humanoid/embedded/companion checks; desktop and mobile browser drawing. Combat, map navigation, panel mode and skill visuals remain unchanged.
