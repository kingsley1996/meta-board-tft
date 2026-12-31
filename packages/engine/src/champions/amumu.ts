import { abilityValue } from "../systems/damage.ts";
import type { AbilityEffect, UnitRuntime } from "../types.ts";
import type { ChampionBehavior } from "./types.ts";

// Amumu — heals immediately on cast, then bandages and stuns the nearest enemies.
export const amumuBehavior: ChampionBehavior = {
  castStartEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    return [{
      kind: "heal",
      amount: abilityValue(unit, "HealthCalc1", [450, 575, 725]),
      targets: "self",
    }];
  },

  abilityEffectsForCast(unit: UnitRuntime): AbilityEffect[] {
    const count = Math.max(1, Math.round(abilityValue(unit, "NumTargets", 4)));
    return [
      {
        kind: "damage",
        amount: abilityValue(unit, "MagicDamageCalc1", [100, 150, 240]),
        damageType: "magic",
        targets: "nearestEnemies",
        count,
      },
      {
        kind: "stun",
        duration: abilityValue(unit, "StunDuration", [1.25, 1.5, 1.75]),
        targets: "nearestEnemies",
        count,
      },
    ];
  },
};
