# Release v448

User clarified that Long Chien's floating damage number should appear as soon as its dragon head starts rising. Restore the exact v446 number-placement function and discard the v447 spacing change.

The native proc scheduler queues damage at flight delay plus 0.5 seconds, while its effect starts at flight delay. For event hits of parent skill 357 only, remove that extra 0.5 seconds from the existing receipt's delay. Its real HP-loss number now appears with the rising head. No preview number, duplicate receipt, new roll, extra damage, UI change, or spacing change is introduced. The real proc receipt and its HP change move together to the head's start. Other hits keep their schedule and the cast budget is unchanged.

Tests cover 25 ranks, 8 directions, distances 60/180/320, normal/critical fonts and radius-18 targets at 15 and 60 FPS (1,200 casts each). Compare the actual queued event deadline with the head's authored start and the resolved HP text within one frame. Both projectile contacts retain their 60-FPS timing; proc damage advances by 0.5 seconds; per-source damage and total cast damage match v446. The baseline fails 1,440 timing assertions. Unit tests freeze the placement function to v446 and test delay clamping and isolation from other skills.
