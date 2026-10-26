# v299

Free-flight ranged projectiles travel half their original vector and lifetime without cropping sprites, changing their size or shortening launch windup. Target-locked attacks (including Phi Long Tai Thien and Thien Ha Vo Cau) and top-down attacks (including Loi Dong Cuu Thien) keep original flight/animation behavior. Initiation and approach range remains half for ranged attacks. Khang Long fan hit paths and hit timing match the shorter flight; native collision damage outside initiation range remains available.

Terrain cannot blacklist targets already in attack range. Movement keeps collision-aware navigation; a stalled manual approach switches to another camera target. Auto keeps its existing search rules.

Validated actual constructors for 82 ranged/30 melee faction skills, free-flight vector/time, locked/top-down exceptions, manual/Auto range behavior, camera/death, spawn/nav, mounts, AI rendering and companion regressions.
