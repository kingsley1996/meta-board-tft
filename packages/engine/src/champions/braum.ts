import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Braum — shield scales with AP plus 10% of max Health.
export const braumBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const shield = abilityValue(unit, "ShieldAP", [275, 325, 375])
      + unit.stats.hp * abilityValue(unit, "ShieldHPPercent", 0.1);
    return [{
      kind: "shield",
      amount: shield,
      duration: abilityValue(unit, "ShieldDuration", 4),
      targets: "self",
    }];
  },
};
