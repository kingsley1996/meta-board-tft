import type { ChampionBehavior } from "./types.ts";

export const zeriBehavior: ChampionBehavior = {
  onCastStart(unit, target, applyStatus) {
    applyStatus(unit, "Lasers After Midnight", unit.id, 2, 1);
    if (target) applyStatus(target, "Zeri: tâm laser", unit.id, 2.5, 1, { actionLockDuration: 2.0666666666666664 });
  },

  onCastImpact(unit, _target, applyStatus) {
    applyStatus(unit, "Zeri pen", unit.id, null, 1);
  },
};
