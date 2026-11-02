# Release v447

Phi Long Tai Thien and Long Chien Vu Da already deal independent damage. Preserve both projectile contacts (outbound and return), the existing event receipt and all damage coefficients/timing. This release only improves the two sources' floating HP numbers.

Keep projectile numbers at Thien Ha Vo Cau's native monster anchor. Put the proc number 16 units below the native anchor (18 when a critical font needs more room). When a dragon contact occurs after the proc, move the live proc text below the new main number if necessary. Match texts by target identity with a WeakMap, so nearby monsters sharing X cannot push each other's numbers. Text lifetime, colour and upward speed stay unchanged.

The v446 test only checked initial placement and accepted 8-unit separation; this regression checks actual 32-unit/second drift and expiry throughout each cast on radius-18 monsters. Cover 25 ranks, 8 directions, distances 60/180/320, and normal/critical fonts at 15 and 60 FPS (1,200 casts each). Compare receipts and damage amounts to v446, including two dragon receipts, one proc from rank 11 and unchanged full-cast budgets. At 60 FPS all damage timings also match. v446 fails 720 legibility cases; v447 passes all.

VM tests additionally exercise both hit orders, delayed proc with text drift, repeated returning hits, different targets at the same X, critical font size, and unchanged damage-call count.
