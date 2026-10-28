# v345 — Dual terminal effects for three tier-150 skills

Skills 1071 (Càn Khôn Nhất Trịch), 1073 (Thời Thặng Lục Long) and 1074 (Bổng Huýnh Lược Địa) retain their attached effects on each struck monster and also play the original terminal animation at each projectile's actual flight endpoint. Thời Thặng's synchronized companion inherits the same endpoint policy.

Other piercing skills keep v343's target-only ending behavior. Damage, range, projectile count, trajectory, playback speed and visual budgets are unchanged. Endpoint animations do not cause another damage event.

Validation: verify-dual-endings-v345.cjs and test-dual-endings-v345-browser.cjs cover all 15 piercing skills with both empty flights and hits; check exact endpoint counts (5 / 3 / 6), full ending frames, attached impacts, unchanged damage and cleanup. Existing v330/v333/v342/v343/v344 regressions remain enabled.
