import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Elise — first cast transforms to Spider Form and gains bonus Health;
// subsequent casts heal for HealthCalc1 before firing webbing.
export const eliseBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const casts = (unit.championState.eliseCasts ?? 0) + 1;
    unit.championState.eliseCasts = casts;
    if (casts === 1) {
      return [{
        kind: "maxHealth",
        amount: abilityValue(unit, "HealthCalc2", [280, 330, 400]),
        targets: "self",
      }];
    }
    return [{
      kind: "heal",
      amount: abilityValue(unit, "HealthCalc1", [230, 300, 350]),
      targets: "self",
    }];
  },
};
