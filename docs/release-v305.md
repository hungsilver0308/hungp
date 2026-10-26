# v305 moving-target Auto stalls

Auto rejects unwalkable target positions and disconnected native navigation components before pathfinding. A definitive failed path triggers immediate target reselection; temporary path-budget waits/no progress have a 0.3s allowance instead of 1.5s. The watch tracks target identity rather than target cell, so moving across cells cannot restart the stall timer. Progressing collision-aware detours remain valid.

Rejected targets retain the existing 5s blacklist. Stale player path state is cleared and target selection runs in the same simulation tick after rejection. Only pending approach polling is released; successful cast cooldowns remain unchanged. If terrain prevents the optional 10px approach inset but the target is already inside actual skill range, the attack may proceed without the inset. No terrain LOS restriction is added to attacks.

Validated invalid positions, disconnected components, failed paths, temporary budget waits, moving target cells, progressing paths, actual-range attacks, existing ranged/Auto/manual regressions, native navigation, camera/death and companion behavior.
