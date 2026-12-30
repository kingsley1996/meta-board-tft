import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Aurora — blast deals primary damage (dataset) and secondary damage to all
// other enemies (excluding the 2 highest-Health targets).
export const auroraBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [95, 145, 1500]),
      damageType: "magic",
      targets: "allEnemies",
      excludeHighestHpCount: 2,
      effectTag: "Aurora secondary",
    }];
  },
};
