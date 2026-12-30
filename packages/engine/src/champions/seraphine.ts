import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Seraphine — Indie stream is in the dataset; Rising Star adds bonus notes
// around the target, Superstar tosses high notes at every enemy.
export const seraphineBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    if (unit.traits.includes("Superstar")) {
      return [{
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc3", [45, 68, 100]),
        damageType: "magic",
        targets: "allEnemies",
        effectTag: "high note",
      }];
    }
    if (unit.traits.includes("Rising Star")) {
      return [{
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc2", [20, 30, 45]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius: 2,
        center: "target",
        effectTag: "bonus note",
      }];
    }
    return [];
  },
};
