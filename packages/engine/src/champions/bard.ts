import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Bard — meep wave hits up to 7 enemies, losing 30% damage per enemy passed
// through down to the data-driven minimum (25% in the current lookup).
export const bardBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "damage",
      amount: abilityValue(unit, "MagicDamageCalc1", [265, 400, 690]),
      damageType: "magic",
      targets: "nearestEnemies",
      count: 7,
      falloffPerTarget: abilityValue(unit, "FalloffPerUnit", 0.3),
      minimumFalloff: abilityValue(unit, "MinimumDamagePercent", 0.3),
      effectTag: "meep",
    }];
  },
};
