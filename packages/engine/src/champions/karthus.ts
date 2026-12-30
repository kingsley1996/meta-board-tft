import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Karthus — "Requiem": if the ability kills its target, recast at 70% of the
// previous cast's effectiveness.
export const karthusBehavior: ChampionBehavior = {
  onCastStart(unit) {
    unit.championState.karthusCastScale = 1;
  },

  onKill(unit): AbilityEffect[] {
    const scale = (unit.championState.karthusCastScale ?? 1) * abilityValue(unit, "PercentDamageOfPreviousCast", 0.7);
    unit.championState.karthusCastScale = scale;
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [440, 660, 1000]) * scale,
      damageType: "magic",
      targets: "nearestEnemies",
      count: 1,
      effectTag: "Karthus recast",
    }];
  },
};
