# v343 — Tier-150 terminal effects on pierced monsters

Forward tier-150 projectiles emit their authored terminal layers at each monster hit instead of at flight expiry. All front/back hit and vanish layers and ec/ev secondary stages are retained. The synchronized Thoi Thang Luc Long companion follows the same rule. Moving monsters carry the terminal animation with them until it finishes.

The cast keeps its existing hit set and damage calculation. No extra damage is introduced by terminal layers. Non-piercing skills and continuous flight trails retain their previous behavior. Existing visual budgets, camera culling and decoding queues remain in use.

Validation:
- verify-terminal-impact-v343.cjs: all 15 eligible skills, two victims, empty flights, attachment, front/back and secondary stages, five frames in 280 ms, unchanged damage and cleanup.
- test-terminal-impact-v343-browser.cjs: 30 actual-browser cases (hit and empty flight for each skill), no detached terminal effects or page errors.
- Existing v330, v333, v342 regressions and PC/mobile browser combat checks pass.
