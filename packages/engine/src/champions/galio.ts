import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Galio — shield scales with AP plus 10% of max Health.
export const galioBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const shield = abilityValue(unit, "ShieldAP", [300, 350, 550])
      + unit.stats.hp * abilityValue(unit, "ShieldHPPercent", 0.1);
    return [{
      kind: "shield",
      amount: shield,
      duration: abilityValue(unit, "ShieldDuration", 4),
      targets: "self",
    }];
  },
};
