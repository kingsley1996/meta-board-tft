import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Katarina — twirls on adjacent enemies, then eviscerates her current target;
// both hits Captivate for the Classical trait.
export const katarinaBehavior: ChampionBehavior = {
  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const radius = abilityValue(unit, "AoERadius", 1);
    const duration = abilityValue(unit, "CaptivateDuration", 8);
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [120, 180, 285]),
        damageType: "magic",
        targets: "adjacentEnemies",
        radius,
        count: 2,
        delay: 0.1,
      },
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc2", [240, 360, 610]),
        damageType: "magic",
        targets: "current",
        delay: 1.0666666666666667,
      },
      {
        kind: "status",
        statusName: "Captivate",
        displayName: "Captivate",
        duration,
        targets: "adjacentEnemies",
        radius,
        delay: 0.1,
      },
      {
        kind: "status",
        statusName: "Captivate",
        displayName: "Captivate",
        duration,
        targets: "current",
        delay: 1.0666666666666667,
      },
    ];
  },
};
