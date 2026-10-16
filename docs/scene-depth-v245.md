# Scene depth v245

Replace v244 fixed player priority with one ascending ground-Y render list for the player, live AI and live enemies. The mounted actor remains a single rendering unit. Equal Y uses stable insertion order (enemies, AI, player). Dead actors retain their existing corpse pass. Skill FX retain their existing render/update passes.

AI rendering accepts an optional single actor, avoiding repeated scans and duplicate bodies. The performance wrapper preserves the existing full-batch API and lets already camera-filtered single-actor calls through directly. Move Ty Vo fighter body rendering into its sorted enemy slot and remove its former late duplicate pass.

Browser tests cover eight mixed Y/mounted scenarios, two AI actors, enemy/player/AI order, stable ties, off-camera AI, one hero animation update per scene, and individual mounted/unmounted JX AI rendering with hero state restored.
